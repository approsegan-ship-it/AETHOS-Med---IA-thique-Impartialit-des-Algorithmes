# Kit Vendeur — AETHOS-Med (Boutiques Numériques & Revente sans Frais Fixes)

Ce guide regroupe tout ce qu'il faut pour mettre en vente **AETHOS-Med** immédiatement sur une boutique numérique ou une marketplace d'actifs SaaS **sans abonnement ni frais mensuels fixes**.

---

## 1. Où vendre avec 0 € / mois de frais fixes ?

| Plateforme | Idéal pour | Frais fixes mensuels | Commission |
| :--- | :--- | :--- | :--- |
| **Gumroad** | Licences logicielles, code source ZIP, accès Pro | **0 €** | Commission uniquement sur vente réalisée |
| **Payhip** | Produits numériques (FR/EN), TVA gérée | **0 €** (offre Free) | 5 % par vente réalisée |
| **Lemon Squeezy** | Licences SaaS internationales (Merchant of Record) | **0 €** | Commission par vente réalisée |
| **Flippa / Acquire.com** | Cession complète du site / actif SaaS clé en main | Variable selon l'option | Commission à la cession |
| **Formulaire B2B intégré** | Devis CHU, marque blanche, vente directe | **0 €** | 0 % (virement / facture directe) |

---

## 2. Connecter vos liens boutique dans AETHOS-Med (2 minutes)

Ouvrez le fichier **`src/config/commercialConfig.ts`** et remplissez l'objet `EXTERNAL_STORE_CONFIG` avec vos liens produits **`https://`** :

```ts
export const EXTERNAL_STORE_CONFIG = {
  storePlatformLabel: 'Gumroad', // ou 'Payhip', 'Lemon Squeezy', 'Shopify'
  proUrl: 'https://votreboutique.gumroad.com/l/aethos-med-pro',
  enterpriseUrl: 'https://votreboutique.gumroad.com/l/aethos-med-chu',
  sourceLicenseUrl: 'https://payhip.com/b/aethos-med-source',
  siteAcquisitionUrl: 'https://flippa.com/...'
};
```

- Dès qu'un lien `https://` valide est renseigné, le bouton **« Acheter sur ... »** apparaît automatiquement sur l'onglet **Boutique**.
- Aucune clé API Stripe ni service email payant n'est obligatoire.

---

## 3. Fiche Produit Prête à Copier (Français)

**Titre :**
> AETHOS-Med — Plateforme Clé en Main d'Audit IA Éthique & Impartialité Clinique (React, TypeScript, Firebase)

**Accroche courte :**
> Auditez les biais algorithmiques, générez des Model Cards EU AI Act / AMM et expliquez les décisions IA avec SHAP — 100 % RGPD (CSV local).

**Description complète :**
AETHOS-Med est une plateforme web complète et prête à commercialiser dédiée à la transparence, à l'impartialité et à la gouvernance éthique des algorithmes de décision clinique (alignée sur le *Manuel d'Éthique Médicale* de l'AMM, 3ᵉ édition).

Ce qui est inclus dans l'actif :
- 5 modèles cliniques de référence pré-chargés (1 200 dossiers synthétiques, incluant soins palliatifs)
- Moteur statistique complet : DIR, EOD, SPD, AOD, matrices de confusion et **Audit Intersectionnel 2D**
- Analyseur **CSV / JSON externe 100 % local navigateur** (zéro transfert patient) + **Comparateur v1 vs v2**
- Explicabilité **SHAP** locale/globale, simulateur contrefactuel & Notice patient PDF
- Export **Rapport PDF complet**, **Model Card PDF (EU AI Act / AMM)** et **JSON structuré**
- Connexion temps réel aux bases **PubMed**, **Europe PMC** et **ClinicalTrials.gov**
- Auditeur déontologique IA (proxy serveur sécurisé Gemini) avec gestion des quotas
- Architecture commerciale complète : Auth Firebase, Firestore RBAC, Console Admin, Mentions / CGV / RGPD
- Compatible boutique externe sans frais fixes (Gumroad, Payhip, Lemon Squeezy, Shopify) + Stripe optionnel

