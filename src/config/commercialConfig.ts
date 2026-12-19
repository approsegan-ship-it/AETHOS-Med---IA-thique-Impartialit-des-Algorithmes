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
