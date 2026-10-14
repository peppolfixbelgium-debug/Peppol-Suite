# Peppol Suite — Master Technical, Legal & E2E SaaS Documentation

**Document version:** 2026-09-24  
**Repository:** peppolfixbelgium-debug/Peppol-Suite  
**Production project:** peppol-suite  
**Status:** Technical release candidate in production; legal/company/payment gates remain founder-gated.

> This document is an engineering and launch-reference document. Legal sections are draft/checklist material for review by a Belgian lawyer, accountant/tax adviser, notary, and/or other qualified professionals. They are not legal advice or proof of regulatory compliance.

---

## 1. Executive status

### Current production checkpoint

- Main production commit: `b4d0bc26dcbec6890886a99e4eb337e3f746473b`
- Security PR #115: merged.
- Security PR #115 head: `daca8b64a8beae8e185dc56fa0a5d8e2f27cb835`
- CI run #805 on the security head: successful; validation completed across the full regression/security pipeline.
- Production Vercel deployment: READY on the exact main merge commit.
- Stripe: test mode / live processing intentionally disabled.
- Growth outbound: disabled until founder approval.
- Legal/company registration: professional review and completion still required.

### Overall readiness

**Engineering:** Green for the current release scope.  
**Security regression:** Green for the implemented scope.  
**Core SaaS functionality:** Implemented.  
**Production deployment:** READY.  
**Legal/company:** Pending professional completion.  
**Live billing:** Pending approval and prerequisites.  
**Commercial launch:** Not declared fully open until the remaining gates are completed.

---

# 2. Product definition

Peppol Suite is a browser-first Belgian/EU invoice conversion and validation SaaS.

### Core product promise

1. Upload or provide invoice data.
2. Extract/edit invoice fields.
3. Convert invoice information into Peppol BIS 3.0 / UBL 2.1 XML.
4. Validate the generated or uploaded XML.
5. Review validation results.
6. Download the resulting XML and/or bulk output.
7. Optionally retain conversion metadata in authenticated history.

### Important product boundary

Peppol Suite does **not** currently claim to be a certified Peppol Access Point and does not transmit invoices over the Peppol network.

Generated XML and validation results are not a blanket guarantee of legal, tax, accounting, or network acceptance.

---

# 3. Product modes

## 3.1 Simple mode

Designed for a business/user who needs a straightforward invoice conversion workflow.

Capabilities include:

- single invoice conversion
- bulk invoice conversion
- validation
- download
- usage visibility
- conversion history for signed-in users

## 3.2 Accountant / Firm mode

Designed for accountants and firms handling multiple client workflows.

Current design:

- one account
- switchable Simple and Accountant/Firm modes
- unified workspace
- Clients list
- Unassigned work
- client switching
- review queue
- repeat-use workflow and usage visibility
- onboarding/activation checklist

### Client assignment rule

Client assignment is never silently changed. Suggestions require explicit user confirmation/change.

### Browser-local workspace boundary

The workspace/client list is intentionally browser-local rather than a permanent server-side CRM.

User-facing disclosure:

> Your workspace is stored only in this browser/device.

> Your client list is stored locally in this browser. Clearing browser/site data or changing browser/device may remove it. Peppol Suite does not use this workspace as a permanent client database.

---

# 4. Technical architecture

## 4.1 Frontend

Primary stack:

- React 19
- Vite
- TanStack Router
- TanStack Table
- Tailwind CSS 4
- Zustand
- PDF.js
- JSZip

The frontend provides:

- invoice upload/parsing
- editable invoice fields
- confidence indicators
- conversion workflow
- validation UX
- history
- account/auth screens
- Simple and Accountant/Firm workflows
- EN / FR / NL localization
- light/dark themes
- responsive/mobile navigation

## 4.2 Backend/API

The application uses server/API handlers for:

- authentication
- session management
- password reset
- OAuth
- conversion persistence
- usage/quota enforcement
- history
- API key management
- security event handling
- billing guardrails

## 4.3 Database

