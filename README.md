# AETHOS-Med — Observatoire d'IA Éthique & Impartialité Clinique

> **Avertissement clinique et réglementaire :** AETHOS-Med est une plateforme expérimentale d'audit statistique, d'explicabilité et de gouvernance déontologique. Les scores calculés, cohortes synthétiques de référence et analyses assistées par IA **ne constituent en aucun cas une validation médicale, un dispositif médical certifié (DM/SaMD) ni un avis clinique**.

## Présentation

**AETHOS-Med** permet aux comités d'éthique hospitaliers, équipes de recherche et responsables IA d'auditer la transparence et l'impartialité d'algorithmes d'aide à la décision clinique selon le **Manuel d'Éthique Médicale de l'Association Médicale Mondiale (AMM, 3ᵉ édition)**, la Déclaration de Genève, la Déclaration d'Helsinki, la Déclaration de Venise et les directives de l'OMS.

## Modules principaux

1. **Synthèse exécutive (`DashboardModule`)** : Vue comparative inter-modèles des 5 algorithmes de référence (Soins Intensifs, Sepsis, Oncologie, SSR/Réadaptation, Soins Palliatifs) sur 1 200 dossiers synthétiques, graphique SVG du *Disparate Impact Ratio* (zone cible `0.80–1.25`) et matrice de conformité.
2. **Audit d'Impartialité & Détecteur de Biais CSV/JSON (`FairnessAuditModule`)** :
   - Calibration interactive du seuil de décision (`0.20` à `0.80`), bascule Brut vs. Débiaisé, matrices de confusion (`VP/FP/VN/FN`) et courbe de compromis Seuil / DIR / Exactitude.
   - Analyseur de jeux de données externes `.csv` / `.json` exécuté **100 % côté navigateur** (aucun transfert serveur de données patients, conformité RGPD).
   - Export PDF et archivage Firestore horodaté.
3. **Explicabilité SHAP & Contrefactuels (`ExplainabilityXAIModule`)** : Navigation sur l'ensemble des cohortes (240 patients par modèle), décomposition SHAP locale et globale, simulateur contrefactuel spécifique à chaque modèle et notice d'information patient exportable en PDF.
4. **Référentiel AMM (`AmmFrameworkModule`)** : 4 piliers du Principalisme biomédical, méthode de décision éthique en 6 étapes de l'AMM et checklist d'audit déontologique.
5. **Études de Cas Cliniques (`CaseStudiesModule`)** : Scénarios documentés de biais algorithmiques et résolutions conformes à l'éthique médicale.
6. **Veille Scientifique Temps Réel (`ScienceLiteratureModule`)** : Interrogation en direct des API publiques **Europe PMC**, **NCBI PubMed** et **ClinicalTrials.gov v2** (aucune donnée simulée en cas d'indisponibilité réseau).
7. **Auditeur Éthique IA Gemini (`GeminiEthicalAuditor`)** : Évaluation déontologique structurée par schéma JSON via proxy serveur sécurisé (`/api/audit-gemini`), avec contrôle de quota et authentification Firebase Bearer.
8. **Offres, Comptes & Administration (`SubscriptionModule`, `AdminDashboardModule`)** : Authentification Google Firebase Auth, gestion des plans (`Free`, `Pro`, `Enterprise`), demandes de mise à niveau et console d'administration dédiée.

## Architecture de Sécurité

- **Zéro secret côté navigateur** : `GEMINI_API_KEY` et `NCBI_API_KEY` restent exclusivement dans l'environnement Node.js (`server.ts`).
- **Durcissement HTTP** : En-têtes `helmet`, `trust proxy`, limitation de débit (`express-rate-limit` : 80 req/min API générale, 15 req/min `/api/audit-gemini`), sanitisation stricte des entrées et gestion centralisée des erreurs sans fuite de pile.
- **Vérification JWT Firebase côté serveur** : Validation cryptographique des jetons `Authorization: Bearer <idToken>` via JWKS Google (`jose`) sur `/api/audit-gemini`.
- **Règles Firestore strictes (`firestore.rules`)** : Principe du moindre privilège, isolation PII sur `/users`, contrôle des champs immuables, validation des types et longueurs, vérifié via `@firebase/eslint-plugin-security-rules`.

## Démarrage Rapide (Développement)

```bash
npm install
cp .env.example .env
# Renseignez GEMINI_API_KEY dans .env
npm run dev
```

Le serveur démarre sur `http://localhost:3000`.
