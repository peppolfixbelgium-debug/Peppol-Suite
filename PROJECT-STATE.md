# Peppol Suite — Project State

## Current execution checkpoint
- Main includes the latest engineering/pricing/legal/company preparation plus authenticated Account/profile navigation and document-based bulk quota enforcement.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results.
- The extraction defect was fixed: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing IBAN validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota.
- Admin/Founder test mode uses the same usage counters with a 1,000,000-unit test ceiling so QA usage reflects actual tested documents.
- Account 2.0 is implemented: customer command-center header, first-use onboarding CTA, subscription/entitlement card backed by pricing config, monthly reset indicator, security card, quick actions, and prominent conversion/bulk actions.
- The approved Peppol Suite logo is integrated in the shared shell. Mobile sizing now keeps the full “Peppol Suite” wordmark visible with a fixed responsive width and protected header controls.
- The landing hero now has the approved enterprise blue/green ambient background treatment plus an invoice-to-Peppol visual panel on desktop; the visual panel is hidden on small screens so the mobile conversion CTA remains clean and readable.
- The Readiness Center is exposed at `/readiness` and the global desktop/mobile navigation includes an explicit `Readiness` item.
- The generated TanStack route tree now registers `/readiness`, fixing the typecheck failure that previously prevented the readiness route from being a clean CI artifact.
- CI run #269 (`35038279849`) caught the generated-route-tree mismatch as a typecheck failure. That was fixed in `16d84ec4a3fed9c6921e12eb74988737b73b6338`.
- CI run #270 (`35038372364`) is GREEN: typecheck, lint, build, regression, readiness, readiness-nav, OAuth/auth, Vercel adapters, bulk-history, freemium, quota, and Stripe test-mode checks all passed.
- The latest production deployment before the final UI bundle was `dpl_Ayvu3bRiq8B2Pmos9WbLzmvgBdh3` for `0417d6743b2a4ddb34ef6aeb0c744963f1a03f68`, READY. The current `main` head is `16d84ec4a3fed9c6921e12eb74988737b73b6338`; Vercel has not yet independently exposed that head as a READY production deployment, so the final bundle is not yet claimed production-live.
- Pricing baseline remains unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount; no live billing activation.
- Authenticated conversion-history deletion remains implemented with same-origin protection, strict user ownership, audit event emission, confirmation-gated dashboard control, and matching Privacy disclosure.

## Current launch posture
- Product/Engineering has completed the approved responsive brand/hero refresh and Readiness discoverability/route registration; final production verification is pending the Vercel deployment for the current main head.
- Founder production browser screenshots prove successful PASS/READY conversion, bulk, and retry/duplicate history behavior. Fresh Account 2.0 browser verification remains Founder-side evidence.
- Legal/GDPR remains an external professional-review gate; technical copy has been hardened to avoid unsupported claims.
- Company/ownership remains a professional confirmation gate; the working direction must not be treated as incorporated/legal fact.
- Live Stripe/payment processing remains OFF; checkout code is explicitly test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid prospecting credits are authorized.

## Account/profile checkpoint — 2026-09-15
- Authenticated navigation exposes an Account link to the dashboard/profile surface.
- Account shows profile details, current plan, monthly usage cards, and conversion history.
- Admin accounts are explicitly marked as admin test mode.
- Usage cards show separate conversion and bulk-document counters with used/limit/remaining values.
- Account 2.0 adds customer-command-center framing, onboarding for unused Free accounts, pricing-backed subscription details, reset timing, security status, and quick-action navigation.
- The monthly reset countdown is calculated in an effect rather than during render, satisfying React purity lint.

## Quota semantics checkpoint — 2026-09-15
- Normal conversions consume `monthly_conversion_limit` document units.
- Bulk conversions consume `monthly_bulk_limit` per successfully saved document, not per ZIP/job/batch.
- Bulk history records use a distinct `kind: bulk` path so bulk document usage does not consume the normal conversion quota.
- Bulk quota reservation and history insertion are atomic through the same database CTE pattern used for normal conversion quota enforcement.
- Admin test mode uses the same usage counters with a 1,000,000-unit test ceiling, so Founder QA usage reflects actual tested documents.
- Bulk UI displays current bulk document units and stops based on the bulk-document allowance.
- Regression coverage asserts bulk document quota increments by one per document and blocks at the plan limit.

## Founder pricing baseline
- Free: 5 document units/month.
- Pro: €14.90/month or €149/year; 100 document units/month and 500 bulk document units/month.
- Business: €44.90/month or €449/year; 1,000 document units/month and 10,000 bulk document units/month.
- Annual discount baseline remains 16.7%.
- No live billing activation.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- CI run #270 (`35038372364`) is GREEN for the current route-tree-registered head.
- Production `READY` status has been independently observed for `dpl_Ayvu3bRiq8B2Pmos9WbLzmvgBdh3` at `0417d674...`; the later current-head bundle is awaiting its own Vercel deployment verification.
- Founder browser screenshots remain the required evidence for the final Account 2.0 UX/flow check.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