Current production data layer uses Neon PostgreSQL.

Persisted account-related data includes relevant authentication, quota, history, and security metadata.

Uploaded invoice bodies are not stored as the default conversion-history payload.

## 4.4 Hosting

- Vercel production deployment
- PostgreSQL on Neon
- GitHub source control
- GitHub Actions CI

---

# 5. Authentication and identity

Supported authentication includes:

- email/password
- Google OAuth

Security controls include:

- hashed session tokens
- secure production cookies
- HttpOnly cookies
- SameSite=Lax
- password hashing using PBKDF2-SHA256
- 600,000 PBKDF2 iterations
- OAuth issuer/audience/signature/expiry validation
- OAuth nonce/state protections
- verified-email checks
- account-linking safeguards
- rate limiting for authentication-sensitive operations
- password-reset protections

---

# 6. Authorization and account isolation

Security model principles:

- authenticated data access is account/user scoped
- conversion history access is account scoped
- history deletion is account scoped
- API-key retrieval/revocation is account scoped
- mutating API requests use same-origin protection
- cross-account leakage is covered by regression fixtures
- security-sensitive behavior is tested in CI

No client should be able to access another account's conversion/history data through normal authenticated APIs.

---

# 7. Quotas and abuse controls

The product has server-enforced usage limits.

Current documented baseline:

- anonymous trial: 3 document units/month
- signed-in Free: 5 document units/month

Quota enforcement is atomic and has concurrency regression coverage.

The conversion API uses an atomic database update pattern so concurrent requests cannot simply bypass the quota by racing independent reads and writes.

Authentication-sensitive endpoints also have rate limiting.

---

# 8. Conversion pipeline

## Single-document flow

```
PDF invoice
   ↓
Browser-side PDF parsing
   ↓
Extracted invoice fields
   ↓
User review/edit
   ↓
Invoice model
   ↓
Peppol BIS 3.0 / UBL 2.1 XML generation
   ↓
EN 16931-oriented validation
   ↓
Validation results
   ↓
Download XML
```

## Bulk flow

```
Multiple PDF invoices
   ↓
Batch parsing
   ↓
Per-document extraction
   ↓
Per-document conversion
   ↓
Per-document validation
   ↓
ZIP/XML output + CSV summary
```

Bulk conversion has dedicated regression coverage.

---

# 9. History

Authenticated users can retain conversion metadata in history.

History UX includes:

- conversion records
- review action
- account-scoped retrieval
- account-scoped deletion
- workflow/client context where applicable

The design avoids treating history as a storage location for original uploaded invoice bodies.

---

# 10. Accountant workflow E2E

```
Sign in
  ↓
Choose Accountant/Firm mode
  ↓
Open My Workspace
  ↓
Select client / Unassigned
  ↓
Upload or convert invoice
  ↓
Review extracted data
  ↓
Validate
  ↓
Review result
  ↓
Download output
  ↓
Conversion metadata available in history/review queue
```

Important UX rule: client assignment is explicit and reviewable.

---

# 11. SaaS lifecycle

## Visitor

- lands on marketing/product page
- reviews product scope
- can start trial flow

## Trial user

- limited anonymous usage
- converts supported documents
- sees validation outcome
- can download result

## Free account

- signs up
- authenticates
- receives server-enforced Free quota
- can use history
- can use Simple mode
- can access Accountant/Firm workflow where applicable

## Future paid customer

Paid billing architecture must remain disabled until:

1. company/legal structure is confirmed
2. VAT/tax/accounting treatment is confirmed
3. pricing is approved
4. legal pages are professionally reviewed
5. Stripe configuration is validated
6. founder explicitly approves live activation

---

# 12. Billing architecture guardrails

Stripe integration is intentionally not live.

Rules:

- no live payment processing
- no accidental production charge path
- test-mode/security regression coverage remains active
- live activation is founder-gated

Future billing should support:

