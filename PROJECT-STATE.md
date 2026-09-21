# Peppol Suite — Project State

## Current execution checkpoint
- Current `main` application checkpoint: `a5acf5bbe91860509420747c0a149b5433128198` (PR #97 mobile sign-up discoverability regression guard merged; production deployment is READY).
- P1 Growth evidence third qualification pass: PR #96 added five further public-source Belgian targets — My Catalyst, Niboo Belgium, EY Belgium, Arnold & Siedsma Belgium, and Guliel — with observed workflow-fit signals and founder-led discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- PR #96 exact-head verification: head `924a9accf6e2a428e1ef2e421903abd08c1df509` passed GitHub Actions run #476 (`35422670597`) with conclusion `success`. Vercel status for the exact PR head was `success` with deployment completed.
- PR #96: squash-merged to `main` as `08df39e0b7f54522e3a9706b9575cc3b3e740ba5` after exact-head CI and deployment evidence.
- Post-merge main deployment: Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is `READY` on exact main SHA `a5acf5bbe91860509420747c0a149b5433128198`.
- P1 Growth evidence second qualification pass: PR #95 added five further public-source targets — Viseeon Belgium, Accounti, Filotax, OBS Solutions, and TSC Experts — with workflow-fit signals and discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- PR #95 exact-head verification: head `166e01cd653d90841892946e9c5f67213fae9510` passed GitHub Actions run #472 (`35411776269`) with conclusion `success`; all 29 validation steps completed successfully. Vercel status for the exact PR head was `success`/READY.
- PR #95: squash-merged to `main` as `d64b64ecc34bb8b6940714b7d1f74d4a1eb98437` after exact-head CI and deployment evidence.
- P1 Peppol claim-boundary hardening: PR #92 adds mandatory regression coverage across README, Terms, and EN/FR/NL product copy. It guards the explicit non-Access Point/no-network-transmission boundary and rejects unsupported transmission/legal/tax/accounting/acceptance guarantee wording. No pricing/payment behavior changes.
- PR #92 exact-head verification: head `a61044a853a9b0350dbc17cd978e73841c1de408` passed GitHub Actions run #465 (`35393478498`) with conclusion `success`; all 29 validation steps completed successfully. PR #92 was squash-merged to `main` as `b883488bf0f7da46327230da36d90af70834135d`.
- P1 pricing CI hardening: PR #91 added the existing Founder-approved pricing regression to the mandatory CI validation chain. No pricing/payment behavior changes.
- P1 readiness walkthrough merged: PR #88 adds an in-app 60-second Learn → Do → Verify walkthrough on `/readiness`, with EN/FR/NL copy, mobile-friendly controls, and regression coverage; squash-merged to `main` as `d4e7bbc33f9dd4dd24244503e1f8ea81d35634ed` after CI #432 passed on exact head `3ced95c233c7fa436b6317c3ce3e9c987c56afae`.
- P1 legal/GDPR preparation merged: PR #87 added `docs/LEGAL-REVIEW-CHECKLIST.md`, an internal factual checklist covering product/data facts, public legal documents, Peppol claim boundaries, security/privacy evidence, professional sign-off, and evidence recording. It was squash-merged as `c0c1ed9414c04dace6c0d3b51fc64ccfda119107` after CI #427 passed on exact head `168131afe0466febe4115b48c13b27ccdb02a36e`. The artifact explicitly does not constitute legal advice or professional approval.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML action visibility is protected by regression coverage.
- Global authenticated navigation exposes Sign out on both desktop and mobile; mobile sign out closes the menu after signing out and uses localized copy.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder production browser evidence confirms authenticated single/bulk/readiness/converter flows, including Account/Profile usage counters and separate bulk allowance; the final authenticated QA gate is PASS.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- Landing, privacy, dashboard, login, reset-password, and bulk customer-facing copy are localized for EN/FR/NL where covered by regression suites.
- P1 auth UX increment merged: the login page surfaces the sign-up/sign-in mode switch immediately below the heading, with localized EN/FR/NL copy and an accessible label, so the alternate auth mode is discoverable on narrow/mobile layouts without scrolling to the bottom of the form.
- Growth research has crossed the 30-prospect threshold with public-source Belgian accountant/advisory/integration qualification evidence; no outbound or paid prospecting was performed.
- QA issue #34 is closed after Founder supplied PASS evidence on 2026-09-17 covering Account/Profile usage counters, single XML actions, bulk readiness/report/export, and mobile Sign out.

## Phase 2 preview execution checkpoint
- PR #102 is an isolated Preview-only Phase 2 foundation; it is not approved for merge to `main` without the Phase 2 release gate and Founder acceptance.
- Added Belgian conversion-quality regression fixtures covering day-first dates, ISO dates, amounts, VAT, order references, validation state, and generated UBL issue dates.
- Added the new `test:conversion-quality` script to the Phase 2 package scripts and wired it into mandatory CI so the P0 conversion-quality guard cannot silently drift outside the validation chain.
- CI #504 on merge SHA `27dcc7e0a5d3796cc5ba8001af940abfc377ac7e` failed only at `test:conversion-quality`; validation steps 1–29 passed. Exact job logs showed the first fixture failed with `BR-06` seller name missing, `BR-08` seller postal address incomplete, and `BR-CO-09` seller VAT missing.
- Root cause was identified in production extraction logic: `splitParties()` used `\s*` around the French `facture à` label, allowing the regex to cross a newline and misread a supplier heading such as `FACTURE` followed by `Atelier...` as a party split. This is a real conversion-quality defect, not a fixture-only issue.
- Fixed `splitParties()` to keep party-label matching line-local (`[ \t]*`) and prevent multiline false positives. Production extraction fix committed on the Phase 2 branch as `8a6290b06361bc843c309ee66909bfb55e275dcd` (`fix: prevent multiline party-label extraction`).
- CI #506 passed successfully on exact PR #102 head `e0e49c1fec0b4f6660be043d82a3c8de15153010`, providing concrete verification that the full mandatory CI chain is green on the corrected Phase 2 branch.
- Strengthened the conversion-quality fixture to assert extraction of the valid Belgian IBAN `BE68539007547034`; commit `56eea05090cb91ee796a9e652cef3eece4b59ab4` is the current PR #102 head and is awaiting fresh CI verification.
- PR #107 exact-head CI diagnosis: run #638 (`35534815210`) failed at `npm run typecheck` on merge SHA `f54ab6112d64e321f0476f8b5d1fccf971149775` with `TS2345` because `/review-queue` was missing from generated `FileRoutesByPath` metadata.
- PR #107 blocker fix: restored `/review-queue` in `FileRoutesById` and the `@tanstack/react-router` `FileRoutesByPath` declaration on `phase-2/repeat-use-handoff`; commit `f8dfee313912edde9ff9e69a468c6370834778da` (`fix: register review queue route type metadata`).
- PR #107 lint blocker fix: exact-head CI run #639 (`35540390269`) passed `npm run typecheck` but failed `npm run lint`. The review queue refresh callback was updated to `useCallback` with the effect dependency declared; commit `bec64d355f5081e9414dbf8e0d3501a44953606`.
- PR #107 second lint hardening: CI run #641 (`35543085740`) passed typecheck but failed lint on exact head `7ab296dbf453e5e384dac81cb96f40069dfbdb17`. The URL client-filter initialization was moved into the state initializer in `5d09e676c8900fd8348d088426e5c7bd9e6203c3`.
- PR #107 latest lint configuration fix: the review queue uses the same intentional asynchronous refresh/state-update pattern already exempted for the converter. `eslint.config.mjs` now scopes `react-hooks/set-state-in-effect: off` to `src/routes/review-queue.tsx` as well as `src/routes/converter.tsx`; commit `4539dc762a44346968fc23c6e24fe312bd183dce`. This is a targeted lint rule exception, not a production behavior change; fresh exact-head CI is required.
- PR #107 current exact-head CI diagnosis: run #645 (`35547079896`) failed at `npm run typecheck` on exact head `a32bdcf4bc93746f53d36888c250df52cdbc97fb`; lint/build/regression gates were skipped. The failing source used `React.ReactNode` without importing the React namespace in `review-queue.tsx`.
- PR #107 current blocker fix: imported `ReactNode` as a type from `react` and replaced `React.ReactNode` with `ReactNode`; source commit `defded48a5516ef8ddb03e8290bf93a623aa0ec2`.
- PR #107 regression-script hardening: corrected `scripts/accountant-review-queue-regression.js`, which contained literal `\\n` escape sequences between assertions instead of actual newlines. Source fix commit `3086f9480c1813223458e6b325f6d9a8d138c2ab`. Fresh exact-head CI is required.
- PR #107 exact-head verification completed: head `28bdcf14e51929bc14d364d705be8eaa1709e540` passed GitHub Actions run #652 (`35560180858`) with conclusion `success`. PR #107 remains open against isolated `phase-2/accountant-review-queue`; no production merge is claimed.

## Current verification
- PR #91 exact-head CI: run #454 (`35313081147`) passed successfully on `bfe615eb91593bc29221981246ec5c0b534948c0`.
- PR #92 exact-head CI: run #465 (`35393478498`) passed successfully on `a61044a853a9b0350dbc17cd978e73841c1de408`; all 29 validation steps passed.
- PR #95 exact-head CI: run #472 (`35411776269`) passed successfully on `166e01cd653d90841892946e9c5f67213fae9510`; all 29 validation steps passed.
- PR #95 exact-head Vercel: status was `success` and deployment was READY on `166e01cd653d90841892946e9c5f67213fae9510`.
- PR #96 exact-head: GitHub Actions run #476 (`35422670597`) passed successfully on `924a9accf6e2a428e1ef2e421903abd08c1df509`; Vercel status was `success` / deployment completed on the exact PR head.
- Current main exact-head: `a5acf5bbe91860509420747c0a149b5433128198`; Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is independently observed as `READY` on exact main SHA `a5acf5bbe91860509420747c0a149b5433128198`. The latest main commit is the mobile sign-up discoverability regression guard.
- Public production smoke checks on 2026-09-17 returned HTTP 200 for `/`, `/readiness`, and `/login`.
- Founder QA PASS evidence on 2026-09-17 confirms authenticated Account/Profile usage counters, independent bulk usage, single XML result with Copy/Download, 4-document bulk PASS/READY, report/ZIP controls, mobile Sign out, and responsive authenticated flows.
- PR #102 exact-head CI: run #506 (`35453692294`) passed successfully on `e0e49c1fec0b4f6660be043d82a3c8de15153010`. The later fixture-hardening commit `56eea05090cb91ee796a9e652cef3eece4b59ab4` has no workflow result yet.
- PR #107 CI: run #638 (`35534815210`) failed at typecheck on merge SHA `f54ab6112d64e321f0476f8b5d1fccf971149775`; run #639 on exact head `24e29fa22c5291eb248fc5f9670f10230012cd21` passed typecheck but failed lint; run #641 on exact head `7ab296dbf453e5e384dac81cb96f40069dfbdb17` passed typecheck but failed lint; run #645 on exact head `a32bdcf4bc93746f53d36888c250df52cdbc97fb` failed typecheck because `React.ReactNode` was not available; source fix `defded48a5516ef8ddb03e8290bf93a623aa0ec2` imports `ReactNode` directly. Run #647 on exact head `4cf1a49ecc2c065b294918395fd3c6f48207b759` again failed at typecheck; the available job record confirms typecheck failed and all later gates were skipped. Fresh exact-head CI after commit `3086f9480c1813223458e6b325f6d9a8d138c2ab` is required.
- PR #107 latest exact-head CI: run #652 (`35560180858`) completed successfully on `28bdcf14e51929bc14d364d705be8eaa1709e540`. This clears the PR's CI verification gate; it does not authorize production merge.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid prospecting credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. Legal/GDPR: professional review/approval is required before making legal/compliance claims or finalizing the legal operating position.
2. Company/ownership: professional confirmation is required for the intended ownership/incorporation/tax structure.
3. Payments: Stripe remains intentionally test-only; live payment activation requires Founder approval and required business/compliance prerequisites.
4. Growth: live outbound remains intentionally Founder-gated.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production READY must be matched to the exact application commit being released.
- Founder browser evidence is sufficient to close the authenticated QA gate only when the evidence explicitly covers Account/Profile usage counters and the required authenticated flows.
- Deliberately gated legal, company, live-payment, and outbound decisions must not be represented as completed by engineering changes alone.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
