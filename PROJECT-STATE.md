# Peppol Suite — Project State

## Current execution checkpoint
- Main includes the latest engineering/pricing/legal/company preparation plus authenticated Account/profile navigation and document-based bulk quota enforcement.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results.
- The extraction defect was fixed: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing IBAN validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota.
- Admin/Founder test mode uses the same usage counters with a 1,000,000-unit test ceiling so QA usage reflects actual tested documents.
- Account 2.0 is implemented: customer command-center header, first-use onboarding CTA, subscription/entitlement card backed by pricing config, monthly reset indicator, security card, quick actions, and prominent conversion/bulk actions.
- The approved Peppol Suite logo is integrated in the shared shell. Responsive sizing now keeps the full “Peppol Suite” wordmark visible and switches to a compact mobile menu before the desktop navigation can overflow.
- The landing hero now has the approved enterprise blue/green ambient background treatment plus an invoice-to-Peppol visual panel on desktop; the visual panel is hidden on smaller screens so the mobile conversion CTA remains clean and readable.
- The Readiness Center is exposed at `/readiness`, the generated TanStack route tree registers it, and global desktop/mobile navigation includes an explicit `Readiness` item.
- The Readiness Center visual surface was refreshed to match the new enterprise system without changing readiness/conversion logic.
- CI run #270 (`35038372364`) was GREEN for typecheck, lint, build, regression, readiness, readiness-nav, OAuth/auth, Vercel adapters, bulk-history, freemium, quota, and Stripe test-mode checks. A subsequent current-head CI run was also recorded GREEN before the latest visual-only commits.
- Latest visual commits are `fef889c9cb52be2de5bc07360fc9e83e5b9a07f3`, `c2161df7346ef8c25a4c3d575d501a7df489aad5`, and this state update. The final production gate is to verify a Vercel deployment containing these current commits.
- Current Vercel project metadata reports production deployment `dpl_Ayvu3bRiq8B2Pmos9WbLzmvgBdh3` as READY, but it has not yet been independently matched to the current visual-refresh head. Do not claim the latest visual refresh is production-live until that match is verified.
- Pricing baseline remains unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount; no live billing activation.
- Authenticated conversion-history deletion remains implemented with same-origin protection, strict user ownership, audit event emission, confirmation-gated dashboard control, and matching Privacy disclosure.

## Current launch posture
- Product/Engineering has completed the approved responsive brand/hero/readiness visual refresh in source.
- Production verification remains the only open gate for the latest visual-refresh head. The current production `/readiness` screenshot showing “Not Found” is consistent with the production bundle being older than the current main route tree; source route registration is present.
- Founder production browser screenshots prove successful PASS/READY conversion, bulk, and retry/duplicate history behavior. Fresh Account 2.0 browser verification remains Founder-side evidence.
- Legal/GDPR remains an external professional-review gate; technical copy has been hardened to avoid unsupported claims.
- Company/ownership remains a professional confirmation gate; the working direction must not be treated as incorporated/legal fact.
- Live Stripe/payment processing remains OFF; checkout code is explicitly test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid prospecting credits are authorized.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production `READY` status alone is insufficient; deployment must be matched to the current main head before claiming the latest source is live.
- Founder browser screenshots remain the required evidence for the final Account 2.0 UX/flow check.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