- monthly plans
- annual plans
- plan upgrades/downgrades
- add-ons
- invoice/receipt handling
- cancellation
- refund policy
- entitlement enforcement
- webhook verification
- idempotency
- subscription state reconciliation

---

# 13. Security architecture

Current controls include:

- session token hashing before persistence
- secure cookie configuration
- password hashing
- OAuth validation
- same-origin protection
- authentication rate limiting
- account-scoped authorization
- atomic quota enforcement
- API-key hashing
- security event logging
- cross-account leakage fixtures
- dependency vulnerability audit
- abuse/security regression suite
- Stripe test-mode guardrails

## Security CI

The security release passed the full CI validation sequence, including:

- dependency audit
- migrations
- typecheck
- lint
- build
- privacy regression
- OAuth security regression
- abuse/security regression
- auth regression
- quota regression
- Stripe test-mode regression
- Peppol claims regression
- conversion-quality regression
- firm/accountant/review queue/workspace/onboarding regressions
- trust/security regression

---

# 14. CI/CD

GitHub Actions runs the project validation pipeline using Node 24 and disposable PostgreSQL 16.

High-level pipeline:

```
Install
 ↓
Dependency audit
 ↓
Database migrations
 ↓
Typecheck
 ↓
Lint
 ↓
Build
 ↓
Regression suites
 ↓
Security suites
 ↓
Release evidence
```

The production main checkpoint is:

```
b4d0bc26dcbec6890886a99e4eb337e3f746473b
```

---

# 15. Repository structure / engineering map

The codebase is organized around:

- React application/UI
- API handlers
- authentication helpers
- conversion engine
- validation engine
- history/quota logic
- database migrations
- regression tests
- CI workflow
- product/legal/security pages
- localization

Key engineering areas to maintain carefully:

- `api/_lib/auth.ts`
- `api/conversions.ts`
- `api/api-keys.ts`
- database migrations
- `.github/workflows/ci.yml`
- regression scripts under the project test/regression area

---

# 16. Important code patterns

## Atomic quota enforcement

The conversion endpoint uses an atomic database operation conceptually equivalent to:

```sql
WITH quota AS (
  SELECT ...
)
UPDATE usage_quota
SET conversions_used = conversions_used + 1
WHERE conversions_used < limit;
```

The important security property is that quota eligibility and increment happen atomically rather than through an unsafe read-then-write sequence.

## Session security

Session tokens are hashed before persistence. Production cookies use secure attributes including HttpOnly and SameSite protections.

## Account scoping

Queries involving conversion/history/API-key data must always derive ownership from the authenticated account/user context rather than trusting arbitrary client-provided account identifiers.

---

# 17. Legal document pack — required workstream

The following documents should be prepared and professionally reviewed before commercial launch.

## A. Company / corporate documents

Depending on the final Belgian legal structure:

- company incorporation documents
- articles/statutes
- founder/shareholder records
- director/administrator appointment records
- beneficial ownership / UBO records
- registered-office documentation
- business activity description
- bank-account documentation
- accounting setup
- VAT/tax registration documentation where applicable
- professional/company registrations where applicable
- founder IP assignment documentation
- contractor/employment IP/confidentiality documents where applicable

**The exact set depends on the chosen legal entity and professional advice.**

## B. Customer-facing legal documents

Prepare and review:

1. Terms of Service / Terms & Conditions
2. Privacy Policy
3. Cookie Policy
4. Cookie consent mechanism where required
5. Data Processing Agreement (DPA)
6. Subprocessor list
7. Security / Trust page
8. Data retention policy
9. Data deletion policy
10. Incident response policy
11. Acceptable Use Policy
12. Refund/cancellation policy
13. Subscription/billing terms
14. SLA/service terms if offered to B2B customers
15. Peppol / e-invoicing product disclaimer
16. Intellectual-property / copyright notices
17. Open-source notices and third-party licence inventory

---

# 18. Terms of Service — draft structure

Recommended sections:

