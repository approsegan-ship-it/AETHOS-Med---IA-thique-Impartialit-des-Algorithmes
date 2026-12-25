export interface StorePlanConfig {
  id: 'simple' | 'pro' | 'license';
  badge?: string;
  priceFcfa: number;
  priceFormatted: string;
  audience: string;
  name: string;
  summary: string;
  features: string[];
  storeKey: 'simpleUrl' | 'proUrl' | 'licenseUrl';
}

export const COMMERCIAL_SELLER_INFO = {
  brandName: 'AETHOS-Med',
  storeName: 'NEXORA AI STORE',
  creatorName: 'Approse',
  country: 'Bénin',
  contactChannel: 'WhatsApp',
  whatsappNumber: '', // Ex: '+2290100000000' (à compléter avec votre numéro WhatsApp)
  whatsappUrl: '', // Ex: 'https://wa.me/2290100000000' (optionnel, généré automatiquement si whatsappNumber est rempli)
  contactEmail: 'approsegan@gmail.com',
  hostingProvider: 'Google Cloud Run / Google Firebase',
  lastUpdated: 'Décembre 2026'
};

export const STORE_PLANS: StorePlanConfig[] = [
  {
    id: 'simple',
    priceFcfa: 10000,
    priceFormatted: '10 000 FCFA',
    audience: 'Utilisation individuelle',
    name: 'Accès simple',
    summary: "La personne utilise l'application sur ses propres données.",
    storeKey: 'simpleUrl',
    features: [
      "Accès complet à l'application AETHOS-Med",
      'Import CSV, Excel (.xlsx), JSON et saisie manuelle',
      'Analyse des biais (DIR, EOD, SPD, AOD & matrice 2D)',
      'Stockage privé local dans le navigateur'
    ]
  },
  {
    id: 'pro',
    badge: 'Populaire',
    priceFcfa: 25000,
    priceFormatted: '25 000 FCFA',
    audience: 'Professionnels, chercheurs & équipes',
    name: 'Accès Pro',
    summary: 'Application + rapports PDF + guide + dossier ZIP complet.',
    storeKey: 'proUrl',
    features: [
      "Tout ce qui est inclus dans l'Accès simple",
      'Exports PDF (rapport d’audit, Model Card, notice)',
      'Guide utilisateur PDF complet',
      'Export Dossier complet .ZIP (avec empreinte SHA-256)'
    ]
  },
  {
    id: 'license',
    priceFcfa: 75000,
    priceFormatted: '75 000 FCFA',
    audience: 'Cliniques & revendeurs en marque blanche',
    name: 'Licence / code source',
    summary: 'Pour une clinique ou quelqu’un qui veut revendre avec son nom.',
    storeKey: 'licenseUrl',
    features: [
      'Code source complet propre (.ZIP sans clés secrètes)',
      'Droit d’utilisation pour clinique ou revente sous votre nom',
      'Modèle de contrat de licence & brochure commerciale PDF',
      'Guide technique de déploiement & documentation complète'
    ]
  }
];

export const WHITE_LABEL_OFFER = {
  title: 'Licence / Code source complet — Marque Blanche',
  subtitle:
    'Déployez AETHOS-Med pour votre clinique ou revendez-le sous votre propre nom via votre boutique.',
  indicativePrice: '75 000 FCFA',
  includedAssets: [
    'Code source complet React 19 + TypeScript + Tailwind v4 + Express Node.js',
    'Moteur statistique d’équité (DIR, EOD, SPD, AOD) & corrélations de Pearson',
    'Interface en 8 langues avec drapeaux & exports PDF / ZIP multilingues',
    'Base Cloud Firestore + règles de sécurité & documentation technique',
    'Vente gérée exclusivement sur NEXORA AI STORE (aucun paiement dans l’appli)'
  ]
};

export const COMMERCIAL_FAQ = [
  {
    q: 'Comment acheter ou activer un accès ?',
    a: 'Aucun paiement n’est effectué dans l’application. Toutes les ventes se font exclusivement dans la boutique NEXORA AI STORE ou par contact direct sur WhatsApp auprès de Approse (Bénin).'
  },
  {
    q: 'Mes données importées quittent-elles mon navigateur ?',
    a: 'Non. Vos fichiers CSV, Excel (.xlsx), JSON et vos saisies manuelles sont traités et conservés uniquement dans votre navigateur.'
  },
  {
    q: 'AETHOS-Med est-il un dispositif médical certifié ?',
    a: 'Non. AETHOS-Med est un outil de gouvernance statistique et d’audit éthique. Il ne remplace pas un avis clinique ni une certification médicale.'
  },
  {
    q: 'Que reçoit-on avec la Licence / code source à 75 000 FCFA ?',
    a: 'L’archive propre du code source complet, la documentation de mise en ligne, le contrat de licence type PDF, la brochure et les droits d’utilisation ou de revente sous votre nom.'
  }
];

