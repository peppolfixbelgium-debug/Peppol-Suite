# Peppol Suite — Project State

## Current execution checkpoint
- Current `main` includes the P1 mobile auth-mode discoverability increment merged from PR #86 as commit `72fe3a59e13a905a0553e136aed38728949a519f`, with the follow-up evidence checkpoint at `bdd52f19bcaa980b66911b1dad9f55519ceeabe4`.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML action visibility is protected by regression coverage.
- Global authenticated navigation exposes Sign out on both desktop and mobile; mobile sign out closes the menu after signing out and uses localized copy.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder production browser evidence confirms authenticated single/bulk/readiness/converter flows; the remaining Founder evidence gate is authenticated Account/Profile usage-counter verification.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- Landing, privacy, dashboard, login, reset-password, and bulk customer-facing copy are localized for EN/FR/NL where covered by regression suites.
- **P1 auth UX increment merged:** the login page surfaces the sign-up/sign-in mode switch immediately below the heading, with localized EN/FR/NL copy and an accessible label, so the alternate auth mode is discoverable on narrow/mobile layouts without scrolling to the bottom of the form.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed. QA issue #34 remains open for Founder-authenticated Account/Profile usage-counter verification and current-production confirmation of the latest mobile/auth navigation changes.

## Current verification
- PR #85 head `7e330988e7c91fc8375bc06e484c2badc80e350a` passed GitHub CI run #417 (`35155445381`) across the PR validation chain before merge.
- PR #85 was squash-merged to `main` as commit `7866f0347071cd964e601296aa8bc45a2e955247`.
- Main-branch CI run #419 (`35160393327`) passed successfully on the exact pre-PR86 checkpoint commit `9e288b39c8b21186c395dcbb0f3f5edfed18b6a8`.
- PR #86 head `362c30e441d96a4971dc26c9397ef6904189c112` passed GitHub CI run #422 (`35178303960`) successfully before merge.
- PR #86 was squash-merged to `main` as commit `72fe3a59e13a905a0553e136aed38728949a519f`.
- Production deployment `dpl_5yRQd676h2kVBvctnYsFYdEULgBQ` is READY and source-matched to the current main evidence checkpoint `bdd52f19bcaa980b66911b1dad9f55519ceeabe4`.
- GitHub combined status for `bdd52f19bcaa980b66911b1dad9f55519ceeabe4` reports Vercel `success` and points to that READY deployment.
- Public production smoke checks on 2026-09-17 returned HTTP 200 for `/`, `/readiness`, and `/login`.
- Vercel runtime error aggregation for the selected previous 24-hour window reports no runtime errors.
- Founder Account/Profile usage-counter verification remains outstanding and is still required before closing the final authenticated QA gate.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid lead credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. **Founder QA:** verify authenticated Account/Profile usage counters and perform the quick mobile/desktop sign-out check on the current production deployment; also verify the new mobile auth-mode discoverability increment.
2. **Legal/GDPR:** professional review/approval is required before making legal/compliance claims or finalizing the legal operating position.
3. **Company/ownership:** professional confirmation is required for the intended ownership/incorporation/tax structure.
4. **Payments:** Stripe remains intentionally test-only; live payment activation requires Founder approval and required business/compliance prerequisites.
5. **Growth:** live outbound remains intentionally Founder-gated.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production READY must be matched to the exact application commit being released.
- Founder browser evidence remains required for authenticated Account/Profile usage-counter verification.
- Deliberately gated legal, company, live-payment, and outbound decisions must not be represented as completed by engineering changes alone.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