1. Definitions
2. Service description
3. Account eligibility
4. Account security
5. Free/trial usage
6. Paid subscriptions
7. Pricing and taxes
8. Billing and renewals
9. Cancellation
10. Refunds
11. Acceptable use
12. Customer content
13. Intellectual property
14. Third-party services
15. Availability and maintenance
16. Data protection
17. Security
18. No legal/tax/accounting guarantee
19. Peppol network/access-point limitation
20. Warranty disclaimers
21. Liability limitations
22. Indemnification where legally appropriate
23. Suspension/termination
24. Governing law and dispute process
25. Changes to terms
26. Contact details

---

# 19. Privacy Policy — draft structure

Document:

- controller/company identity
- contact details
- categories of personal data
- account data
- authentication data
- usage/quota data
- conversion metadata
- support communications
- cookies/local storage
- purposes of processing
- legal bases
- recipients/processors
- subprocessors
- international transfers where applicable
- retention periods
- security measures
- data-subject rights
- complaint route
- automated decision-making statement where applicable
- children's-data statement where applicable
- policy changes
- contact details

Do not publish placeholder company/address/VAT/DPO information.

---

# 20. DPA — draft structure

For B2B customers where Peppol Suite processes personal data on behalf of the customer, prepare a DPA covering:

- roles of parties
- processing instructions
- confidentiality
- security measures
- subprocessors
- assistance with data-subject requests
- breach assistance
- deletion/return of data
- audit/cooperation
- international transfers
- data categories
- subject categories
- processing duration
- technical and organisational measures

---

# 21. Cookie / local-storage documentation

Document separately:

- essential cookies
- authentication cookies
- security/session cookies
- analytics cookies if introduced
- marketing cookies if introduced
- browser-local workspace/client data
- purpose and retention
- consent requirements
- withdrawal mechanism where applicable

The Accountant/Firm workspace is intentionally browser-local and should remain accurately disclosed.

---

# 22. Security policy / trust documentation

Public security documentation should explain, without exposing exploitable internals:

- authentication controls
- encryption/transport expectations
- access controls
- data minimisation
- account isolation
- quota/abuse controls
- incident handling
- dependency/security monitoring
- backup/recovery approach where applicable
- subprocessors
- responsible disclosure contact
- limitations of service

Never publish secrets, credentials, private keys, internal attack paths, or sensitive infrastructure details.

---

# 23. Data retention / deletion policy

Define and professionally approve:

- account retention
- conversion metadata retention
- security-event retention
- support ticket retention
- deleted-account behavior
- backups
- legal retention requirements
- customer-requested deletion
- data export

The actual retention periods should be set after legal/accounting review rather than invented in engineering documentation.

---

# 24. Incident response

Recommended internal runbook:

1. Detect
2. Triage
3. Contain
4. Preserve evidence
5. Assess scope
6. Identify affected data/customers
7. Remediate
8. Determine notification obligations with counsel
9. Communicate appropriately
10. Post-incident review
11. Add regression coverage
12. Close with evidence

---

# 25. Peppol / e-invoicing claims control

Marketing and product copy must distinguish:

- conversion capability
- XML validation
- standards-oriented checks
- actual Peppol network transmission
- certified access-point functionality
- customer accounting/tax responsibility

The current product should not imply that it is itself a certified Peppol Access Point or that every generated document is guaranteed to be accepted by every downstream system.

---

# 26. Company registration checklist

Before operating commercially:

### Founder / ownership

- decide final legal entity
- confirm ownership/shareholding
- confirm director/administrator structure
- confirm registered office
- document IP ownership
- document founder/company relationship

### Finance / tax

- business bank account
- bookkeeping/accounting setup
- VAT/tax registration assessment
- invoicing setup
- subscription accounting
- refund/accounting treatment
- EU cross-border B2B/B2C tax treatment review

### Legal

- Terms
- Privacy
- Cookie
- DPA
- Subprocessors
- Security
- Data retention/deletion
- Incident response
- Acceptable use
- Refund/cancellation
- IP/licensing

### Technical

- production secrets management
- backup/recovery
- monitoring
- domain/email configuration
- support contact
- incident contact
- Stripe test-to-live checklist

