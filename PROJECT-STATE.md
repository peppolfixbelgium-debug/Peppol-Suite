# Peppol Suite — Project State

## Current execution checkpoint
- **Current `main` application checkpoint:** `a5acf5bbe91860509420747c0a149b5433128198` (PR #97 mobile sign-up discoverability regression guard merged; production deployment is READY).
- **P0 Phase 2 accountant workspace:** PR #106 is the active isolated implementation on `phase-2/accountant-workflow`, based on merged review-queue commit `7a1e426f0ce2e2217a458a407c1978415617e866`. It remains isolated from production `main`.
- **PR #106 accountant-workflow UX hardening (2026-09-21):** commit `b7efc8b2fda773113c71290396eed8bec5b7f231` scopes the visible review count to the selected accountant client and shows that client's Ready/Needs review state in the queue card, avoiding a misleading global count when switching clients. A follow-up source correction `55edcf05bcc05ee78a54516ab26ae2d49488612b` closes the bulk workflow link correctly.
- **PR #106 regression coverage:** commit `df5a0f5463ec18c2aec593a0c9836960a999e803` guards the selected-client count and localized status rendering in `scripts/accountant-workflow-regression.js`.
- **PR #106 CI trigger hardening (2026-09-21):** commit `6e756963c598de9fec407cff472ea2091b3aaf2b` adds `phase-2/**` to the CI push trigger, so isolated Phase 2 branch pushes independently invoke the same mandatory validation workflow instead of relying only on pull-request events. No production branch or application behavior changed.
- **PR #106 exact-head CI status:** latest source head before the CI-trigger commit was `df5a0f5463ec18c2aec593a0c9836960a999e803`; GitHub commit-specific workflow queries had not produced an observable run. The CI trigger hardening commit `6e756963c598de9fec407cff472ea2091b3aaf2b` is intended to close that observability/execution gap; fresh workflow evidence is still required before GREEN is claimed.
- **P1 Growth evidence third qualification pass:** PR #96 added five further public-source Belgian targets — My Catalyst, Niboo Belgium, EY Belgium, Arnold & Siedsma Belgium, and Guliel — with observed workflow-fit signals and founder-led discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- **PR #96 exact-head verification:** head `924a9accf6e2a428e1ef2e421903abd08c1df509` passed GitHub Actions run #476 (`35422670597`) with conclusion `success`. Vercel status for the exact PR head was `success` with deployment completed.
- **PR #96:** squash-merged to `main` as `08df39e0b7f54522e3a9706b9575cc3b3e740ba5` after exact-head CI and deployment evidence.
- **Post-merge main deployment:** Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is `READY` on exact main SHA `a5acf5bbe91860509420747c0a149b5433128198`.
- **P1 Growth evidence second qualification pass:** PR #95 added five further public-source targets — Viseeon Belgium, Accounti, Filotax, OBS Solutions, and TSC Experts — with workflow-fit signals and discovery hypotheses. Research only; no customer contact, outbound, or paid prospecting.
- **PR #95 exact-head verification:** head `166e01cd653d90841892946e9c5f67213fae9510` passed GitHub Actions run #472 (`35411776269`) with conclusion `success`; all 29 validation steps completed successfully. Vercel status for the exact PR head was `success`/READY.
- **PR #95:** squash-merged to `main` as `d64b64ecc34bb8b6940714b7d1f74d4a1eb98437` after exact-head CI and deployment evidence.
- **P1 Peppol claim-boundary hardening:** PR #92 adds mandatory regression coverage across README, Terms, and EN/FR/NL product copy. It guards the explicit non-Access Point/no-network-transmission boundary and rejects unsupported transmission/legal/tax/accounting/acceptance guarantee wording. No pricing/payment behavior changes.
- **PR #92 exact-head verification:** head `a61044a853a9b0350dbc17cd978e73841c1de408` passed GitHub Actions run #465 (`35393478498`) with conclusion `success`; all 29 validation steps passed. PR #92 was squash-merged to `main` as `b883488bf0f7da46327230da36d90af70834135d`.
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
- CI #504 on merge SHA `27dcc7e0a5d3796cc5ba8001af940abfc377ac7e` failed only at `test:conversion-quality`; validation steps 1–29 passed. Exact job logs showed the first fixture failed with `BR-06` seller name missing, `BR-08` seller postal address incomplete, and `BR-CO-09` seller VAT missing.
- Root cause was identified in production extraction logic: `splitParties()` used `\s*` around the French `facture à` label, allowing the regex to cross a newline and misread a supplier heading such as `FACTURE` followed by `Atelier...` as a party split. This is a real conversion-quality defect, not a fixture-only issue.
- Fixed `splitParties()` to keep party-label matching line-local (`[ \t]*`) and prevent multiline false positives. Production extraction fix committed on the Phase 2 branch as `8a6290b06361bc843c309ee66909bfb55e275dcd` (`fix: prevent multiline party-label extraction`).
- The fix intentionally leaves legitimate same-line `facture à`, `bill to`, `client`, `customer`, and related labels supported while preventing the newline-crossing false match.
- **CI #506 passed successfully on exact PR #102 head `e0e49c1fec0b4f6660be043d82a3c8de15153010`**, providing concrete verification that the full mandatory CI chain is green on the corrected Phase 2 branch.
- Strengthened the conversion-quality fixture to assert extraction of the valid Belgian IBAN `BE68539007547034`; commit `56eea05090cb91ee796a9e652cef3eece4b59ab4` is the current PR #102 head and is awaiting fresh CI verification.
- **PR #106 accountant-workflow hardening (2026-09-20):** fixed missing `/accountant-workspace` registration in `src/routeTree.gen.ts` at commit `1cb446bdae0f4131474e0b365fa1f1c3c84607e9`. The exact head has a successful Vercel Preview deployment; GitHub's observable check run is Vercel-only and does not constitute application CI.
- **PR #106 regression hardening (2026-09-20):** commit `f840dec796451a5cfaf92e5bc2669c78a3db0cfc` strengthens `scripts/accountant-workflow-regression.js` to forbid browser/backend persistence APIs (`localStorage`, `sessionStorage`, `indexedDB`, `createClient`, `supabase`, `fetch`) for this explicitly Preview-only slice and to verify `/accountant-workspace` is present in `routeTree.gen.ts`. Fresh exact-head CI remains required.
- **PR #106 localization hardening (2026-09-21):** commit `7185ecda59157ea65d9e44b040a8eed0d83e0792` localizes the accountant workspace's dashboard handoff for EN/FR/NL instead of leaving the navigation label hard-coded in English. Regression guard commit `e5113a43ea6793bb082f2f86bf3dbdf2e8299e9a` asserts all three localized values and the rendered localized lookup. Fresh exact-head CI remains required.
- **PR #106 accessibility hardening (2026-09-21):** retargeted PR #106 onto the merged Phase 2 review-queue base `phase-2/accountant-review-queue` and added an `aria-live="polite"` announcement region for client status changes. Regression coverage now asserts the live-region guard. Source commits: `38615a8ccf1f9b7072bc5c04d9bc69d41799ca34` and `d0830ec55867300396e60b311e6f4cd328375f6e`.
- **PR #106 selected-client queue hardening (2026-09-21):** commit `b7efc8b2fda773113c71290396eed8bec5b7f231` makes the review queue card reflect the currently selected client rather than a misleading global review count. Follow-up source correction `55edcf05bcc05ee78a54516ab26ae2d49488612b` closes the bulk workflow link correctly. Regression commit `df5a0f5463ec18c2aec593a0c9836960a999e803` guards the selected-client count and localized status rendering.
- **PR #106 CI trigger hardening (2026-09-21):** commit `6e756963c598de9fec407cff472ea2091b3aaf2b` adds `phase-2/**` to the CI push trigger so isolated Phase 2 branch pushes invoke the mandatory validation workflow directly. This is CI infrastructure only; production `main`, pricing, payment behavior, and legal/company gates are unchanged.

## Current verification
- PR #91 exact-head CI: run #454 (`35313081147`) passed successfully on `bfe615eb91593bc29221981246ec5c0b534948c0`.
- PR #92 exact-head CI: run #465 (`35393478498`) passed successfully on `a61044a853a9b0350dbc17cd978e73841c1de408`; all 29 validation steps passed.
- PR #95 exact-head CI: run #472 (`35411776269`) passed successfully on `166e01cd653d90841892946e9c5f67213fae9510`; all 29 validation steps passed.
- PR #95 exact-head Vercel: status was `success` and deployment was READY on `166e01cd653d90841892946e9c5f67213fae9510`.
- **PR #96 exact-head:** GitHub Actions run #476 (`35422670597`) passed successfully on `924a9accf6e2a428e1ef2e421903abd08c1df509`; Vercel status was `success` / deployment completed on the exact PR head.
- **Current main exact-head:** `a5acf5bbe91860509420747c0a149b5433128198`; Vercel production deployment `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` is independently observed as `READY` on the exact SHA. The latest main commit is the mobile sign-up discoverability regression guard.
- Public production smoke checks on 2026-09-17 returned HTTP 200 for `/`, `/readiness`, and `/login`.
- Founder QA PASS evidence on 2026-09-17 confirms authenticated Account/Profile usage counters, independent bulk usage, single XML result with Copy/Download, 4-document bulk PASS/READY, report/ZIP controls, mobile Sign out, and responsive authenticated flows.
- **PR #102 exact-head CI:** run #506 (`35453692294`) passed successfully on `e0e49c1fec0b4f6660be043d82a3c8de15153010`. The later fixture-hardening commit `56eea05090cb91ee796a9e652cef3eece4b59ab4` has no workflow result yet.
- **PR #106 exact-head verification:** latest source head before CI-trigger hardening `df5a0f5463ec18c2aec593a0c9836960a999e803` had no observable GitHub Actions run. CI trigger hardening commit `6e756963c598de9fec407cff472ea2091b3aaf2b` was pushed to the isolated branch, but its workflow run is not yet observable; therefore CI is still NOT GREEN.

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
