---
name: payments-email-jobs
description: "Take payments, send email and run background work without losing or doubling anything: Stripe checkout and webhooks, refunds, subscriptions and fair cancelling, email that reaches the inbox (SPF, DKIM, DMARC), job queues and retries. Includes email-dns.mjs to check a domain. Use when adding checkout, subscriptions, webhooks, confirmation or marketing email, reminders or scheduled jobs, or when email lands in spam."
---

# Payments, email and background jobs

These three belong together: each talks to another company, and that company can be slow, down, or say the same thing twice.
Checked **2026-12-27**. The working version is in [../tested-backend/SKILL.md](../tested-backend/SKILL.md).

## 1. One rule for all three

**Anything can happen zero times, twice, late, or in the wrong order.** So:

- Save *what must happen* in the same database transaction as *why*. A booking and its "send email" job are saved together,
  or not at all.
- Give each piece of work a key, and let the database refuse a second one with the same key.
- Never call another company inside a database transaction.

## 2. Payments

1. Your server works out the price from your own data. The browser sends only *which* thing.
2. Save the order as "waiting", then create the payment page with an idempotency key made from the order.
3. The customer pays on Stripe's page, so card numbers never touch your server.
4. **The webhook makes it real, not the "thank you" page.** People close the tab, and anyone can open that address.
5. The thank-you page reads the order's state and says "Confirming your payment…" while it waits.

| Webhook step | Why |
|---|---|
| Read the raw bytes, then check the signature, then parse | Parsing first changes the bytes. In Next.js: `await request.text()` |
| Refuse messages older than five minutes | Someone may replay an old one |
| Save the event id and the effect in one transaction | Stripe repeats events. Save the id first and crash, and the payment is lost |
| Check amount, currency and `payment_status === 'paid'` | "Completed" doesn't always mean paid |
| Handle `checkout.session.completed` **and** `async_payment_succeeded` / `async_payment_failed` | Bank payments arrive days later |
| Answer 200 for events you don't use or have seen | Otherwise it keeps trying, for up to three days |
| Do slow work in a job | It wants an answer within seconds |

Decide beforehand: what if the money arrives after the place is gone? Here: give the place if one is free, otherwise refund.
**One refund per payment**, whatever the reason: the key is the payment, not the booking. Once a day compare your list with
Stripe's; that catches what webhooks miss. Sources: [Stripe on fulfilment](https://docs.stripe.com/checkout/fulfillment),
OWASP's payment and webhook sheets.

## 3. Subscriptions, fairly

- Access follows the subscription's state in your database, updated by webhooks. A failed renewal gets a few days and a
  message, not a locked door.
- **Cancelling is as easy as joining:** same place, no phone call, no guilt, a clear end date. It is decent, and increasingly the law:
  - **EU:** since 19 June 2026, online contracts that carry a 14-day right to withdraw need a
    [withdrawal function](https://www.loyensloeff.com/insights/news--events/news/new-eu-rules-on-withdrawing-from-online-contracts/)
    on the site: state it, confirm it, get a receipt. Some contracts have no such right, and countries differ. Ask a lawyer.
  - **EU, coming:** the Digital Fairness Act, against manipulative design, was
    [proposed](https://ec.europa.eu/commission/presscorner/detail/en/ip_26_2407) in November 2026. Not law yet.
  - **US:** the "click to cancel" rule was struck down in July 2025, and
    [a new attempt has started](https://www.goodwinlaw.com/en/insights/publications/2026/02/alerts-practices-ba-ftcs-click-to-cancel-rule-gets-new-life).
    An older law (ROSCA) and state laws still require clear terms and an easy way out.
- Show the full price before the last step. No boxes ticked for them, no false countdowns.

## 4. Email that arrives

```bash
node scripts/email-dns.mjs example.com --selector resend     # the selector comes from your email service
```

| Need | Why |
|---|---|
| SPF **and** DKIM | Proves the message is yours |
| DMARC, starting at `p=none` with a report address | Gmail, Yahoo and Microsoft ask it of anyone sending 5,000 or more a day. Move to `quarantine`, then `reject` |
| The visible From domain matches SPF or DKIM | Otherwise DMARC fails even when both pass |
| Marketing and receipts from different subdomains | Complaints about a newsletter shouldn't stop password resets |
| One-click unsubscribe (`List-Unsubscribe` and `List-Unsubscribe-Post`) on marketing | Required for big senders |
| Spam complaints under 0.3%, better under 0.1% | Above it, delivery drops |
| Listen for bounces and complaints, and stop sending to those | |

Sources: [Google's sender guidelines](https://support.google.com/mail/answer/81126?hl=en),
[an overview for all three](https://redsift.com/guides/bulk-email-sender-requirements).

- Send from a job, never while the visitor waits. Check again just before sending: is the booking still confirmed?
- Make reset links when the email is sent, so no secret sits in the queue.
- Escape names in email HTML too. Always add a plain-text version. The design: `templates/email-marketing`.
- In development, catch all mail locally. Never send to real addresses from a test.
- Consent for marketing is separate from the terms, and off by default.

## 5. Background jobs

A table in the Postgres you already have is enough to begin: `pg-boss` 12 or `graphile-worker`, or the 55 lines in
`tested-backend/src/jobs.ts`. Redis (BullMQ) or a workflow service when you outgrow it.

- `for update skip locked` lets several workers share the queue.
- A job is *leased* for a time. If the worker dies, another takes it. So **every job may run twice**: make that harmless.
- Wait longer after each failure, with a little randomness. After five or six tries put it aside **and tell a person**.
- Watch the age of the oldest waiting job. That number tells you first when something is stuck.
- Next.js `after()` is fine for a log line, not for an email: if the server stops, it is gone.
- Scheduled jobs: use the place's time zone, and think about the hour that happens twice in autumn. Allow only one at a time.

## Not covered

Tax and invoices (Stripe Tax or an accountant), marketplaces that pay others, app store payments, SMS.

## Related

`engineering/system-design`, `engineering/database`, `engineering/hosting-and-operations`.
