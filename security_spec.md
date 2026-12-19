# Spécification de Sécurité Firestore — AETHOS-Med

## 1. Invariants de Données
1. **Isolation PII (`/users/{userId}`)** : Aucun utilisateur ne peut lire le profil ou l'email d'un autre utilisateur ; seuls le propriétaire (`uid == userId`) et un administrateur peuvent lire le profil.
2. **Anti-Escalade RBAC** : Un utilisateur standard ne peut jamais s'attribuer `role: "admin"`, un forfait `pro`/`enterprise`, ni augmenter son propre `aiQuotaLimit`.
3. **Verrouillage d'État Terminal (`/upgradeRequests/{requestId}`)** : Une demande d'abonnement passée à `approved` ou `rejected` ne peut plus être modifiée par l'utilisateur demandeur.
4. **Intégrité d'Identité (`/auditLogs/{auditId}`, `/upgradeRequests/{requestId}`)** : `ownerId` doit correspondre exactement à `request.auth.uid` à la création et reste immuable.
5. **Horodatage Serveur Strict** : Tous les champs `createdAt` et `updatedAt` doivent valoir `request.time`.
6. **Requêtes `list` Sécurisées sans Lookup O(n)** : Les règles `allow list` évaluent uniquement `resource.data.ownerId == request.auth.uid` ou `isBootstrappedAdmin()` (aucun `get()`/`exists()` dans `list`).
7. **Intégrité des Leads & Demandes Commerciales (`/commercialInquiries/{inquiryId}`)** : Création restreinte aux utilisateurs vérifiés avec `status == 'new'`, `adminNotes == ''`, et mise à jour de statut exclusivement réservée aux administrateurs.

## 2. Les "Dirty Dozen" Payloads Adversariaux
1. **Shadow Field Injection** : Création d'un utilisateur avec champ fantôme `isSuperUser: true` -> Rejeté (`hasOnly`).
2. **Self-Role Escalation (Create)** : Création de `/users/{uid}` avec `role: "admin"` par un non-admin -> Rejeté.
3. **Self-Plan Escalation (Update)** : Mise à jour de `/users/{uid}` modifiant `plan: "enterprise"` ou `aiQuotaLimit: 9999` -> Rejeté (`affectedKeys().hasOnly(...)`).
4. **Email Spoofing Admin** : Utilisateur avec email `approsegan@gmail.com` mais `email_verified: false` tentant une action admin -> Rejeté.
5. **Cross-User PII Read** : Utilisateur A tentant `get(/users/userB)` -> Rejeté.
6. **Unbounded String / Resource Poisoning** : Injection d'une chaîne de 10 000 caractères dans `organization` ou `summaryText` -> Rejeté (`size() <= max`).
7. **Invalid Document ID Poisoning** : Création d'un document avec ID `../../admin$bad` -> Rejeté (`isValidId()`).
8. **Forged OwnerId** : Création d'un `auditLog` avec `ownerId: "victimUid"` -> Rejeté (`ownerId == request.auth.uid`).
9. **Client Timestamp Tampering** : Envoi d'un `createdAt` antidaté côté client au lieu de `request.time` -> Rejeté.
10. **Terminal State Bypass** : Utilisateur modifiant son `upgradeRequest` déjà `rejected` vers `pending` ou `approved` -> Rejeté.
11. **Unauthenticated Write** : Toute écriture avec `request.auth == null` -> Rejeté.
12. **Blanket List Scraping** : Requête `list` sur `/auditLogs` sans filtre propriétaire par un non-admin -> Rejeté.
13. **Commercial Lead Status Spoofing** : Utilisateur créant ou modifiant `/commercialInquiries/{id}` avec `status: "qualified"` ou modifiant `adminNotes` -> Rejeté.
