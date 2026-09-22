# Peppol Suite — Phase 2 Execution Plan

## Isolation contract

Phase 2 is developed and validated outside production.

- Production `main` remains the protected baseline.
- Phase 2 work starts from the verified production baseline and lives on `phase-2/*` branches.
- Every Phase 2 PR gets a Vercel Preview deployment.
- Preview data and destructive experiments must not be treated as production data.
- No Phase 2 PR is merged into `main` merely because it builds.
- Integration happens only after the complete Phase 2 release gate passes and the Founder accepts the release candidate.

## Phase 2 workstreams

### P0 — Activation and repeat-use foundation
1. Accountant/firm workflow foundation
   - firm workspace model
   - client/company switching
   - review queue
   - repeatable bulk processing
   - firm-level usage visibility
2. Conversion quality
   - representative Belgian invoice fixture set
   - date/amount/VAT/IBAN/reference edge cases
   - field-level regression evidence
   - actionable failure explanations
3. Onboarding and activation
   - shortest upload → review → XML → download path
   - first-session guidance
   - empty-state and recovery UX
   - activation instrumentation plan without collecting unnecessary personal data

### P1 — Commercial and trust readiness
4. Stripe lifecycle readiness while remaining test-only
   - checkout lifecycle
   - entitlement synchronization
   - cancellation/renewal/failure states
   - customer portal
   - live activation remains gated
5. Trust/security readiness
   - security configuration audit
   - data-handling evidence
   - export/delete verification
   - dependency/security review
   - professional GDPR review package support

### P2 — Discovery-led expansion
6. Customer discovery evidence loop
   - Founder-approved outreach only
   - 5–10 accountant/bookkeeper discovery conversations when authorized
   - capture workflow pain, objections, willingness-to-pay signals
7. Longer-term integrations
   - API
   - accounting/ERP connectors
   - team roles
   - client portal
   - recurring workflows

## Release gate

A Phase 2 item is not READY until:

- implementation is complete;
- automated regression is green;
- existing production regression remains green;
- Vercel Preview is READY on the exact tested commit;
- desktop and mobile behavior is verified;
- supported localization is verified;
- authorization/data boundaries are verified;
- pricing/payment/legal claims remain unchanged unless explicitly part of the approved workstream;
- migration/data impact is reviewed;
- evidence is recorded;
- Founder can review the Preview;
- integration PR is ready.

## Current first slice

The first Phase 2 slice establishes the isolated execution branch and Preview-visible progress tracking. It does not change production.

## Non-negotiable

Do not weaken or remove existing Phase 1 protections to accelerate Phase 2.
