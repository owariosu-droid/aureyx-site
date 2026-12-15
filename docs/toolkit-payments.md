# Toolkit payments: owner setup

The site has US$12 one-time and US$2/month plan cards. **Sales are disabled.**
The public v4.1.0 GitHub app and source remain public. This change does not add
native app licensing, a customer account system, a webhook, or protected file
delivery. Browser tools stay free with resource limits; buying the Mac app does
not unlock browser limits.

## 1. Finish your Stripe account

Sign in at https://dashboard.stripe.com/register on your own device. Complete
Stripe’s business, identity, and payout steps there. Keep passwords, bank details,
and API keys out of chat and GitHub. A Stripe login on your device is not shared
with Codex.

The site uses hosted **Stripe Payment Links**. They support cards, Link, and
eligible wallets without loading payment scripts or handling card details here.
Availability depends on the Stripe account, buyer, and device.

## 2. Prepare delivery before charging

Choose a paid release and place its app/update files in private storage. Keep the
already public 4.1.0 release public unless you explicitly choose otherwise.
Publishing a pay button does not protect a public GitHub download.

Implement and test a delivery service that verifies Stripe’s webhook signature
and the purchased price, currency, payment status, and subscription state on the
server. Deliver expiring signed download links after confirmed payment, handle
repeated events idempotently, and support receipt-based access, refunds, and
subscription cancellation. A success-page redirect or browser flag is not proof
of payment. Protect updates as well as the initial app download. The native app’s
existing public updater is not a paid entitlement check.

Until this exists, do not enable either deployment switch below. Do not accept
payments for downloads that cannot be delivered.

## 3. Create two prices and Payment Links

Use Stripe’s test environment first. In the product catalog create **Aureyx
Toolkit for Mac** with these USD prices:

| Price | Billing | Terms shown on the site |
| --- | --- | --- |
| $12 | One time | Keep the purchased version; updates throughout version 4 |
| $2 | Monthly | Current paid downloads/updates while subscribed; cancel before the next billing date; downloaded copies keep working |

Create a Payment Link for each price. Do not enable customer-selected quantities
or adjustable pricing. Enable Link/cards and eligible wallets. Show your support
contact, cancellation instructions, refund policy, and any applicable tax before
payment. Enable customer receipts and a customer portal for cancellation.
Connect the delivery service to both prices and test successful, declined,
refunded, canceled, and duplicate-event flows. Test-mode purchases must never
grant live access. The subscription costs $24 over a full year; the site makes
this clear alongside the $12 one-time option.

When the account is active and delivery works, create the corresponding live
prices and live Payment Links. Their public URLs start with
`https://buy.stripe.com/`. These public URLs can be shared; secret API/webhook
keys must be stored privately in the delivery service’s host settings.

## 4. Connect the live links to this site

In the Vercel project’s environment variables set:

```dotenv
TOOLKIT_STRIPE_ONE_TIME_URL=https://buy.stripe.com/YOUR_LIVE_ONE_TIME_LINK
TOOLKIT_STRIPE_MONTHLY_URL=https://buy.stripe.com/YOUR_LIVE_MONTHLY_LINK
TOOLKIT_DELIVERY_READY=true
TOOLKIT_PAYMENTS_ENABLED=true
```

Use the actual generated URLs, not the examples. These switches are owner
deployment controls, not access control for downloaded software. Both valid live
URLs and both switches are required; otherwise all paid buttons stay disabled.
Test links, arbitrary hosts, credentials, query strings, and fragments are
rejected. This site needs no Stripe secret key for hosted links.

Redeploy and verify the exact $12 one-time and $2/month links, final checkout
totals, receipt delivery, protected downloads, and customer cancellation. To stop
new purchases, turn off `TOOLKIT_PAYMENTS_ENABLED` and redeploy. Existing Stripe
subscriptions continue until canceled in Stripe; hiding buttons does not cancel
billing. Keep the delivery service running for existing buyers.

## Preview artwork

The chat’s three native app screenshots were not mounted as files in the
workspace. The current page contains a labeled HTML interface guide rather than
claiming to show those originals. Replace it with the actual images when the
originals are available; optimize the assets instead of committing giant exports.

Stripe references: [Payment Links](https://docs.stripe.com/payment-links) and
[order fulfillment](https://docs.stripe.com/payments/checkout/fulfill-orders).
