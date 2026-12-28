# ACA bookstore backend

This module is independent of Academy enrollment and curriculum. The storefront remains at https://aiconfidenceacademy.org/library/.

## Foundation

Six dedicated tables hold titles, editions, files, orders, access, and the email outbox. The private `aca-bookstore-files` bucket starts with a conservative 50 MB per file limit. Larger audiobook packages require confirmed project upload capacity before increasing this bucket's limit. No customer files or prices are seeded.

The API routes are under `https://checkout.aiconfidenceacademy.org/api/bookstore/`: GET `status`, POST `checkout`, GET `purchases`, POST `download`, and POST `webhook`. Checkout, purchase history, and downloads authenticate a Supabase Bearer token through `getUser`. Download access requires a paid bookstore order for that buyer and environment; its signed link lasts five minutes.

Checkout is closed by default. `ACA_BOOKSTORE_SALES_ENABLED=true` and a dedicated `ACA_BOOKSTORE_WEBHOOK_SECRET` are required. Existing Stripe and Supabase server credentials are reused within the backend. Do not change the enrollment webhook or existing installment test callback.

Fulfillment verifies the Checkout session, payment status, environment, selected Stripe price, quantity, and order totals. A database transaction locks the order and atomically records payment, access, and a pending delivery email. Duplicate notifications do not add duplicate grants or outbox rows. Failed or unpaid sessions cannot grant access.

## Required before opening sales

1. Complete the approved edition and launch configuration.
2. Verify the buyer sign-in, owned library, and delivery worker in a protected deployment. The development success URL now returns to My Books.
3. Verify full-refund access revocation and owner recovery with disposable payment fixtures.
4. Configure a separate sandbox book webhook for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, and `charge.refunded`, then verify purchase, delivered email, authorized download, duplicates, declines, and refunds. Do not set the sales flag before this acceptance gate.
5. Enable production only after a controlled live verification of the approved first product.

The code and database foundation are not a claim that the complete customer purchase flow has passed.

## Customer access and listening (development)

The existing authenticated bookstore API also supports:

- GET `library?after=<edition-id>`: paginated owned editions and ordered file metadata; no private object paths or payment information.
- POST `playback` with `{fileId}`: a five-minute inline audio URL, only for an entitled MP3 chapter. A player must renew the URL before subsequent range requests expire.
- GET `progress?editionId=<edition-id>`: account-linked audiobook bookmark or null.
- POST `progress` with `{fileId,positionSeconds,expectedRevision}`: save the current chapter/time. Use revision 0 for a new bookmark; on conflict reload the saved bookmark before allowing another save.

The progress endpoints require the separate `20261225090000_aca_book_listening_progress.sql` migration. It is not applied merely by editing or deploying source. The migration grants progress access only to the server role; the function rechecks the exact paid order, chapter, account and environment.

The existing public catalog, enrollment and payment configuration are unchanged. These endpoints do not open sales or publish editions. Connect the customer-facing sign-in/library/player UI and outbox delivery only in the development workflow; do not use unapproved manuscript or audio files.

## Owner draft file preparation (development)

These routes additionally require the Academy's existing verified owner allowlist; normal verified accounts cannot use them.

- GET `draft-catalog`: inspect titles, editions, and registered file metadata.
- POST `draft-upload` with `{editionId,name,mimeType,sizeBytes,position}`: prepare a signed, non-overwriting private Storage upload for a draft edition. Upload using the returned path and token; the current limit is 50 MB per file. Use individual MP3 chapters for larger audio packages.
- POST `draft-register` with the same metadata and the returned `fileId`: register the uploaded object after the server checks its real Storage metadata, edition format and draft state. A retry with identical metadata is idempotent.

The registration route requires `20261225091000_aca_book_draft_file_registration.sql`. The owner verification reuses ACA's existing private allowlist and the verified caller token. No route changes pricing, edition publication, existing file contents, or payment configuration. Never store paid files in the public website asset directory.

## Checks

Run `node --test bookstore/service.test.mjs`. Database transaction checks verify duplicate fulfillment, amount mismatch rejection, one grant and outbox row, RLS, and absence of public storage access with fixtures rolled back afterward.

For listening-progress database acceptance in a disposable environment, execute the migration without its final commit, then `bookstore/progress.acceptance.sql`, and roll back the entire transaction. This tests paid access, chapter changes, stale writes, account/environment isolation and refund denial without retaining fixture records.