/**
 * Validates that an external store/contact link uses strictly HTTPS.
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
 * Builds a WhatsApp link from configured whatsappUrl or whatsappNumber.
 */
export function buildWhatsAppLink(message?: string): string | null {
  const direct = safeExternalUrl(COMMERCIAL_SELLER_INFO.whatsappUrl);
  if (direct) {
    if (!message) return direct;
    const sep = direct.includes('?') ? '&' : '?';
    return `${direct}${sep}text=${encodeURIComponent(message)}`;
  }
  const digits = COMMERCIAL_SELLER_INFO.whatsappNumber.replace(/[^\d]/g, '');
  if (digits.length < 6) return null;
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Configuration exclusive NEXORA AI STORE — aucun paiement dans l'application.
 * Renseignez vos liens produits HTTPS NEXORA AI STORE ci-dessous.
 */
export const EXTERNAL_STORE_CONFIG = {
  storePlatformLabel: 'NEXORA AI STORE',
  storeHomeUrl: '', // Ex: 'https://nexora-ai-store.example.com'
  simpleUrl: '', // Lien produit Accès simple (10 000 FCFA)
  proUrl: '', // Lien produit Accès Pro (25 000 FCFA)
  licenseUrl: '' // Lien produit Licence / code source (75 000 FCFA)
};

/**
 * Kit vendeur NEXORA AI STORE prêt à copier-coller (FR + EN).
 */
export const SELLER_LISTING_COPY = {
  titleFr: 'AETHOS-Med — Outil d’Audit IA Éthique & Impartialité Clinique | NEXORA AI STORE',
  titleEn: 'AETHOS-Med — Clinical AI Fairness & Ethics Audit Platform | NEXORA AI STORE',
  taglineFr:
    'Auditez vos propres données (CSV, Excel, JSON ou manuel) en 3 étapes, en 8 langues, avec rapports PDF et dossier ZIP — 100 % local.',
  taglineEn:
    'Audit your own data (CSV, Excel, JSON or manual) in 3 steps, in 8 languages, with PDF & ZIP exports — 100% browser-local.',
  descriptionFr: `AETHOS-Med — Distribué exclusivement par NEXORA AI STORE (Approse, Bénin).

Zéro score inventé : tout est calculé sur vos propres données.
• 3 offres simples : Accès simple (10 000 FCFA), Accès Pro (25 000 FCFA), Licence / code source (75 000 FCFA)
• Parcours guidé en 3 étapes : Ajouter mes données → Analyser les biais → Expliquer & exporter
• Import CSV, Excel (.xlsx), JSON & saisie manuelle directe (100 % local navigateur)
• 8 langues intégrées avec drapeaux : Français, Anglais, Espagnol, Portugais, Arabe, Allemand, Italien, Chinois
• Rapports PDF traduits, Model Card PDF/JSON, Notice individuelle & Dossier complet .ZIP
• Contact & commandes : WhatsApp — NEXORA AI STORE`,
  descriptionEn: `AETHOS-Med — Distributed exclusively by NEXORA AI STORE (Approse, Benin).

Zero fake scores: every metric is computed from your own data.
• 3 clear offers: Simple Access (10,000 FCFA), Pro Access (25,000 FCFA), License / Source Code (75,000 FCFA)
• Guided 3-step workflow: Add my data → Analyze bias → Explain & export
• CSV, Excel (.xlsx), JSON import & direct manual entry (100% browser-local)
• 8 languages with flags: French, English, Spanish, Portuguese, Arabic, German, Italian, Chinese
• Translated PDF reports, Model Card PDF/JSON, individual notice & complete .ZIP bundle
• Contact & orders: WhatsApp — NEXORA AI STORE`,
  tags: 'NEXORA AI STORE, Approse, Benin, AI ethics, fairness audit, bias detection, CSV, Excel, EU AI Act, React, TypeScript',
  recommendedPricing: [
    'Accès simple : 10 000 FCFA',
    'Accès Pro (appli + PDF + guide + ZIP complet) : 25 000 FCFA',
    'Licence / code source (clinique ou revente sous votre nom) : 75 000 FCFA'
  ]
};
