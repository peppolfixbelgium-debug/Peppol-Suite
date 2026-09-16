# Peppol Suite — Project State

## Current execution checkpoint
- Current main tip is documentation-only commit `32359796180af79a1a4733cff0e711455c15a94a`; the current production application source is merge commit `7ba676d9056d2ed635a3c755deaab5c6c2842d36`.
- PR #65 made Guided Fix links actionable; PR #66 localized the Readiness Center; PR #70 fixed the remaining dark-mode header/logo contrast issue. All are merged.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results using synthetic fixtures.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- The landing hero visual is localized for EN/FR/NL, including invoice filename, UBL validity label, European-business assurance strip, and the pricing-card Popular badge.
- Privacy UX and copy are localized for EN/FR/NL, with `npm run test:privacy` guarding required technical disclosures and professional-review wording.
- Readiness Center provides a deterministic 0–100 readiness score across identity, parties, payment, amounts, invoice lines, and validation, with localized EN/FR/NL presentation.
- Guided Fix is actionable: supported blocking validation codes link directly to the relevant converter field or invoice-line section, with EN/FR/NL action copy.
- Learn → Do → Verify onboarding is in `main`; PR #72 carries the contextual-help increment explaining upload → review → fix → convert with EN/FR/NL copy and regression coverage.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed as completed. QA issue #34 remains open only for Founder-authenticated Account/Profile usage-counter verification.
- `LAUNCH-GATE-PACKET.md` now records the exact remaining Founder, legal/GDPR, company/ownership, payments, and Growth gates and the evidence/approval required for each.

## Current verification
- Main application CI run #371 (`35121851504`) completed SUCCESS across npm ci, DB migrations 001/002/003, typecheck, lint, build, regression, readiness, readiness-nav, privacy, OAuth security, auth regression, Vercel API ESM, usage/conversions/auth adapters, bulk history, freemium product, quota, and Stripe test-mode checks.
- Production deployment for application commit `7ba676d9056d2ed635a3c755deaab5c6c2842d36` is `dpl_Hd92LYj3nmLdhCkChNdT3dvrghmh`, target `production`, state READY, with production alias `https://peppol-suite.vercel.app`.
- Production smoke checks returned HTTP 200 for `/`, `/readiness`, `/login`, and `/privacy`.
- Vercel runtime error check for the last 24 hours reported no runtime errors.
- The earlier Vercel free-plan deployment-rate-limit event is no longer the current production application blocker; a source-matched production deployment is READY.
- PR #72 was recreated from fresh `main` because stale PR #71 conflicted with newer state/documentation commits; CI for PR #72 head `82deee35523913ae0dd678d56100685863fbf1ea` is not yet visible, so GREEN is not claimed.
- The latest documentation-only commits may trigger a fresh CI/deployment cycle; those results must be observed independently and must not be confused with application commit #371 evidence.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid lead credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. **Founder QA:** Founder verifies authenticated Account/Profile usage counters and shares screenshots/evidence. This is the only remaining product/production evidence gate currently tracked in QA issue #34.
2. **Legal/GDPR:** professional review/approval is still required before making legal/compliance claims or finalizing the legal operating position.
3. **Company/ownership:** professional confirmation is still required for the intended ownership/incorporation/tax structure; the product repo does not treat this as completed legal fact.
4. **Payments:** Stripe remains intentionally test-only; live payment activation requires separate Founder approval and any required business/compliance prerequisites.
5. **Growth:** live outbound remains intentionally Founder-gated.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production READY is matched to application commit `7ba676d...` through the recorded Vercel deployment.
- Founder browser evidence remains required for final authenticated Account/Profile usage-counter verification.
- Deliberately gated legal, company, live-payment, and outbound decisions must not be represented as completed by engineering changes alone.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
