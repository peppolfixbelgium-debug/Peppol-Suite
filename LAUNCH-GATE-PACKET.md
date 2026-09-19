# Peppol Suite — Launch Gate Review Packet

Purpose: keep the remaining non-engineering launch gates explicit and reviewable without treating professional/legal decisions as engineering-complete.

## 1. Founder production QA — VERIFIED / PASS

Current production:
- Main application commit: `a5acf5bbe91860509420747c0a149b5433128198`
- Vercel production deployment: `dpl_2LwLLHfe81Rd86bYnQ43y8HRNUbo` — `READY`
- Production alias: `https://peppol-suite.vercel.app`

Founder QA evidence was supplied on 2026-09-17 and recorded in QA issue #34. The evidence covers authenticated Account/Profile usage counters, independent bulk allowance, single XML Copy/Download, 4-document bulk PASS/READY, bulk report/ZIP controls, mobile Sign out, and responsive authenticated flows.

Gate status: VERIFIED / PASS. Issue #34 is closed.

## 2. Legal / GDPR — PROFESSIONAL REVIEW REQUIRED

Engineering/product facts prepared for review:
- The product processes invoice information supplied by customers for extraction, validation, conversion and related history features.
- Privacy UX is available in EN/FR/NL.
- Technical privacy regression coverage is part of CI.
- The product must not claim legal compliance merely because the technical controls exist.

Professional reviewer should confirm, at minimum:
- Controller/processor roles for the intended operating model.
- Lawful basis and transparency wording for each relevant processing purpose.
- Data retention/deletion periods and whether product history defaults match the intended policy.
- Subprocessor/vendor inventory and contractual requirements.
- International transfer requirements, if any.
- Data-subject rights workflow and operational contact details.
- Cookie/analytics consent requirements for the production configuration.
- DPA/ToS/privacy/cookie wording and jurisdiction-specific requirements.
- Whether invoice data requires any additional contractual or security controls for the target customer segments.

Gate status: NOT APPROVED BY ENGINEERING. Requires qualified professional review/approval.

## 3. Company / ownership / tax structure — PROFESSIONAL CONFIRMATION REQUIRED

Working product direction must not be treated as incorporated/legal fact.

Professional confirmation should cover:
- Intended owner/operator and shareholding structure.
- Appropriate jurisdiction/entity for operating the SaaS.
- Belgian/EU VAT registration and invoicing implications.
- Corporate tax and personal tax implications for the founders.
- Cross-border India/Belgium considerations where applicable.
- Banking/payment-account ownership.
- Beneficial-owner and registration obligations.
- Employment/conflict-of-interest considerations for the founder's existing employment.
- IP ownership and assignment for the product/code/brand.
- Insurance and contractual requirements appropriate to the service.

Gate status: NOT CONFIRMED BY ENGINEERING. Requires qualified legal/tax/company advice.

## 4. Stripe / payments — TEST ONLY

Current rule:
- Stripe remains test-mode only.
- No live payment processing is enabled by this engineering gate.
- Pricing baseline remains Founder-approved: Pro €14.90/month or €149/year; Business €44.90/month or €449/year; 16.7% annual discount.

Before any live activation, separately confirm:
- Business/entity details are finalized.
- Stripe account/business verification is complete.
- Production webhook/endpoints and secrets are configured for live mode.
- Live checkout/subscription behavior is tested with appropriate controls.
- Refund/cancellation/tax/invoice flows are reviewed.
- Required legal pages and customer disclosures are approved.
- Founder explicitly approves live activation.

Gate status: INTENTIONALLY OFF.

## 5. Growth / outbound — FOUNDER-GATED

- Public-source prospect research is prepared.
- No mass unsolicited campaign has been sent.
- No paid lead credits are authorized.
- First live outbound requires Founder approval.

Gate status: INTENTIONALLY OFF until Founder approval.

## Release principle

Engineering may make technical gates green when objective evidence exists. Professional-review and Founder-approval gates remain explicitly gated until the responsible decision-maker provides the required evidence or approval.
