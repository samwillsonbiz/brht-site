# Rest of the Owl playtest confirmations

The registration row doubles as the queue item. A repeated signup leaves the existing row alone. After Google accepts a message, the sender saves its receipt in Script Properties until BRHT confirms it. This protects against a failed acknowledgement. As with any mail provider without an idempotency key, a process crash between Google accepting the mail and saving the receipt can result in a repeat.

## Setup and maintenance

1. Apply `sql/owl_playtest.sql` on a new database only, then apply `sql/owl_playtest_confirmations.sql` once. The second change also queues existing registrations.
2. Keep `Code.gs` in a private Apps Script project owned by the studio sender. Run `pair` once. Store only its one-way fingerprint in the production Vercel environment as `OWL_MAILER_SHA256`. The generated key stays in Script Properties. No Google password, Gmail read scope or Supabase key goes into the script.
3. Deploy the server routes. Run `install` as the sender account and grant mail sending, external requests and trigger execution. This checks the pairing, installs a one-minute timer if missing, and processes the queue. No public Apps Script deployment is used.
4. To pause, remove the `deliver` clock trigger. Registrations still queue. Running `install` restores the timer. The script checks the remaining Google send quota first and processes up to ten emails per run.
5. To edit the message, change `app/restoftheowl/playtest/confirmations/email.mjs`. Keep the subject check in the private script in sync. Test with `node --test tests/owl-confirmations.test.mjs`.

## Studio operations

Check Apps Script executions for failures. Google acceptance does not establish inbox delivery. Replies and bounces go to the studio address. For removal requests, delete that person's registration in the Supabase table editor and exclude them from any invitation export. This script never sends invitations or subscribes anyone to marketing.

Use the following aggregate query to check the queue without showing addresses.

```sql
select count(*) filter (where confirmation_sent_at is not null) as accepted,
       count(*) filter (where confirmation_sent_at is null and confirmation_attempts < 6) as pending,
       count(*) filter (where confirmation_sent_at is null and confirmation_attempts >= 6
                         and confirmation_next_at <= now()) as needs_review
from public.owl_playtest;
```

A failed claim is eligible for retry after 15 minutes, then 30 minutes, 1 hour, 2 hours and 4 hours. After six attempts inspect the failed entry, fix the issue and check for a sent message before resetting that entry's attempts and next-at time. Never reset an entire list.
