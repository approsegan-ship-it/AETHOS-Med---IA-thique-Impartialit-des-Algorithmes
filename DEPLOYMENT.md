# Guide de Déploiement Public — AETHOS-Med

Ce document décrit les étapes nécessaires pour déployer **AETHOS-Med** en environnement de production sécurisé (Google Cloud Run, serveur Node.js/VPS ou conteneur Docker).

## 1. Prérequis

- Node.js **>= 20 LTS**
- Un projet Firebase avec **Authentication (Google Sign-In)** et **Cloud Firestore** activés
- Une clé API serveur **Google Gemini** (`GEMINI_API_KEY`)
- Optionnel : une clé **NCBI E-utilities** (`NCBI_API_KEY`) pour lever la limite de requêtes PubMed (3 req/s -> 10 req/s)

## 2. Variables d'Environnement de Production

Configurez les variables suivantes dans votre gestionnaire de secrets (Cloud Run Secrets, variables d'environnement hébergeur, etc.) :

| Variable | Obligatoire | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | Oui | Définir à `production` pour servir les fichiers statiques `dist/` |
| `PORT` | Non | Port HTTP du serveur Express (défaut : `3000`, Cloud Run injecte `8080`) |
| `GEMINI_API_KEY` | Oui | Clé secrète Google Gemini (serveur uniquement) |
| `APP_URL` | Recommandé | URL publique HTTPS finale de votre instance |
| `RATE_LIMIT_MAX` | Non | Limite globale `/api/*` par IP et par minute (défaut : `80`) |
| `FIREBASE_PROJECT_ID` | Optionnel | Surcharge l'ID projet de `firebase-applet-config.json` |
| `NCBI_API_KEY` | Optionnel | Clé API PubMed NCBI |
| `STRIPE_SECRET_KEY` | Optionnel | Clé secrète Stripe (`sk_live_...` ou `sk_test_...`) pour activer le paiement en ligne |
| `STRIPE_PRICE_ID_PRO_MONTHLY` / `_ANNUAL` | Optionnel | Identifiants de prix Stripe (`price_...`) pour le plan Pro |
| `STRIPE_PRICE_ID_ENTERPRISE_MONTHLY` / `_ANNUAL` | Optionnel | Identifiants de prix Stripe (`price_...`) pour le plan Institution |
| `STRIPE_PRICE_ID_WHITE_LABEL` | Optionnel | Identifiant de prix Stripe (`price_...`) pour la licence source Marque Blanche |

## 3. Vérification & Compilation Production

Exécutez les vérifications avant toute mise en ligne :

```bash
# 1. Vérification TypeScript stricte
npm run lint

# 2. Audit statique des règles de sécurité Firestore
npx eslint firestore.rules

# 3. Compilation du bundle frontend optimisé dans dist/
npm run build

# 4. Lancement en mode production
NODE_ENV=production npm start
```

En mode `NODE_ENV=production`, `server.ts` sert automatiquement l'interface compilée depuis `dist/` et expose :
- `GET /api/health` (état du serveur, présence des clés Gemini, Firebase et Stripe)
- `GET /api/billing/status` (état de configuration Stripe sans exposition de clé secrète)
- `POST /api/billing/create-checkout-session` (création de session Stripe Checkout authentifiée)
- `POST /api/audit-gemini` (proxy Gemini authentifié + limitation 15 req/min)
- `GET /api/literature/europepmc`
- `GET /api/literature/pubmed`
- `GET /api/trials`

## 4. Déploiement Firebase (Auth & Firestore)

1. Vérifiez attentivement le fichier `firestore.rules` avant toute diffusion publique.
2. Assurez-vous que votre domaine de production est ajouté dans **Firebase Console → Authentication → Settings → Authorized domains** afin que la connexion Google (`signInWithPopup`) fonctionne.
3. Déployez les règles Firestore si nécessaire :

```bash
firebase deploy --only firestore:rules
```

## 5. Déploiement sur Google Cloud Run (Recommandé)

```bash
gcloud run deploy aethos-med \
  --source . \
  --platform managed \
  --region europe-west1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

## 6. Liste de Contrôle Pré-Production & Commercialisation

- [ ] Coordonnées légales (SIRET, raison sociale, siège) complétées dans `src/config/commercialConfig.ts`.
- [ ] `GEMINI_API_KEY` (et `STRIPE_SECRET_KEY` si paiement carte activé) configurées uniquement dans les secrets serveur (absentes de `src/`).
- [ ] `GET /api/health` retourne `"status": "ok"`, `"geminiConfigured": true`, `"firebaseConfigured": true`.
- [ ] Domaine de production autorisé dans Firebase Auth.
- [ ] Règles `firestore.rules` relues et validées par votre équipe sécurité.
- [ ] Mention de non-validation clinique visible dans l'application et dans les rapports PDF générés.
