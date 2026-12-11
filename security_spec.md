# Security Specification & Threat Model

## 1. Data Invariants
1. **Identity Integrity**: Authenticated users may only create or read records scoped to `request.auth.uid`, unless verified as active staff or admin (`usitakatelvin@gmail.com` with `email_verified == true` or active `staff_members/{uid}` document).
2. **No Self-Escalation**: Users creating their profile in `/users/{uid}` MUST set `role == 'client'` and CANNOT modify `role` on update. Only `isAdmin()` may modify roles or manage `/staff_members/{staffId}`.
3. **Commercial vs. Foundation Ledger Separation**:
   - `/invoices` and `/commercial_payments` ONLY accept `orgId in ['adeleke_co', 'advance_mc']`.
   - `/foundation_donations`, `/foundation_volunteers`, and `/foundation_outreach` ONLY accept `orgId == 'streams_mercy'`.
4. **Temporal & Key Integrity**: Every create validates `createdAt == request.time`, `updatedAt == request.time`, strict `hasAll` + `hasOnly` key allowlists, and `isValidId()` path validation.
5. **PII Isolation**: All collections holding emails, phone numbers, or client records forbid unauthenticated `get`/`list` and forbid non-owner `get`/`list`.

## 2. Dirty Dozen Adversarial Payloads
1. **Privilege Escalation on Registration**: Creating `/users/{uid}` with `role: 'admin'`. -> `PERMISSION_DENIED`
2. **Role Mutation on Profile Update**: Updating `/users/{uid}` changing `role` from `'client'` to `'staff'`. -> `PERMISSION_DENIED`
3. **Shadow Ghost Field Injection**: Creating `/service_enquiries/{id}` with extra field `isApproved: true`. -> `PERMISSION_DENIED`
4. **Cross-Tenant Invoice Read**: Client A attempting `get` or `list` on `/invoices` belonging to Client B. -> `PERMISSION_DENIED`
5. **Foundation Ledger Contamination**: Creating `/invoices/{id}` with `orgId: 'streams_mercy'`. -> `PERMISSION_DENIED`
6. **Commercial Ledger Contamination**: Creating `/foundation_donations/{id}` with `orgId: 'adeleke_co'`. -> `PERMISSION_DENIED`
7. **Client Self-Marking Invoice Paid**: Client attempting to update `/invoices/{id}` status directly without verified payment flow or tampering with `amount`. -> `PERMISSION_DENIED` (clients may only transition an unpaid invoice they own to `paid` with a non-empty `paystackReference` and unchanged `amount`, `orgId`, `clientId`, or admin updates).
8. **ID Poisoning Attack**: Writing document with 500-character ID or invalid characters (`../etc`). -> `PERMISSION_DENIED`
9. **Spoofed Admin Email (Unverified)**: Request with `email == 'usitakatelvin@gmail.com'` and `email_verified == false`. -> `PERMISSION_DENIED`
10. **Blanket Query Scraping**: Non-staff user running `list` on `/service_enquiries` without `where('clientId', '==', uid)`. -> `PERMISSION_DENIED`
11. **Backdated Timestamp Injection**: Creating record with forged `createdAt` in the past. -> `PERMISSION_DENIED`
12. **Terminal State Reversal**: Client updating a `completed` project or `paid` invoice back to `unpaid`/`initiated`. -> `PERMISSION_DENIED`
