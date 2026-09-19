# Peppol Suite — Project State

## Current execution checkpoint
- **Current `main` application checkpoint:** `39462ea28335e6101b5bc35537d8b23af0966cd7` (post-PR #92 execution-state checkpoint).
- **P1 Peppol claim-boundary hardening:** PR #92 adds mandatory regression coverage across README, Terms, and EN/FR/NL product copy. It guards the explicit non-Access-Point/no-network-transmission boundary and rejects unsupported transmission/legal/tax/accounting/acceptance guarantee wording. No pricing/payment behavior changes.
- **PR #92 exact-head verification:** head `a61044a853a9b0350dbc17cd978e73841c1de408` passed GitHub Actions run #465 (`35393478498`) with conclusion `success`; all 29 validation steps completed successfully. PR #92 was squash-merged to `main` as `b883488bf0f7da46327230da36d90af70834135d`.
- **Post-merge main CI:** GitHub Actions run #467 (`35396877330`) passed with conclusion `success` on exact current `main` SHA `39462ea28335e6101b5bc35537d8b23af0966cd7`.
- **Post-merge deployment:** Vercel status for exact current `main` SHA `39462ea28335e6101b5bc35537d8b23af0966cd7` is `success` with deployment completed.
- **P1 pricing CI hardening:** PR #91 added the existing Founder-approved pricing regression to the mandatory CI validation chain. No pricing/payment behavior changes.
- **P1 readiness walkthrough merged:** PR #88 adds an in-app 60-second Learn → Do → Verify walkthrough on `/readiness`, with EN/FR/NL copy, mobile-friendly controls, and regression coverage; squash-merged to `main` as `d4e7bbc33f9dd4dd24244503e1f8ea81d35634ed` after CI #432 passed on exact head `3ced95c233c7fa436b6317c3ce3e9c987c56afae`.
- **P1 legal/GDPR preparation merged:** PR #87 added `docs/LEGAL-REVIEW-CHECKLIST.md`, an internal factual checklist covering product/data facts, public legal documents, Peppol claim boundaries, security/privacy evidence, professional sign-off, and evidence recording. It was squash-merged as `c0c1ed9414c04dace6c0d3b51fc64ccfda119107` after CI #427 passed on exact head `168131afe0466febe4115b48c13b27ccdb02a36e`. The artifact explicitly does not constitute legal advice or professional approval.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML action visibility is protected by regression coverage.
- Global authenticated navigation exposes Sign out on both desktop and mobile; mobile sign out closes the menu after signing out and uses localized copy.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder production browser evidence confirms authenticated single/bulk/readiness/converter flows, including Account/Profile usage counters and separate bulk allowance; the final authenticated QA gate is now PASS.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- Landing, privacy, dashboard, login, reset-password, and bulk customer-facing copy are localized for EN/FR/NL where covered by regression suites.
- **P1 auth UX increment merged:** the login page surfaces the sign-up/sign-in mode switch immediately below the heading, with localized EN/FR/NL copy and an accessible label, so the alternate auth mode is discoverable on narrow/mobile layouts without scrolling to the bottom of the form.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- **2026-09-19 Growth evidence expansion:** added five fresh public-source qualification entries to `docs/GROWTH-PROSPECT-EVIDENCE-2026-09-15.md` covering Vanofisc, FRWRD, AccountMap, D Soft, and RGI, each with a workflow-fit signal and a founder-led discovery hypothesis. This remains research evidence only; no customer contact, outbound, or paid prospecting occurred.
- QA issue #34 is now closed after Founder supplied PASS evidence on 2026-09-17 covering Account/Profile usage counters, single XML actions, bulk readiness/report/export, and mobile Sign out.

## Current verification
- PR #85 head `7e330988e7c91fc8375bc06e484c2badc80e350a` passed GitHub CI run #417 (`35155445381`) across the PR validation chain before merge.
- PR #85 was squash-merged to `main` as commit `7866f0347071cd964e601296aa8bc45a2e955247`.
- Main-branch CI run #419 (`35160393327`) passed successfully on the exact pre-PR86 checkpoint commit `9e288b39c8b21186c395dcbb0f3f5edfed18b6a8`.
- PR #86 head `362c30e441d96a4971dc26c9397ef6904189c112` passed GitHub CI run #422 (`35178303960`) successfully before merge.
- PR #86 was squash-merged to `main` as commit `72fe3a59e13a905a0553e136aed38728949a519f`.
- PR #88 head `3ced95c233c7fa436b6317c3ce3e9c987c56afae` passed GitHub CI run #432 (`35227530956`) successfully before merge.
- PR #88 was squash-merged to `main` as commit `d4e7bbc33f9dd4dd24244503e1f8ea81d35634ed`.
- PR #87 head `168131afe0466febe4115b48c13b27ccdb02a36e` passed GitHub CI run #427 (`35212114058`) successfully before merge.
- **PR #91 exact-head CI:** run #454 (`35313081147`) passed successfully on `bfe615eb91593bc29221981246ec5c0b534948c0`.
- **PR #92 exact-head CI:** run #465 (`35393478498`) passed successfully on `a61044a853a9b0350dbc17cd978e73841c1de408`; all 29 validation steps passed.
- **Current main exact-head CI:** run #467 (`35396877330`) passed successfully on exact current `main` SHA `39462ea28335e6101b5bc35537d8b23af0966cd7`.
- **Current main exact-head Vercel:** deployment status is `success` and deployment completed for exact current `main` SHA `39462ea28335e6101b5bc35537d8b23af0966cd7`.
- Public production smoke checks on 2026-09-17 returned HTTP 200 for `/`, `/readiness`, and `/login`.
- Founder QA PASS evidence on 2026-09-17 confirms authenticated Account/Profile usage counters, independent bulk usage, single XML result with Copy/Download, 4-document bulk PASS/READY, report/ZIP controls, mobile Sign out, and responsive authenticated flows.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid prospecting credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. **Legal/GDPR:** professional review/approval is required before making legal/compliance claims or finalizing the legal operating position.
2. **Company/ownership:** professional confirmation is required for the intended ownership/incorporation/tax structure.
3. **Payments:** Stripe remains intentionally test-only; live payment activation requires Founder approval and required business/compliance prerequisites.
4. **Growth:** live outbound remains intentionally Founder-gated.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production READY must be matched to the exact application commit being released.
- Founder browser evidence is sufficient to close the authenticated QA gate only when the evidence explicitly covers Account/Profile usage counters and the required authenticated flows.
- Deliberately gated legal, company, live-payment, and outbound decisions must not be represented as completed by engineering changes alone.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
