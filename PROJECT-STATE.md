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
- The Privacy page was simplified into a concise launch-readable surface with an at-a-glance disclosure, five technical data-handling cards, current user controls, and an explicit professional-review gate without inventing legal terms or retention periods.
- Privacy copy is localized for the existing EN/FR/NL language preference, keeping the technical disclosures and professional-review caveat aligned across languages.
- Added `scripts/privacy-regression.js` and wired `npm run test:privacy` into CI to guard EN/FR/NL presence, required technical disclosures, legal-review wording, and localized route wiring.
- Growth execution added six source-backed Belgian accountant/advisory prospects and discovery hypotheses in `docs/growth-prospect-research-2026-09-16.md`; no outbound or paid prospecting was performed.
- Latest execution head before the growth evidence update is `eb9f017064e52ddb718478c52db567e5d81e230f2`; GitHub currently exposes no Actions run for that exact commit yet, so CI GREEN is not claimed. Vercel reports a success status for the immediately preceding application head `73cb35018cefbef893fa9825694b96e49927f19a`.
- Production deployment `dpl_DSdhEtuqkKtPDTnZjtncxNHqiLTK` remains the independently verified READY deployment for application commit `9ae713d77d494bc6a41cd03155b3f6e9781dca01`; newer privacy/localization/test changes are not called production-live until source-matched deployment is independently verified.
- The previously verified production bundle returned HTTP 200 for `/`, `/readiness`, `/validate`, `/bulk`, and `/login`, used the approved `#0B2545` theme color, and contained the approved `/logo.svg` connected-document mark and wordmark.
- Vercel production runtime-error aggregation previously reported no runtime errors in the 30-minute post-deployment check.
- Pricing baseline remains unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount; no live billing activation.
- Authenticated conversion-history deletion remains implemented with same-origin protection, strict user ownership, audit event emission, confirmation-gated dashboard control, and matching Privacy disclosure.

## Current launch posture
- Product/Engineering has completed the approved responsive brand/hero/readiness visual refresh in source and verified the application bundle in production.
- The privacy UX, localization, and privacy regression gate are committed on main but require their own matching CI run and production-source verification before being called production-live.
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
