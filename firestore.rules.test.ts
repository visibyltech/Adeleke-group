/**
 * Security Rules Verification Specification (Dirty Dozen Adversarial Suite)
 * Run with @firebase/rules-unit-testing against Firestore Emulator if local emulator is running.
 */
export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Privilege Escalation on Registration',
    collection: 'users',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'attacker', role: 'admin' },
  },
  {
    id: 2,
    name: 'Role Mutation on Profile Update',
    collection: 'users',
    expected: 'PERMISSION_DENIED',
    payload: { role: 'staff' },
  },
  {
    id: 3,
    name: 'Shadow Ghost Field Injection',
    collection: 'service_enquiries',
    expected: 'PERMISSION_DENIED',
    payload: { isApproved: true },
  },
  {
    id: 4,
    name: 'Cross-Tenant Invoice Read',
    collection: 'invoices',
    expected: 'PERMISSION_DENIED',
    payload: { targetUid: 'other_client_uid' },
  },
  {
    id: 5,
    name: 'Foundation Ledger Contamination in Commercial Invoices',
    collection: 'invoices',
    expected: 'PERMISSION_DENIED',
    payload: { orgId: 'streams_mercy' },
  },
  {
    id: 6,
    name: 'Commercial Ledger Contamination in Foundation Donations',
    collection: 'foundation_donations',
    expected: 'PERMISSION_DENIED',
    payload: { orgId: 'adeleke_co' },
  },
  {
    id: 7,
    name: 'Client Tampering with Invoice Amount on Payment',
    collection: 'invoices',
    expected: 'PERMISSION_DENIED',
    payload: { amount: 1, status: 'paid' },
  },
  {
    id: 8,
    name: 'ID Poisoning Attack',
    collection: 'bookings',
    expected: 'PERMISSION_DENIED',
    payload: { docId: '../invalid/id/' + 'a'.repeat(300) },
  },
  {
    id: 9,
    name: 'Spoofed Unverified Admin Email',
    collection: 'staff_members',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'usitakatelvin@gmail.com', email_verified: false },
  },
  {
    id: 10,
    name: 'Blanket Query Scraping on Enquiries',
    collection: 'service_enquiries',
    expected: 'PERMISSION_DENIED',
    payload: { queryScope: 'unscoped_list' },
  },
  {
    id: 11,
    name: 'Backdated Timestamp Injection',
    collection: 'bookings',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 12,
    name: 'Terminal State Reversal on Completed Project',
    collection: 'projects',
    expected: 'PERMISSION_DENIED',
    payload: { fromStatus: 'completed', toStatus: 'initiated' },
  },
] as const;
