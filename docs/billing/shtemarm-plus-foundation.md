# Shtemarm Plus — subscription foundation

## Current scope

This change adds only the provider-neutral database foundation. It does **not** activate paid access, create a checkout session, charge a card, or deploy anything.

The initial monthly (990 AMD) and yearly (7,990 AMD) prices are proposals carried over from product planning. Both catalog rows are inserted with `is_active = false`, so they are not publicly listed and cannot be purchased until explicitly approved.

## Product boundary

- Free study banks, ordinary practice, and learning materials remain free.
- Plus features: AI tutor enhancements, advanced exams, result analytics, and personal progress.
- Subscription billing intervals: monthly and yearly.
- Currency: AMD for the initial Armenia-focused launch.

## Database objects

- `subscription_plans`: public read of active plans; service-role writes only.
- `user_subscriptions`: each learner can read only their own subscription; no browser-side writes.
- `payment_transactions`: each learner can read only their own payment history; no browser-side writes.
- `subscription_webhook_events`: service-role-only idempotency ledger. Store a SHA-256 payload digest, not raw payment payloads.
- `current_user_has_plus()`: authenticated, read-only entitlement check based on the verified Supabase Auth identity.

All tables have RLS enabled. Client roles have no direct write grants. Provider callbacks and trusted server code must be the only paths that create or change subscription/payment state.

## Required next implementation steps

1. Generate/update Supabase database types from the applied migration.
2. Add server-only entitlement helpers that validate the Supabase bearer token with `auth.getUser(token)`; never trust a user ID or paid flag from the browser.
3. Add provider adapter interfaces and signature-verified webhook handlers. Enforce event idempotency before applying state changes.
4. Add the pricing and subscription pages, initially showing a non-purchasable preview while plans are inactive.
5. Add feature gates to server endpoints, not just UI components. Keep cached/public explanations and the existing free learning flow available.
6. Add tests for cross-account isolation, forged client state, duplicate webhooks, failed payments, cancellation-at-period-end, and expiry.
7. Confirm provider availability, fees, recurring-payment support, merchant onboarding, business/tax requirements, and guardian involvement for under-18 customers before live checkout.

## Security invariants

- Never store card number, CVV, bank login, provider secret, or raw webhook body.
- Verify webhook signatures against the raw request body before parsing/processing.
- Use a unique provider/event ID and process each event at most once.
- A successful redirect in the browser is not proof of payment.
- Grant access only after a verified provider event updates the server-owned subscription record.
- On provider/database uncertainty, fail closed for paid features without breaking free features.
- Cancellation-at-period-end retains access only through the already-paid period.
