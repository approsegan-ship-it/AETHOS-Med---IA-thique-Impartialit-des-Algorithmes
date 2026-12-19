export interface CommercialPlanConfig {
  id: 'free' | 'pro' | 'enterprise';
  badge?: string;
  audience: string;
  name: string;
  monthlyPriceEur: number | null;
  annualMonthlyPriceEur: number | null;
  priceLabelCustom?: string;
  quotaLabel: string;
  features: string[];
  stripeMonthlyKey?: 'pro_monthly' | 'enterprise_monthly';
  stripeAnnualKey?: 'pro_annual' | 'enterprise_annual';
}

export const COMMERCIAL_SELLER_INFO = {
  brandName: 'AETHOS-Med',
  legalEntityName: '[Votre Raison Sociale / SASU / Auto-Entreprise]',
  legalForm: '[Forme juridique — ex. SAS au capital de 1 000 €]',
  siret: '[SIRET à compléter]',
  vatNumber: '[Numéro TVA intracommunautaire — ou TVA non applicable art. 293 B CGI]',
  headquarters: '[Adresse complète du siège social]',
  publicationDirector: '[Nom du Directeur de publication / Fondateur]',
  contactEmail: 'approsegan@gmail.com',
  hostingProvider: 'Google Cloud Run / Google Firebase (Infrastructure UE / Europe-West)',
  lastUpdated: 'Novembre 2026'
};

export const SAAS_PLANS: CommercialPlanConfig[] = [
  {
    id: 'free',
    audience: 'Évaluation académique & découverte individuelle',
    name: 'Découverte',
    monthlyPriceEur: 0,
    annualMonthlyPriceEur: 0,
    quotaLabel: '3 audits IA Gemini inclus',
    features: [
      'Accès complet aux 5 modèles cliniques de référence (1 200 cas)',
      'Explicabilité SHAP locale/globale & simulateur contrefactuel',
      '3 audits déontologiques Gemini + veille PubMed / Europe PMC',
      'Import d\'exemple CSV & export PDF avec mention expérimentale'
    ]
  },
  {
    id: 'pro',
    badge: 'Le plus demandé',
    audience: 'Comités d\'éthique (CPP/IRB), data scientists & cliniques',
    name: 'Pro Gouvernance',
    monthlyPriceEur: 99,
    annualMonthlyPriceEur: 79,
    quotaLabel: '50 audits IA Gemini / mois',
    stripeMonthlyKey: 'pro_monthly',
    stripeAnnualKey: 'pro_annual',
    features: [
      '50 audits IA déontologiques Gemini / mois (proxy sécurisé)',
      'Import illimité de cohortes CSV / JSON externes (100 % local RGPD)',
      'Archivage persistant Firestore & certificats PDF complets',
      'Matrice d\'impartialité (DIR, EOD, SPD, AOD, VP/FP/VN/FN)'
    ]
  },
  {
    id: 'enterprise',
    audience: 'CHU, réseaux hospitaliers & éditeurs SaMD / EU AI Act',
    name: 'Institution / CHU',
    monthlyPriceEur: 490,
    annualMonthlyPriceEur: 390,
    quotaLabel: '9 999 audits IA (Usage intensif)',
    stripeMonthlyKey: 'enterprise_monthly',
    stripeAnnualKey: 'enterprise_annual',
    features: [
      'Quotas IA Gemini étendus pour équipes & comités multi-services',
      'Supervision RBAC & console d\'administration dédiée',
      'Dossiers de gouvernance alignés Manuel AMM & directives OMS',
      'Accompagnement déploiement privé Cloud Run & support prioritaire'
    ]
  }
];

export const WHITE_LABEL_OFFER = {
  title: 'Acquisition Complète du Site ou Licence Marque Blanche',
  subtitle:
    'Rachetez l\'actif numérique clé en main (code source, architecture Firebase/Gemini, marque) ou déployez-le en marque blanche sous votre propre nom de domaine.',
  indicativePrice: 'À partir de 4 900 € HT (Licence Source) · Cession complète sur offre',
  includedAssets: [
    'Code source complet React 19 + TypeScript + Tailwind v4 + Express Node.js',
    'Moteur statistique d\'équité (DIR, EOD, SPD, AOD) & calculateur SHAP / contrefactuels',
    'Backend proxy sécurisé (Helmet, Rate Limit, vérif JWT Firebase, Gemini + Stripe-ready)',
    'Base Cloud Firestore provisionnée + règles de sécurité durcies & documentation complète',
    'Cession des droits d\'exploitation commerciale ou déploiement marque blanche sur votre domaine'
  ]
};

export const COMMERCIAL_FAQ = [
  {
    q: 'Comment fonctionne le paiement ou la facturation B2B ?',
    a: 'Lorsque Stripe Checkout est configuré avec vos clés serveur (.env), le règlement par carte s\'effectue directement via Stripe. À défaut, les établissements peuvent soumettre une demande d\'activation ou un bon de commande enregistré dans Firestore et validé par l\'administrateur.'
  },
  {
    q: 'Les données patients importées en CSV quittent-elles notre navigateur ?',
    a: 'Non. Le parseur CSV/JSON et le calculateur d\'impartialité fonctionnent intégralement côté navigateur. Aucune donnée patient issue de vos fichiers importés n\'est transmise au serveur ou stockée en base.'
  },
  {
    q: 'AETHOS-Med est-il un dispositif médical (DM / SaMD) ?',
    a: 'Non. AETHOS-Med est un outil de gouvernance statistique, de recherche et d\'audit déontologique. Les résultats ne constituent jamais une validation clinique ni un avis médical.'
  },
  {
    q: 'Que reçoit un acheteur en cas de rachat complet du site ?',
    a: 'L\'acquéreur reçoit l\'intégralité du dépôt applicatif, la configuration de déploiement Cloud Run, le schéma Firestore et les règles de sécurité, la documentation technique (README & DEPLOYMENT) et le transfert d\'exploitation commerciale.'
  }
];

