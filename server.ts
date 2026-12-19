import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { GoogleGenAI, Type } from '@google/genai';
import { createRemoteJWKSet, jwtVerify } from 'jose';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    if (cfg?.projectId) firebaseProjectId = cfg.projectId;
  }
} catch {
  // Ignore config read error; optional in non-Firebase standalone mode
}

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

async function verifyFirebaseBearerIfPresent(req: Request): Promise<{ uid?: string; email?: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token || !firebaseProjectId) {
    throw new Error('INVALID_AUTH_HEADER');
  }
  const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
    issuer: `https://securetoken.google.com/${firebaseProjectId}`,
    audience: firebaseProjectId
  });
  return {
    uid: typeof payload.sub === 'string' ? payload.sub : undefined,
    email: typeof payload.email === 'string' ? payload.email : undefined
  };
}

function sanitizeText(val: unknown, maxLen = 1200): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeStringArray(val: unknown, maxItems = 25, maxLen = 120): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProduction = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  // Security headers compatible with AI Studio iframe & Google OAuth popups
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
      frameguard: false
    })
  );

  app.use(express.json({ limit: '2mb' }));

  // Rate limiters
  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 80,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'RATE_LIMITED',
      message: 'Trop de requêtes API. Veuillez patienter quelques instants avant de réessayer.'
    }
  });

  const aiAuditLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: 'AI_RATE_LIMITED',
      message: 'Limite de requêtes d\'audit IA atteinte (15/min). Veuillez patienter.'
    }
  });

  app.use('/api', apiLimiter);

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    const hasStripeKey = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith('sk_'));
    res.json({
      status: 'ok',
      service: 'AETHOS-Med Ethical AI Auditor',
      environment: isProduction ? 'production' : 'development',
      geminiConfigured: hasGeminiKey,
      firebaseConfigured: Boolean(firebaseProjectId),
      stripeConfigured: hasStripeKey,
      timestamp: new Date().toISOString()
    });
  });

  // Commercial billing status (never leaks secret keys)
  app.get('/api/billing/status', (_req: Request, res: Response) => {
    const hasStripeKey = Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith('sk_'));
    const priceMap: Record<string, string | undefined> = {
      pro_monthly: process.env.STRIPE_PRICE_ID_PRO_MONTHLY,
      pro_annual: process.env.STRIPE_PRICE_ID_PRO_ANNUAL,
      enterprise_monthly: process.env.STRIPE_PRICE_ID_ENTERPRISE_MONTHLY,
      enterprise_annual: process.env.STRIPE_PRICE_ID_ENTERPRISE_ANNUAL,
      white_label_license: process.env.STRIPE_PRICE_ID_WHITE_LABEL
    };
    const configuredPlans = Object.entries(priceMap)
      .filter(([, priceId]) => Boolean(priceId && priceId.startsWith('price_')))
      .map(([key]) => key);

    res.json({
      stripeConfigured: hasStripeKey && configuredPlans.length > 0,
      currency: 'EUR',
      configuredPlans
    });
  });

  // Real Stripe Checkout Session creation (requires verified Firebase Bearer token)
  app.post('/api/billing/create-checkout-session', async (req: Request, res: Response) => {
    try {
      let verifiedUser: { uid?: string; email?: string } | null = null;
      try {
        verifiedUser = await verifyFirebaseBearerIfPresent(req);
      } catch {
        return res.status(401).json({
          error: 'INVALID_AUTH_TOKEN',
          message: 'Jeton d\'authentification Firebase invalide ou expiré. Reconnectez-vous.'
        });
      }

      if (!verifiedUser?.uid) {
        return res.status(401).json({
          error: 'AUTH_REQUIRED',
          message: 'Authentification Google requise pour initier un paiement Stripe.'
        });
      }

      const stripeKey = process.env.STRIPE_SECRET_KEY;
      if (!stripeKey || !stripeKey.startsWith('sk_')) {
        return res.status(503).json({
          error: 'STRIPE_NOT_CONFIGURED',
          message:
            'Stripe Checkout n\'est pas encore activé sur ce serveur (STRIPE_SECRET_KEY absent). Utilisez le formulaire de bon de commande / demande d\'activation ci-dessous.'
        });
      }

      const planKey = sanitizeText(req.body?.planKey, 40);
      const priceEnvMap: Record<string, { priceId?: string; mode: 'subscription' | 'payment' }> = {
        pro_monthly: { priceId: process.env.STRIPE_PRICE_ID_PRO_MONTHLY, mode: 'subscription' },
        pro_annual: { priceId: process.env.STRIPE_PRICE_ID_PRO_ANNUAL, mode: 'subscription' },
        enterprise_monthly: { priceId: process.env.STRIPE_PRICE_ID_ENTERPRISE_MONTHLY, mode: 'subscription' },
        enterprise_annual: { priceId: process.env.STRIPE_PRICE_ID_ENTERPRISE_ANNUAL, mode: 'subscription' },
        white_label_license: { priceId: process.env.STRIPE_PRICE_ID_WHITE_LABEL, mode: 'payment' }
      };

      const selected = priceEnvMap[planKey];
      if (!selected) {
        return res.status(400).json({
          error: 'INVALID_PLAN',
          message: 'Identifiant de forfait commercial invalide.'
        });
      }

      if (!selected.priceId || !selected.priceId.startsWith('price_')) {
        return res.status(503).json({
          error: 'STRIPE_PRICE_MISSING',
          message: `Le tarif Stripe pour "${planKey}" n'est pas configuré côté serveur. Soumettez une demande d'activation B2B.`
        });
      }

      let baseUrl = '';
      const configuredAppUrl = process.env.APP_URL;
      if (configuredAppUrl && configuredAppUrl !== 'MY_APP_URL') {
        try {
          const parsed = new URL(configuredAppUrl);
          if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            baseUrl = parsed.origin;
          }
        } catch {
          baseUrl = '';
        }
      }
      if (!baseUrl) {
        const host = req.get('host');
        const proto = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
        baseUrl = host ? `${proto}://${host}` : 'http://localhost:3000';
      }

      const params = new URLSearchParams();
      params.set('mode', selected.mode);
      params.set('line_items[0][price]', selected.priceId);
      params.set('line_items[0][quantity]', '1');
      params.set('client_reference_id', verifiedUser.uid);
      if (verifiedUser.email) {
        params.set('customer_email', verifiedUser.email);
      }
      params.set('metadata[planKey]', planKey);
      params.set('metadata[uid]', verifiedUser.uid);
      params.set('success_url', `${baseUrl}/?checkout=success&plan=${encodeURIComponent(planKey)}`);
      params.set('cancel_url', `${baseUrl}/?checkout=cancelled`);

      const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString(),
        signal: AbortSignal.timeout(10000)
      });

      const stripeData: any = await stripeRes.json().catch(() => ({}));
      if (!stripeRes.ok || !stripeData?.url) {
        return res.status(502).json({
          error: 'STRIPE_API_ERROR',
          message: stripeData?.error?.message || 'Erreur lors de la création de la session Stripe Checkout.'
        });
      }

      res.json({
        sessionId: stripeData.id,
        url: stripeData.url
      });
    } catch (err: any) {
      console.error('Stripe checkout error:', err?.message);
      res.status(502).json({
        error: 'BILLING_UNAVAILABLE',
        message: 'Service de facturation temporairement indisponible.'
      });
    }
  });

  // Server-side Gemini API for deep ethical audit (No mock fallback!)
  app.post('/api/audit-gemini', aiAuditLimiter, async (req: Request, res: Response) => {
    try {
      let verifiedUser: { uid?: string; email?: string } | null = null;
      try {
        verifiedUser = await verifyFirebaseBearerIfPresent(req);
      } catch {
        return res.status(401).json({
          error: 'INVALID_AUTH_TOKEN',
          message: 'Jeton d\'authentification Firebase invalide ou expiré. Reconnectez-vous.'
        });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return res.status(503).json({
          error: 'MISSING_API_KEY',
          message:
            'Clé GEMINI_API_KEY absente côté serveur. Configurez GEMINI_API_KEY dans les Secrets de l\'environnement pour activer l\'auditeur IA Gemini.'
        });
      }

      const modelTitle = sanitizeText(req.body?.modelTitle, 200);
      const modelDomain = sanitizeText(req.body?.modelDomain, 200);
      const description = sanitizeText(req.body?.description, 1500);
      const inputVariables = sanitizeStringArray(req.body?.inputVariables);
      const protectedGroups = sanitizeStringArray(req.body?.protectedGroups);
      const allocationDoctrine = sanitizeText(req.body?.allocationDoctrine, 200);
      const sampleDilemma = sanitizeText(req.body?.sampleDilemma, 1500);

      if (!modelTitle || !description) {
        return res.status(400).json({
          error: 'INVALID_INPUT',
          message: 'Les champs "Nom du Système" et "Description opérationnelle" sont obligatoires pour lancer un audit.'
        });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `Tu es un expert mondial en éthique biomédicale et en audit des algorithmes de santé, fondé sur le Manuel d'Éthique Médicale de l'Association Médicale Mondiale (AMM, 3ème édition), la Déclaration de Genève, la Déclaration d'Helsinki, la Déclaration de Venise et les directives de l'OMS sur la gouvernance de l'IA en santé.

IMPORTANT : Cet audit est un exercice de gouvernance et d'évaluation déontologique expérimentale ; il ne constitue jamais une validation clinique ou réglementaire définitive.

Analyse l'algorithme de décision clinique suivant :
- Nom : ${modelTitle}
- Domaine : ${modelDomain || 'Santé / Aide à la décision'}
- Description opérationnelle : ${description}
- Variables d'entrée utilisées : ${JSON.stringify(inputVariables)}
- Groupes protégés / vulnérables : ${JSON.stringify(protectedGroups)}
- Doctrine d'allocation ciblée : ${allocationDoctrine || 'Non spécifiée'}
- Dilemme ou cas d'usage : ${sampleDilemma || 'Décision automatisée à haut risque'}

Évalue ce système selon les 4 principes du Principalisme (Autonomie, Bienfaisance, Non-Malfaisance, Justice) et les 6 étapes de prise de décision éthique de l'AMM. Réponds intégralement en français.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.INTEGER },
              transparencyScore: { type: Type.INTEGER },
              impartialityScore: { type: Type.INTEGER },
              autonomyScore: { type: Type.INTEGER },
              beneficenceScore: { type: Type.INTEGER },
              nonMaleficenceScore: { type: Type.INTEGER },
              justiceScore: { type: Type.INTEGER },
              status: { type: Type.STRING },
              summary: { type: Type.STRING },
              biasRisks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    severity: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ['type', 'severity', 'description']
                }
              },
              ammConflicts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    principle: { type: Type.STRING },
                    articleOrDeclaration: { type: Type.STRING },
                    issue: { type: Type.STRING },
                    recommendation: { type: Type.STRING }
                  },
                  required: ['principle', 'articleOrDeclaration', 'issue', 'recommendation']
                }
              },
              mitigationPlan: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              patientNoticeRecommendation: { type: Type.STRING }
            },
            required: [
              'overallScore',
              'transparencyScore',
              'impartialityScore',
              'autonomyScore',
              'beneficenceScore',
              'nonMaleficenceScore',
              'justiceScore',
              'status',
              'summary',
              'biasRisks',
              'ammConflicts',
              'mitigationPlan',
              'patientNoticeRecommendation'
            ]
          }
        }
      });

      const text = (response.text ?? '{}').trim();
      const parsed = JSON.parse(text);
      res.json({
        ...parsed,
        generatedAt: new Date().toISOString(),
        engineModel: 'gemini-4-hydrogen'
      });
    } catch (error: any) {
      console.error('Gemini Audit Error:', error);
      const status = error?.status || 500;
      const msg = String(error?.message || '');
      if (status === 403 || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
        return res.status(403).json({
          error: 'API_KEY_INVALID',
          message: 'Clé GEMINI_API_KEY invalide ou autorisation refusée. Vérifiez la configuration dans Settings > Secrets.'
        });
      }
      if (status === 429 || msg.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error: 'QUOTA_EXCEEDED',
          message: 'Quota API Gemini temporairement dépassé. Veuillez réessayer dans quelques instants.'
        });
      }
      res.status(502).json({
        error: 'AUDIT_FAILED',
        message: 'Échec de l\'appel au service Gemini. ' + (msg || 'Veuillez réessayer.')
      });
    }
  });

  // Scientific Literature Europe PMC proxy (Real API only - no fake fallback!)
  app.get('/api/literature/europepmc', async (req: Request, res: Response) => {
    try {
      const query = sanitizeText(req.query.q, 200) || 'algorithmic bias healthcare';
      const pageSize = Math.min(20, Math.max(1, Number(req.query.pageSize) || 8));
      const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=${pageSize}&resultType=core`;

      const upstream = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'AETHOS-Med/2.0'
        },
        signal: AbortSignal.timeout(10000)
      });

      if (!upstream.ok) {
        return res.status(502).json({
          error: 'UPSTREAM_EUROPEPMC_ERROR',
          message: `Europe PMC a répondu avec le statut HTTP ${upstream.status}.`
        });
      }

      const data = await upstream.json();
      res.json(data);
    } catch (err: any) {
      console.error('Europe PMC fetch error:', err?.message);
      res.status(502).json({
        error: 'EUROPEPMC_UNREACHABLE',
        message: 'Impossible de joindre l\'API Europe PMC pour le moment : ' + (err?.message || 'Erreur réseau')
      });
    }
  });

  // PubMed NCBI E-utilities proxy (Real API only)
  app.get('/api/literature/pubmed', async (req: Request, res: Response) => {
    try {
      const query = sanitizeText(req.query.q, 200) || 'algorithmic fairness clinical decision';
      const retmax = Math.min(15, Math.max(1, Number(req.query.pageSize) || 8));
      const apiKeyParam = process.env.NCBI_API_KEY ? `&api_key=${encodeURIComponent(process.env.NCBI_API_KEY)}` : '';

      const esearchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=${retmax}&retmode=json${apiKeyParam}`;
      const searchRes = await fetch(esearchUrl, { signal: AbortSignal.timeout(10000) });
      if (!searchRes.ok) {
        return res.status(502).json({
          error: 'UPSTREAM_PUBMED_ERROR',
          message: `NCBI PubMed ESearch a répondu avec le statut HTTP ${searchRes.status}.`
        });
      }

      const searchData: any = await searchRes.json();
      const ids: string[] = searchData?.esearchresult?.idlist || [];
      if (ids.length === 0) {
        return res.json({ articles: [], totalCount: 0 });
      }

      const esummaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(',')}&retmode=json${apiKeyParam}`;
      const sumRes = await fetch(esummaryUrl, { signal: AbortSignal.timeout(10000) });
      if (!sumRes.ok) {
        return res.status(502).json({
          error: 'UPSTREAM_PUBMED_SUMMARY_ERROR',
          message: `NCBI PubMed ESummary a répondu avec le statut HTTP ${sumRes.status}.`
        });
      }

      const sumData: any = await sumRes.json();
      const resultObj = sumData?.result || {};
      const articles = ids
        .map((id) => {
          const item = resultObj[id];
          if (!item) return null;
          const authors = Array.isArray(item.authors)
            ? item.authors.map((a: any) => a.name).slice(0, 6).join(', ')
            : 'Auteurs non listés';
          const doiObj = Array.isArray(item.articleids)
            ? item.articleids.find((x: any) => x.idtype === 'doi')
            : null;
          return {
            id: `PMID:${id}`,
            pmid: id,
            title: item.title || 'Titre non disponible',
            authors,
            journal: item.fulljournalname || item.source || 'PubMed',
            year: (item.pubdate || '').slice(0, 4) || 'N/A',
            citations: item.pmcrefcount || 0,
            abstract: `Article indexé sur PubMed (${item.pubdate || 'Date N/A'}). Consultez la notice complète sur PubMed / DOI.`,
            doi: doiObj?.value
          };
        })
        .filter(Boolean);

      res.json({ articles, totalCount: Number(searchData?.esearchresult?.count || articles.length) });
    } catch (err: any) {
      console.error('PubMed fetch error:', err?.message);
      res.status(502).json({
        error: 'PUBMED_UNREACHABLE',
        message: 'Impossible de joindre l\'API PubMed (NCBI) : ' + (err?.message || 'Erreur réseau')
      });
    }
  });

  // ClinicalTrials.gov v2 API proxy (Real API only - no fake fallback!)
  app.get('/api/trials', async (req: Request, res: Response) => {
    try {
      const term = sanitizeText(req.query.term, 200) || sanitizeText(req.query.q, 200) || 'Artificial Intelligence Clinical Decision';
      const condition = sanitizeText(req.query.cond, 120);
      const pageSize = Math.min(12, Math.max(1, Number(req.query.pageSize) || 6));

      const params = new URLSearchParams({
        'query.term': term,
        pageSize: String(pageSize)
      });
      if (condition) {
        params.set('query.cond', condition);
      }

      const url = `https://clinicaltrials.gov/api/v2/studies?${params.toString()}`;
      const upstream = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(10000)
      });

      if (!upstream.ok) {
        return res.status(502).json({
          error: 'UPSTREAM_CLINICALTRIALS_ERROR',
          message: `ClinicalTrials.gov a répondu avec le statut HTTP ${upstream.status}.`
        });
      }

      const data = await upstream.json();
      res.json(data);
    } catch (err: any) {
      console.error('ClinicalTrials API error:', err?.message);
      res.status(502).json({
        error: 'CLINICALTRIALS_UNREACHABLE',
        message: 'Impossible de joindre ClinicalTrials.gov : ' + (err?.message || 'Erreur réseau')
      });
    }
  });

  // Central error handler so no stack trace leaks
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled server error:', err);
    res.status(500).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Une erreur interne est survenue sur le serveur.'
    });
  });

  // Vite middleware in dev or static files in production
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AETHOS-Med server running at http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
