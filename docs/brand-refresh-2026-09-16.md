# Peppol Suite — Enterprise Brand Refresh

Date: 2026-09-16

## Founder direction

The current Peppol Suite logo is not considered suitable for the product's intended enterprise SaaS positioning. The redesign is an approved product workstream and must preserve application functionality while improving brand credibility.

## Design brief

- Position: trustworthy, modern, technical, enterprise SaaS
- Audience: accountants, finance teams, SMEs, ERP/accounting consultants, and larger businesses
- Core visual idea: structured digital documents + trusted exchange/validation, expressed abstractly rather than as a generic invoice icon
- Wordmark: clean, highly legible `Peppol Suite`
- Mark: distinctive at favicon/app-icon size and usable independently from the wordmark
- Variants: light background, dark background, compact icon
- Avoid: generic document/check clip-art, overly complex Peppol motifs, literal currency symbols, gradients that reduce legibility, and visual similarity to GST Desk

## Enterprise visual system

Primary palette direction:
- Deep navy: #0B2545
- Digital blue: #2563EB
- Validation green: #10B981
- Optional sparse accent: #F97316

The palette is a design direction, not a requirement to use every color in every component.

## Delivery sequence

1. Establish the master vector mark and wordmark.
2. Produce compact/favicon and light/dark variants.
3. Integrate branding into authenticated navigation, account/dashboard, and login surfaces without changing business logic.
4. Add visual regression/source-contract coverage where practical.
5. Run full CI before any production deployment claim.
6. Verify the deployed production experience independently.

## Guardrails

- Do not alter conversion, quota, authentication, billing, or extraction logic as part of the brand refresh.
- Keep Stripe live billing OFF.
- Do not claim the new branding is production-visible until the deployed SHA and live UI are independently verified.