/**
 * Validates that an external checkout/store link uses strictly HTTPS.
 * Returns null for empty or unsafe URLs (blocks javascript:, data:, http:).
 */
export function safeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Configuration boutique externe — ZÉRO frais fixes mensuels.
 * Collez simplement vos liens produits HTTPS (Gumroad, Payhip, Lemon Squeezy,
 * Shopify Starter, Flippa ou Acquire.com) ci-dessous.
 * Laissez vide pour utiliser uniquement le formulaire de commande / devis B2B intégré.
 */
export const EXTERNAL_STORE_CONFIG = {
  storePlatformLabel: 'Boutique Officielle', // ex: 'Gumroad', 'Payhip', 'Lemon Squeezy', 'Shopify'
  proUrl: '', // ex: 'https://votreboutique.gumroad.com/l/aethos-med-pro'
  enterpriseUrl: '', // ex: 'https://votreboutique.gumroad.com/l/aethos-med-chu'
  sourceLicenseUrl: '', // ex: 'https://payhip.com/b/aethos-med-source'
  siteAcquisitionUrl: '' // ex: 'https://flippa.com/...' ou 'https://acquire.com/...'
};

/**
 * Kit vendeur prêt à copier-coller pour publier AETHOS-Med sur une boutique
 * numérique ou une place de marché d'actifs SaaS (FR + EN).
 */
export const SELLER_LISTING_COPY = {
  titleFr: 'AETHOS-Med — Plateforme Clé en Main d\'Audit IA Éthique & Impartialité Clinique (React, TypeScript, Firebase)',
  titleEn: 'AETHOS-Med — Turnkey Clinical AI Fairness & Ethics Audit SaaS (React 19, TypeScript, Firebase, Gemini)',
  taglineFr:
    'Auditez les biais algorithmiques, générez des Model Cards EU AI Act / AMM et expliquez les décisions IA avec SHAP — 100 % RGPD (CSV local).',
  taglineEn:
    'Audit healthcare AI bias, export EU AI Act / WMA Model Cards, and explain predictions with SHAP — 100% browser-local privacy.',
  descriptionFr: `AETHOS-Med est une plateforme web complète et prête à commercialiser dédiée à la transparence, à l'impartialité et à la gouvernance éthique des algorithmes de décision clinique (alignée sur le Manuel d'Éthique Médicale de l'AMM, 3ᵉ édition).

Ce qui est inclus dans l'actif :
• 5 modèles cliniques de référence pré-chargés (1 200 dossiers synthétiques, incluant soins palliatifs)
• Moteur statistique complet : DIR, EOD, SPD, AOD, matrices de confusion et Audit Intersectionnel 2D
• Analyseur CSV / JSON externe 100 % local navigateur (zéro transfert patient) + Comparateur v1 vs v2
• Explicabilité SHAP locale/globale, simulateur contrefactuel & Notice patient PDF
• Export PDF Rapport complet, Model Card PDF (EU AI Act / AMM) et JSON structuré
• Connexion temps réel aux bases PubMed, Europe PMC et ClinicalTrials.gov
• Auditeur déontologique IA (proxy serveur sécurisé Gemini) avec gestion des quotas
• Architecture commerciale complète : Auth Firebase, Firestore RBAC, Console Admin, CGV/Mentions/RGPD
• Compatible boutique externe sans frais fixes (Gumroad, Payhip, Lemon Squeezy, Shopify) + Stripe optionnel`,
  descriptionEn: `AETHOS-Med is a turnkey SaaS web application built for ethical AI governance, bias auditing, and explainability in clinical decision systems (grounded in the World Medical Association's Medical Ethics Manual, 3rd ed.).

Included in the package:
• 5 pre-built clinical reference models (1,200 synthetic cases incl. palliative care cohort)
• Full fairness engine: DIR, EOD, SPD, AOD, confusion matrices & 2D Intersectional Bias Heatmap
• 100% client-side CSV / JSON bias detector (zero patient data upload) + v1 vs v2 Model Comparator
• Local/global SHAP explainability, counterfactual simulator & patient notice PDF export
• Structured PDF audit reports, EU AI Act / WMA Model Card PDF & JSON exports
• Live PubMed, Europe PMC & ClinicalTrials.gov research API integrations
• Secure server-side AI ethics auditor (Gemini proxy) with user quota enforcement
• Commercial-ready stack: Firebase Auth, hardened Firestore RBAC rules, Admin console, B2B legal templates
• Zero-fee external checkout links (Gumroad, Payhip, Lemon Squeezy, Shopify) + optional Stripe backend`,
  tags: 'AI ethics, healthcare SaaS, fairness audit, SHAP explainability, EU AI Act, React 19, TypeScript, Firebase, turnkey app, medical AI governance',
  recommendedPricing: [
    'Abonnement SaaS Pro : 79 € – 99 € / mois (ou 290 € licence annuelle équipe)',
    'Licence Source / Marque Blanche (Gumroad / Payhip) : 490 € – 4 900 € selon droits de revente',
    'Cession complète du site (Flippa / Acquire.com) : 2 500 € – 9 500 €+'
  ]
};

