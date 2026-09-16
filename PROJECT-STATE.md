# Peppol Suite — Project State

## Current execution checkpoint
- Current `main` tip is `50086c113b17d3a95b20db82fe5b0b65892e834d` after the mobile XML action visibility fix.
- Guided Fix is actionable, Readiness Center is localized, contextual Learn → Do → Verify help is implemented, and mobile XML actions are protected by regression coverage.
- The active P1 accountant/bulk increment is PR #81: bulk readiness summary, blocking-code grouping, and CSV readiness report export.
- The GitHub repository is PRIVATE; Vercel remains connected to the same repository/project.
- Founder independently exercised the authenticated production browser flow on 2026-09-15 and observed successful PASS/READY single, bulk, and retry/duplicate history results using synthetic fixtures.
- Extraction is hardened: VAT amount extraction ignores VAT-number/BE-number lines, and IBAN extraction accepts only candidates passing the existing validator.
- Bulk quota semantics are document-based: each successfully saved bulk document consumes one `bulk_used` unit; bulk does not consume normal conversion quota. Admin/Founder test mode uses the same counters with a 1,000,000-unit test ceiling.
- Account 2.0 exposes plan/entitlement, monthly reset, security, quick actions, conversion/bulk actions, and usage information.
- The landing hero visual is localized for EN/FR/NL, including invoice filename, UBL validity label, European-business assurance strip, and the pricing-card Popular badge.
- Privacy UX and copy are localized for EN/FR/NL, with `npm run test:privacy` guarding required technical disclosures and professional-review wording.
- Readiness Center provides a deterministic 0–100 readiness score across identity, parties, payment, amounts, invoice lines, and validation, with localized EN/FR/NL presentation.
- Guided Fix is actionable: supported blocking validation codes link directly to the relevant converter field or invoice-line section, with EN/FR/NL action copy.
- Growth research has crossed the 20-prospect threshold with public-source Belgian accountant/advisory qualification evidence; no outbound or paid prospecting was performed.
- QA issue #36 (authentication evidence gap) is closed as completed. QA issue #34 remains open only for Founder-authenticated Account/Profile usage-counter verification.
- `LAUNCH-GATE-PACKET.md` records the exact remaining Founder, legal/GDPR, company/ownership, payments, and Growth gates and the evidence/approval required for each.

## Current verification
- Latest verified main CI run #400 (`35131313607`) completed SUCCESS across the full validation chain, including Guided Fix and mobile XML regression.
- Current main commit has a successful Vercel status check, but production source-match for this exact commit has not been independently established.
- Existing source-matched production deployment recorded by QA is READY for application commit `7ba676d9056d2ed635a3c755deaab5c6c2842d36`.
- Production smoke checks returned HTTP 200 for `/`, `/readiness`, `/login`, and `/privacy` on the recorded source-matched deployment.
- Vercel runtime error check for the last 24 hours reported no runtime errors.
- PR #81 head `30efb92083b60312c77c99a867a1c1b5447b9335` has CI run #406 (`35144289218`) queued; GREEN is not claimed.

## Launch posture
- Pricing baseline is unchanged: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount. No live billing activation.
- Live Stripe/payment processing remains OFF; checkout is test-mode guarded.
- Growth outbound remains OFF pending Founder approval; no paid lead credits are authorized.
- Legal/GDPR remains an external professional-review gate; technical copy avoids unsupported legal/retention claims.
- Company/ownership remains a professional confirmation gate and is not treated as incorporated/legal fact.

## Remaining launch gates
1. **PR #81 verification:** CI must pass before merge; then production source-match must be verified for the merged `main` commit.
2. **Founder QA:** Founder verifies authenticated Account/Profile usage counters and shares screenshots/evidence. This remains the product/production evidence gate in QA issue #34.
3. **Legal/GDPR:** professional review/approval is still required before making legal/compliance claims or finalizing the legal operating position.
4. **Company/ownership:** professional confirmation is still required for the intended ownership/incorporation/tax structure.
5. **Payments:** Stripe remains intentionally test-only; live payment activation requires separate Founder approval and any required business/compliance prerequisites.
6. **Growth:** live outbound remains intentionally Founder-gated.

## Verification rules
- CI/deployment status must be independently observed before being called GREEN/READY.
- Production READY must be matched to the exact application commit being released.
- Founder browser evidence remains required for authenticated Account/Profile usage-counter verification.
- Deliberately gated legal, company, live-payment, and outbound decisions must not be represented as completed by engineering changes alone.

## Operating rule
Execute → verify → commit → record evidence → move to next blocker. Never claim GREEN without verifiable evidence.
