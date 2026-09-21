# Peppol Suite — Project State

## Current execution checkpoint
- **2026-09-21 Phase 2 execution:** PR #107 (`feat: preserve accountant client context in review queue`) was re-verified at exact head `b54cf2a3dc761b2c0b892be5f51392f0f6187bb5`; GitHub Actions run #653 (`35567156972`) completed `success`. PR #107 was squash-merged into its isolated Phase 2 base `phase-2/accountant-review-queue` as merge commit `7a1e426f0ce2e2217a458a407c1978415617e866`. This is **not** a production `main` merge.
- **Current `main` application checkpoint:** `a5acf5bbe91860509420747c0a149b5433128198` (PR #97 mobile sign-up discoverability regression guard merged; production deployment is READY).
- **P1 Growth evidence third qualification pass:** PR #96 added five further public-source Belgian targets — My Catalyst, Niboo Belgium, EY Belgium, Arnold & Siedsma Belgium, and Guliel — with observed workflow-fit signals and founder-led discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- **PR #96 exact-head verification:** head `924a9accf6e2a428e1ef2e421903abd08c1df509` passed GitHub Actions run #476 (`35422670597`) with conclusion `success`. Vercel status for the exact PR head was `success` with deployment completed.
- **PR #96:** squash-merged to `main` as `08df39e0b7f54522e3a9706b9575cc3b3e740ba5` after exact-head CI and deployment evidence.
- **Post-merge main deployment:** Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is `READY` on exact main SHA `a5acf5bbe91860509420747c0a149b5433128198`.
- **P1 Growth evidence second qualification pass:** PR #95 added five further public-source targets — Viseeon Belgium, Accounti, Filotax, OBS Solutions, and TSC Experts — with workflow-fit signals and discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- **PR #95 exact-head verification:** head `166e01cd653d90841892946e9c5f67213fae9510` passed GitHub Actions run #472 (`35411776269`) with conclusion `success`; all 29 validation steps completed successfully. Vercel status for the exact PR head was `success`/READY.
- **PR #95:** squash-merged to `main` as `d64b64ecc34bb8b6940714b7d1f74d4a1eb98437` after exact-head CI and deployment evidence.
- **P1 Peppol claim-boundary hardening:** PR #92 adds mandatory regression coverage across README, Terms, and EN/FR/NL product copy. It guards the explicit non-Access-Point/no-network-transmission boundary and rejects unsupported transmission/legal/tax/accounting/acceptance guarantee wording. No pricing/payment behavior changes.
- **PR #92 exact-head verification:** head `a61044a853a9b0350dbc17cd978e73841c1de408` passed GitHub Actions run #465 (`35393478498`) with conclusion `success`; all 29 validation steps completed successfully. PR #92 was squash-merged to `main` as `b883488bf0f7da46327230da36d90af70834135d`.
- **P1 pricing CI hardening:** PR #91 added the existing Founder-approved pricing regression to the mandatory CI validation chain. No pricing/payment behavior changes.
- **P1 readiness walkthrough merged:** PR #88 adds an in-app 60-second Learn → Do → Verify walkthrough on `/readiness`, with EN/FR/NL copy, mobile-friendly controls, and regression coverage; squash-merged to `main` as `d4e7bbc33f9dd4dd24244503e1f8ea81d35634ed` after CI #432 passed on exact head `3ced95c233c7fa436b6317c3ce3e9c987c56afae`.
- **P1 legal/GDPR preparation merged:** PR #87 added `docs/LEGAL-REVIEW-CHECKLIST.md`, an internal factual checklist covering product/data facts, public legal documents, Peppol claim boundaries, security/privacy evidence, professional sign-off, and evidence recording. It was squash-merged as `c0c1ed9414c04dace6c0d3b51fc64ccfda119107` after CI #427 passed on exact head `168131afe0466febe4115b48c13b27ccdb02a36e`. The artifact explicitly does not constitute legal advice or professional approval.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML action visibility is protected by regression coverage.
- Global authenticated navigation exposes Sign out on both desktop and mobile; mobile sign out closes the menu after signing out and uses localized copy.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder production browser evidence confirms authenticated single/bulk/readiness/converter flows, including Account/Profile usage counters and separate bulk allowance; the final authenticated QA gate is PASS.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- Landing, privacy, dashboard, login, reset-password, and bulk customer-facing copy are localized for EN/FR/NL where covered by regression suites.
- **P1 auth UX increment merged:** the login page surfaces the sign-up/sign-in mode switch immediately below the heading, with localized EN/FR/NL copy and an accessible label, so the alternate auth mode is discoverable on narrow/mobile layouts without scrolling to the bottom of the form.
- Growth research has crossed the 30-prospect threshold with public-source Belgian accountant/advisory/integration qualification evidence; no outbound or paid prospecting was performed.
- **2026-09-19 growth qualification pass:** added `docs/GROWTH-QUALIFIED-TARGETS-2026-09-19.md` with four public-source Belgian accounting/advisory targets (Moore Belgium, Vandelanotte, SBB Accountants & Adviseurs, Baker Tilly Belgium), workflow-fit signals, discovery hypotheses, and founder-gated outreach status. No customer contact or paid prospecting occurred. Commit: `a6cc32e8d70dcf3048c44db0bd5a73bb646e9852`.
- **2026-09-21 growth qualification pass:** added `docs/GROWTH-QUALIFIED-TARGETS-2026-09-21.md` with five additional public-source Belgian targets — Viseeon Belgium, FRWRD Accountancy, Eurofiscaudit, Eldeco, and Partners Group Belgium — with workflow-fit signals and founder-gated discovery hypotheses. No customer contact, outbound, or paid prospecting occurred. Evidence commit: `d92ae5d4a0ee58f3c1f5acc9e61af5951ec642c0`.
- QA issue #34 is closed after Founder supplied PASS evidence on 2026-09-17 covering Account/Profile usage counters, single XML actions, bulk readiness/report/export, and mobile Sign out.

## Current verification
- PR #91 exact-head CI: run #454 (`35313081147`) passed successfully on `bfe615eb91593bc29221981246ec5c0b534948c0`.
- PR #92 exact-head CI: run #465 (`35393478498`) passed successfully on `a61044a853a9b0350dbc17cd978e73841c1de408`; all 29 validation steps passed.
- PR #95 exact-head CI: run #472 (`35411776269`) passed successfully on `166e01cd653d90841892946e9c5f67213fae9510`; all 29 validation steps passed.
- PR #95 exact-head Vercel: status was `success` and deployment was READY on `166e01cd653d90841892946e9c5f67213fae9510`.
- **PR #96 exact-head:** GitHub Actions run #476 (`35422670597`) passed successfully on `924a9accf6e2a428e1ef2e421903abd08c1df509`; Vercel status was `success` / deployment completed on the exact PR head.
- **Current main application checkpoint:** `a5acf5bbe91860509420747c0a149b5433128198`; Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is independently observed as `READY` on that exact SHA. The growth-evidence commit `a6cc32e8d70dcf3048c44db0bd5a73bb646e9852` changes internal documentation only and has not been represented as a new application deployment.
- Public production smoke checks on 2026-09-17 returned HTTP 200 for `/`, `/readiness`, and `/login`.
- Founder QA PASS evidence on 2026-09-17 confirms authenticated Account/Profile usage counters, independent bulk usage, single XML result with Copy/Download, 4-document bulk PASS/READY, report/ZIP controls, mobile Sign out, and responsive authenticated flows.
- **PR #107 exact-head verification:** head `b54cf2a3dc761b2c0b892be5f51392f0f6187bb5` passed GitHub Actions run #653 (`35567156972`) with conclusion `success`; PR #107 was then squash-merged into isolated Phase 2 base `phase-2/accountant-review-queue` as `7a1e426f0ce2e2217a458a407c1978415617e866`. It has not been merged into production `main`.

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


## Phase 2 execution — current isolated checkpoint
- Accountant/firm workflow foundation is implemented on the isolated Phase 2 branch, including firm workspace, client switching, review queue, repeat-use workflow, usage visibility, and activation checklist surfaces.
- Conversion-quality P0 regression is implemented and mandatory CI-verified, including Belgian day-first/ISO dates, amounts, VAT, order references, UBL issue date, and Belgian IBAN extraction.
- Phase 2 regression coverage includes accountant workflow, review queue, firm workspace, onboarding/activation, trust/security, and Stripe test-mode guardrails.
- Production `main` remains unchanged by Phase 2. Integration remains gated on exact-head CI, Preview READY, desktop/mobile/localization/auth/data verification, evidence, and Founder acceptance.