---

# 27. E2E SaaS operating model

## Acquisition

```
Landing page
 ↓
Product explanation
 ↓
Try conversion
 ↓
First successful output
 ↓
Account creation
 ↓
Repeat conversion
 ↓
Usage awareness
 ↓
Upgrade decision
```

## Activation

The critical activation event is a successful invoice conversion and useful validated output.

Recommended product metrics:

- visitor → first conversion
- first conversion → signup
- signup → second conversion
- validation success/failure
- conversion completion time
- repeat weekly usage
- free → paid conversion
- churn/cancellation
- support tickets per active account

## Retention

Retention mechanisms:

- fast repeat conversion
- history
- bulk workflow
- Accountant/Firm mode
- client switching
- review queue
- predictable validation
- usage visibility

---

# 28. Accountant / firm future roadmap

Keep the current scope intentionally narrow.

Future candidates:

- permanent server-side client database
- staff/team permissions
- client portal
- firm-level administration
- shared review queues
- audit trails
- accounting/ERP integrations
- Peppol Access Point integration
- automated inbound/outbound invoice flows

These should be separate roadmap decisions, not silently added to the current product.

---

# 29. Operational launch gates

## Gate 1 — Engineering

- [x] Main production code merged
- [x] CI green on security release
- [x] Production deployment READY
- [x] Core workflows implemented
- [x] Security regression suite passing

## Gate 2 — Legal/company

- [ ] Final legal entity selected/confirmed
- [ ] Company registration completed as applicable
- [ ] Ownership/IP documentation completed
- [ ] Privacy/Terms/Cookie/DPA professionally reviewed
- [ ] Tax/VAT/accounting treatment confirmed

## Gate 3 — Payments

- [x] Stripe live processing disabled
- [ ] Pricing final approval
- [ ] Company/VAT information ready
- [ ] Stripe production configuration reviewed
- [ ] Webhooks and entitlement reconciliation verified
- [ ] Founder approval for live activation

## Gate 4 — Commercial operations

- [ ] Support channel
- [ ] Customer communication templates
- [ ] Incident contact
- [ ] Refund/cancellation process
- [ ] Customer onboarding
- [ ] Growth/outbound approval

## Gate 5 — Founder launch approval

No live commercial activation until the founder explicitly approves the completed gates.

---

# 30. Source-control rules

1. Peppol Suite changes must stay in `peppolfixbelgium-debug/Peppol-Suite`.
2. Do not modify GST Desk from Peppol work.
3. Prefer branch → CI → PR → merge for production changes.
4. Never assume a Vercel preview is production.
5. Verify the production deployment commit against GitHub main.
6. Never enable live Stripe without explicit approval.
7. Never start outbound growth activity without founder approval.
8. Keep legal/company documents clearly marked as drafts until professionally approved.

---

# 31. Current next actions

1. Complete Belgian company/legal structure with qualified professionals.
2. Finalise and professionally review the legal document pack.
3. Complete accounting/VAT/tax treatment.
4. Maintain Stripe in test mode until all prerequisites are satisfied.
5. Perform controlled real-user E2E acceptance before commercial opening.
6. Update this document whenever architecture, security boundaries, billing, or legal status materially changes.

---

## Appendix A — Current production identifiers

**GitHub repository:** peppolfixbelgium-debug/Peppol-Suite  
**Main merge:** `b4d0bc26dcbec6890886a99e4eb337e3f746473b`  
**Security PR:** #115  
**Security PR head:** `daca8b64a8beae8e185dc56fa0a5d8e2f27cb835`  
**Security CI:** #805  
**Vercel project:** peppol-suite  
**Production deployment:** `dpl_GcjuGHAc5CR5sMa97Er8frgZL3UW`  
**Production status:** READY

---

## Appendix B — Change-control principle

**Execute → verify → commit → record evidence → move to the next blocker.**

A status should only be described as green when there is verifiable evidence for the relevant scope.

---

**End of document**
