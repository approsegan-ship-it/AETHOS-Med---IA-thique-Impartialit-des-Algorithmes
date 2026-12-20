# AETHOS-Med — Observatoire d'IA Éthique & Impartialité Clinique

> **Avertissement clinique et réglementaire :** AETHOS-Med est un outil de gouvernance statistique et d'audit éthique. Les indicateurs calculés à partir des données saisies par l'utilisateur et les analyses assistées par IA **ne constituent en aucun cas une validation médicale, un dispositif médical certifié (DM/SaMD) ni un avis clinique**.

## Présentation

**AETHOS-Med** permet aux comités d'éthique hospitaliers, équipes de recherche et responsables IA d'auditer la transparence et l'impartialité de leurs propres données cliniques ou algorithmiques selon le **Manuel d'Éthique Médicale de l'Association Médicale Mondiale (AMM, 3ᵉ édition)**, la Déclaration de Genève, la Déclaration d'Helsinki, la Déclaration de Venise et les directives de l'OMS.

## Parcours guidé en 3 étapes (zéro donnée fictive)

1. **Ajouter mes données (`DataInputModule`)** : Import **CSV, Excel (`.xlsx`) ou JSON**, modèle CSV vierge (en-têtes uniquement), Guide Utilisateur PDF, saisie manuelle ligne par ligne et édition en direct. Stockage **100 % local navigateur (`localStorage`)** — privé et sans frais serveur.
2. **Analyser les biais (`FairnessAuditModule`)** : Calibration interactive du seuil de décision, métriques d'équité réelles (`DIR`, `EOD`, `SPD`, `AOD`, exactitude), matrices de confusion (`VP/FP/VN/FN`), courbe de compromis SVG, matrice intersectionnelle 2D sur vos colonnes et comparateur réel **v1 vs v2** (CSV/Excel/JSON).
3. **Expliquer & exporter (`ExplainabilityXAIModule`)** : Position statistique exacte de chaque dossier (percentile, écart au seuil, écart à la moyenne du groupe), corrélations de Pearson sur vos colonnes numériques, notice d'information PDF, rapport complet PDF, **Model Card PDF / JSON (EU AI Act / AMM)** et export **Dossier complet `.ZIP`** (avec empreinte SHA-256).

## Outils complémentaires & pack vendeur
- **Boutique** : inclut le téléchargement direct du **Guide Utilisateur PDF**, de la **Brochure Produit PDF** et du **Modèle de Contrat de Licence PDF**.
- **Archive source propre** : lancez `npm run package:source` pour générer `dist-release/aethos-med-source-clean.zip` sans clés secrètes ni fichiers temporaires.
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
