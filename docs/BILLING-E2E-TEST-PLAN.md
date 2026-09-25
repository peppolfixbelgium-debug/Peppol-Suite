# Peppol Suite — Billing E2E Test Plan

**Purpose:** Verify the complete billing UX safely before Stripe/live payment activation.

## Admin sandbox flow

1. Open Pricing.
2. Choose a paid plan.
3. Continue to billing preview.
4. Sign in as the designated admin/founder account.
5. Confirm return to the billing flow.
6. Select the billing cycle and plan.
7. Open simulated checkout.
8. Complete the simulated payment.
9. Confirm success and account/billing navigation.

## Safety requirements

The sandbox must never:
- invoke Stripe Checkout;
- create a live subscription;
- charge money;
- alter production entitlements;
- expose simulated purchase controls to ordinary users.

## Regression cases

- Pricing paid CTA reaches billing.
- Unauthenticated billing preview offers sign-in.
- Login preserves a safe billing return path.
- Admin-only simulated checkout is enforced.
- Monthly/annual prices match the canonical pricing catalogue.
- Simulated success clearly reports no real charge.
- Stripe/live billing remains disabled.

## Evidence

Browser completion on the deployed build is required for runtime UX acceptance. Regression tests document and protect the safety boundary; they do not replace live browser evidence.
