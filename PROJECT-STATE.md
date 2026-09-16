# Peppol Suite — Project State

## Current execution checkpoint
- Current `main` tip is `ee1054f561f7775a64002e5357a799f6d48da0ae` after the mobile XML action visibility fix.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML actions are protected by regression coverage.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder production browser evidence confirms authenticated single/bulk/readiness/converter flows; the remaining Founder evidence gate is authenticated Account/Profile usage-counter verification.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- Landing, privacy, dashboard, login, reset-password, and bulk customer-facing copy are localized for EN/FR/NL where covered by regression suites.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed. QA issue #34 remains open for Founder-authenticated Account/Profile usage-counter verification and current-production mobile XML action confirmation.

## Current verification
- Latest main CI run #400 (`35131313607`) completed SUCCESS across the full validation chain, including Guided Fix and mobile XML regression.
- Production runtime error check reports no runtime errors in the selected 24-hour window.
- Source-matched production deployment currently recorded by QA is deployment `dpl_65wzcRYnT51TvwZweiYpJVZ8eUbh` on application commit `d295a207e44b2869b8dfde49f0483e540dee45d1`, state READY.
- The latest `main` UI merge is newer than that source-matched deployment and therefore requires the normal Vercel production deployment cycle before the latest `main` commit can be called production-verified.
- CI lookup for `ee1054f561f7775a64002e5357a799f6d48da0ae` currently returns no PR-triggered workflow run; this does not invalidate the recorded successful run #400 on the prior application commit, but it means no new CI result is claimed for the latest merge.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid lead credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. **Founder QA:** verify authenticated Account/Profile usage counters and perform the quick mobile XML action check on the current production deployment.
2. **Production source match:** wait for/verify a READY Vercel deployment of the latest `main` application commit.
3. **Legal/GDPR:** professional review/approval is required before making legal/compliance claims or finalizing the legal operating position.
4. **Company/ownership:** professional confirmation is required for the intended ownership/incorporation/tax structure.
5. **Payments:** Stripe remains intentionally test-only; live payment activation requires separate Founder approval and required business/compliance prerequisites.
6. **Growth:** live outbound remains intentionally Founder-gated.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production READY must be matched to the exact application commit being released.
- Founder browser evidence remains required for authenticated Account/Profile usage-counter verification.
- Deliberately gated legal, company, live-payment, and outbound decisions must not be represented as completed by engineering changes alone.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
