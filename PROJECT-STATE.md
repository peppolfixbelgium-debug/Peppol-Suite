# Peppol Suite — Project State

## Current execution checkpoint
- **Current `main` application checkpoint:** `a5acf5bbe91860509420747c0a149b5433128198` (PR #97 mobile sign-up discoverability regression guard merged; production deployment is READY).
- **P1 Growth evidence third qualification pass:** PR #96 added five further public-source Belgian targets — My Catalyst, Niboo Belgium, EY Belgium, Arnold & Siedsma Belgium, and Guliel — with observed workflow-fit signals and founder-led discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- **PR #96 exact-head verification:** head `924a9accf6e2a428e1ef2e421903abd08c1df509` passed GitHub Actions run #476 (`35422670597`) with conclusion `success`. Vercel status for the exact PR head was `success` with deployment completed.
- **PR #96:** squash-merged to `main` as `08df39e0b7f54522e3a9706b9575cc3b3e740ba5` after exact-head CI and deployment evidence.
- **Post-merge main deployment:** Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is `READY` on exact main SHA `a5acf5bbe91860509420747c0a149b5433128198`.
- **P1 Growth evidence second qualification pass:** PR #95 added five further public-source targets — Viseeon Belgium, Accounti, Filotax, OBS Solutions, and TSC Experts — with workflow-fit signals and discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- **PR #95 exact-head verification:** head `166e01cd653d90841892946e9c5f67213fae9510` passed GitHub Actions run #472 (`35411776269`) with conclusion `success`; all 29 validation steps completed successfully. Vercel status for the exact PR head was `success`/READY.
- **PR #95:** squash-merged to `main` as `d64b64ecc34bb8b6940714b7d1f74d4a1eb98437` after exact-head CI and deployment evidence.
- **P1 Peppol claim-boundary hardening:** PR #92 adds mandatory regression coverage across README, Terms, and EN/FR/NL product copy. It guards the explicit non-Access Point/no-network-transmission boundary and rejects unsupported transmission/legal/tax/accounting/acceptance guarantee wording. No pricing/payment behavior changes.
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
- QA issue #34 is closed after Founder supplied PASS evidence on 2026-09-17 covering Account/Profile usage counters, single XML actions, bulk readiness/report/export, and mobile Sign out.

## Phase 2 preview execution checkpoint
- **PR #102** is an isolated Preview-only Phase 2 foundation; it is not approved for merge to `main` without the Phase 2 release gate and Founder acceptance.
- Added Belgian conversion-quality regression fixtures covering day-first dates, ISO dates, amounts, VAT, order references, validation state, and generated UBL issue dates.
- Added the new `test:conversion-quality` script to the Phase 2 package scripts and wired it into mandatory CI so the P0 conversion-quality guard cannot silently drift outside the validation chain.
- CI #506 passed successfully on exact PR #102 checkpoint `e0e49c1fec0b4f6660be043d82a3c8de15153010` after the multiline party-label extraction fix; later Phase 2 commits required fresh verification.
- **P0 accountant workspace:** PR #105 adds `/workspace` with authenticated client review history and client switching. Commit `29c21686136c55152bb15009d9cc404f7b4d1522` repaired generated TanStack route registration for `/workspace`.
- **P0 CI-blocker diagnosis and recovery:** the Phase 2 CI workflow referenced five mandatory regression scripts, but PR #105's `package.json` did not define those scripts and the script files were absent from the branch. Restored the exact Phase 2 regression scripts and npm commands from the established Phase 2 foundation in commit `0d41e05dd377ed1be432b190b277d6067855621d`.
- CI reliability was further hardened in the same execution by adding `workflow_dispatch` while retaining `phase-2/**` push coverage and all mandatory accountant/workspace/onboarding regression steps. Fresh CI is still required; no GREEN/READY claim is made.
- **P0 workspace isolation hardening:** reset workspace rows, selected client, and loading state whenever the authenticated user changes, and ignore stale async conversion-history responses. This prevents a previous account's queue from remaining visible during account transitions. Code commit `71001742f3108491dd6dae3b1ca06f2da4470161`; regression guard commit `6f66f6f954019233d67bd41f37dc4762d869a102`.
- **P0 workspace regression contract correction:** commit `d57f9d818a35353e464831e7282168cb5f7e4351` aligned `scripts/workspace-regression.js` with the actual PR #105 implementation. The prior regression expected unrelated storage/client-creation/usage-API/localization structures that `/workspace` does not implement. The revised gate checks the shipped accountant workflow: authenticated conversion history, client grouping/switching, ready/review counts, continuation links, account-switch reset, stale async protection, localized date formatting, and mobile shell navigation. Exact-head CI is still required and currently has no observable run.

## Current verification
- PR #91 exact-head CI: run #454 (`35313081147`) passed successfully on `bfe615eb91593bc29221981246ec5c0b534948c0`.
- PR #92 exact-head CI: run #465 (`35393478498`) passed successfully on `a61044a853a9b0350dbc17cd978e73841c1de408`; all 29 validation steps passed.
- PR #95 exact-head CI: run #472 (`35411776269`) passed successfully on `166e01cd653d90841892946e9c5f67213fae9510`; all 29 validation steps passed.
- PR #95 exact-head Vercel: status was `success` and deployment was READY on `166e01cd653d90841892946e9c5f67213fae9510`.
- PR #96 exact-head CI: run #476 (`35422670597`) passed successfully on `924a9accf6e2a428e1ef2e421903abd08c1df509`; Vercel status was `success` / deployment completed on the exact PR head.
- **Current main exact-head:** `a5acf5bbe91860509420747c0a149b5433128198`; Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is independently observed as `READY` on the exact SHA.
- **PR #105 current exact head:** `d57f9d818a35353e464831e7282168cb5f7e4351`. A prior Vercel deployment for the branch was observed READY, but a subsequent deployment hit Vercel's daily deployment rate limit; GitHub's commit-specific workflow query currently returns no run for the new exact head, so CI is not verified.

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
