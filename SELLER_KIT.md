# Kit Vendeur — NEXORA AI STORE (AETHOS-Med)

Boutique : **NEXORA AI STORE**  
Créateur : **Approse**  
Pays : **Bénin**  
Contact : **WhatsApp**

---

## 1. Grille de prix (en FCFA)

| Offre | Prix | Inclus |
| :--- | :--- | :--- |
| **Accès simple** | **10 000 FCFA** | Utilisation complète de l'application |
| **Accès Pro** | **25 000 FCFA** | Application + rapports PDF + guide + dossier ZIP complet |
| **Licence / code source** | **75 000 FCFA** | Pour une clinique ou quelqu'un qui veut revendre avec son nom |

> **Important :** Aucun paiement n'est effectué dans l'application. Toutes les ventes se font exclusivement dans la boutique **NEXORA AI STORE** ou via **WhatsApp**.

---

## 2. Configurer votre numéro WhatsApp et vos liens NEXORA AI STORE

Ouvrez `src/config/commercialConfig.ts` :
- Renseignez `whatsappNumber` (ex. `'+2290100000000'`) ou `whatsappUrl` (`'https://wa.me/...'`).
- Renseignez éventuellement vos liens produits HTTPS dans `EXTERNAL_STORE_CONFIG` (`simpleUrl`, `proUrl`, `licenseUrl`).

---

## 3. Fonctionnalités incluses

- **8 langues avec drapeaux** (bouton en haut de l'écran, choix mémorisé dans le navigateur) : Français (défaut), Anglais, Espagnol, Portugais, Arabe (RTL), Allemand, Italien, Chinois.
- **Zéro donnée fictive** : tout est calculé sur les données réelles de l'utilisateur (import CSV, Excel `.xlsx`, JSON ou saisie manuelle).
- **100 % privé local navigateur** : aucune donnée sensible envoyée sur un serveur.
- **Exports traduits** : Rapport PDF, Model Card PDF/JSON, Notice individuelle PDF, Guide Utilisateur PDF, Brochure Commerciale PDF, Contrat de Licence PDF et Dossier complet `.ZIP`.
- **Archive propre du code source** : lancez `npm run package:source` pour générer `dist-release/aethos-med-source-clean.zip` sans clés secrètes.
