# ACA optional updates: interests and weekly delivery

The live signup offers multiple choices: Phase One (enrollment information), Videos, Books & Resources, and ACA updates (Academy news and AI notes). Existing single-interest records in `aca_update_subscriptions` retain their original interest via a read fallback. Historical `aca_interest_list` records are not imported or reclassified.

## Delivery

The existing daily maintenance at 18:00 UTC synchronizes optional subscribers and prepares weekly editions. Each completed week produces a separate broadcast for each category with new published material. Broadcasts require both the existing ACA Learning Updates segment and the appropriate opt-out-by-default Resend topic. A person choosing multiple categories may receive one message per selected category with new content. Empty weeks do not send.

`newsletter-interests.mjs` defines the four topics and content routing. New videos route to Videos. Newly published books and Explore resources route to Books & Resources. Published `content/public-hub.json` updates default to ACA updates. For an enrollment announcement, set `newsletter_category` to `Phase One` on its published update entry. Use the exact category names for any explicit override. Write the public announcement first; the system does not invent enrollment dates or AI news. Existing books/resources are baselined once, not announced as new.

Original weekly editions remain in place. `aca_newsletter_interest_editions` holds a durable broadcast record per week/category using the established dispatch state machine. A retry cannot blindly recreate an uncertain broadcast or resend a recorded submission. Native provider topic/global opt-outs are respected. Each category is enabled from explicit signup selection once; routine sync never re-enables a previously activated topic after a native opt-out. The welcome unsubscribe link stops all optional ACA updates.

## Automatic no-audience handling, recovery and escalation (December 29, 2026)

The Resend API log for the November incident recorded HTTP 422 on the send request for the November 23 Books & Resources broadcast: the audience had no contacts. It was not a successful send. The original draft and retired records remain untouched.

The existing daily maintenance now checks consent and the selected category before creating a broadcast. If there is no locally opted-in category recipient, that category closes as `skipped` (unsent); Resend's specific no-eligible-contacts rejection is likewise a normal skip, including provider-native opt-outs after local synchronization. A week with all categories skipped is skipped; mixed sent/skipped categories close the parent as `completed`, not falsely sent. Empty content weeks remain no-ops. Neither a skip nor a bounded automatic retry produces a human-intervention warning.

The dispatcher persists attempt counts, cooldowns, and the broadcast ID using compare-and-set claims. A confirmed temporary rate-limit rejection retries on the existing daily schedule; an uncertain creation searches for exactly one existing, matching draft, never blindly recreating it. For an uncertain send, wait at least 15 minutes (the existing worker's maximum runtime is 60 seconds), verify the same broadcast, routing, sender and payload, confirm draft status with no send/schedule timestamps, query for zero prior sent recipients, claim once, and recheck provider status before retrying the same broadcast. Accepted provider status is reconciled without another send. Broadcasts do not have a documented email idempotency-key guarantee, so failed/ambiguous evidence is never treated as proof of no prior send. Recovery is bounded to three attempts per stage; persistent or unsafe outcomes require review. A week with an unresolved review and otherwise settled categories is quarantined so later editions can proceed. A bounded read-only check can also record late provider-confirmed acceptance after escalation, without another send. Its review stays in system-activity results; the alert queue sends one owner notification for the same durable edition/category/reason incident across days, while unrelated or new failures still alert separately.

Install `newsletter-recovery-schema.sql` before deploying this dispatcher. It adds recovery metadata and unsent/mixed-terminal constraints, without changing historic payloads, existing retirement records, subscriber consent, delivery activation, RLS or grants. The existing time schedule and provider are unchanged; no new recurring job or service. The bounded recovery tests use isolated fixtures; do not send a production test newsletter to prove it.

## Retiring an expired, unsent edition

A retired weekly edition and all its unsent category rows are terminal historical records, not sent messages. Deploy the compatible reader (which excludes retired weeks from the queue) before applying `newsletter-retirement-schema.sql`. Retirement is manual and only after the exact provider broadcast is confirmed to be a draft with no sent recipients, all category records are inventoried, and the owner authorizes the action. Retire the parent and its categories atomically; preserve the item payload, historical provider ID, original reconciliation warning and creation record, and record the reason and time. Never reset an uncertain send to ready merely to suppress a warning. A retired category with a non-retired parent is held for review rather than sent or falsely marked submitted.

The narrowly guarded `newsletter-retire-20261123.sql` addresses the November 23 Books & Resources edition only. It does not modify subscribers, provider credentials, delivery settings, other editions, alert history, or the Resend draft. The scheduled job continues to process newer eligible editions; the next scheduled run should report no new edition when none are eligible. Do not rewrite old run history or send a test broadcast to the subscriber segment.

## Boundaries

Payment notices, lesson releases, and enrollment invitations retain their existing sender, credentials, records, and tests. Optional preferences do not control those transactional messages. RLS protects both optional subscription and edition tables; only server credentials can access them.

The approved separate production `ACA_NEWSLETTER_RESEND_KEY` is installed. The operational `RESEND_API_KEY` is unchanged. The approved business mailing address is stored in `aca_newsletter_state.settings`. Newsletter sending uses `newsletter_from` separately from the operational sender; this configures a sending identity, not a receiving mailbox.

Resend's current plan permits three segments. ACA routing uses topics in its existing ACA segment, requiring no plan change. An empty ACA Video Updates segment was created during capability verification but is unused; no preexisting segment was removed.

## Verification

Run `node --test academy/email/*.test.mjs academy/server.test.mjs academy/enrollment/*.test.mjs`. Check the live signup, topic preferences, `aca_newsletter_state.last_run`, and dispatch records after deployment. Existing original test records must remain unchanged. Use new task-specific provider test addresses for live checks.