---

## 4. Listing Copy (English — International Marketplaces)

**Title:**
> AETHOS-Med — Turnkey Clinical AI Fairness & Ethics Audit SaaS (React 19, TypeScript, Firebase, Gemini)

**Tagline:**
> Audit healthcare AI bias, export EU AI Act / WMA Model Cards, and explain predictions with SHAP — 100% browser-local privacy.

**Description:**
AETHOS-Med is a turnkey SaaS web application built for ethical AI governance, bias auditing, and explainability in clinical decision systems (grounded in the World Medical Association's *Medical Ethics Manual*, 3rd ed.).

What's included:
- 5 pre-built clinical reference models (1,200 synthetic cases incl. palliative care cohort)
- Full fairness engine: DIR, EOD, SPD, AOD, confusion matrices & **2D Intersectional Bias Heatmap**
- **100% client-side CSV / JSON bias detector** (zero patient data upload) + **v1 vs v2 Model Comparator**
- Local/global **SHAP** explainability, counterfactual simulator & patient notice PDF export
- Structured **PDF audit reports**, **EU AI Act / WMA Model Card PDF** & **JSON** exports
- Live **PubMed**, **Europe PMC** & **ClinicalTrials.gov** research API integrations
- Secure server-side AI ethics auditor (Gemini proxy) with user quota enforcement
- Commercial-ready stack: Firebase Auth, hardened Firestore RBAC rules, Admin console, B2B legal templates
- Zero-fee external checkout links (Gumroad, Payhip, Lemon Squeezy, Shopify) + optional Stripe backend

**Tags / Keywords:**
`AI ethics, healthcare SaaS, fairness audit, SHAP explainability, EU AI Act, React 19, TypeScript, Firebase, turnkey app, medical AI governance`

---

## 5. Grille Tarifaire Recommandée

- **Abonnement SaaS Pro** : 79 € – 99 € HT / mois (ou 290 € / an)
- **Licence Source / Marque Blanche** (Gumroad / Payhip) : 490 € – 4 900 € selon droits d'exploitation/revente
- **Cession complète du site** (Flippa / Acquire.com) : 2 500 € – 9 500 €+ selon audience et personnalisation

---

## 6. Visuels Prêts à l'Emploi & Checklist de Remise à l'Acheteur

**Images haute résolution incluses dans le dépôt :**
- Couverture boutique (16:9) : `src/assets/images/aethos_store_cover_1797715554766.jpg` (et `/public/og-cover.jpg` pour les aperçus réseaux sociaux)
- Image Hero éditoriale (16:9) : `src/assets/images/hero_clinical_ethics_1797715554514.jpg`

**Captures d'écran recommandées pour la fiche produit :**
1. Page d'Accueil vitrine + simulateur Avant/Après interactif
2. Matrice d'Audit Intersectionnel (2D) + Comparateur v1 vs v2
3. Explicabilité SHAP & Notice Patient PDF
4. Model Card PDF (EU AI Act / AMM) ouverte
5. Console Boutique & Administration RBAC

**Checklist avant publication / remise :**
- [ ] Remplacer les champs entre crochets (`[Votre Raison Sociale]`, `[SIRET]`, `[Adresse]`) dans `src/config/commercialConfig.ts` (`COMMERCIAL_SELLER_INFO`).
- [ ] Coller vos liens produits `https://` dans `EXTERNAL_STORE_CONFIG`.
- [ ] Vérifier qu'aucune clé API secrète (`GEMINI_API_KEY`, `STRIPE_SECRET_KEY`) n'est incluse dans l'archive ZIP livrée à l'acheteur (fournir uniquement `.env.example`).
- [ ] Joindre `README.md`, `DEPLOYMENT.md`, `SELLER_KIT.md` et `firestore.rules`.
- [ ] Maintenir l'avertissement explicite : **outil expérimental de gouvernance et de recherche, non validé comme dispositif médical**.