For draft registration, run its migration without the final commit, then `bookstore/draft-file.acceptance.sql`, and roll back. This verifies the database rejects missing uploads, incompatible formats, oversized files and non-draft editions; a positive Storage upload and playback integration check still requires a disposable test file and a configured development deployment.


## Owner and reader portal (development)

The existing ACA control center now has a Bookstore tab with the draft title and edition selector, registered file list, private signed uploads and retry-safe file registration, and exact-email customer access lookup. It reuses existing verified owner authentication. The private reader entry is `/learn/?view=bookstore`, using existing ACA email-link/password sign-in without learner enrollment. New-account link creation defaults off and is offered only when the existing server status reports the bookstore enablement flag; a returning checkout reader can refresh the library while payment fulfillment settles. Owned formats are grouped into one book with ebook/audiobook selection, secure downloads, audio chapters, speed control, expiring audio source renewal, and account-linked resume position with revision conflict detection. Browser storage holds only a fallback bookmark keyed by account and edition, never a signed file URL.

The development email/refund migration `20261225092000_aca_book_delivery_recovery.sql` adds a leased delivery outbox, role-restricted exact account recovery lookup, and atomic full-refund revocation (preserving another valid paid order for the same edition). The dedicated bookstore Stripe webhook accepts full refund events; the checkout PaymentIntent metadata binds the refund to its bookstore order. The existing enrollment webhook is untouched. GET (scheduled) and POST (controlled dispatch) `delivery-worker` share the same existing cron-secret check, explicit separate `ACA_BOOKSTORE_DELIVERY_ENABLED=true` flag, Resend configuration and live-mode requirement. Both return non-cacheable responses and reject unauthorized callers before claiming any outbox job. Its stable provider idempotency key, bounded automatic retry period and review state prevent an indefinite resend loop. No scheduled worker, provider message, or launch flag has been enabled. Recovery is read-only; it reports access, payment and delivery status and does not manufacture an entitlement.

Run `node --test bookstore/*.test.mjs`, `npm run typecheck`, and `npm test -- bookstore/bookstore.test.tsx bookstore/BookstoreEntry.test.tsx components/AcademyControlCenter.test.tsx ControlCenterEntry.test.tsx controlCenterRoute.test.ts`. Run `bookstore/delivery.acceptance.sql` after the delivery migration in a rollback-only transaction; it checks exclusive email claim, lease validation, one delivery, full-refund idempotency, retained alternative purchase, early-refund ordering, and environment-scoped access lookup. No user files, emails or customer orders are created by these fixture tests. The branch does not deploy automatically. A controlled browser/preview acceptance pass with actual authentication, Storage and the separate payment sandbox remains necessary before deployment.

## Integration and delivery activation boundary (December 28)

The actual owner Bookstore tab and customer reader are already integrated with the December 28 Performance and Growth & outreach source on the protected development branch (`4cdab6f9b36659311013fefce0d967839b20fe5f`). Do not recreate them or mistake deliberate production hold for missing software. The production branch (`144963762c56997a4a48bbdbe3375d9992554010`) does not yet contain those bookstore changes.

The scheduler transport is now ready: Vercel's existing cron mechanism sends an authenticated GET to `/api/bookstore/delivery-worker`; the existing POST remains supported. No cron entry was added to `vercel.json`, and no worker, schedule, secret, provider, price, edition or launch flag was activated. The route is fail-closed without the separate delivery flag, verified cron secret and live-mode configuration. Existing retry leases and idempotency protect duplicate invocations. See https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs.

At the separately authorized release, reconcile with the then-current main and regenerate the portal entry assets using the existing CI build/publication workflow. Apply the three existing bookstore migrations in timestamp order only after checking their actual applied status and the existing private schema. Preserve all Academy enrollment/Stripe webhooks and other cron entries. Keep both sales and delivery flags off until acceptance and explicit activation approval. Only then append the approved bookstore cadence/path to the existing Vercel cron configuration and enable delivery after its required coverage; choose the cadence against the existing plan and retry policy rather than purchasing another service. The existing worker can be invoked through the approved protected schedule without another code rewrite. Do not upload unapproved ebooks/audio, create prices, send email, or expose customer access during integration preparation.
