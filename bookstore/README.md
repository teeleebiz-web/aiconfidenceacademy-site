# ACA bookstore backend

This module is independent of Academy enrollment and curriculum. The storefront remains at https://aiconfidenceacademy.org/library/.

## Foundation

Six dedicated tables hold titles, editions, files, orders, access, and the email outbox. The private `aca-bookstore-files` bucket starts with a conservative 50 MB per file limit. Larger audiobook packages require confirmed project upload capacity before increasing this bucket's limit. No customer files or prices are seeded.

The API routes are under `https://checkout.aiconfidenceacademy.org/api/bookstore/`: GET `status`, POST `checkout`, GET `purchases`, POST `download`, and POST `webhook`. Checkout, purchase history, and downloads authenticate a Supabase Bearer token through `getUser`. Download access requires a paid bookstore order for that buyer and environment; its signed link lasts five minutes.

Checkout is closed by default. `ACA_BOOKSTORE_SALES_ENABLED=true` and a dedicated `ACA_BOOKSTORE_WEBHOOK_SECRET` are required. Existing Stripe and Supabase server credentials are reused within the backend. Do not change the enrollment webhook or existing installment test callback.

Fulfillment verifies the Checkout session, payment status, environment, selected Stripe price, quantity, and order totals. A database transaction locks the order and atomically records payment, access, and a pending delivery email. Duplicate notifications do not add duplicate grants or outbox rows. Failed or unpaid sessions cannot grant access.

## Required before opening sales

1. Approve and upload the first complete ebook or audiobook edition, cover, sample, price, and refund terms.
2. Complete the buyer sign-in and purchases page and the email outbox delivery worker. The current success URL returns to the catalog; it is not a completed customer delivery screen.
3. Add full refund access revocation and customer support recovery before opening live sales. Downloads already reject orders marked refunded.
4. Configure a separate sandbox book webhook for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, and then verify purchase, delivered email, authorized download, duplicates, declines, and refunds. Do not set the sales flag before this acceptance gate.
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

