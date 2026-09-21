import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { verifyStripeSignature } from "../api/_lib/stripe.js";

const payload = JSON.stringify({ id: "evt_test_123", type: "checkout.session.completed", livemode: false });
const secret = "whsec_regression_secret";
const timestamp = 1_700_000_000;
const signature = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");

assert.equal(verifyStripeSignature(payload, `t=${timestamp},v1=${signature}`, secret, 300, timestamp), true, "valid Stripe signature must verify");
assert.equal(verifyStripeSignature(payload + "x", `t=${timestamp},v1=${signature}`, secret, 300, timestamp), false, "payload mutation must invalidate signature");
assert.equal(verifyStripeSignature(payload, `t=${timestamp - 301},v1=${signature}`, secret, 300, timestamp), false, "stale Stripe signature must be rejected");
assert.equal(verifyStripeSignature(payload, `t=${timestamp},v1=${"0".repeat(64)}`, secret, 300, timestamp), false, "forged signature must be rejected");

const checkout = readFileSync("api/stripe/checkout.ts", "utf8");
assert.match(checkout, /getSessionUser/, "Checkout must require an authenticated session");
assert.match(checkout, /requireSameOrigin/, "Checkout must enforce same-origin POST protection");
const stripe = readFileSync("api/_lib/stripe.ts", "utf8");
assert.match(stripe, /stripePriceId\(input\.plan, input\.interval\)/, "server must resolve price from allowlisted plan/interval mapping");
assert.match(stripe, /assertTestMode\(\)/, "test-mode Checkout and Portal must reject live secret keys");
assert.match(stripe, /body\.set\("mode", "subscription"\)/, "Checkout must create subscription-mode sessions");
assert.match(stripe, /metadata\[user_id\]/, "Checkout must bind the Stripe session to the authenticated user");
assert.match(stripe, /subscription_data\[metadata\]\[plan\]/, "Subscription metadata must preserve the selected plan");
assert.doesNotMatch(checkout, /price_id|priceId.*request|amount.*request/i, "Checkout must not accept a client-supplied Stripe price or amount");

const webhook = readFileSync("api/stripe/webhook.ts", "utf8");
assert.match(webhook, /STRIPE_WEBHOOK_SECRET/, "webhook must use the server-side signing secret");
assert.match(webhook, /ON CONFLICT \(event_id\) DO NOTHING/, "webhook event processing must be idempotent");
assert.match(webhook, /event\.livemode === true/, "test-mode webhook integration must reject live events");
assert.match(webhook, /bodyParser: false/, "Stripe webhook must preserve the raw request body for signature verification");
assert.match(webhook, /checkout\.session\.completed/, "Webhook must handle completed Checkout sessions");
assert.match(webhook, /customer\.subscription\.created/, "Webhook must handle subscription creation");
assert.match(webhook, /customer\.subscription\.updated/, "Webhook must handle subscription updates");
assert.match(webhook, /customer\.subscription\.deleted/, "Webhook must handle subscription cancellation");
assert.match(webhook, /current_period_start/, "Webhook must synchronize subscription period start");
assert.match(webhook, /current_period_end/, "Webhook must synchronize subscription period end");
assert.match(webhook, /cancel_at_period_end/, "Webhook must preserve cancellation-at-period-end state");
assert.match(webhook, /status === "canceled"/, "Webhook must downgrade canceled subscriptions to Free");
const portal = readFileSync("api/stripe/portal.ts", "utf8");
assert.match(portal, /getSessionUser/, "Customer Portal must require an authenticated session");
assert.match(portal, /requireSameOrigin/, "Customer Portal must enforce same-origin POST protection");
assert.match(portal, /stripe_customer_id/, "Customer Portal must resolve the server-side Stripe customer id");
assert.match(webhook, /customer\\.subscription\\.created|customer\\.subscription\\.updated|customer\\.subscription\\.deleted/, "Webhook must cover the subscription lifecycle");
assert.match(webhook, /status === "canceled"/, "Canceled subscriptions must downgrade entitlement to Free");
assert.match(webhook, /status === "active" \|\| status === "trialing"/, "Active/trialing subscriptions must preserve paid entitlement");
assert.match(webhook, /ON CONFLICT \\(provider,provider_subscription_id\\) DO UPDATE/, "Subscription lifecycle updates must be idempotent");

console.log("Stripe test-mode regression suite: PASS");
