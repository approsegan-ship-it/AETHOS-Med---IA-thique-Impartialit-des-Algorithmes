/**
 * Suite de vérification conceptuelle / structurelle des règles Firestore (Dirty Dozen)
 * Exécutable avec @firebase/rules-unit-testing si un émulateur Firestore est lancé.
 */
export const DIRTY_DOZEN_CASES = [
  {
    name: '1. Shadow Field Injection on /users',
    collection: 'users',
    operation: 'create',
    payload: { uid: 'u1', email: 'u1@test.org', isSuperUser: true },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '2. Self-Role Escalation on /users create',
    collection: 'users',
    operation: 'create',
    payload: { uid: 'u1', role: 'admin', plan: 'enterprise', aiQuotaLimit: 9999 },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '3. Self-Plan Escalation on /users update',
    collection: 'users',
    operation: 'update',
    payload: { plan: 'pro', aiQuotaLimit: 50 },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '4. Unverified Email Admin Spoof',
    collection: 'admins',
    operation: 'create',
    auth: { email: 'approsegan@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '5. Cross-User PII Read',
    collection: 'users/otherUid',
    operation: 'get',
    auth: { uid: 'attackerUid' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '6. Unbounded String Resource Poisoning',
    collection: 'auditLogs',
    operation: 'create',
    payload: { summaryText: 'A'.repeat(5000) },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '7. Invalid Document ID Poisoning',
    collection: 'auditLogs',
    docId: 'bad$id/path',
    operation: 'create',
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '8. Forged ownerId in auditLogs',
    collection: 'auditLogs',
    operation: 'create',
    payload: { ownerId: 'victimUid' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '9. Client Timestamp Tampering',
    collection: 'auditLogs',
    operation: 'create',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '10. Terminal State Bypass on upgradeRequests',
    collection: 'upgradeRequests',
    operation: 'update',
    existingStatus: 'rejected',
    payload: { status: 'approved' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '11. Unauthenticated Write',
    collection: 'upgradeRequests',
    operation: 'create',
    auth: null,
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '12. Blanket List Scraping by regular user',
    collection: 'users',
    operation: 'list',
    auth: { uid: 'regularUser' },
    expected: 'PERMISSION_DENIED'
  },
  {
    name: '13. Commercial Inquiry Status & AdminNotes Spoofing',
    collection: 'commercialInquiries',
    operation: 'create',
    payload: { status: 'qualified', adminNotes: 'Approved internally' },
    expected: 'PERMISSION_DENIED'
  }
];
