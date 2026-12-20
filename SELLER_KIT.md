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
> Auditez vos propres données CSV/JSON ou saisies manuelles en 3 étapes, détectez les biais statistiques et exportez vos Model Cards EU AI Act / AMM — 100 % local navigateur.

**Description complète :**
AETHOS-Med est une plateforme web complète et prête à commercialiser dédiée à la transparence, à l'impartialité et à la gouvernance éthique des algorithmes de décision clinique (alignée sur le *Manuel d'Éthique Médicale* de l'AMM, 3ᵉ édition). Zéro score inventé : tout est calculé sur les données réelles saisies ou importées par l'utilisateur.

Ce qui est inclus dans l'actif :
- Parcours guidé simple en 3 étapes : **Ajouter mes données** → **Analyser les biais** → **Expliquer & exporter**
- Import **CSV / JSON** illimité + **saisie manuelle directe** ligne par ligne (**100 % local navigateur**, zéro transfert patient, zéro frais serveur)
- Moteur statistique complet : DIR, EOD, SPD, AOD, matrices de confusion, **Audit Intersectionnel 2D** & **Comparateur v1 vs v2**
- Explications statistiques exactes (percentiles, écart au seuil, corrélations de Pearson) & Notice patient PDF
- Export **Rapport PDF complet**, **Model Card PDF (EU AI Act / AMM)**, **CSV** et **JSON structuré**
- Connexion temps réel aux bases **PubMed**, **Europe PMC** et **ClinicalTrials.gov**
- Auditeur déontologique IA (proxy serveur sécurisé Gemini) avec pré-remplissage depuis les données locales
- Architecture commerciale complète : Auth Firebase, Firestore RBAC, Console Admin, Mentions / CGV / RGPD
- Compatible boutique externe sans frais fixes (Gumroad, Payhip, Lemon Squeezy, Shopify) + Stripe optionnel

---

## 4. Listing Copy (English — International Marketplaces)

**Title:**
> AETHOS-Med — Turnkey Clinical AI Fairness & Ethics Audit SaaS (React 19, TypeScript, Firebase, Gemini)

**Tagline:**
> Audit your own CSV/JSON or manual datasets in 3 guided steps, detect statistical bias, and export EU AI Act / WMA Model Cards — 100% browser-local privacy.

**Description:**
AETHOS-Med is a turnkey SaaS web application built for ethical AI governance, bias auditing, and explainability in clinical decision systems (grounded in the World Medical Association's *Medical Ethics Manual*, 3rd ed.). Zero fake scores: every metric is computed live on the user's own data.

What's included:
- Simple 3-step guided workflow: **Add my data** → **Analyze bias** → **Explain & export**
- Unlimited **CSV / JSON import** + **direct manual row-by-row entry** (**100% browser-local**, zero patient data upload, zero extra fees)
- Full fairness engine: DIR, EOD, SPD, AOD, confusion matrices, **2D Intersectional Bias Heatmap** & **v1 vs v2 Comparator**
- Exact statistical explanations (percentiles, threshold distance, Pearson correlations) & patient notice PDF export
- Structured **PDF audit reports**, **EU AI Act / WMA Model Card PDF**, **CSV** & **JSON** exports
- Live **PubMed**, **Europe PMC** & **ClinicalTrials.gov** research API integrations
- Secure server-side AI ethics auditor (Gemini proxy) with optional pre-fill from local user data
- Commercial-ready stack: Firebase Auth, hardened Firestore RBAC rules, Admin console, B2B legal templates
- Zero-fee external checkout links (Gumroad, Payhip, Lemon Squeezy, Shopify) + optional Stripe backend

**Tags / Keywords:**
`AI ethics, healthcare SaaS, fairness audit, bias detection, CSV audit, EU AI Act, React 19, TypeScript, Firebase, turnkey app, medical AI governance`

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
1. Page d'Accueil vitrine & parcours guidé en 3 étapes
2. Étape 1 : Import CSV/JSON + saisie manuelle directe locale
3. Étape 2 : Analyse des biais (DIR/EOD/SPD/AOD, Matrice 2D & Comparateur v1 vs v2)
4. Étape 3 : Explications statistiques, corrélations de Pearson & Model Card PDF (EU AI Act / AMM)
5. Console Boutique & Administration RBAC

**Checklist avant publication / remise :**
- [ ] Remplacer les champs entre crochets (`[Votre Raison Sociale]`, `[SIRET]`, `[Adresse]`) dans `src/config/commercialConfig.ts` (`COMMERCIAL_SELLER_INFO`).
- [ ] Coller vos liens produits `https://` dans `EXTERNAL_STORE_CONFIG`.
- [ ] Exécuter **`npm run package:source`** pour générer l'archive propre `dist-release/aethos-med-source-clean.zip` (exclut automatiquement `node_modules`, `dist`, `.git` et tout fichier `.env` secret ; conserve uniquement `.env.example`).
- [ ] Télécharger depuis l'onglet **Boutique** le **Guide Utilisateur PDF**, la **Brochure Produit PDF** et le **Modèle de Contrat de Licence PDF** (à compléter et joindre à votre fiche boutique).
- [ ] Maintenir l'avertissement explicite : **outil expérimental de gouvernance et de recherche, non validé comme dispositif médical**.
