# Peppol Suite — Project State

## Current execution checkpoint
- Main includes the latest engineering/pricing/legal/company preparation plus authenticated Account/profile navigation and document-based bulk quota enforcement.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results.
- The extraction defect was fixed: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing IBAN validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota.
- Admin/Founder test mode uses the same usage counters with a 1,000,000-unit test ceiling so QA usage reflects actual tested documents.
- Account 2.0 is implemented: customer command-center header, first-use onboarding CTA, subscription/entitlement card backed by pricing config, monthly reset indicator, security card, quick actions, and prominent conversion/bulk actions.
- The approved Peppol Suite logo is integrated in the shared shell. Responsive sizing now keeps the full “Peppol Suite” wordmark visible and switches to a compact mobile menu before the desktop navigation can overflow.
- The landing hero has the approved enterprise blue/green ambient background treatment plus an invoice-to-Peppol visual panel on desktop; the visual panel is hidden on smaller screens so the mobile conversion CTA remains clean and readable.
- The Readiness Center is exposed at `/readiness`, the generated TanStack route tree registers it, and global desktop/mobile navigation includes an explicit `Readiness` item.
- The Readiness Center visual surface was refreshed to match the new enterprise system without changing readiness/conversion logic.
- CI run #283 (`35040436154`) completed successfully on application commit `9ae713d77d494bc6a41cd03155b3f6e9781dca01`; every configured validation step passed: typecheck, lint, build, core regression, readiness/readiness-nav, OAuth/auth, Vercel adapters, bulk-history, freemium, quota, and Stripe test-mode.
- Production deployment `dpl_DSdhEtuqkKtPDTnZjtncxNHqiLTK` is READY and matched application commit `9ae713d77d494bc6a41cd03155b3f6e9781dca01`; aliases include `peppol-suite.vercel.app`.
- Live production verification after that deployment returned HTTP 200 for `/`, `/readiness`, `/validate`, `/bulk`, and `/login`. The production HTML uses the approved `#0B2545` theme color and the deployed `/logo.svg` contains the approved Peppol Suite connected-document mark and wordmark.
- Vercel production runtime-error aggregation reported no runtime errors in the 30-minute post-deployment check.
- The Vercel build completed successfully; it emitted only a non-failing Vite chunk-size warning for the existing large application/PDF bundles.
- Main now contains documentation-only evidence commit `2a68b60ef5bc79a97ea2538eb178fb3316a411a4` after the verified production deployment. It changes only `PROJECT-STATE.md`, so the deployed application bundle remains exactly the verified `9ae713d` application source; no additional production deployment is required for that docs-only change.
- CI run #285 (`35040661301`) for the documentation-only main commit also completed successfully with the full configured validation suite passing.
- Pricing baseline remains unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount; no live billing activation.
- Authenticated conversion-history deletion remains implemented with same-origin protection, strict user ownership, audit event emission, confirmation-gated dashboard control, and matching Privacy disclosure.

## Current launch posture
- Product/Engineering has completed the approved responsive brand/hero/readiness visual refresh in source and verified the application bundle in production.
- Production deployment and application-source matching are verified for the latest application changes; the only newer main commit is documentation-only evidence.
- Founder browser screenshots remain the required evidence for the final Account 2.0 UX/flow check; those screenshots already prove successful PASS/READY conversion, bulk, and retry/duplicate history behavior.
- Legal/GDPR remains an external professional-review gate; technical copy has been hardened to avoid unsupported claims.
- Company/ownership remains a professional confirmation gate; the working direction must not be treated as incorporated/legal fact.
- Live Stripe/payment processing remains OFF; checkout code is explicitly test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid prospecting credits are authorized.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production `READY` status must be matched to the application source being claimed as deployed; documentation-only commits do not change the application bundle.
- Founder browser screenshots remain the required evidence for the final Account 2.0 UX/flow check.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
