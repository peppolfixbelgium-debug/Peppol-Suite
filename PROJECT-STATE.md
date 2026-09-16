# Peppol Suite — Project State

## Current execution checkpoint
- Main advanced to merge commit `df4d5da5abdbf8e1081698992894602995146c10` after PR #54 localized the homepage pricing-card `Popular` badge for EN/FR/NL with regression coverage.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results using synthetic fixtures.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- The landing hero visual is localized for EN/FR/NL, including invoice filename, UBL validity label, European-business assurance strip, and the pricing-card Popular badge.
- Privacy UX and copy are localized for EN/FR/NL, with `npm run test:privacy` guarding required technical disclosures and professional-review wording.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed as completed. QA issue #34 remains open for source-matched production deployment and final Account/Profile usage-counter verification.

## Current verification
- Main CI run #316 (`35064306593`) for `5d740e1c52a796e99bade64e5561382596a04415` completed SUCCESS across typecheck, lint, build, regression, readiness, privacy, auth, Vercel adapters, bulk-history, freemium, quota, and Stripe test-mode checks.
- PR #55 adds EN/FR/NL localization for login provider buttons, separator, forgot-password link, account-created confirmation, and security helper copy. Its first CI run #319 failed at an existing Vercel-auth-adapter command-path mismatch exposed in the PR branch; the package command was corrected on the branch and a fresh run is expected. GREEN is not claimed for PR #55 yet.
- PR #56 continues the localization audit into bulk conversion status/usage UI and adds `test:bulk-i18n`. Its branch package configuration has been explicitly checked to preserve the existing Vercel-auth-adapter command and dependency versions. CI has not yet produced a run for its latest head, so GREEN is not claimed.
- Main's Vercel status remains FAILURE due the provider's free-plan deployment-rate limit (`api-deployments-free-per-day`); this is an infrastructure/deployment-limit gate, not a code-test failure.
- Production `READY` and exact source match must not be claimed until independently verified for the application commit being released.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid lead credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production `READY` must be matched to the application source being claimed as deployed.
- Founder browser evidence remains required for final Account/Profile usage-counter verification.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
