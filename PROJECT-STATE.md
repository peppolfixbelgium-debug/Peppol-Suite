# Peppol Suite — Project State

## Current execution checkpoint
- Main is currently at merge commit `54d0610623c08d86444860e192516c4d20b229c7`; PR #65 made Guided Fix links actionable and PR #66 localized the Readiness Center for EN/FR/NL with regression coverage.
- The GitHub repository is now PRIVATE; Vercel remains connected to the same repository/project.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results using synthetic fixtures.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- The landing hero visual is localized for EN/FR/NL, including invoice filename, UBL validity label, European-business assurance strip, and the pricing-card Popular badge.
- Privacy UX and copy are localized for EN/FR/NL, with `npm run test:privacy` guarding required technical disclosures and professional-review wording.
- Readiness Center provides a deterministic 0–100 readiness score across identity, parties, payment, amounts, invoice lines, and validation, with localized EN/FR/NL presentation.
- Guided Fix is actionable: supported blocking validation codes link directly to the relevant converter field or invoice-line section, with EN/FR/NL action copy.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed as completed. QA issue #34 remains open for source-matched production deployment and final Account/Profile usage-counter verification.

## Current verification
- PR #65 CI run #352 (`35086905427`) completed SUCCESS across typecheck, lint, build, regression, readiness, privacy, auth, Vercel adapters, bulk-history, freemium, quota, and Stripe test-mode checks. PR #65 merged successfully.
- PR #66 CI run `35087987702` completed SUCCESS across the same validation chain, including the updated `test:readiness` regression. PR #66 merged successfully as `54d0610623c08d86444860e192516c4d20b229c7`.
- Main has an independent CI run in progress for the state/documentation commit; its result must be observed before calling that commit GREEN.
- Main's Vercel deployment gate has previously reported the provider free-plan deployment-rate limit (`api-deployments-free-per-day`); this is an infrastructure/deployment-limit gate, not a code-test failure. A Vercel project check currently reports the latest recorded deployment as READY, but production source-match for the current application commit must still be independently verified before release claims.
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
