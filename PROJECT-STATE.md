# Peppol Suite — Project State

## Current execution checkpoint
- Current `main` tip is `eb363e5206bda05059868dbd05f0f81811dd7318` after the mobile/global sign-out navigation fix.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML action visibility is protected by regression coverage.
- Global authenticated navigation now exposes Sign out on both desktop and mobile; mobile sign out closes the menu after signing out and uses localized copy.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder production browser evidence confirms authenticated single/bulk/readiness/converter flows; the remaining Founder evidence gate is authenticated Account/Profile usage-counter verification.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- Landing, privacy, dashboard, login, reset-password, and bulk customer-facing copy are localized for EN/FR/NL where covered by regression suites.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed. QA issue #34 remains open for Founder-authenticated Account/Profile usage-counter verification and current-production confirmation of the latest mobile/auth navigation changes.

## Current verification
- PR #82 head commit `f679331042aaf1b7e533f45a2cd9095a61251604` passed GitHub CI run #410 (`35145337106`) across the PR validation chain before merge.
- Current `main` merge commit is `eb363e5206bda05059868dbd05f0f81811dd7318`. No separate main-branch CI result is claimed yet for the merge commit.
- Vercel has a READY preview deployment for PR #82 (`dpl_BUYw34PwX66x3K33EKUUyk8jR669`) from branch `fix/mobile-global-signout`; this verifies the branch deployment, not production.
- The latest source-matched production deployment currently recorded is `dpl_78VzFQgqxdNJEneUTqaBaN54Gr7i`, state READY, for main commit `50086c113b17d3a95b20db82fe5b0b65892e834d` (the mobile XML action fix).
- Production has not yet been source-matched to the new sign-out merge commit. Do not call the sign-out change production-verified until Vercel reports a READY production deployment whose GitHub commit SHA is `eb363e5206bda05059868dbd05f0f81811dd7318`.
- Vercel runtime error checks report no runtime errors in the selected 24-hour window.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid lead credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. **Founder QA:** verify authenticated Account/Profile usage counters and perform the quick mobile/desktop sign-out check on the current production deployment once the new merge is deployed.
2. **Production source match:** wait for/verify a READY Vercel deployment of `eb363e5206bda05059868dbd05f0f81811dd7318`.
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
