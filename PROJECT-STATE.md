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
- The landing hero visual is now localized for EN/FR/NL: invoice filename, UBL validity label, and European-business assurance strip follow the selected language. Regression coverage was added and merged in PR #53.
- The Readiness Center is exposed at `/readiness`, the generated TanStack route tree registers it, and global desktop/mobile navigation includes an explicit `Readiness` item.
- The Readiness Center visual surface was refreshed to match the new enterprise system without changing readiness/conversion logic.
- The Privacy page was simplified into a concise launch-readable surface with an at-a-glance disclosure, five technical data-handling cards, current user controls, and an explicit professional-review gate without inventing legal terms or retention periods.
- Privacy copy is localized for the existing EN/FR/NL language preference, keeping the technical disclosures and professional-review caveat aligned across languages.
- Added `scripts/privacy-regression.js` and wired `npm run test:privacy` into CI to guard EN/FR/NL presence, required technical disclosures, legal-review wording, and localized route wiring.
- Growth execution added six source-backed Belgian accountant/advisory prospects and discovery hypotheses in `docs/growth-prospect-research-2026-09-16.md`; no outbound or paid prospecting was performed.
- CI run #308 (`35056587141`) exposed a stale `test:freemium-product` assertion after Privacy was localized into `src/lib/peppol/privacy-copy.ts`; all earlier CI steps through privacy/auth/Vercel/bulk-history passed before that assertion failed.
- Fixed the regression in `f7f285cb006655b9d984492aa2ccc32281fd6fa7` so the product gate validates the canonical localized Privacy copy source instead of assuming English strings live in the route component. The fix also retains the existing prohibition on implying live Stripe processing.
- A fresh Actions run for `f7f285cb006655b9d984492aa2ccc32281fd6fa7` has not appeared yet, so CI GREEN is not claimed. The failing run #308 is concrete evidence that the regression fix was necessary.
- Production deployment remains independently verified only for the previously matched application commit `9ae713d77d494bc6a41cd03155b3f6e9781dca01`; the privacy/localization/test changes are not called production-live until source-matched deployment is independently verified.
- Pricing baseline remains unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount; no live billing activation.
- Authenticated conversion-history deletion remains implemented with same-origin protection, strict user ownership, audit event emission, confirmation-gated dashboard control, and matching Privacy disclosure.

## Current launch posture
- Product/Engineering has completed the approved responsive brand/hero/readiness visual refresh in source and verified the application bundle in production.
- The privacy UX, localization, and privacy regression gate are committed on main; the stale freemium regression contract has now been corrected and awaits fresh CI verification plus production-source verification before being called production-live.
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
