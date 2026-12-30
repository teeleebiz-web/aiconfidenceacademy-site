## ACA Facebook three-week pre-launch content-building plan — December 30, 2026

Founder approved a January 1–21, 2027 content-building period before public launch, publishing one post every three days: Jan 1 instructor video (How Do I Begin Using AI in My Life?), Jan 4 campus imagery/curiosity, Jan 7 substantive current AI news with original-source attribution (evergreen substitute if no verified useful story), Jan 10 instructor video (What Should I Know Before I Trust AI?), Jan 13 campus imagery/human judgment, Jan 16 book-derived original commentary (Before You Trust the Answer), Jan 19 instructor video (Why Learn the Basics of AI?). Jan 20–21 are buffer days only. No backdating or batch posting. Exclude follow-along ChatGPT instructions; retain existing video captions and professional closing cards, diverse ages, meaningful Facebook-first news, and relevant website destinations.

The enabled ChatGPT task ACA Facebook Posting Rotation is confirmed every three days at 09:00 Asia/Bangkok from Jan 1 through Jan 19 (seven reminders). Seven matching private Google Calendar entries are confirmed, 09:00–09:15 Bangkok time, with email reminder 30 minutes before and popup 15 minutes before. These are reminders, not unattended publishers. Knowledge should use the established Facebook connector first, then the existing connected browser only when needed; request Founder action only upon a verified access limitation. Each foreground posting must be verified and recorded. The saved Word deliverable is ACA_Facebook_Three_Week_Content_Building_Plan.docx in ACA FACEBOOK. The Founder deferred public availability testing and launch until he is ready. No new Facebook posts were published in this planning step, and the earlier hourly news automation was not reactivated.

## Facebook-first AI news correction — December 30, 2026

Founder clarified that people should have a meaningful reason to visit the Academy's Facebook Page itself: fresh, useful third-party AI news must be delivered in substantive Facebook posts, not merely a featured link taking readers elsewhere. The website guidance link is supplemental. Preserve the existing welcome and reference cards. The first substantive news post was published through the established Windsor Facebook Page connector and verified in the live browser: `https://www.facebook.com/61596808630084/posts/122121076329560287/`, titled “Latest AI News and Updates | AI and your 2027 goals,” based on Google's December 28 official story `https://blog.google/products-and-platforms/products/search/new-years-resolutions-tips-2027/`. The post contains practical examples, source attribution and supplemental guidance; visitors need not leave Facebook to learn the substance. This one post was published in the foreground, not by the recurring task.

The same existing hourly task was updated to require informative Facebook-first content, original publisher preview/attribution, optional ACA guidance link at the end, and includes the foreground story's verified ID/URL as a duplicate guard. The platform's previous required user action remains outstanding, the task remains paused, and no unattended successful publishing is claimed. Do not bypass the platform approval; no site deployment, replacement news feed, paid subscription, new Academy system, learner or curriculum changes.

## Latest AI News and Updates — Facebook Featured link, December 30, 2026

Founder selected the neutral title **Latest AI News and Updates**, not ACA-branded news: source announcements belong to their original publishers. The existing Facebook resource post `122120783643560287` was edited in place, with the exact title first and `https://aiconfidenceacademy.org/library/ai-updates/` immediately beneath it. The browser verified the exact updated post and pinned it second in Featured, retaining the welcome-banner card first. Public Page: `https://www.facebook.com/profile.php?id=61596808630084`; direct post: `https://www.facebook.com/61596808630084/posts/122120783643560287/`. The actual destination page rendered twelve dated original-provider announcements (OpenAI and Google AI), checked December 30, 2026 at 16:32 Bangkok; the existing backend returned HTTP 200 and both configured providers healthy. No new feed, site deployment or other content was changed.

The separate hourly Facebook publication task was renamed to Latest AI News and Updates and its future caption format adjusted to match the Founder-approved title and prominent link, maintaining original source attribution and duplicate/cap limits. Its first run required a platform user action and the schedule remains paused; no new automatic Facebook news post or unattended publishing success is verified. Do not bypass the platform action or claim automation completion. The website news destination itself is functional independently of that pending Facebook publisher.

## ACA Facebook AI Updates publishing watch — December 30, 2026

Founder explicitly authorized extending the existing public AI Updates & Guidance feed to the Academy's Facebook Page after approving hourly monitoring, filtered practical news, and one to three meaningful posts per day. The established website, curriculum, public launch gates and existing Facebook content are unchanged. Source: `library/ai-updates/index.html` and `assets/ai-guidance.js`; the existing public backend endpoint `https://checkout.aiconfidenceacademy.org/api/resources/updates` returned HTTP 200 with a current check timestamp, valid dated items, and healthy OpenAI and Google AI feeds on December 30. The website separately links Anthropic's official news; it is not presently in this returned JSON, so it is not treated as an active feed. The existing approved Windsor Facebook Organic connection was verified as Ai Confidence Academy.

The cloud-scheduled task **ACA AI News Watch** is created and enabled (hourly condition watch, Asia/Bangkok), using that same endpoint and established publishing connector, not a parallel news source or new paid service. It checks recent Page posts and confirmed prior run receipts for duplicate source URLs and overlapping topics; caps publication at one per check and three per rolling 24 hours; verifies official provider stories, uses short original people-first commentary, places the Academy's guidance URL first and includes the official source/date/link. It does not publish on stale/unavailable evidence, uncertain duplicate/cap status or access failure, and does not blindly retry an uncertain write. It preserves Featured content, all other posts, and the website. An enabled schedule is not itself evidence of successful unattended Facebook publishing; inspect the first actual successful run and Page post receipt before claiming that path verified. No enrollment, curriculum, payments, site deployment or other Academy activation was changed.

## ACA optional newsletter self-recovery receipt — December 29, 2026

Founder direction: the Academy's existing operations must resolve routine failures automatically, preserve completed construction, and escalate only genuinely unsafe/unresolved exceptions. This is a bounded repair to the optional newsletter, not a new Academy build or launch authorization.

The original November 30 Resend send request for the November 23 Books & Resources draft was rejected with HTTP 422 because the audience had no contacts. The retired parent/category and unsent broadcast remain preserved. The deployed dispatcher now checks explicit category consent before creating a broadcast; treats that specific provider no-audience response as a normal unsent skip; records mixed terminal weeks without claiming everything was sent; maintains bounded automatic recovery with provider identity, routing, payload and zero-sent-recipient evidence before uncertain retries; quarantines unresolved cases so future editions proceed; and deduplicates repeat owner warnings for the same durable incident. Permanent/unsafe outcomes still require human review with existing alert infrastructure. No new recurring service, public launch activation, paid capacity, subscriber send or unrelated learner/payment/curriculum change was made.

Evidence: PR #155 candidate `7f8b7a2deadc55966f8965cc4403de2b3c1c198c` passed 136 Node 24 email/owner-operation tests and [CI 52498007614](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52498007614). Main merge `8c7d5f82e01f8c006861eb0040609e242ee0bca9` has the identical tested tree `6de11514a8124ef08805826af0253016cec16119` and [main CI 52499005390](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52499005390) succeeded. Supabase migration `aca_newsletter_self_recovery` applied; a rollback-only fixture verified unsent-skip/completion constraints and invalid values, and before/after comparison verified exact original parent/child fields, all four subscription records, persisted newsletter settings/state, RLS and grants unchanged. Vercel production deployment `dpl_89t2oN3jPYtjbPPvHUCRwzrMYzXt` is READY and the existing checkout domain resolves to it. Resend historical draft has zero sent recipients and Supabase has zero overdue eligible editions; delivery and contact synchronization remain enabled.

Live scheduled-run verification remains pending: the existing next newsletter job runs at 18:00 UTC (01:00 Bangkok December 30), and a one-time independent read-only verification is scheduled for 04:30 Bangkok December 30 after the operational monitor. No live newsletter was forced or sent as a test; a no-new-edition result would prove the quiet path, not a new real recipient delivery. The prior protected Academy completion and Founder-controlled activation boundaries remain unchanged. Do not reopen or rebuild anything on a missing live-send test alone. See the updated `academy/email/NEWSLETTER.md` in main for the permanent operational behavior.

## Actual ACA backend integration receipt — December 28, 2026

The four previous database installation steps are closed, as evidenced below. The existing backend's main source was fast-forwarded to `393f13402eae3cd39c25ad5d7ee52e031d904fb3` (only documentation differs from the integrated, previously CI-verified source). The exact main revision's automatic [learner portal CI 52280971709](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52280971709) and [bookstore CI 52280971728](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52280971728) both succeeded. The one-time welcome-media workflow was skipped, and the duplicate legacy Vercel project's new deployment was canceled without touching its existing deployment.

Vercel deployment `dpl_CSSKtqqbC1HwgyccrjeuuFb8jhAg` for that exact main revision reached READY; the existing `checkout.aiconfidenceacademy.org` alias was independently confirmed to point to it. The integrated owner console is at `https://checkout.aiconfidenceacademy.org/control-center/` under the existing construction and owner access controls. The public static website and learner entrypoint artifacts were not replaced; the new runtime is installed on the existing backend, not an authorization or completion claim for the public cutover. Bookstore sales, delivery, webhook, schedule and public launch activation remain off or unconfigured as previously directed. No price, customer, live transaction, email, approved curriculum or website content was created/modified.

This closes database and backend runtime installation of the two previously identified engineering items. Do not reopen them without a concrete defect. A READY deployment plus CI and catalog checks is not hosted end-to-end authenticated acceptance; the earlier temporary-environment confirmation limitation remains, and the release evidence gate is not marked passed. The remaining public cutover and activation are separate Founder-controlled launch actions. This post-deployment receipt is deliberately stored on the deployment-held development reference to avoid generating a redundant production deployment for documentation only; main remains the actual deployed commit.

## Backend installation and integration authorization — December 28, 2026

The Founder directed completion of the existing backend, without opening public ACA launch, enrollment, book sales, delivery, or revising approved curriculum/website. All four exact already-built migrations were installed successfully into ACA's existing database, in their repository order. The provider recorded versions 20261228105550, 20261228105553, 20261228105556 and 20261228105559 respectively. Before/after read-only row-digest comparisons matched the existing courses, journeys, lessons, profiles, enrollments, lesson progress, book titles/editions/files and existing storage buckets. No synthetic or real new learner/order/submission records were created; no email was sent. Three new tables have RLS enabled, the new submission bucket is private, two submission-storage policies exist, all five delivery-recovery columns are installed, the authenticated submit RPC is granted but anonymous submission and direct authenticated update are denied, and book progress RPC is service-role only. The new RLS/no-policy advisor notices correspond to deliberately RPC/service-only tables; security-definer authenticated RPCs retain the explicit caller/owner checks in the tested migration. These checks confirm installation and grants, not end-to-end hosted acceptance. No new paid service or temporary database was created.

The next change integrates the already CI-verified source into the established backend's main branch. Vercel checkout remains on its existing construction-gated configuration: no production ACA_PUBLIC_SITE, bookstore sales or bookstore delivery flag is configured. The existing bookstore webhook and scheduler remain unactivated. No approved public site or curriculum source or static entrypoint artifact is modified. The existing password and learner/owner authentication are retained. The normal backend deployment must finish before claiming the new runtime is connected. This is a backend installation, not authority to open public release or to claim launch verification. The prior hosted fixture confirmation limitation remains recorded. Do not fabricate release-gate evidence.

## Isolated database migration acceptance — December 28, 2026

The Founder authorized a bounded disposable acceptance environment and confirmed Founder-controlled human review and credential decisions. No automated credential award, invented grade, or new curriculum requirement is authorized. The existing submission/review/credential decision contract remains unchanged.

The exact integrated source candidate `67321d209bd3caed91031313343cbd354ddff317` passed [CI run 52264715467](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52264715467). The tested portal-entry artifact (18036819097) was downloaded and verified against SHA-256 `5dd8bf5074c7ef05dc8e7bd483434ac5610880c7d07b05c4f931679afcc3cbdd`. This is the tested artifact, not a production deployment.

An isolated nonpersistent Supabase branch was created with no production data. Its automated migration replay was incomplete, so the current production public/private schema definitions were reproduced there without copying learner or operational records. The baseline counts matched: 59 public tables (59 RLS-enabled), 52 public routines, one private table, 20 private routines and one private view. All four exact candidate migrations applied successfully to the isolated database: `20261225090000_aca_book_listening_progress`, `20261225091000_aca_book_draft_file_registration`, `20261225092000_aca_book_delivery_recovery`, and `20261228090000_aca_phase_two_final_submission`.

The hosted rollback-only synthetic fixture execution was not verified: the database confirmation expired. No hosted acceptance result is claimed, and no protected browser/API or real file upload was performed. The existing CI fixture result remains valid for its stated coverage. The disposable branch was deleted successfully and a subsequent branch listing confirmed only production main remained; no production migration, deployment, credential issuance, sale, or outgoing communication was made. The provider's final billed amount was not inspected. The exact release gate remains open: hosted/private acceptance and authorized production cutover evidence must not be inferred from the migration result. No additional construction defect was identified during this checkpoint; do not turn the evidence gap into a new feature backlog. The Founder retains public activation authority.

## Mandatory Academy completion evidence — December 28, 2026

Terrence directs that **complete means complete**, including functional, premium delivery of the advertised service. Preserve the approved scope and prior evidence. The existing release record is the single source of truth. This gate tracks mandatory outcomes, not a new feature list. The source review confirmed unresolved Phase Two submission/review/credential workflow, bookstore integration, and protected production cutover. The Phase One lesson-completion trigger exists; verify the approved Phase One completion contract before final closure. Optional campaign metrics are not a blocker unless already approved as mandatory.

Run `npm run check:release -- --candidate <exact-commit> --deployment <actual-production-deployment-id>` before any overall completion or launch-ready confirmation. The gate fails closed on absent, open, duplicate, missing, or stale evidence. The mandatory gate IDs must not be removed to obtain a pass. For each gate, record the genuine named evidence, verifier, verification date, exact candidate and deployment after checking the actual requirement. Earlier evidence may support unaffected checks but is not itself a newer release result. Green build, deployed page, or assistant assurance alone does not qualify. This is an evidence-integrity gate; it cannot independently attest that a claimed observation occurred. Never enter invented evidence. Production activation remains a separate Founder authorization; this development branch does not deploy.

<!-- ACA_RELEASE_EVIDENCE_START -->
```json
{
  "candidate": null,
  "deployment": null,
  "gates": [
    {
      "id": "candidate-build",
      "status": "not-verified"
    },
    {
      "id": "phase-one-learning-and-completion",
      "status": "built"
    },
    {
      "id": "phase-two-learning",
      "status": "built"
    },
    {
      "id": "phase-two-submission-review-credential",
      "status": "development-only"
    },
    {
      "id": "enrollment-payment-access",
      "status": "built"
    },
    {
      "id": "learner-privacy-and-role-isolation",
      "status": "not-verified"
    },
    {
      "id": "protected-production-content",
      "status": "open"
    },
    {
      "id": "bookstore-purchase-access-delivery-refunds",
      "status": "development-only"
    },
    {
      "id": "owner-operations",
      "status": "built"
    },
    {
      "id": "operational-email-and-support",
      "status": "built"
    },
    {
      "id": "database-media-recovery",
      "status": "prior-evidence"
    },
    {
      "id": "approved-content-pricing-and-release",
      "status": "open"
    },
    {
      "id": "production-critical-path",
      "status": "not-verified"
    }
  ]
}
```
<!-- ACA_RELEASE_EVIDENCE_END -->

## Phase One evidence contract and protected-preview safeguard — December 28, 2026

Read-only verification against the November 7 Academy and Curriculum Master Overview pp. 6 and 32 and the existing private workbook definition's structural headings/field labels: Journey Six pp. 13–16 contain six journey evidence entries, item explanation (purpose, assistance, revision, verification, result), privacy and ownership controls and final portfolio assembly; pp. 17–20 contain the 90-day practice plan and check-ins; pp. 21–24 contain human-led capstone, privacy, prompting, collaboration, correction, verification, final decision and closeout evidence. Current App.tsx saves the lesson artifact and then lesson progress and access completion; workbook responses are separately account-scoped and saved through the existing revision-checked API. The observed fields support the approved learner-assembled portfolio and capstone; no new automated Phase One certificate or separate portal upload is specified by this source. Do not duplicate or edit the approved workbook. This is construction/source and definition evidence, not proof that any learner produced a complete portfolio or that live acceptance ran.

Read-only Vercel environment scope inspection confirmed the established backend project has SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and course ID scoped to both Production and general Preview. The browser client's fallback is production, and some Phase One API paths also fall back to the production checkout origin. A protected preview cannot safely be opened without branch-specific isolation. Added a prebuild:site guard solely for aca-agent protected preview (or explicit isolated-preview opt-in). It requires an explicitly different Supabase project ref and identical server/browser branch URL, explicit role keys (valid branch ref and role for JWT-format keys), explicit same-preview backend origin, protected output flags, no live Stripe or provider email/AI/cron credentials, disabled book sales/delivery and assistant. No key values are printed. Existing production and other established preview paths are unchanged. Five focused Node tests passed; the real npm build:site lifecycle rejected the simulated inherited production configuration before running build, and valid synthetic isolated config passed prebuild. The protected branch Git deployment hold is still in place. No provider config, migrations, data or live services changed. Exact integrated candidate `67321d209bd3caed91031313343cbd354ddff317`, run [52264715467](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52264715467): all three jobs passed (typecheck/full application tests and builds, protected output, real PostgreSQL fixture checks, code isolation). Application suite: 622 portal, 272 Academy server, 181 operations tests passed, including the five new safeguard tests; one deliberately skipped live invitation test remains unverified. Prebuild ran during protected-output build. The bookstore's exact prior CI remains applicable because bookstore runtime, schema and dependencies are unchanged. This is development-only evidence; the final isolated preview and production checks remain open. The protected branch is now ahead of and not behind main, main remains unchanged at 144963762c56997a4a48bbdbe3375d9992554010, and Vercel listed no deployments from the new candidate.

The next action is the single controlled, isolated acceptance environment once the Founder authorizes that stage and associated cost. Do not connect it to the live learner database; seed only synthetic accounts and necessary approved/fixture data. Keep actual sales, outgoing email, credential issuance and public publication closed until their separate approval and verification. Supabase Micro preview compute starts at $0.01344/hour, other usage may add charges, and spend cap does not apply to branch usage (official Supabase branching usage documentation, checked December 28). Recommend a bounded temporary branch and prompt teardown after acceptance; do not start paid capacity on this recommendation alone.

## Protected integration and credential contract — December 28, 2026

The current production commit `144963762c56997a4a48bbdbe3375d9992554010` is integrated as the second parent of this protected development checkpoint; the first parent is `5a5d01fb61b82ef948ad5fc7226f0abe9602f588`. This resolves the one-commit ancestry divergence without changing main, overwriting development history, or changing curriculum, runtime application source, dependencies or migrations. The production owner performance/growth implementation and tests are already present in the first parent's source (four navigation/layout lines extend the production functionality with the two development tabs). All eight production-generated asset/entry blobs are carried forward byte-for-byte from main. These remain historical generated outputs, not newly generated candidate output; the integrated release must regenerate the portal entry and protected website output before authorized publication. The earlier exact application and bookstore CI evidence remains applicable to unchanged source/fixtures, not a new run against this merge. Vercel's aca-agent deployment hold remains intact.

Preserved production evidence: run 52209277029 passed full source and protected output plus retry-database; historical tested portal-entry artifact SHA-256 `d11ae5d205a3f8eeb1954a3ba7a929e4861176d4f9c4680d2cb73ed9dbf1233f`, six new hashed JS chunks, previous generated assets retained for rollback. 17 targeted production owner/route tests and typecheck passed before publication. These are evidence of that earlier production revision only.

The 7 November ACA Academy and Curriculum Master Overview (owner reference, pp. 19, 32–34) confirms Phase Two human evidence review, focused revision and a human credential decision but explicitly says the authoritative rubric/weights, reviewer assignment, turnaround and actual issuance are not established. The six-journey source supersedes the old ten-journey draft. Do not invent official certificate wording, a numerical pass score, accreditation, automatic award, delivery date or verification promise. A credential decision record is already implemented and CI-verified. The Founder must confirm the governing issuance/rubric policy before official issuance; this is a product policy decision, not a reason to rebuild the verified submission flow. Phase One pp. 6 and 32 specify portfolio, at least six annotated entries, complete human-led task and 90-day plan; verify the existing implementation against this narrow contract without changing pedagogy.

Both existing Vercel projects have preview protection enabled; the established checkout project remains the backend, and the duplicate site's build guard must be preserved. Supabase lists only the production main branch for ACA; no independent backend or authorized protected test fixture currently exists. Do not connect a preview that can write to live learner records, apply production migrations, open sales, add paid services, or publish as part of construction. Recommend an isolated backend with synthetic accounts and protected Vercel preview only after approval of the preview stage and its cost. No new branch, environment, provider configuration or deployment has been activated here.

## Development verification and integration checkpoint — December 28, 2026

Exact application candidate `0012cb31a2b27a7aff26c7442ff0af978a8c2818`, GitHub Actions run [52257729354](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52257729354): all three jobs passed. This includes the database acceptance of private submissions, immutable receipts, revision and credential role boundaries, full typecheck/test/build and protected-output build, and code isolation. The preceding fixture syntax failure was corrected and is superseded by the passing run. The final lesson submission entry is included. This proves development behavior against the disposable fixtures, not the approved certificate specification, a live upload or a live production release. No production migration or publication has occurred.

Compared the production command-center update `144963762c56997a4a48bbdbe3375d9992554010` with the development candidate: all new performance/growth tests and substantive source lines are retained; four extended owner navigation/layout lines preserve the existing functions and introduce the two new tabs. The existing branch is still one main commit behind in ancestry; its application output must be regenerated on the authorized integrated release. The bookstore foundation was confirmed present in the real migration history (read-only, version 20261004030509); the three December 25 bookstore migrations have not been applied. Next, the existing bookstore acceptance SQL is wired into its own protected branch CI job with a disposable PostgreSQL database initialized from that recorded foundation and synthetic auth/storage tables. The service-role registration and bookmark, reader entitlement isolation and private synthetic storage metadata checks are included. No production values or customer records are copied. Exact bookstore verification commit `c4ab2e15fb8b5fb728f5a5f1ba9afa85bac8a31d`, GitHub Actions run [52258678416](https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/52258678416): both jobs passed, including 35 backend tests, 27 targeted portal tests, and all four rollback-only SQL acceptance files (progress, draft file, delivery, database role). The changes since the preceding exact application candidate are confined to this continuity record and the bookstore CI fixture/workflow, so the application source is unchanged. The earlier full application run reports 622 portal tests passed, 272 Academy server tests passed, and 176 operations tests passed; one live trial invitation test was intentionally skipped because ACA_TRIAL_FIXTURE_FILE was not supplied. These are genuine development checks, not live customer acceptance. Overall release evidence remains blocked until exact protected and production evidence is recorded, including the approved credential artifact and authorized commercial inputs.

## Phase Two submission and credential development — December 28, 2026

Terrence authorized the completion gate and the missing administrative workflow, not production publication. Base development checkpoint 8f0d68ae10054bb919d092228c98b99069e516bb. The new learner panel is independent of lesson access; an existing submission or eligible closeout can be opened even when the learning route is unavailable. Draft reservation, private immutable upload, explicit finalized receipt, revision history, reviewer decision and credential record are separate transactions. The original Project Record is retained and the actual version is bound to the received package. The owner-only Submissions & credentials view uses the existing authenticated curriculum reviewer allowlist; the same learner cannot approve their own credential. No AI credential decision, automatic grade, curriculum alteration or enrollment reopening. Original initial Sunday deadline uses the existing server calendar; a specific human revision request can allow an administrative resubmission after expiry without opening lessons. Credential approval requires required coursework completion and eligible enrollment, plus the human review rationale and governing rubric reference.

Files: up to five retained files, 25 MiB per file (PDF, DOCX, ZIP, PNG/JPEG or text); stable reserved object keys, no overwrite or delete on authenticated storage, incomplete uploads never create receipts, repeat finalization returns the same receipt. Draft removal retains the inaccessible object for protected operational cleanup, capped at ten reservations per attempt. Review/download is restricted to the submitted record's learner or authorized reviewer. Existing private recovery enumerates all private buckets; confirm capacity and recovery for the additional bucket before activation. The reviewer records the governing rubric reference and explicit human decision; no numerical rubric, official certificate wording, or public credential verification policy is invented. Exact approved credential package requirements and actual issuance/recovery remain release verification items.

Evidence: 9 targeted component/API tests and TypeScript typecheck passed using existing installed package versions. Current edited Phase Two entry/home source passed 17 additional local fixture tests using compatible earlier adjacent portal modules. These are not a full current-source build or live preview. The added PostgreSQL test uses a disposable localhost database, actual roles and RLS, checks incomplete uploads, immutable receipt, other-account denial, reviewer-only decision, coursework completion, revision after expiry and stable credential. CI run 52256882368 on 25119b22918bfc0ebc0cba09d5940c34a14db017 passed the full application typecheck, tests, builds (including protected output) and code isolation. Its database job passed the earlier existing checks but stopped before executing the new migration because the fixture had invalid NOLOGIN syntax. That fixture syntax is corrected; the corrected database check must pass. The learner final lesson also has a direct navigation control into the independent submission panel, available only for an enrolled learner. The resulting candidate needs its own CI result. The protected branch is allowed to run this CI workflow only; Vercel remains disabled for aca-agent branches. No production migration, live learner, payment, pricing or publishing action. After CI, verify against the authorized protected environment and complete the final credential contract and accept the candidate before activation. Keep the release evidence gate blocked until every mandatory condition is verified.

## Bookstore integration preparation — December 28, 2026

Terrence confirmed that the bookstore build was previously completed and authorized correction of any concrete remaining integration gap without pricing, publication or sales activation. The prior development head `4cdab6f9b36659311013fefce0d967839b20fe5f` already incorporates Performance and Growth & outreach alongside the actual owner Bookstore tab and customer reader. Do not rebuild these features. Main `144963762c56997a4a48bbdbe3375d9992554010` deliberately lacks the bookstore development release.

The one additional construction gap is hosting-scheduler compatibility: the existing protected delivery-worker route accepted only POST, while the existing Vercel scheduler issues GET. Both methods now use the same worker secret, separate delivery enablement, Resend configuration and live-mode gate with no-cache responses. A new isolated HTTP fixture reproduced the pre-change 404 instead of 401. The corrected exact source passed 35 bookstore backend fixture tests and Node syntax checks. Denied, disabled, non-live and wrong-method requests perform no outbox claims; authorized GET and POST share the same leased worker. No real database, provider, payment or account was touched. The activation sequence is in bookstore/README.md; no schedule, migration, provider configuration, pricing, edition, public deployment or main merge is authorized or performed here.

## Owner control center — performance and growth, December 28, 2026

Terrence authorized bringing the existing owner workspace up to date. The
Performance and Growth & outreach views reuse the authenticated
`aca_control_snapshot` endpoint and existing owner navigation, with no
database/schema, payment, enrollment, curriculum, access or automation change.
Performance totals come from the complete filtered summary; recent progress is
explicitly limited to the 25 newest matching enrollments. Operational reads
exclude sandbox and labeled fixture records by default. Growth newsletter
records are Academy-wide; campaign traffic, attribution, reach and spend are
not connected and no conversion figures are fabricated. The December 25
bookstore development checkpoint is dated and does not enable customer access,
sales, pricing, delivery or publishing. This development branch retains the actual Bookstore tab; it is not a production release. No credentials, private records or live
customer data are placed in source.

Development integration: preserves the actual Bookstore tab and its existing
customer-access protections. Targeted typecheck passed and all 26 owner,
route, Bookstore admin and reader tests passed in an isolated fixture check.
No deployment or bookstore flag change was performed.

Acceptance: the protected owner route and navigation must remain unchanged;
the new read-only views must display server totals separately from paginated
rows, preserve phase and collection filtering, accurately identify missing
campaign data, and issue no write calls. Test against existing owner test
fixtures. Authenticated live owner verification remains a separate release gate.

## Explore AI founder video framing — November 26, 2026

Terrence requested that the Explore AI founder video match Enrollment’s framed,
side-by-side presentation. Reuse `home-introduction-framed.css` for panel sizing,
columns, border, padding and mobile stacking. Move the existing heading,
description, book link and expandable transcript into the adjacent copy column.
The video, source, caption track, poster, play/reset controls and wording are
unchanged. The standalone reflection page and other public pages are unchanged.
The founder-reflection generator preserves this layout on future rebuilds.

Base main: `6438f60da33b992cd67e386ce11b78b5652e0f0a`.
Validation: generator syntax and idempotence, exact preservation of video,
caption track, transcript and book-link markup, five public-output protection
tests, and diff whitespace check pass. Released through PR #152 as
`aee15b35f651d048ea16261bc3a8b89380ef62cb`; Pages run `45841372071`
completed successfully. The active Vercel build also completed. The hosted
preview browser refused access, so visual verification used the public page.
At a 1363px desktop viewport, the live panel is 1200px and its video is
635.59375px wide, exactly matching Enrollment. Screenshot inspection confirms
the heading, description, book link and transcript disclosure beside the video
inside one bordered panel. Playback reached 7.37 seconds, readyState 4, captions
showing and no media error. Narrow layouts inherit the existing shared responsive
rules; no physical-phone or narrow-viewport browser pass is claimed. No remaining
source or deployment work for this change.

## Enrollment video presentation consistency — November 26, 2026

Terrence identified that Enrollment stood alone at a larger size without the
established bordered panel and explanatory copy. Reuse Home's existing
`home-introduction-framed.css` and its exact panel, copy and frame classes.
Keep Enrollment Overview, add the Phase One & Phase Two label and a concise
orientation description, and remove its standalone inline sizing. No media,
caption, player, payment, eligibility or other page changes are included.
Base main: `ea0541d5d5b99e242229b1ea8050bccc8519af17`.

Live baseline at a 1363px viewport: Enrollment video 680px; Home 635.59375px.
The local browser preview matches Home exactly at 635.59375px. Narrow 390px
and 768px iframe viewport checks show the existing responsive stacked panel,
readable copy and visible CC controls. Preview playback reached 7.03 seconds,
readyState 4, captions showing, without a media error. Video markup is identical
apart from removal of its inline sizing; the rest of the HTML is identical
apart from the existing stylesheet link. All five public-output protection
tests and git diff checks pass.

Released through PR #151 as `bd4f83d9c67941f44df0631a5665b512322d8153`.
Both exact-commit Vercel PR checks passed. Pages build/deploy run `45812014311`
completed successfully. Live `/enroll/` now renders the shared bordered panel,
Phase One & Phase Two description and 635.59375px video at a 1363px viewport,
matching Home exactly. Live playback reached 15.63 seconds with readyState 4,
captions showing and no media error; seeking back displays the approved card.
Screenshot: `/workspace/shared/enrollment-framed-live.jpg`.
The temporary local QA server is stopped. No media or payment changes occurred.

## Enrollment generations opening card — November 26, 2026

Terrence selected the revised enrollment image with a young adult woman,
middle-aged man and older gentleman learning together. Replace only the existing
0.8-second beginning card and matching poster. Preserve the complete narration,
Anna presentation, November 22 branch correction, closing card, player/reset
behavior, seal, captions and enrollment/payment behavior. Base main:
`a0d120bbb66cc1a801bdb43a0ff68007d5cefd8d`.

Both established formats are covered: 720p MP4 and 1080p HLS. The 24-frame card
remains 0.8 seconds at 30 fps. Re-encode only the first eight-second GOP; the
original decoder configurations match exactly. All 6,568 frame presentation
times match. All 10,265 AAC packets and all 6,328 later MP4 video packets match
original hashes, sizes and timestamps. HLS preserves all 373 opening AAC
packets and the original init and 27 later segments. MP4 duration remains
218.948 seconds; HLS playlist duration remains 218.933333 seconds.

Local validation: complete MP4 and 16-second HLS opening/transition decode
without errors, boundary frame review, exact packet comparisons, and retained
0.8–8-second MP4 presenter SSIM 0.992910. The mobile output is 43,126,463 bytes,
SHA-256 `f477a7b3d86c961a14777dd973f22dc257ab4394053c7aec26f14703074fdad9`.
The first HLS segment is 4,833,093 bytes, SHA-256
`69bcd5bdba6dc14627c4d0351f37425c82c3045bb47463ef91263b4f1420c01c`.

Use the existing one-time media publication pattern: reconstruct the locally
verified MP4 on an isolated branch from a source-hash-checked binary patch,
require the exact output hash, remove the temporary workflow/staging assets,
then review and merge only the final media/page/reference changes. Run
`45804013073` succeeded, and the uploaded MP4 Git blob matches the local output.
The final HLS render additionally normalizes input video timestamps and fixes
30 fps explicitly; retained presenter SSIM is 0.994671, and frame 24 begins
Anna's presentation without an added or dropped frame. All five public-output
protection checks pass. The temporary publisher and patch are removed before
review; no recurring workflow or runtime dependency is added.

Released in PR #150, main `cbd9db3c4ac883e986cc5b39479139a45aa522c0`.
Both Vercel PR checks succeeded; Pages run `45805618500` completed successfully.
Vercel production deployment `dpl_FoBxiiDr2urRz3d7HNhoNgqc2myF` is READY.
Live `/enroll/` serves the new poster and versioned MP4. Browser playback passed
at 7.84 seconds with readyState 4, captions showing and the ACA seal visible.
The original closing card remains; playing through the end resets to the new
card at time 0, paused, readyState 4. Duration is still 218.948 seconds.
Screenshot: `/workspace/shared/enrollment-generations-live.jpg`.

## Our Story conversation opening card — November 26, 2026

Terrence selected the two-chair warm-library image for Our Story. Only the
existing three-second opening card and its matching website poster change.
Base: `82329f0ec73915eb8118d59da766c0d3ea701254`. Preserve the existing
Terrence/Jeff presentation, closing card, player/reset behavior, captions,
default-on CC, seal overlay and all other pages.

The opening remains 75 frames at 25 fps, 1280×720. Its H.264 decoder
configuration matches the original initialization file exactly. The original
138 AAC packets, hashes and timestamps are retained in the replacement first
segment; every video presentation timestamp and duration matches. All 39 later
segments and the original init are referenced unchanged, preserving the
309.36-second playlist. The original first segment and poster remain available
for rollback. Cache version is changed only on the Our Story playlist URL.

Local verification: the 11-second opening and transition decode without errors;
frame review confirms the new card through frame 74 and the unchanged presenter
from frame 75. Audio packet hashes/timing and all 75 frame times match. The
remaining playlist lines and all controls/caption sources are unchanged.
Released through PR #149 as `64ef93d32896477de712b2e85db973d46f0656e2`.
The exact PR build passed on Vercel; application CI is path-filtered and was
not triggered by this media-only change. All five local public-protection
checks passed. Pages build/deploy/report run `45797013197` succeeded.
Production Vercel `dpl_4xRTtquAuLQBABEVpUMtBv5FkCVn` is READY.

The connected Edge browser timed out during the post-release check. Public
Chrome verification succeeded: new poster and versioned playlist loaded,
playback advanced past the opening to 12.07 seconds with readyState 4 and no
media error, and captions remained showing. Seeking to one second displayed
the selected conversation card with the existing seal. Seeking to 308 seconds
showed the unchanged closing card; playing to the end restored the new opening
at time zero, paused and readyState 4. The page was left ready for review.
No new full-film listening or physical-mobile pass is claimed.

## All website videos: seal and captions on — November 26, 2026

Terrence authorized the small upper-left ACA seal on every website video and
synchronized captions on by default, including welcomes and introductions.
Keep existing CC switches; do not add a custom CC control to other players.
This supersedes all earlier introduction/welcome default-off guidance below.

Based on main `5da59664a6207a2106472bbb1fb23d20f2dc6d80`, the shared player
adds the existing official seal at 5% picture width, 2% left / 1.5% top inset.
It follows the picture inside letterboxed fullscreen, does not intercept clicks,
and hides when the approved poster is restored. The ten Video Library films
retain their embedded seals without a second overlay. Added seals are website
player overlays; they are not burned into the media bytes and do not accompany
native picture-in-picture, native video-only fullscreen or downloaded files.
The existing recordings, timing, caption cues, opening/closing cards and access
policies are retained. The default change supports delayed private tracks,
keeps an off choice during signed-link renewal, and turns captions on for a
new video source. The owner inspector now receives the existing authorized
caption links and the seal, retaining its native controls without custom CC.

Local evidence: typecheck and both production builds pass. The full portal suite
passed 598 tests (one opt-in live fixture skipped), followed by all 14 focused
player tests including the new source/renewal check. After materializing the
unchanged Lesson 1.1 reference files and generated styles in the sparse checkout,
the complete backend suite passed all 272 tests and all five acceptance checks
passed. The combined release checks passed all 39 tests.
Public markup audit covers all 15 player instances across six routes, including
all four burned-in-caption walkthroughs. Owner-caption and public-protection
checks passed. Current generated portal/control-center entries accompany the
source for the established Pages publication route.

Published through PR #148, squash commit
`366cc7c70db7179bfd8894fd9e5c5b7c3a92890b`, after Terrence explicitly approved
publication to the existing public repository and website. PR checks
`45788109565` and acceptance `45788109626` passed. Main CI `45789191026`
passed all three jobs. Pages build/deploy/report `45789190917` succeeded.
Production Vercel deployment `dpl_5BJGQ1U66Xi53ZNVLLVRp3xRoahe` is READY
with the existing checkout domain assigned.

Live Edge homepage verification confirmed version-3 player code, default
English text track showing, CC pressed, playback readyState 4, and one visible
32-pixel seal on a 640-pixel picture after playback started. The existing
Video Library reference seal was visually reviewed before implementation.
The browser connection subsequently timed out, so post-release curriculum,
mobile and fullscreen browser checks remain unverified; automated coverage
is not represented as those live checks. The protected Vercel preview returned
401; protection was retained. No new full-film listening audit is claimed.
Preserve all previous welcome-card replacements and private records below.

## Phase One doorway welcome card — November 26, 2026

Terrence selected option three, Entering the Academy: navy/gold seal wall and
open doorway into the learning room. Only the 20-frame, 0.8-second beginning
card of the existing protected Welcome to the Academy film changes. The
709.489-second duration, all 17,737 video presentation times, complete
33,244-packet AAC track, caption file, instructor sequence and closing remain.
The first 10-second video GOP is re-encoded to make the card substitution;
all 17,487 later encoded video packets and their timestamps are unchanged.
Original and replacement codec configurations match. Full decode, opening
frame review, audio/video packet comparisons and timing checks passed.
The retained 0.8–10-second presenter interval has SSIM 0.98955.

Exact output: 81,911,058 bytes; SHA-256
`b43833fc1f5c9d7c67f5e8803a27287daba5de03100cec9a6af74228427a9c2d`.
Predecessor: `350e6cb65f13cdd5c6c1938a6d96af063a74c0c9726b9fe86dceff7d50fafff6`.
Reuse the existing protected target, guarded staging/rollback publication
workflow and publication ledger. Current ledger key:
`academy-welcome-doorway-card-20261126`. No video is added to public GitHub.
No learner UI, curriculum text, caption timing, access or player behavior changes.

Signed-in owner access to the exact current film was verified before editing.
Released through PR #147 as `841b97b8aea6d3698a1c5478fe73f99e70857405`.
PR checks `45783228161` passed all three jobs. Private publication run
`45784036435` succeeded; downloaded target bytes matched the exact output hash
above. The ledger is verified at 2026-11-26 08:39:26 UTC. The predecessor is
retained privately as `ACA_Welcome_before_doorway_card_20261126.mp4`.
The local replacement passed full decode and opening transition frame review.
The connected browser became unavailable before the final updated-page check;
no post-publication browser playback or full-film listening pass is claimed.
The requested image replacement is published. Existing earlier publication
records remain historical evidence and must not be reused to overwrite this
newer approved welcome.

## Homepage Education and AI opening card — November 26, 2026

Terrence selected the second revised design: open book, AI tablet, official
ACA seal and navy/gold library, with no people. This replaces the homepage
welcome poster and the complete existing three-second opening card. The
332.28-second film, four-presenter sequence, caption track and playback sizing
remain. The home player restores the selected poster after the natural end.
Our Story receives no change in playback behavior.

Based on `d04a368`, only the first two HLS segments (0–12 seconds) are rendered
again because the three-second card crosses their boundary. Only the first
three seconds receive new imagery. Matching H.264 decoder configuration uses
the existing init segment; all 560 audio packets and timestamps and all 300
video presentation times match. The remaining 33 original segments are reused
byte for byte. Poster, playlist and home script URLs have updated cache versions.

Local checks: complete first-12-second decode without errors, visual frames
across the card/presenter transition, matched media timing/audio hashes,
unchanged remainder of playlist, JS syntax, native/HLS home reset checks and
unchanged Our Story initialization, and diff checks passed. The splice into
unchanged footage at 12 seconds also decoded without errors. The re-encoded
presenter interval has SSIM 0.9905 against the original.

Released through PR #146 as `4269c25270f6e6a29e851d77ef43707d0bea0523`.
Pages build/deploy `45774217596` succeeded. Live Edge showed the selected card,
played through the opening and beyond the 12-second splice with readyState 4
and no media error, and enabled/disabled the existing CC control. Seeking to
the final presenter then playing to the natural end restored the selected
poster, paused state and time zero. Replay also advanced normally. The page
was reloaded to its default captions-off opening and left ready for review.
No new mobile-device or full-film listening pass is claimed; caption timing
and source remain unchanged. This requested card replacement is complete.

## Founder video copy cleanup — November 26, 2026

Terrence requested removal of the repeated large title above the opening card
and the complete “4 minutes · Use CC to turn captions on or off” line. The
existing A Founder’s Perspective label and reflection subtitle remain. The
label retains accessible heading semantics. The shared feature generator
applies this to Explore and the dedicated reflection page without changing the
poster, media, size, section order, controls, transcript, or book links.

Released through PR #145 at `10de1dd001f03fc2b8ba256160c1fca28cfef92d`.
Generator syntax, exact before/after HTML comparison for the two permitted
removals, generator idempotence and diff checks passed. Pages run `45765904423`
succeeded. Both live HTML routes contain the removals. Edge visually confirmed
the simplified section, original poster, retained CC control and 640.67px video
width. This was a text-only change; playback was not retested this release.
No further copy-cleanup work remains pending.

## Explore AI placement and consistent video size — November 26, 2026

Terrence authorized only the section swap and smaller founder video. Based on
main `6d71a6066db87ae688ddb94edc9625b268638bb2`, Deeper thoughts now takes the
former Choose your path position immediately after the opening hero. Choose
your path takes the former Deeper thoughts position; Quick answers and all
other sections retain their positions and exact contents.

The homepage introduction supplies the size reference: a 640px-wide video.
The founder card is capped at 642px including its two 1px borders, giving the
video the same 640px content width. This applies to Explore and its dedicated
reflection page. Fullscreen, the approved poster/recording, CC, transcript and
book link are unchanged. The stylesheet is versioned v2 on its three consumers
so cached v1 cannot hide the size correction. The existing targeted generator
preserves the section swap and remains idempotent across all five pages.

Source verification: generator syntax, exact section-content preservation and
swap order, unchanged video markup, single player ID, five-page idempotence,
stylesheet versions, and git diff checks passed. Existing live Edge measurements
were 640px for the home video and about 899px for the founder video. Released through PR #144 at
`e4f5efd1b7c1c849d99df58ae6f31a9d555dd250`. Pages run `45762790684` passed and
Vercel production `dpl_4FWQuZC9sSBHS4YatU374svMYAq8` is READY. Live Edge
confirmed hero → Deeper thoughts → Quick answers → Choose your path. Both
Explore and the dedicated reflection page render a 640.67px video (homepage
reference: 640.03px at the same viewport). Playback reached readyState 4 and
advanced past 15 seconds; CC toggled on and pause worked. The original poster,
book link, transcript and fullscreen control remain present. The browser's
phone viewport override did not apply, so no new phone-size visual pass is
claimed. The approved page is left at its opening for review.
No curriculum, backend, media files or shared player controls were edited.

## Founder reflection video — November 25, 2026

Approved scope: the portrait opening card and the finished black-suit founder
recording belong in Explore AI → Deeper thoughts. Title: “What Working with AI
Has Taught Me”; eyebrow: “A Founder’s Perspective”. The approved subtitle has no
presenter name. Supporting links connect Videos / Founder Conversations,
Founder Reflections, and the When AI Says It Is Done book detail page. Direct
links open `/explore/what-working-with-ai-has-taught-me/` with its own heading.

Implementation on `feature/founder-reflection-video`, based on main `48ec131`:
`content/build-founder-reflection.mjs` owns the feature and direct page, and is
called after the public-hub generator. It is idempotent across all five pages.
`academy/prepare-site.mjs` includes the direct page in both publication paths.
The selected navy/gold portrait artwork is the poster; a plain accessible play
icon starts the film directly. The existing end-reset script restores the same
poster. No extra intro, regeneration, voice, gesture or script changes.

The 242.562-second HeyGen recording (`c4a7a107d2cb856e3b91784f065dd7cb`)
is remuxed to the established HLS/fMP4 delivery format with stream copy.
All 6,064 encoded video packets and 11,371 audio packets match the source.
Caption alignment was completed locally from the actual recording (Whisper
small.en word timestamps); 63 two-line English cues preserve all 585 approved
words. Reviewed tokenization/spelling differences: e-book, ChatGPT,
acknowledgment and asked. No external transcription upload was performed.
The shared compact CC control is reused; this founder introduction starts with
captions off. The full approved text is available under “Read the reflection”.

Validation before publication: 16 public-site/catalog checks, 10 existing
caption-player tests, production build, unique IDs and local asset/link checks,
and generator idempotence passed. Local browsers could not reach the workspace
HTTP server; desktop/mobile playback must be checked on the deployed page.
Published through PR #142 as `fcd0ca7d568dc5b57710e560302f113735532575`.
Hosted portal CI `45644693735` and Pages release `45645952934` passed; both
Vercel preview contexts passed. All 29 published media/caption/poster files
responded with their exact source sizes; the poster, playlist and captions also
matched byte for byte. All five feature/supporting pages were verified live.
Edge desktop playback reached readyState 4 with no media or console error;
CC toggled off/on and the native two-line captions were visibly rendered.
Seeking to the ending restored the approved poster, time zero, paused state,
and central play button. The transcript expanded with all approved text, and
the book link opened the correct title. A final presentation adjustment caps
the feature at 900px and prevents focus from moving the page on play. The
browser viewport override did not change Edge’s actual viewport, so no phone-
device visual pass is claimed. Responsive styles are included; the last desktop
sizing/focus adjustment requires a live reread after its publication.

## Compact CC inside playback controls — November 25, 2026

Terrence approved option 1 from the caption-control visual comparison: a small
CC icon integrated into the playback bar. This supersedes the separate caption
panel described below. Prepared from `c22eb2c1d2e05535efb6b410188a0982f507239a`.

The shared public/React enhancement keeps each original HTML video and its native
caption tracks, sources, HLS integration, event handlers and curriculum defaults.
A self-hosted, pinned Video.js 10.6.0 UI component bundle supplies accessible
play/pause, seek, volume and fullscreen controls; ACA's existing caption controller
supplies CC. Playback speed and picture-in-picture remain in playback options.
No new media engine, CDN, analytics, account, storage preference or paid service.
The original browser controls remain available if the enhancement fails to load.

CC has a 44-pixel interaction area around its small outlined icon, a visible gold
on state, keyboard activation, and an accessible on/off action label. The bar
stays visible, adjoins the picture, and does not cover the captions. Responsive
controls reduce optional volume/time detail on small screens. Public HLS errors
are located through the existing card so the new player wrapper preserves their
visibility. Burned-in-only walkthroughs retain their existing controls.

Lessons/demonstrations start on; welcomes/introductions start off; the previously
approved Video Library presenter default-on exception is retained. Caption timing,
recordings, access policies, payments and hosting are outside this change.

Local validation: typecheck, both production builds, 595 portal tests and six
public-output tests pass (one opt-in live fixture skipped). Ten focused control
tests cover native playback/mute, keyboard caption activation, native menu sync,
late private tracks, renewed links, failures, cleanup and enhancement fallback.
Release: PR #141 passed verify, code-isolation, retry-database and
lesson-acceptance at `089259143f52e67f8b7ea914e4ca3028a33ea2a9`, then merged as
`9f5c860cb65d217115463ff0b62f50eb302da2b3`. Pages run `45437613145` succeeded;
production Vercel deployment `dpl_2fyraeToKZRxyavNiJb1dBuowjdc` and preview
`dpl_E3XAUrNqPGtCF12PNUaJyGqYsUM2` are READY.

Live public verification in Chrome: home, Our Story and enrollment show the
compact CC control inside the continuous playback bar, initially off. Playing
and enabling captions visibly renders synchronized text above the bar. Home
play/pause, keyboard CC activation, seeking, mute/unmute and playback-speed
selection work. Caption changes do not reset the playhead. All six Video Library
presenters initially show CC on; the first HLS stream played, toggled off/on and
paused correctly without changing the other five. Four burned-in walkthroughs
retain native controls. The home player was left paused for review.

Verification limits: the connected Edge browser returned a Chat API 401 during
navigation and DOM inspection, so the signed-in curriculum browser review could
not be repeated this release. Its shared controls and private-track behavior
passed regression tests; do not claim a new private live-playback check. The
cloud browser did not enter fullscreen with either the new control or the
unchanged native walkthrough control, so fullscreen/device verification remains
unconfirmed. The preview could not be browser-inspected. No access protections
were changed to work around those limitations.

## Visible caption controls — November 24, 2026

Terrence approved a visible, plainly labeled caption button beneath each
caption-enabled video, rather than relying on the native overflow menu.
Prepared from `182674a827f5d871008779aedbd41dc785a97742` in the existing repository.
The shared controller exposes “CC · Captions off” / “CC · Captions on” and
synchronizes with native controls. It supports keyboard activation, late-arriving
private tracks and renewed caption links without seeking or replacing the video.
Public home, Our Story, enrollment and six Video Library presenter players use
it, as do curriculum lessons, introductions, demonstrations and Getting Started.
The four public walkthroughs with burned-in text retain their existing behavior;
no button implies that burned-in text can be disabled.

Caption defaults and recordings are unchanged: lessons/demonstrations start on,
introductions start off, and the approved Video Library presenters retain on.
The Academy welcome frame now accommodates the control below its image.
The founder's standing accessibility and discoverability direction is recorded
in root `AGENTS.md` for all future ACA work.

Local validation: typecheck and both production builds pass. The portal regression
suite passed 590 tests with one opt-in live fixture skipped; the additional
public-page button checks and all seven shared-control tests pass. Tests cover
keyboard activation, playback position, native-menu synchronization, asynchronously
attached tracks, URL renewal, failure handling and listener cleanup.
Release verified November 24: PR #140 passed verify, code-isolation,
retry-database and lesson-acceptance checks at `3aba0f8`, then merged as
`3c889862e943051adfc5d28a105f69c90065eed9`. GitHub Pages run `45420970003`
succeeded, and production deployment `dpl_9duL63uQgyfYUJpuZgKyQWzD1NkR` is READY.
The protected Vercel preview built successfully but its access gate prevented
browser inspection there; the following evidence is from the live production site.

Live Edge verification: home, Our Story and enrollment show enabled, visible
buttons initially off and toggle the native track correctly. On the home film,
Space switched captions off while playback advanced from 10.5 to 14.5 seconds
without pausing or restarting. All six Video Library presenter buttons initially
show on; toggling the first left the other five unchanged. Playback-error siblings
remain intact, and burned-in walkthroughs receive no misleading off switch.

Signed-in owner review: Phase One 1.1 starts on, switches off/on during playback,
and visibly renders captions with the button beneath the image. Academy welcome
starts off and its button fits below the video. Phase Two 1.5's private introduction
track arrives with its button off; its demonstration button starts on. Each toggles
only its own video. Selecting demonstration 04 keeps the control connected to the
selected track, and manual playback visibly renders that demonstration's captions.
The sampled videos were paused before leaving; no learner progress or study timer
was changed. The home page and Phase One sample remain available for review.

Continuation: preserve this shared control and the founder's discoverability
standard when changing players. This release verifies the named controls and
sampled playback; it is not a whole-site accessibility or curriculum-content audit.
No caption-button release work remains pending.

## Curriculum English captions — November 24, 2026

Terrence authorized English captions across the curriculum: on by default for
lesson recordings and demonstrations, available through CC and off by default
for welcome/presenter introductions. This extends the approved Video Library
trial; its existing seal, cards, captions and playback reset remain unchanged.

Prepared against main `9dbe2438d176cacdb4cdf3117e4eccaa6034d98a`:
18 Phase One video tracks, the Academy and existing draft Journey Two welcomes,
36 original Phase Two presenter introductions, and the three public home,
Our Story and enrollment films. Existing four revised Phase Two introduction tracks
and 144 demonstration tracks are reused. No recordings were regenerated.
Private caption objects retain authenticated storage; the Phase Two caption-only
endpoint uses the same enrollment, lesson and remaining-time checks as media.
The welcome-caption policy adds only the exact welcome VTT to its existing window.
The draft Journey Two welcome remains a draft. No publication statuses, study
rules, hosting flags, payments, or workbook content change.

Validation: word timestamps from the exact recordings, corresponding script
comparisons where they match, bounded two-line VTT cues, targeted second-pass
speech checks, track/default behavior and caption-link authorization/renewal
tests. Portal suite: 585 passed with one opt-in live fixture skipped; backend suite:
272 passed. Typecheck and both builds passed. PR #138 CI verified the database,
code isolation, full checks and lesson acceptance before merge `da4eb35`.
The original Phase Two 1.1–1.4 variants also receive their own matching tracks;
the revised variants keep their existing captions.

Release verified November 24: PRs #138 and #139 are merged. Application revision
`ef207fe08ce3b0d258c295af15f84040da202f7e` is ready on the production backend;
GitHub Pages publication also succeeded. All 59 new VTT files are prepared:
56 private objects were read back with matching SHA-256 hashes and denied
anonymous public access; the three public VTT files match the deployed bytes.
Exactly 18 Phase One lesson caption fields and one existing draft welcome
caption field were updated. The welcome migration was applied successfully.

Live owner-review browser evidence: Phase One 1.1 played visible English captions
by default and accepted the Off toggle; 3.3 and 6.6 selected their own tracks
with captions showing. Academy welcome started disabled and displayed captions
when English was selected. Phase Two 1.5, 2.1 and 6.6 introductions selected the
matching private tracks with captions disabled; the revised 1.1 kept its existing
track. Demonstrations showed captions by default and selecting another example
changed to its matching track. Home, Our Story and enrollment all expose English
with no default activation. Anonymous caption API requests returned 401 and an
unapproved Origin returned 403. No learner lesson timer or progress was changed
by browser verification. The original 1.1–1.4 caption signing paths passed the
expanded authorization tests; their four private files were independently
uploaded and hash-verified. No caption-release work remains pending.

Continuation: preserve the existing media/version mapping and these caption
policies when replacing an approved recording; retime its matching track when
spoken content or video timing changes. This evidence covers caption delivery
and sampled playback, not unrelated launch readiness or a full listening audit. Caption review is assisted transcription
and spot checks, not a claim of a complete human listening audit.

Warning: truncated output (original token count: 21530)
Total output lines: 1259

## Public Video Library covers — November 24, 2026

Terrence approved the first custom cover and authorized the same design direction
across the Video Library. Based on main `6ffefbf`. The ten players at `/videos/`
use separate, title-specific WebP covers. The video sources, captions, scripts,
page structure and playback behavior were preserved.
The public-site and video-catalog tests passed locally. Verify the ten covers and
playback on the deployed Videos page after publication.

Cover reset follow-up (November 24, 2026, based on `a70340c`). All ten public
players reset their media after the natural end so the poster can reappear.
HLS.js reconnects the same stream for replay. The source films and their cards
are unchanged. Event-path checks passed for MP4, native HLS and HLS.js.

# AI Confidence Academy learner portal

## Public Video Library seal and captions — November 24, 2026

Terrence approved the upper-left ACA seal and timed English captions shown in
the first-video preview. The six public presenter streams now use branded
deliverables rendered from their existing films. The English caption tracks
default to on and can be disabled in the player. Caption timing was derived
from the published speech and checked against the corresponding site scripts.
The four public Explore ChatGPT walkthroughs already contain the ACA seal and
on-screen captions. Their media and existing optional track were retained.
All ten distinct posters and the verified end-of-playback reset were preserved.

## When AI Says It Is Done bookstore addition — November 23, 2026

Terrence approved the complete 48-page ebook and cream human-verification cover,
then authorized its ACA bookstore placement. Based on main `b6facb1`.
Added one catalog record, shelf card, matching detail page and approved cover.
All existing catalog entries and shelf HTML are preserved exactly. No price,
sales activation, audiobook, curriculum, payment flow or hosting change is included.

Validation: all 15 bookstore service tests, JavaScript syntax and whitespace
checks pass. Removing the added card recreates the original shelf byte-for-byte.
Published and verified November 23, 2026 (Asia/Manila). PR #134 merged as
`10a257473533135cfbd32411ff6d5cf254dfa55f` after Vercel checks succeeded.
GitHub Pages run `45172692156` completed successfully. Live HTTP reads of the
bookstore shelf, new detail page and cream WebP cover match the repository bytes.
In Edge, the new shelf title opens the correct detail page; its title, subtitle,
author, cream cover, description and 48-page edition details were inspected.

The complete approved PDF is installed in the existing private bookstore bucket
at `when-ai-says-it-is-done/v1/When_AI_Says_It_Is_Done.pdf`.
It is 2,552,049 bytes; downloaded readback matches SHA-256
`6cb190a715aa1ec74bddca6519302effe4c111f81808c1e03f47c972b7716f46`.
Public storage access is denied. The existing title/edition/file tables link it
to draft ebook edition `2fb91df4-74e8-4968-9256-21ffa57b5306`; no price or
Stripe price was assigned. The existing bookstore sales flag remains false.
This completes catalog placement and protected file installation, not activation
of purchases or customer downloads. Those remain the existing bookstore launch
work. No manuscript content was changed.

The browser file chooser timed out; the approved file was transferred through
the Academy's existing authenticated storage connection instead. No browser
setting, credential, storage policy, bucket visibility or subscription changed.
The final browser tab-cleanup call stalled after live verification; no additional
website change resulted.


## Bookstore cover replacement — November 23, 2026

Terrence explicitly authorized replacing only the Understanding Claude and
Understanding ChatGPT covers. Based on main `b61a0ba6757578824345c5a589a3d766503e6a98`.
Claude uses the original embedded cover from
`Understanding_Claude_Warm_Beginner_Edition_Revised_2026-08-23.docx`;
ChatGPT uses the original embedded cover from the owner-uploaded
`ACA_Rev_Understanding_ChatGPT.docx`. Both are converted to quality-94 WebP
at their original dimensions, with dated filenames to avoid stale cached covers.
The catalog data, bookstore shelf and two detail pages reference these images.
All other page bytes, book text, titles, editions and bookstore behavior are unchanged.
The previous images remain in Git for recovery.

Validation: exact reverse-substitution comparison passed for all four text
files; all 15 existing bookstore tests passed; `git diff --check` passed.
Claude image SHA-256: `938a5f13d71d6e0e73344c6c7c61171207137c94bd906b4644369ac590d5a68e`.
ChatGPT image SHA-256: `f90243ddfd6b230cbcd1574e180a73245ecc9b8e9e4a927763ec758cda4dbd9d`.
Publication and live visual verification remain pending at this commit.

## Enrollment presentation correction — November 22, 2026

Terrence explicitly authorized the three inspected enrollment-page corrections:
reduce the oversized player, remove the external presenter name, and remove the
transient floating branch near 2:00. This scope does not reopen the narration,
pricing, checkout, course content, monitoring activation or hosting cutover.

Based on main `51355e1aef97c088e3876e9e1845276a8f60e7fb`. The original desktop
player measured 1018.67 × 573 px, compared with the homepage's 640 × 360 px.
The enrollment section now caps its inner player at approximately 680 × 383 px,
centered with a responsive full-width layout below that maximum. Its heading,
accessible name, poster and opening card use **Enrollment Overview**, without
an external instructor name. Internal IDs and the existing player behavior stay
intact. The rest of the enrollment HTML is byte-for-byte unchanged.

The existing 1080p film supplies its own clean background from 110 seconds.
A feathered background composite covers the transient branch during 116–125
seconds; a luminance mask preserves the moving dark hair edge. The existing
opening-card background replaces only its presenter subtitle. No generative
avatar or voice service is called. The 0.8-second opening, complete performance,
closing card, audio and all 6,568 frame positions are retained. Both the 720p
progressive MP4 and 1080p HLS fallback are updated, with cache-versioned URLs
including the HLS segments and initialization file.

Local acceptance: both complete films decode, both contain 6,568 frames, and
both AAC streams match their respective originals by SHA-256. The mobile film
remains 218.948 seconds; all 6,568 presentation timestamps exactly match the
original. Its MP4 index precedes the media data for progressive playback. The
opening card and detailed repair interval were visually inspected. HTML parsing,
section-only diff verification, Python compilation and whitespace checks pass.
The reusable rendering script pins original source hashes and refuses a changed
input; the originals remain recoverable from the base Git revision.

Publication completed November 22, 2026 (Asia/Manila). PR #132 was squash-merged
as `98384acefeb4f0cd21519ee2ac38145083d32ae4` after both Vercel checks passed.
The one-time media render run `45023715075` passed full decoding, frame counts
and original AAC identity for both outputs. Its temporary workflow was removed
before merge. GitHub Pages run `45024551813` then completed successfully.

The public enrollment page serves the corrected heading, accessible label and
cache-versioned assets. Independent live downloads returned HTTP 200 and matched
the hosted verification fingerprints exactly:
- MP4: 43,129,844 bytes; SHA-256
  `fdbb385afb53cee71304f22ce0dbfef22b31db6be3dec28d78de2d283bcc0b00`.
- Poster: 41,332 bytes; SHA-256
  `828b11ae0751b318568d5c8327a8f21ae5249b50fd2a0d44671023bb777cee59`.
- HLS playlist: 1,501 bytes; SHA-256
  `60d5aa1b75cd37683fafe750f61565d2d4be3d28bea7d516822bc53d948f2897`.

Live Edge verification measured the desktop player at 680.67 × 382.875 px.
Play started and advanced with readyState 4 and no media error. Seeking resumed
successfully; a paused view at 122.427468 seconds confirmed the branch-free
background. The duration remains 218.948 seconds. At a 390 px phone viewport,
the player measured 333.33 × 187.5 px and fit within the page without horizontal
overflow. The viewport was reset, playback reset to the opening card, and the
public enrollment tab left ready for founder review. The updated heading was
also observed in the independent cloud browser. Initial Edge connection timeouts
resolved on retry and did not block verification.

All three authorized corrections are published and verified. The existing
narration, performance, order, closing card and enrollment behavior remain
unchanged. No recurring process, subscription, paid avatar regeneration, DNS
change or hosting cutover was activated. The next step is Terrence's visual
review of https://aiconfidenceacademy.org/enroll/; no implementation blocker remains.


## Approved Script Two welcome publication — November 22, 2026

Terrence reviewed the complete 709.489-second film and explicitly approved placing
it in Welcome to the Academy. The only approved media change is his Script Two
founder segment and the shortened original opening card. First speech is at
0.931458 seconds. All 14,105 instructor/closing frames remain in order; retained
audio correlation is 0.998109. The full MP4 decoded successfully and supports
progressive playback. Founder look/voice match the November homepage/Our Story.

The exact approved file is 81,887,736 bytes, SHA-256
`350e6cb65f13cdd5c6c1938a6d96af063a74c0c9726b9fe86dceff7d50fafff6`.
The existing private target remains
`aca-learning-media/academy-welcome/ACA_Welcome_to_the_Academy_Film_Web_v01.mp4`.
The existing publication workflow now accepts this exact reviewed file through a
time-limited, non-overwriting private staging upload. It verifies a private copy
of the previous live film, verifies the staged bytes, rechecks the live fingerprint,
replaces the existing object without re-encoding, and verifies the downloaded bytes.
No media is committed to the public repository. The publication ledger key is
`academy-welcome-script-two-20261122`; only `verified` proves installation.

Seven focused publication safety/recovery tests pass locally. Publication and
live browser playback evidence will be added below after actual execution. Edge
page interactions currently time out; do not claim a one-second network start or
signed-in playback without observing it. Monitoring remains paused; no enrollment,
payment, curriculum, instructor, DNS or hosting configuration change is included.

### Verified installation — November 22, 2026, 16:58 Manila

PR #131 merged at `96d41925720a9b94c2c056795b8b6567155b188f`.
Publication workflow 45004975646 and its publication job 137154412891 succeeded.
The service-only ledger records `verified_at=2026-11-22T08:58:33.516Z`.
The installed existing target is 81,887,736 bytes and its downloaded SHA-256
matches the exact owner-reviewed film:
`350e6cb65f13cdd5c6c1938a6d96af063a74c0c9726b9fe86dceff7d50fafff6`.
The previous 78,416,986-byte film is preserved as
`academy-welcome/ACA_Welcome_before_script_two_20261122.mp4`.
The temporary staging object was removed and its temporary upload reference
cleared from the ledger. Signed standard upload succeeded; the signed TUS staging
request was rejected, before any live replacement, with Invalid Compact JWS.
The existing credentialed workflow's TUS installation and readback then succeeded.

Hosted portal checks 45004976752 and Pages deployment 45004974823 also succeeded
for the merge revision. No application/UI file or media playback route changed.
The installed MP4 retains the approved original-card timing (first speech at
0.931458 seconds), founder Script Two, and complete instructor/closing sequence.

Remaining scope: the selected Edge browser returned page-interaction timeouts
on the existing Welcome tab and the fresh publishing-tab attempt. Therefore live
authenticated playback, actual click-to-play latency, and a live screenshot are
not verified. Resume only those checks at
https://aiconfidenceacademy.org/learn/?review=phase-one&view=welcome when Edge
responds. Do not republish this verified file, rerender it, activate monitoring,
or rerun unrelated diagnostics to resume that check.

## Owner curriculum entry restored — November 22, 2026

Terrence explicitly requested permanent curriculum access from the Control Center,
starting with the same Welcome to the Academy and ChatGPT orientation that a
Phase One learner sees, continuing through lessons and workbooks, with Phase Two
also available. This navigation work does not depend on registrar access or
authorize the separately pending hosting switch or monitoring reactivation.

Based on main `913512b559aa84b46a11c1a5c7f195c599f167ea`. The live Control
Center showed lesson-management/inspection controls but lacked a full curriculum
entry. The explicit owner welcome address reproduced a curriculum dashboard
instead of the Welcome sequence. New regression cases reproduced both gaps.

The Control Center now has a persistent **Curriculum review** navigation item
and a prominent **Review curriculum** shortcut. Its review section links to:

- `/learn/?review=phase-one&view=welcome` — the existing approved Academy welcome
  film, the existing Getting Started with ChatGPT component, then Lesson 1.1;
- `/learn/?review=phase-one&view=curriculum` — all Phase One journeys/lessons;
- `/learn/?review=phase-one&view=workbooks` — Phase One workbook access;
- `/learn/?review=phase-two&lesson=1.1` — the first Phase Two lesson; and
- `/learn/?review=phase-two&view=curriculum` — all Phase Two lessons/workbooks.

Both phase review screens provide persistent links back to the Control Center,
the Welcome sequence, and the curriculum/workbooks. The welcome uses the actual
learner components and existing signed media path; no substitute video, duplicate
curriculum, trial, enrollment, schedule, publication or database migration is
created. Existing owner authorization and RLS remain required. Owner continuation
now stays in local review state even if the owner also has an unfinished learner
enrollment; it cannot mark onboarding complete or start a learner clock. Ordinary
learner onboarding still uses its existing completion and access checks.

Local evidence: 75 targeted routing, owner access, Control Center, Phase Two and
orientation tests passed; 17 onboarding tests passed after aligning the prior
owner-completion expectation with read-only review. Type checking and the default
production build passed. Compiled Pages entries accompany the source. Required
hosted checks and signed-in live navigation/playback verification are recorded
with the associated PR and follow-up receipt before completion is claimed.

### Publication receipt — November 22, 2026

PR #130 is merged at `8377d0812418e3d5fed860a3090880a460512c19`.
The exact feature head `bb22144cc9f52ccf920eee4783445f69be2fcd23`
passed ACA learner portal checks (run 44999101772, including application tests,
both builds, database acceptance and code isolation) and Phase Two Lesson 1.1
acceptance (run 44999101790). The merge revision also passed portal checks
(run 44999418068), and Pages publication succeeded (run 44999417594).

Direct HTTP retrieval from the live Academy domain confirmed byte-for-byte
matches with this build for the Control Center and learner HTML entries, the
Control Center, App and Phase Two JavaScript bundles, and both changed CSS
bundles. This verifies publication of the intended feature.

**Remaining verification:** the connected Edge session timed out on the
post-publication Control Center reload and again while requesting connection
troubleshooting guidance. Therefore a signed-in post-publication Welcome →
ChatGPT orientation → Lesson 1.1 walkthrough, workbook checks, and a screenshot
are not yet verified. Do not report these as completed or repeat unrelated
diagnostics. Resume those exact UI checks when Edge is available. No trial,
invitation, learner progress update, monitoring reactivation, or GoDaddy change
was made for this feature.

## Prelaunch monitoring pause — November 22, 2026

**Controlling owner instruction:** the Academy is still in build mode. Pause
continuous operational diagnostics and automatic repair processing until the
owner approves launch activation. Do not turn these back on merely because
development resumes. Preserve backups and checks that validate actual changes.
This instruction supersedes older instructions below to keep these routines
running continuously.

### Applied and verified

- Removed the Cloudflare `aca-incident-timer` cron `*/15 * * * *`.
  API readback shows only the existing nightly backup cron `17 18 * * *`
  (02:17 Asia/Manila; 01:17 Asia/Bangkok). Backup settings and credentials were
  not changed.
- GitHub confirms “This workflow was disabled manually” for
  `incident-diagnostics.yml`, `support-code-worker.yml`, and
  `support-release.yml`. This holds both recurring diagnostics and the
  associated automatic coding/release chain. Workflow source is retained.
- Latest observed diagnostics run `44995178577` and coding run `44995329012`
  had already completed successfully before the pause; automatic repair release
  had zero runs. No new diagnostic or coding run was requested for this change.
- Application code, nightly backup workflow, and code-change acceptance checks
  are unchanged. This is an operational pause, not evidence of a new defect.

### Required before launch activation

1. Obtain the owner's explicit launch activation approval and verify the chosen
   monitoring arrangement and actual expected cost. The earlier $69.12 figure
   was a projected private-repository runner cost, not a verified bill.
2. Review any pending support cases and stale repair branches before restoring
   automatic handling. Re-enable the coding and release workflows only when
   their bounded repair/release controls are ready.
3. Re-enable the diagnostic workflow and choose one intended timer arrangement.
   Native GitHub scheduling remains defined in the workflow; Cloudflare's
   quarter-hour trigger was the external fallback. Do not blindly activate both.
4. If restoring the external timer, restore `*/15 * * * *` alongside the
   existing backup cron and verify `ACA_TIMER_ENABLED` deliberately. Do not
   change `ACA_BACKUP_TIMER_ENABLED` or overwrite the backup schedule.
5. Verify one controlled collection/repair-handling cycle and owner reporting,
   then record the exact activation evidence here.

**Saved configuration:** `operations/incident-timer.wrangler.json` now matches
the deployed backup-only cron list. Future deployment must preserve the live
backup activation override; both checked-in activation defaults remain false.
Keep the three GitHub workflows disabled until explicit launch approval.
Do not treat this pause as cancellation of subscriptions or proof that all
platform charges have stopped.

## Release preparation while registrar access is pending — November 22, 2026

Prepared from main `fcd3526c1acfcfc813b8a4ef83971f0884421ac4`. Application
behavior remains the already verified PR #128 revision. The only operational
configuration change removes the quarter-hour Cloudflare trigger from source,
matching the live pause. The runtime fixtures explicitly exercise the retained
incident handler without relying on its position in the active schedule list.
They continue to prove backup dispatch, disabled no-network behavior, incident
dispatch when explicitly activated, and redirect rejection. Local validation:
17 timer/backup tests passed; the three workerd tests were rerun after preserving
disabled incident-event coverage and passed. No real token or provider dispatch
was used. Hosted verification is recorded in the associated PR before merge.

### Prepared switch settings — not activated

The target remains the existing paid Vercel project
`prj_bMtMImZai47HLEM7DqlhwOZI81NN` (`aiconfidenceacademy-site-mkvf`), which
already owns `checkout.aiconfidenceacademy.org`. Do not create another project
or subscription. Names/types/scopes-only environment inspection confirms the
two protected-delivery flags below are preview-only and absent in production.
No secret values were decrypted or copied.

| Change at the authorized switch | Prepared value / boundary |
| --- | --- |
| Existing Vercel production variables | Set `ACA_PRIVATE_PHASE_TWO_MEDIA=true` and `ACA_PUBLIC_SITE=true` together; preserve all other production settings. Build the exact reviewed source and retain a protected rollback deployment. |
| Domain attachments | Attach `aiconfidenceacademy.org` and `www.aiconfidenceacademy.org` to that project; use the apex as canonical and redirect www to it. Verify ownership and TLS before completing the switch. |
| GoDaddy apex A records | Vercel's project-scoped API currently recommends `216.150.1.1` and `216.150.16.1` (rank 1), replacing the four existing GitHub Pages A records. Re-read the project's recommendation at execution time. |
| GoDaddy www CNAME | Current target is `teeleebiz-web.github.io.`; project-scoped recommendation is `672b60f83fd7e9a9.vercel-dns-017.com.`. Re-read at execution time. |
| Records to preserve | Keep GoDaddy nameservers, checkout, mail/MX, SPF, DKIM, DMARC and unrelated verification records. Export/review the actual zone first; a public DNS query is not a full zone inventory. |
| Auth return address | Preserve the existing production `https://aiconfidenceacademy.org/learn/` Site URL. No new wildcard or preview callback is needed merely because its hosting changes. |
| Release mode | Set the GitHub repository variable `ACA_PUBLIC_SITE=true` for future supported releases, while leaving all three paused operational workflows disabled. |
| Old public copies | After protected delivery is confirmed, retire Pages and coordinate repository privacy so old Pages/raw/blob/download routes no longer bypass authorization. Check public-copy denial before declaring protection complete. |

Vercel reports the present apex/www as not configured for Vercel because they
still intentionally point to Pages. This is the known cutover state, not a new
outage. The GoDaddy sign-in code and explicit activation authority remain needed.
No DNS, production flags, repository visibility, plan or subscription was changed.

### Remaining acceptance after the switch

Reuse the existing payment, enrollment, email, timer, isolation and full recovery
receipts. Exercise the ordinary learner sign-in, entitled media/workbook and
saved-work path on the released configuration only after Terrence authorizes the
trial start. Verify anonymous and unauthorized access denial, including the old
public routes. Do not start an enrollment, payment, invitation or artificial
production failure just to fill this checklist. Automatic monitoring/repair
activation is a separate launch decision and remains paused during preparation.

## Current launch closure record — November 22, 2026

This summary supersedes older pending-status statements below only where explicit
evidence is supplied. Preserve the historical record and completed tests. The
current task is to finish the existing Academy release economically, not expand
features, replace platforms, repeat historical diagnostics, or reopen curriculum.

**Evidence baseline:** application revision
`a68c86b823ee5c9e5c0d8e42b1d4ce2269eb7458` (PR #128).
This documentation update does not alter that application code.

### Verified work to preserve

| Item | Evidence and actual scope |
| --- | --- |
| Phase One owner access repair | PR #128 merged. Exact PR head `57eb89b0479682b3dea30d15cb8ac82d893593a9` passed portal CI 44984447642: application/type/build verification, database acceptance, isolated repair checks, protected public output. Lesson acceptance 44984447665 passed. |
| Published application | Post-merge portal CI 44984814014 and Pages deployment 44984813123 passed. Vercel production `dpl_AfEsn57S6ctaoEQTP6a989x8jEGU` is READY on the same merged application revision. |
| Live owner flow | Signed-in Edge opened the production Phase One curriculum, which listed six journeys, 36 lessons and six workbook links. Lesson 5.4 opened; its audio advanced past 14 seconds, reported duration 287.975771 seconds and no media error, and was paused afterward. Open Workbook reached Journey Five / Lesson 5.4, page 13 of 24. No answers were entered or saved. |
| Protected Phase Two preview | Retain the dated authenticated playback/caption/denied-access evidence below. It is preview evidence and sampled playback, not production protection or an every-asset viewing pass. |
| Media recovery | Retain the 594-file original-hash restore and 6m35s live recovery receipt from run 44926966979. Automatic backup 44961330505 also completed successfully, including the policy/recovery step. No extra recovery run is required merely to recreate this conversation's evidence. |
| Operational execution | Diagnostic run 44991807709 and coding-worker run 44991930814 succeeded. Success shows those jobs executed; it does not establish that a real learner fault was repaired end to end. |

**Reporting correction:** saying that this session opened all 36 Phase One
lessons exceeded the observed evidence. All 36 were listed; the exercised lesson
was 5.4. A green test count, READY deployment, successful connection or owner-only
sample must never be reported as proof that the entire Academy is launch-ready.

### Existing release gates and their closure evidence

1. **Protected production delivery and public-copy withdrawal — open.**
   Existing private-media transfer and protected preview are complete as recorded.
   Production delivery activation, domain routing, Pages retirement, repository
   privacy and release protection must be coordinated. Verify authorized access
   and denial through old Pages/raw/direct media routes after the switch.
   Domain inspection confirms the apex still uses GitHub Pages addresses and
   GoDaddy nameservers. Vercel currently has the checkout subdomain and its default
   domain; the Academy apex is not yet attached. Preserve rollback capability
   without restoring public paid-media delivery. Registrar access is pending;
   inspection authorization alone is not DNS-change authorization.
2. **Economical private operation — assessed, not activated.**
   Basic private repositories are available on GitHub Free. Advanced private
   release protection and Actions usage are separate decisions, not a fee for
   privacy or a requirement to buy another storage service. The current diagnostic
   schedule is four times hourly and triggers the coding worker each time.
   Sample jobs took 85 and 111 seconds, each rounding to two billed minutes under
   current GitHub rules. At 96 pairs/day for 30 days that is 11,520 minutes,
   approximately $69.12 gross at $0.006/minute, before included compute allowance.
   This is a projection for that schedule/sample, not measured monthly usage or
   a current bill; backups, builds, storage and other usage are excluded. It
   does not authorize a plan, budget increase or paid service. Any reduction
   must preserve approved monitoring, repair authority, checks and recovery.
3. **Final learner/recovery acceptance on the released configuration — open.**
   Reuse existing enrollment, payment, email, timer, saved-work and isolation
   receipts where their contracts remain unchanged. Identify only evidence
   invalidated by the delivery switch or still absent. Owner review is not an
   ordinary learner session. Final acceptance must demonstrate the ordinary
   sign-in-to-authorized-media/workbook path, saved work and access boundaries
   on the actual released configuration, and close the previously recorded
   incident-to-recovery evidence gap within the approved repair authority.
   Learner/assistant trials, invitations, payments or intentionally injected
   production faults must not be started silently. The founder retained control
   of when those trials begin.

### Continuation rule

Continue from these gates, not another general diagnostic restart. A closed item
may be reopened only with a named changed dependency, reproduced regression or
specific missing acceptance evidence. Record that reason alongside the item.
Do not describe older draft entries as newly discovered defects or infer a
provider failure from a stale pending note. Do not guarantee incident-free
operation or declare launch readiness until the named live release gates close.

Current pricing references (reviewed November 22):
- https://docs.github.com/en/get-started/learning-about-github/githubs-plans
- https://docs.github.com/en/billing/reference/actions-runner-pricing
- https://docs.github.com/en/billing/reference/product-usage-included

---


This repository is the single source of truth for both the public ACA website and
the secure learner portal.

## Production architecture

The official learner entry is https://aiconfidenceacademy.org/learn/.
It is part of this website, not a separate preview project. Introduction records
are loaded from Supabase when the signed-in portal loads. Opening an introduction
requests temporary media and caption URLs from the private `aca-learning-media`
bucket. Updating those database paths does not require rebuilding the portal;
an already-open portal must reload to receive the updated records. Changes to
the player or other presentation code require a tested production build.

Do not infer successful authenticated playback from a saved database row or a
successful website build. Verify the owner experience and learner permissions
before reporting the integration complete.

- Public website: static pages published by GitHub Pages at the repository root.
- Learner portal source: `portal/`.
- Learner portal production build: `learn/`, served at `/learn/`.
- Authentication, enrollment, curriculum, progress, and learner artifacts: the
  existing AI Confidence Academy Supabase project.
- Authoritative curriculum packages: ACA's protected curriculum source and the
  private database. Curriculum text and answer keys are never committed here.
- Confirmation and operational email: Resend through server-side ACA functions.
- Digital books and protected downloads: private Supabase Storage buckets; never
  committed to this public repository.

The browser receives only the Supabase publishable key. Service-role and Resend
credentials remain server-side.

## Shared learner sign-in and return - November 2, 2026

The homepage's existing Learner sign in link remains `/learn/`. Its shared entry
restores the existing browser session, then reads only that signed-in account's
enrollments through the normal client and RLS. A Phase One-only learner continues
to the existing Phase One learning home. A Phase Two-only learner continues to
`/learn/?course=phase-two`. A learner with both enrollments chooses a phase.
No local navigation hint grants access; each phase still enforces its own
enrollment, publication, payment and lesson restrictions. A failed enrollment
lookup offers retry rather than assuming Phase One. Sign-out/account changes
discard the earlier account's pending routing result.

Without a saved session, the shared entry uses the existing enrollment-email
sign-in form and optional existing-password method. Email sign-in does not create
an account and returns to the shared entry after verification. Enrollment access
is provisioned by the existing confirmed-payment or authorized trial flow.

Restoring a session is different from opening a lesson. The learning home shows
the learner's server-calculated progress, available lessons and released saved
work. Clicking Open lesson begins or resumes its existing study session; the
shared entry does not open teaching or start a timer. Closing a browser normally
retains the session on that device, but sign-out, cleared site data, private
browsing or an expired session can require sign-in again. It is not permanent
access based on an email address or merely a connection to the API.

Explicit phase, lesson, workbook, owner-review and trial links retain their
existing routes. Owner administration stays at `/control-center/` and continues
to require the existing server-controlled owner permission. A saved learner
session is not evidence of owner permission, and navigation does not change it.

## Enrollment administration

### Staged learner review - November 4, 2026

Preparation does not activate an enrollment. Explicitly staged Phase One review
access has status `pending`, no `starts_at`, and the service-controlled
`learner_start_pending` flag. Sign-in and reload show **Begin Phase One** without
loading curriculum or starting a lesson. Only that deliberate action calls the
ownership-checked `begin_aca_learner_enrollment` RPC, sets the start time once and
opens the existing founder welcome, ChatGPT orientation and first-lesson sequence.
Ordinary unpaid pending records cannot opt into this control. Existing active
learners and paid-enrollment activation keep their established behavior.

New trial invitations still allocate no enrollment when prepared or mailed.
Their first redemption anchors the lesson calendar to the later of the
owner-selected start and actual redemption, preserving the owner-set expiry.
Repeat invitations resume existing access and cannot restart the calendar.
Verification must leave staged real learner accounts waiting; exercise Begin
only with synthetic fixtures unless the founder explicitly authorizes a start.

### Independent availability monitoring (October 27, 2026)

The backend exposes `GET` and `HEAD /api/health` on
`https://checkout.aiconfidenceacademy.org`. It returns HTTP 200 and the generic
JSON status `ok` only after a fixed read of the existing operational-monitor
singleton succeeds. A missing record, database error, or four-second deadline
returns HTTP 503 and `unavailable`. Concurrent requests share the probe and its
result is cached internally for 15 seconds; HTTP responses use `no-store`.
The address accepts no database selection, write, mail, or outage-test command.
All owner and learner API authentication remains required.

The intended outside service is StatusCake: one HTTPS monitor for the public
website and one for this backend address, expecting HTTP 200. Confirm the actual
free account's check interval, configure the owner's email contact group, enable
both outage and recovery notifications, and verify delivery with a disposable
test monitor without interrupting production. Keep incident history private and
bookmark the provider dashboard so it remains reachable during an ACA outage.
ACA's own database, cron jobs, and Resend sender are not the notification path.
These probes establish website and database readiness; they do not certify
payments, sign-in, email delivery, or every protected media operation.

**System activity → Independent outage monitoring** records setup rather than
live provider health. Until account setup and alert delivery are verified it
displays **Setup pending**. Only after verification, set the backend production
environment variable `ACA_EXTERNAL_AVAILABILITY` to JSON containing
`dashboard_url` (a private `https://app.statuscake.com/` dashboard URL without
credentials or query strings), distinct numeric `website_monitor_id` and
`backend_monitor_id`, ISO `verified_at`, and actual `interval_seconds` (at least
300). No provider API token is required. The server validates this metadata and
does not expose monitor identifiers. Redeploy after changing the environment
variable; this configuration record does not continuously confirm monitor or
contact settings. Review current results and incident/alert history at the
independent provider. Do not label monitoring active solely from an ACA build.

The owner control center is `/control-center/`, with its own owner sign-in screen.
Its entry checks the session and server-controlled owner authorization without
loading learner enrollment, orientation, or curriculum. Legacy operations links
open this same dedicated entry. Owner email sign-in uses the existing approved
`/learn/` Auth callback and a one-hour, same-browser navigation hint to return
directly to `/control-center/` before the learner application loads. The hint
contains no credentials and never grants access; the server still verifies every
owner request. Password sign-in stays at `/control-center/` throughout.

### Free access invitation delivery updated October 17 2026

In **Access & trials**, choose **Create invitation**, enter the assigned email and
access dates, select **Review invitation**, then **Send invitation**. ACA sends
the secure access email directly to that saved recipient through the existing
operational sender. The confirmation shows the recipient and access period;
Email center separately records submission and provider delivery. Copying and
manually emailing a link is no longer part of the owner workflow.

Previously saved invitations have **Send invitation** in their row. Review the
saved recipient and dates before sending. The server loads those values from
the saved grant rather than accepting a replacement email from the browser.
The trial email has one **Open my trial** button, the course name, and the
access dates. Its private link opens `/learn/?view=trial-access` and automatically
verifies access for the grant's stored recipient. There is no email field,
password choice, or second message. First-time Phase One recipients continue
into the existing founder welcome and Learning ChatGPT orientation. Those
materials and their sequence are unchanged.

The mailed token is random; only its SHA-256 hash is stored in the grant. It
remains usable through the grant's end date and can be reopened without another
email. On each use, the server validates the grant and runs the existing guarded
redemption function, then issues a short-lived Auth verification token. The
browser verifies it, persists the session, removes the invitation fragment, and
opens the assigned phase. The recipient cannot choose another email. Expired,
revoked, converted, or restricted grants cannot issue access. A future start and
all existing learner and paid-access rules remain in force.

The direct-entry email uses `trial-access:<grant-id>:v2`. Selecting Send invitation
for a record that previously received the old email sends its corrected version
once; already-delivered messages retain their old text. Successful repeat sends
of the corrected version are deduplicated. Sending rotates that grant's private
invitation code; older manual code links for the same grant are superseded.
A failed send retains the grant and offers **Retry sending invitation**. After
closing or reloading, use its row action. A conditional email claim prevents
concurrent code rotations. An uncertain provider submission stays visible in
Email center for verification before another try. Sending the email no longer
allocates a new trial enrollment before the recipient opens it; prior allocated
records are preserved. `redeemed` means the trial enrollment was allocated, not
proof of video playback.

Implementation: `academy/enrollment/control-center.mjs`, `academy/server.mjs`,
`portal/src/TrialAccessEntry.tsx`, and the existing control-center interface.
The direct-entry release was followed by the applied
`20261017074310_aca_existing_trial_entry.sql` correction: a second invitation for
the same email and course resumes its existing active trial instead of rejecting
the enrollment as a duplicate. The original grant remains the authority for its
dates and revocation. The additional invitation stays `ready`, without allocating
another enrollment or changing onboarding, completion, or saved work. Its own
expiry and revocation still apply. It cannot restore expired, refunded, paused,
cancelled, suspended, revoked, paid, or installment-restricted access. Existing
paid access continues through its ordinary enrollment invitation.
The newest direct-entry email can be reopened after this database correction;
there is no need to create or send another invitation. Reopen its email button,
because the entry page removes the private token before showing a result.
The focused rollback-only regression is
`academy/enrollment/repeat-trial-acceptance.sql`. An opt-in live component check
is `portal/integration/TrialAccessEntry.live.test.tsx`; it requires a disposable
fixture through `ACA_TRIAL_FIXTURE_FILE` and a private evidence path through
`ACA_TRIAL_EVIDENCE_FILE`, never an actual learner's invitation.
The owner-reported October 17 record was found saved and
unredeemed, with no `trial_access` email for it. The founder subsequently sent a separate invitation; its provider delivery was
confirmed before the direct-entry correction. No corrected invitation was sent
to an existing recipient during implementation; its dispatch remains an explicit
owner action.
Release evidence is recorded in the associated pull request and deployment.

The earlier read-only enrollment backend is
`/api/operations/enrollments` on the existing checkout domain. Every request
validates the Supabase user and the existing server-controlled owner allowlist;
ordinary learner accounts and the construction password alone cannot read it.
The view shows enrollment and effective access status, installment totals and
due dates, invitation/sign-in history, and up to five recent email records per
enrollment. It loads the latest 100 Phase One enrollments. Sandbox Checkout
records are explicitly labeled and never counted as live payment records.
Founder and fixture accounts without a Checkout record are not labeled as debt.
Payment-event processing success is not treated as proof of a successful charge.

Operational email status is synchronized through the signed Resend webhook at
`https://checkout.aiconfidenceacademy.org/api/webhooks/resend`.
`RESEND_WEBHOOK_SECRET` is production-only and remains server-side. October 16
historical delivery reconciliation retains original timestamps and records its
evidence in email metadata. The sandbox Stripe callback uses the existing test
branch's stable Vercel alias, preserving its original signing secret and test
credentials. Its protection bypass stays private. The sandbox branch retains
historical ancestry while its application tree matches the verified main tree
at the October 16 restoration point.

## ACA visual identity

Portal and curriculum surfaces must extend the established ACA website palette:

- Navy: `#102D4F`
- Soft navy: `#1C4267`
- Ink blue: `#18324A`
- Cream/tan: `#F8F3E9`
- Ivory/white: `#FFFDF9`
- Gold: `#B48632`
- Light gold: `#D4B36B`
- Mist blue-gray: `#EEF2F4`

Dark green and rust are not ACA brand colors and must not be introduced into
learner-facing or curriculum production work. Red is reserved only for genuine
error messaging.

## Local validation

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

The development preview opens the learner portal. The production build writes the
same tested source to `learn/` for GitHub Pages.

GitHub Pages serves the committed `learn/` tree. A passing CI or Vercel build
alone does not replace that committed public entry. After a portal source change,
commit the tested generated `learn/index.html` and new referenced assets, then
verify the official `/learn/` loads the expected entry. The existing portal CI
exports these entry files as `tested-portal-entry` for this release step; do not
publish test-environment URLs or keys. Retain existing assets for rollback.

The Phase Two delivery remains the existing frozen bundle. Its maintained
TypeScript controller is `portal/src/phaseTwo/PhaseTwoLearnerHome.tsx` in this
repository's retained `phase-two-curriculum-strengthening` branch (PR 99). Rebuild
that source for a Phase Two controller correction, then update only the approved
bundle/reference and the tested public entry in current main. Do not merge that
historical branch wholesale or change curriculum/publication to test access.

## Release boundary

Do not merge the learner portal into `main` until:

1. the branch checks pass;
2. the sign-in redirect URL is approved in Supabase Auth;
3. a controlled ACA learner account and enrollment are provisioned;
4. Lesson 1.1 is exercised in the browser and its progress is verified in the
   database;
5. Terrence approves the learner-facing preview.

The Phase One database now contains all six journeys and all 36 lessons. Only
approved rows are visible to ordinary learners. A server-controlled reviewer
allowlist in the private database grants the ACA owner access to the complete
working build under additional read-only RLS policies; this review mode does not
save lesson progress or learner artifacts.

## Integrated Phase One owner review

The protected owner-review experience is assembled as one connected course:

- 6 journeys and 36 guided sessions;
- 45–60 minutes of core learning per session, with optional continuation kept
  outside the core estimate;
- teaching, guided practice, reflection, verification, and a completion gate in
  every session;
- previous/next navigation across lesson and journey boundaries;
- a visible session map and consistent transition into the next lesson; and
- read-only owner review with no progress or artifact writes.

Each Journey welcome has two independent protected media positions:

1. a short founder or avatar video featuring Terrence; and
2. a companion audio overview voiced by Knowledge.

Until final recordings are attached, branded production placeholders remain in
those positions. Founder and companion transcripts are stored with the protected
curriculum records, displayed independently, and ready to support captions. The
public repository contains the presentation code and schema history, but not the
protected curriculum scripts or media.

Before enabling owner review in production:

1. apply the owner-review RLS migration;
2. add the owner to the private reviewer allowlist through trusted administration;
3. verify the portal recognizes that server-controlled authorization;
4. verify that an ordinary authenticated learner still sees published material
   only; and
5. verify the complete owner view on desktop and mobile before any curriculum
   status changes.


## Active study correction — October 31, 2026

Terrence's controlling requirement is a 120-minute study allowance preserved across pauses, logout, browser closure, power loss and emergencies. Thirty minutes of study followed by an hour away mus…1530 tokens truncated…ixture does not cover the full Supabase owner/trial schema; complete isolated Supabase acceptance before production. No curriculum/media, price, installment date or backup change is authorized by this calendar correction.


## Direct navigation standard — November 7, 2026

Tabs and links used for navigation open a separate page or replace the selected panel. They must not scroll through stacked sections. Place the selected heading and controls comfortably in the viewport immediately; preserve normal reading scroll, browser Back, accessibility skip links, learner work and study-time rules.

The assistance/resources review branch applies this to public section links through `site.js` (`?section=...`, including legacy hash bookmarks), three AI guidance views under Resources, Phase One My Workbooks, owner section navigation and compact-screen learner detail views. Inputs and their handlers are retained in public focused views. Invalid destinations retain the overview.

Phase Two's maintained source baseline is commit `b1b91386e53d8a217ec4342d3b8ec323adb44bbd` on `phase-two-curriculum-strengthening`. Its unchanged Vite build reproduced the existing `index-D2LwPTTN.js` and `index-Bj4AawGd.css` exactly. Apply `portal/patches/phase-two-direct-navigation.patch` to that baseline to reproduce the navigation-only controller correction and regression test. Rebuild with `vite build --config portal/vite.config.ts`: the corrected entry is `index-PM6hlVKZ.js`; CSS and other assets remain unchanged. The original entry stays available for rollback. The patch keys the existing instant page-start helper to view, workbook journey and lesson destination; saving, metadata refresh and study timer updates do not reset the view.

Verification for this candidate: public section selection and legacy links, isolated workbook view, owner navigation/focus, and the retained Phase Two source regression suite. Browser acceptance covers public preview views at desktop and mobile widths. Protected learner and owner routes use synthetic test fixtures; this does not claim a live enrolled lesson was opened.


### Ask ACA public entry — November 7, 2026

Terrence clarified that asking a question must require no sign-in, email link
or special access. The current review candidate uses the normal public website
page `/ask/`, linked from the primary navigation and Books & Resources. It uses
the same published answer catalog, matches questions in the browser and makes
no model, email, enrollment or lesson request. The added Ask ACA authentication
flow and return hints are removed; the old query route redirects to `/ask/`.
The public preview includes this page. Existing learner and owner authentication
are unchanged. PR 113 remains the review/release boundary.

### Ask ACA AI activation — November 7, 2026

Terrence approved the existing OpenAI credits for approximately 50 learners.
Public Ask ACA now sends questions to the dedicated public support endpoint after
its visible OpenAI disclosure; course sign-in remains unchanged. AI selects only
published guidance, and failures use local answers. Both support endpoints share
a service-only atomic $20 conservative monthly allowance (2,000 reserved attempts).
The key is server-only. Automatic credit purchases are off; the additional
subscription-credit offer is unclaimed. No autonomous repairs or account changes
are enabled. Current verification/release status is on PR 113.


## Owner navigation restored — November 20, 2026

The public homepage includes an **Owner** navigation link to /control-center/.
The shared site.js adds the same link to public page navigation when absent.
The existing owner entry opens with email/password sign-in and verifies the
server-controlled owner permission before opening the control center, where
**Curriculum & releases** provides lesson and media inspection. This change
restores the entry point. Authenticated owner curriculum review was not exercised
with a live owner session during this navigation correction.


## Readiness correction reconciliation — November 20, 2026

The prior review combined actual defects, incomplete work and verification gaps.
These are distinct. Journey Three's standalone welcome is explicitly obsolete
under academy/AGENTS.md; no missing introduction should be recreated. Journey Two
already starts with its approved 2.1 recording in the construction route. The
learner dashboard now opens the corresponding first lesson through its existing
access checks for Journeys Two/Three, avoiding a draft/duplicate entry.

Journeys Four–Six retain their existing separate draft welcome records. The saved
September working master explicitly describes unfinished recordings and a later
founder review/recording decision. There is no evidence that their standalone
welcomes were retired; do not generalize Journey Three's decision to them or
produce replacement curriculum without that decision. All installed .1 lessons
remain unchanged. The draft status is not evidence that approved lessons vanished.

The approved November founder welcome publication runs against its exact existing
private object and records success only after upload/readback. Consult the
service-only `aca_media_publications` ledger for the actual result.

Phase Two direct asset files remain exposed through the public repository/Pages
origin. Removing page links cannot protect those bytes or Git history. A complete
correction requires private media delivery plus withdrawal of public repository
access; preserve existing playback until that coordinated cutover can be made.
Moving the roughly 1.05 GB Phase Two package into the existing private backup
scope would exceed its approved 2 GiB bound (current private files roughly 1.65
GB before this welcome update). Do not silently exceed the backup limit or remove
existing backup coverage. Supabase leaked-password protection also requires its
authentication configuration surface; database SQL is not that setting.

The existing Owner link and password entry are installed. No authenticated owner
or learner trial, charge, invitation, case, or assistant-recovery exercise was
started during this correction. Terrence controls when those trials begin.


### Confirmed publication and remaining access boundary

Revision ab1753b12ab556988ea6426bea8ceae876be5ec5 installed the bounded support
release workflow, deployment reconciliation and the Journey Two/Three dashboard
entry correction. Portal CI 44725845475 completed successfully, including its
database and credential-free container gates. Both Vercel project status checks
reported success. The served /learn/ and /control-center/ HTML plus every newly
referenced compiled file matched the released bytes. The existing coding setting
is enabled and auto_release_enabled is true. No support case, trial, invitation
or charge was created to exercise this installation. Publication evidence is
separate from proof that an assistant repaired a real learner's problem.

At that checkpoint, the approved welcome was not uploaded (superseded by the
verified dashboard-correction result below). The runner rendered 78,414,881 bytes,
verified decode and original AAC narration, and preserved the 44,355,028-byte
original as a private rollback copy. Standard and TUS uploads both returned 413;
the 200 MiB bucket limit is not sufficient to explain the rejection, so inspect
the project-wide Storage setting. The live object still has its October 6
revision. Workflow 44725561276 failed safely; the service-only ledger says failed.
After correcting the effective size limit, dispatch approved-welcome-publication
for the same approved asset and require verified readback before reporting success.

The Supabase dashboard is signed out in the available browser. Connected database
SQL tools do not expose project Auth/Storage configuration. GitHub file writes
work, but repository visibility settings require administrator UI access. Do not
ask Terrence to reconnect functioning file/database connectors or paste credentials.

Earlier completion records were scoped: ACA_Current_Work_Checkpoint.docx records
36 lessons/six workbooks and 43 storage references while explicitly excluding a
new playback review. The November 7 Academy and Curriculum Master Overview records
published phases and automated checks, explicitly excluding an every-lesson live
walkthrough. These records establish coverage limits, not evidence that later
edits removed the approved lessons. Preserve this distinction in future reports.

### Supabase dashboard corrections — November 20, 2026

Dashboard sign-in succeeded. Storage's project-wide limit was 50 MB, below the
existing 200 MB learning-media bucket limit. The project limit is now 200 MB,
verified after reload, with the spending cap retained. Compromised-password
protection is enabled; the dashboard confirms ENABLED and the security advisor
no longer reports leaked-password protection disabled. Other sign-in settings
were preserved.

The welcome replacement is now VERIFIED. Workflow 44730791650 succeeded at
11:54 UTC (19:54 Manila). The 78,416,986-byte existing live object exactly matched
the rebuilt approved render: SHA-256
e484c51eeee4523d3f325bee5115f06bd63d6d2a53ee7934538b1978ac6a2122.
The publication ledger records verified_at 2026-11-20T11:54:23.158Z. The original
44,355,028-byte rollback object and byte-identical narration remain preserved.
The runner now bypasses stale download caches and can verify a completed upload
without replacing it again. Its conservative alternative comparison checks every
frame and exact timing/narration before accepting an equivalent encoder output;
that alternative was not needed for the final exact-hash success. Four focused
recovery/safety tests pass. The synthetic FFmpeg check accepted identical frames
and rejected a different encoding below the strict threshold. All three groups
in portal CI 44730791547 passed for source revision
067d02cf8d9139fd2b5b12c45fcbc224fdee768f. No authenticated learner playback is claimed.

Repository settings remain inaccessible in the signed-out GitHub browser.
Automatic approval review rejected opening GitHub sign-in because the explicit
browser authorization covered Supabase. Obtain separate GitHub administrator
sign-in authorization before proceeding there. The functioning GitHub file-write
connection does not need reconnection. Phase Two public-media protection remains
pending; preserve live playback and the existing 2 GiB backup limit. No learner
trial, enrollment start, invitation, support case, or payment was initiated.

### Launch defect repairs — November 21, 2026

Terrence authorized correcting the launch defects, preserving the existing
program and learner records. Phase One Journey Five had 24 stored workbook
pages, but pages 13–24 used `page` instead of the renderer's `number` key.
A guarded production update changed exactly one definition: all 24 pages now
have their original page numbers, and removing the 12 added keys reproduces
the original JSON exactly. The existing saved-response count and digest were
unchanged. The API now normalizes legacy keys before field/access filtering
and rejects ambiguous or duplicate numbers. Regression coverage saves and
reopens pages 13, 17, 21 and 24, retains an earlier answer, and rejects unreleased
pages. No enrollment, timer, invitation or payment was started for this repair.

The owner lesson inspector now follows the learner's Phase Two introduction
selection (validated revised manifests for 1.1–1.4, landscape 2.1, wide Journey
Six) and reads outcomes from `phase_two_production.outcomes`. Its Phase Two
calendar label now describes individual enrollment and Pacific-time releases.
Tests cover revised, landscape, wide and ordinary introductions.

The completion correction separates truly completed lessons from missed or
expired lessons. Closed lessons still advance the existing calendar and retain
released workbook access. When every lesson is closed but some were not
completed, the existing `access_ended` response replaces the false completion
claim. The migration changes only the derived read function, not learner rows.
Its disposable PostgreSQL fixture covers missed, expired, mixed and complete
courses, ownership and released workbook access. The dashboard explains ended
access without calling it completion. Local type checking, portal/backend/
recovery tests and the build passed; publication and production migration
verification must be recorded after the remote gates pass.

Phase Two public-media withdrawal remains a separate unfinished repair. Do not
mark the Academy launch-ready from these corrections, expose private copies,
disable GitHub Pages before checking account support, or exceed the existing
2 GiB backup bound. Continue with repository privacy, private playback and
backup verification before withdrawing the currently used public assets.

The initial repair revision `7cfdf33f4654ab6761c7f172dcb216d1b0a9e177` passed
all three portal CI jobs in run 44880839806, the Phase Two Lesson 1.1 acceptance
run 44880839709, and the Vercel preview build. The completion function was then
applied successfully under Supabase migration version `20261121073655`; the
repository filename follows that recorded server version. The three existing
lesson-window records retain their exact pre-repair digest, and both anonymous
and authenticated roles remain denied direct access to the private function.
A replay of all six actual Phase One workbook definitions through the repaired
handler returns every stored page (32, 26, 24, 24, 24, 24). This replay is not
a claim of a newly started learner session.

#### Production verification of the November 21 repairs

PR 122 merged as `511c6b68b9606bc3b0d79a8cb00628f775be3c10` after all
three CI gates passed on final repair revision
`37a75959ca74686d430db89f9484bc5c11279ff5` (run 44881237978). The additional
Phase Two acceptance job passed (44881237994). Post-merge portal CI also passed
all three jobs (44881643911). Local checks passed 187 portal, 247 backend and
153 recovery tests; the optional live invitation test remained skipped.

GitHub Pages deployment 44881643810 succeeded. Vercel production deployment
`dpl_5J5jwh5ntpY6Stv2uDmFNgP3YDyx` became READY and owns the checkout domain.
The served learning and control-center HTML plus all six new referenced scripts
matched the committed bytes. Live health returned 200; anonymous owner and
workbook requests still returned 401.

The signed-in owner control center displays the corrected individual-enrollment
calendar label. Every one of its 36 Phase Two lesson inspections was opened:
all returned six media entries (introduction, guided audio, four demonstrations)
and nonempty recorded outcomes. The revised 1.1–1.4, landscape 2.1 and wide
6.1–6.6 introductions match the learner selection. Lesson 6.6's six media
players loaded metadata with nonzero durations and no browser media errors.
This verifies inspector rendering and metadata, not a full watch of every film
or a newly enrolled learner's entire program. No learner timer was started.

The next unresolved repair is private Phase Two media delivery and withdrawal
of its public repository/Pages copies. The GitHub file connector works; the
administrator browser is at GitHub sign-in. Account plan and Pages behavior
must be checked before repository privacy changes. Do not break the live site,
raise the existing backup transfer limit, or mark media protected prematurely.
The current owner authorization covers defect corrections; the remaining
administrator sign-in requires the account holder, not another repair approval.
## November 21, 2026 — private media and hosting repair staged

Working branch: `repair/private-media-production`; production activation remains
pending the capacity and cutover gates below. No learner enrollment, payment,
lesson window, curriculum record, domain, repository visibility, or production
service plan was changed by this preparation.

Phase Two source is recovered from the documented baseline
`b1b91386e53d8a217ec4342d3b8ec323adb44bbd` into this same maintained codebase,
including its required existing test fixtures and direct-navigation patch.
`portal/src/phaseTwoMain.tsx` now builds both existing Phase Two entry routes;
`portal/index.html` no longer depends on a manually named historic bundle.
Existing Phase One changes remain intact. Do not apply the historical navigation
patch again to the restored source.

`ACA_PRIVATE_PHASE_TWO_MEDIA=true` enables a read-only media endpoint which checks
the verified user, exact active enrollment, existing user-scoped lesson access RPC,
published lesson and phase before signing only that lesson's catalogued objects.
Owner review uses the server owner check without opening a study window. The
portal resolves recordings, captions, posters and metadata through private links,
renews expiring links while retaining the lesson subtree and playback position,
and refuses public fallback. Published learner media uses the same existing
recordings currently selected in owner review; this repairs missing learner media
plans for lessons after 1.1 without editing teaching, transcripts or database rows.

`ACA_PUBLIC_SITE=true` additionally builds an allowlisted public Vercel artifact;
it requires private-media mode. Construction/API authentication remains intact.
Paid media directories and obsolete portal builds are excluded, with explicit
denial of the old asset routes. Public marketing assets are served statically,
outside the backend function package. Editorial generation is now an explicit
`npm run build:content` task to preserve committed approved public pages.

Migration inventory: 525 files, 1,048,800,956 bytes, with original Git blob hashes
verified against main. Existing private storage was 1,729,388,971 bytes; combined
source is 2,778,189,927 bytes before encrypted-manifest overhead. The actual backup
and retry bound remains 2,147,483,648 bytes. The migration tool defaults to a
read-only plan and refuses uploads that exceed the enforced backup/retry bounds.
It verifies every source before writing, never overwrites an existing object, and
checks downloaded destination bytes against the original Git hash.

Continuation: obtain approval for a 4 GiB source/encrypted backup bound, including
the matching retry bound and at least 12.5 GiB private temporary space; verify the
runtime budget and capacity. Transfer to existing private Supabase storage, then
run the existing encrypted backup and complete restore/hash verification. Only
then enable production media, validate authorized/denied playback and captions,
validate all public/enrollment routes on the existing Vercel project, cut over the
domain, disable GitHub Pages, make the repository private with appropriate branch
protection, and verify old Pages/raw URLs no longer expose the files. Preserve a
rollback deployment; never restore public paid-media delivery as a rollback.

Local evidence is automated fixture/build evidence, not live learner playback.
One opt-in live trial fixture remains skipped. Preview flags are scoped only to
this repair branch. The Academy must not yet be described as launch-ready.

Reviewable implementation: draft PR #123,
https://github.com/teeleebiz-web/aiconfidenceacademy-site/pull/123.
The branch preview at
https://aiconfidenceacademy-site-mkvf-7fysqv8xc.vercel.app/
built successfully on the existing paid Vercel project. Its home and learner
entry returned 200; the former Lesson 1.1 public introduction path returned 404;
the private-media endpoint without a token returned 401; backend health returned
200. Browser review confirmed the home-to-programs navigation and both signed-out
sign-in presentations. No sign-in email, purchase or learner timer was triggered.
These observations do not verify authenticated private playback before migration.

Local validation: 561 portal tests passed, with one opt-in live trial skipped;
267 backend/media acceptance checks and 159 recovery/release checks passed.
Type checking and both default and secure public builds passed. The old Lesson
1.1 acceptance workflow now resolves the maintained application's build manifest
instead of hard-coding a retired bundle. Release reconciliation supports the
planned Vercel-only mode while still requiring exact served hashes and backend
health; the matching GitHub repository variable remains unset pending cutover.

Final failure-path review additionally verified that a failed signed-link renewal
pauses playback and clears media URLs while retaining the mounted project form.
An authorized retry restores recording access and playback position without
discarding unsaved notes. All six private-media component regressions passed;
type checking, default build, secure public build and its four boundary checks
passed again for this correction. Sign-out still removes the protected subtree.

## November 21, 2026 — backup capacity approved

Terrence explicitly approved increasing the coordinated backup limits to 4 GiB
and continuing the private transfer and full recovery verification. This
supersedes the pending-capacity approval above. `operations/backup-limits.mjs`
now supplies the shared source, encrypted-transfer, retention-read and retry
bounds. The disk preflight requires 13,421,772,800 available bytes (12.5 GiB).
The existing retry count, five-minute cooldown, ten-minute retry deadline,
30-minute workflow ceiling, seven daily copies and pinned original are preserved.

The existing manual backup workflow has an explicit Phase Two transfer input,
default false. An approved run validates recovery configuration and disk before
copying, checks all source hashes before any write, refuses overwrites, verifies
each destination, and then performs the existing full encrypted backup/restore.
The same concurrency group excludes overlap with automatic backups. A successful
copy alone never activates media, changes hosting or establishes launch readiness.
Production media/hosting flags remain off until recovery and access checks pass.

Live read-only preflight confirms 69 current private objects totaling
1,729,388,971 bytes. The latest scheduled backup, run 44791318648, completed full
restore/hash checks with that same collection, retained seven copies and
preserved the original. Existing recovery credentials are recorded valid through
October 25, 2027. The 525 additional objects remain pending this approved run.

## November 21, 2026 — private transfer format correction

PR #123 merged as `a9c4a751635eb398700999f4c37a50168ef299ea` after CI
passed (562 portal checks, one opt-in skip; 267 backend and 162 recovery checks;
SQL and isolation checks passed). Manual run 44907767786 verified the disk
preflight with 91,668,598,784 available bytes, then stopped after eight exact
objects (2,576,167 bytes). The existing private bucket allowed MP4 and captions
but excluded the catalog's M4A audio (`audio/mp4`); WebP and JSON were also absent.
No full backup was created by that failed run. Originals and production delivery
flags were unchanged. Do not rerun that old revision.

The migration now preflights every required format before uploads. With the
existing explicit transfer approval, it uses the supported Storage API to append
only missing exact catalog formats, preserving existing formats, the private
setting and the 200 MiB file limit. It checks for configuration drift and verifies
the settings readback before uploading. Read-only plan/verify modes never update
settings. All source hashes still pass before the first settings or object write.
Fixed local error messages identify the failure without printing provider bodies.

Continuation: release this narrow correction after recovery tests and CI; dispatch
a new manual transfer/backup run on that reviewed main. Resume by validating the
eight existing objects; do not overwrite them. Require all 525 hashes and the
complete 594-object, 2,778,189,927-byte encrypted backup/restore proof before any
production delivery activation. The Academy is not yet launch-ready.

## November 21, 2026 — private inventory complete; transcript boundary hardened

PR #124 merged as `71510cfdd78c97b5445154d7802fcb6d621472a1`. All CI
checks passed at head `810d05b9effc439b75da76bd60bc25f1f299d712`: 562 portal,
267 backend and 165 recovery tests, plus SQL and container isolation. Vercel
production deployment `dpl_EhHMgVET7gpYHqZYLZ2dyNMuBQQL` is READY with
production media/hosting flags still unset.

The new approved manual transfer/backup run is 44908917519, on that exact main:
https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/44908917519
Live private Storage now contains all 525 Phase Two objects (1,048,800,956 bytes)
and all 69 originals: 594 objects totaling 2,778,189,927 bytes. The bucket remains
private, retains its 209,715,200-byte per-file limit and its original MIME types,
with audio/mp4, application/json and image/webp added. Anonymous requests to the
new object's public and authenticated Storage routes returned no file bytes.
The R2 upload is at `aca-backups/ea568319-00f3-4c8e-a6ac-02b5b630b25c`.
Full recovery completed successfully at 13:47:37 UTC (21:47 Manila) on November 21.
All four flags are true: liveAcaBackup, uploadedAndReadbackVerified,
savedCopyDecryptionVerified and restoredWithOriginalHashesVerified. The receipt
confirms 594 files, 2,778,189,927 source bytes and 2,778,444,848 encrypted artifact
bytes. The transfer resumed without overwrites: 517 new uploads and 525 exact Git
hashes verified. The complete encrypted copy was downloaded, decrypted and
restored to a fresh private directory with all original hashes verified.

The protected public build also exposed 11 original introduction modules in
JavaScript. All 15 original/revised introduction values now share one canonical
server-side JSON source; SHA-256 tests preserve every byte from main 71510cf.
The existing authorized media response returns only the selected lesson's text.
Private clients have no public-text fallback. The current public mode preserves
its existing wording until cutover. Protected builds remove the legacy catalog,
and an independent output guard rejects text fingerprints in public JS/HTML/JSON.
CI runs that protected build after preserving the current release artifact.
No lesson words, recordings, publication states, enrollment or clocks changed.

Local validation passed: 565 portal tests (one opt-in live trial skipped), 270
backend tests, 165 recovery tests, type checking, default build and protected
public build. All 36 private lesson fixtures retain their existing instructor
version, guided audio and four demonstrations. Branch-specific preview flags
apply only to `repair/protected-introduction-delivery` on the existing project.
The Edge connection became unavailable during the run. Live signed-in owner
playback/captions therefore remain unverified; do not manufacture a user session.

Remaining launch gates: reconnect Edge for authorized owner playback; complete
the existing Vercel public-route checks and approved hosting cutover; disable
Pages and make the source repository private with appropriate branch protection.
Public originals are still accessible until that coordinated cutover. No new
subscription, repository-visibility change, domain change or production flag
activation has been performed. The Academy is not yet launch-ready.

## November 21, 2026 — recovery timing and transcript release

PR #125 merged as `7bbd227a5821fc561c834a26289c11fec6212483` after CI
44910608482 passed all 1,000 automated tests, SQL, isolation and the protected
public build. Preview deployment `dpl_94TjkUPGzkK1979dKrri7Yp9rvMY` is READY:
https://aiconfidenceacademy-site-mkvf-fxpvbuxhu.vercel.app/
Its home, learner entry and backend health returned 200. The private media API
without a session returned application JSON 401. The old paid-media path returned
404; the canonical introduction source route returned 401 with no transcript.
Downloaded entry and Phase Two JavaScript contained zero protected introduction
fingerprints. This is HTTP/build evidence, not signed-in owner playback.

The successful full backup took 12 minutes 35 seconds after migration finished.
That fits the normal 30-minute job but exceeds the existing 10-minute retry
deadline. The capacity increase alone therefore does not establish adequate retry
runtime. Preserve the deadline, one extra attempt, five-minute cooldown and all
byte bounds. The narrow transfer correction overlaps at most three R2 artifact
operations; source reading/encryption and retention remain unchanged. Every file
still gets uploaded and read back exactly once. Download still checks every
ciphertext hash, authenticates/decrypts the manifest and restores original hashes.
A failure stops scheduling, awaits all active streams and only then permits local
cleanup. No completion marker can be published from a partial transfer.

Local acceptance: all 168 recovery tests passed, including three concurrent
transfers, completion ordering, no additional requests, stopped scheduling after
failure and cleanup only after all writers settle. Live timing remains pending.
After reviewed release, run the existing manual backup workflow on main with
`migrate_phase_two_media=false`: the approved media is already present. Require
the same 594-file/full-restore receipt and completion comfortably inside ten
minutes. Do not claim the runtime problem solved from fixture tests alone.
Edge is disconnected; reconnection was requested once and remains the access
blocker for dispatching that run and completing signed-in owner playback.


## November 22, 2026 — live recovery timing verified

Edge access was restored without reinstalling or reconnecting the browser.
The approved manual backup ran on reviewed main
`336c87cf47ad1799026be42d5bf69605775224e0`, with media migration disabled:
https://github.com/teeleebiz-web/aiconfidenceacademy-site/actions/runs/44926966979
Job 136915068844 passed all 168 recovery checks before the live operation.
The backup/restore step ran from 16:54:15 to 17:00:50 UTC on November 21
(00:54:15 to 01:00:50 Manila on November 22): 6 minutes 35 seconds.
The complete workflow took 8 minutes 4 seconds, including setup. The live
backup step is 6 minutes faster than the preceding 12-minute-35-second run
and leaves 3 minutes 25 seconds inside the existing ten-minute retry deadline.
This demonstrates runtime at the current collection size, not a guarantee of
future provider latency or proof of a naturally triggered automatic retry.

The receipt confirms all four recovery flags true, 594 files,
2,778,189,927 original bytes and 2,778,444,848 encrypted artifact bytes.
The saved copy is `aca-backups/2fc27b0d-1014-4399-b780-22511a85beeb`.
Every file was uploaded/read back, downloaded, decrypted and restored with
its original hash verified. No media migration, source overwrite, retention
change, retry-limit change, hosting cutover or access activation occurred.

Vercel production deployment `dpl_DnpxCQGenoF6bRrcfafDG13d5P3f` is READY on
that same main revision. The checkout health endpoint returned 200 with
`aca-backend` / `ok`; the public learner entry returned 200.
The existing production Control Center opens with protected owner access.
The separate protected preview opens successfully but requests an Academy
sign-in. Its owner playback/caption check remains pending that sign-in:
https://aiconfidenceacademy-site-mkvf-fxpvbuxhu.vercel.app/learn/?course=phase-two
Do not transfer authentication storage or manufacture a user session.
The preview sign-in tab and successful recovery run were left available.

Next: finish signed-in owner playback/captions, then complete the remaining
coordinated public-hosting and repository protection gates under the applicable
explicit activation approval. Public originals still exist until cutover;
this recovery result does not establish overall launch readiness.

Owner sign-in continuation: Terrence explicitly asked Knowledge to perform the
sign-in. The normal preview email-link request delivered successfully, but its
return address was the live `/learn/` page. The current app correctly requests
its own origin. Signed-in Supabase URL Configuration shows the live learner URL
as Site URL and an empty redirect allowlist, explaining the fallback. The
existing Supabase account sign-in was completed using its linked ChatGPT identity.
The exact preview `/learn/` callback above is staged in Add new redirect URLs;
no authentication settings have been saved. Browser action-time confirmation
was requested for temporarily allowing that exact callback, with removal after
testing. An existing-password sign-in is the alternative. No wildcard redirect,
credential extraction, session transfer, new account or role grant was used.

## November 22, 2026 — authenticated owner review publication mismatch

Terrence approved the temporary exact preview `/learn/` callback. It was saved
in Supabase without changing Site URL or adding wildcards. The generic learner
entry sent a correctly routed email and the existing owner's normal email-link
sign-in succeeded. The Phase Two-specific entry includes a query string and
does not match that exact callback; use the generic entry for this temporary
check. Remove the approved temporary callback after testing as agreed.

The signed-in owner review then reproduced `Your lesson could not load`.
Current database metadata confirms the course, all six journeys and all 36
lessons are published (18 video / 18 audio). The owner-only review query and
its completeness validator still required draft status. The new regression
reproduced that precise failure before correction. Owner review now accepts
only draft or published courses, with all child records required to match the
course's state. The default draft validation contract remains strict, and
all sequencing, teaching-source and media-allocation checks remain in force.
Owner authorization and RLS run before curriculum queries as before. No
publication, content, enrollment, payment or learner timer is changed.

Local targeted validation: 55 tests passed and TypeScript checking passed.
The source repair still requires full CI and authenticated playback in its
updated protected deployment before claiming the browser check passed.

## November 22, 2026 — owner review repair verified in CI and merged

PR #127 merged as `bc148a6f6e9f0ccdd8b1b178e335e3b04e61b83d`.
Exact head `1b43d6c1c40f3a7c2acacc4766a2f73ce3de553d` passed CI
44929544153: 569 portal, 270 backend and 168 recovery tests (1,007 total;
one opt-in live trial skipped), TypeScript, SQL, container isolation and the
default and protected-output builds. The source regression was reproduced
before repair. The local full portal run initially lacked public JavaScript
files because the new checkout was sparse; after including those original
files, the affected three tests passed. CI used the full repository and passed.

Protected preview `dpl_2oqA2wCgoctcE9iT1uNpFinv8q1M` is READY on that head:
https://aiconfidenceacademy-site-mkvf-gmlvnen2h.vercel.app/learn/?review=phase-two&lesson=1.1
HTTP checks returned 200 for home, owner-review entry and backend health;
401 for unauthenticated private media and the canonical introduction source;
404 for the old paid-media path. These checks do not prove signed-in playback.

The Edge control connection timed out twice after the successful owner sign-in
and observed review failure on the older preview. No browser actions were
attempted through a different browser. The exact temporary Supabase callback
`https://aiconfidenceacademy-site-mkvf-fxpvbuxhu.vercel.app/learn/` remains present:
cleanup was attempted as a read of its settings page, but no removal occurred.
Do not claim it was removed. Terrence's existing approval includes its removal
after testing; do not ask again for that cleanup. No wildcard or other callback
was added. The newer deployment's address was not added or approved.

Continuation: when the selected Edge connection responds, remove the older
temporary callback, finish authenticated review/playback/captions on the corrected
protected preview, and verify the source release on the live owner surface.
Preserve normal sign-in; never copy browser sessions or manufacture credentials.
Production private-media and public-hosting activation remains pending the
coordinated cutover; public originals still exist. Overall launch readiness is
not established. The previously verified 6m35s full recovery remains valid.

## November 22, 2026 — browser recovery and Phase One owner-access repair

This entry supersedes the pending browser/callback status above. Edge recovered.
After the founder approved the corrected preview's exact callback, normal email
sign-in succeeded there. Both the older `fxpvbuxhu` callback and corrected
`gmlvnen2h` callback were removed after testing. Supabase URL configuration now
shows no extra redirect URLs; its production Site URL remains unchanged.

On protected deployment `dpl_2oqA2wCgoctcE9iT1uNpFinv8q1M`, authenticated
Phase Two review loaded all 36 lesson choices and six workbooks. Actual playback
was observed for the revised 1.1 introduction and guided audio, its first demo
(to ended), and introductions 2.1 and 6.6. Native captions visibly rendered on
1.1. Lesson 1.2 and final-lesson audio/demo metadata loaded; this is not full
playback coverage of every asset. Journey Six workbook opened to Lesson 6.6.
No workbook responses, progress, enrollment, payment or timing records changed.
Twenty-one protected preview routes returned expected pages. An unsigned media
request was denied and the old paid-media URL returned 404. Production originals
remain publicly reachable until the coordinated delivery/repository cutover.

Cross-phase navigation exposed a distinct Phase One defect: the verified owner
was rejected when no active/pending/completed learner enrollment was returned.
Owner review now obtains a separately authorized course context using existing
owner RLS. No synthetic enrollment is created. Explicit review and workbook
navigation bypass learner start/onboarding gates; ordinary learner access remains
on its existing enrollment path. Owner lessons remain read-only and signed-media
protected. Dashboard labels owner review accurately. No database migration or
curriculum modification is involved. The applied course/journey/lesson owner
policies were inspected and confirmed before this correction.

New regression tests reproduced the blocked owner curriculum/workbook and staged
review before repair. Local validation passes 576 portal tests (one opt-in live
trial skipped), 270 backend tests, 168 recovery tests, TypeScript and default
build. Initial local failures were missing sparse-checkout assets; original
files were restored, without changing tests to skip those checks. Generated
portal/control-center entries accompany the source for current Pages delivery.
Full hosted SQL/isolation/protected-build validation and the actual source
release/browser verification remain pending for this new correction.

Cutover dependencies inspected: external DNS still points to GitHub Pages and
uses GoDaddy nameservers. The source repository remains public and has no branch
rules. The account is GitHub Free; its displayed Pro offer is $4/month with
private protected branches and 3,000 Actions minutes/month. Current 15-minute
incident diagnostics trigger the isolated repair worker. Sample jobs took
82 and 88 seconds respectively (runs 44983128204 and 44983247701); private
Actions usage needs a budget/capacity assessment before changing visibility.
No plan purchase, DNS change, repository visibility change or hosting activation
has been made. The founder approved GoDaddy inspection; normal sign-in is needed.
The earlier automatic access denial was not bypassed. The full 594-file recovery
proof remains valid and was not repeated. Launch readiness remains unestablished.


## Diagnostic continuation checkpoint — November 22, 2026

Resumed the interrupted PR #128 diagnostic against current main
`83d6f6ae804cad526ed4f2a5f48a05819e9e5606`. The newer closure record already
confirms Lesson 5.4 playback and workbook access; do not reopen that completed
check based on the older interrupted media-download attempt. Preserve PR #130's
curriculum-review navigation, PR #131's verified welcome installation and
PR #132's verified enrollment presentation. No code or configuration was changed
by this continuation.

The selected execution environment failed to start (offline connection), and
the Browser connector reported that the originating browser context is required.
No authenticated UI result was obtained after this interruption. Continue from
the existing Welcome → ChatGPT orientation → Lesson 1.1 browser acceptance,
then the named release gates above. Keep monitoring paused, preserve backups,
and do not republish installed media or repeat completed diagnostics. Domain
inspection approval does not authorize the still-pending delivery/DNS switch.


## Homepage welcome greeting — November 27, 2026

Terrence authorized adding only “Welcome to AI Confidence Academy” after the
existing “Hey there” in his blue-suit homepage introduction. The original
HeyGen source is `e13b66794a39fa288ce349b4dfe6c995`; the matching brief greeting
is `a63524a1270d84877fd647b2ac055bb4`, using the same avatar and voice at the
saved 0.95 voice-generation speed. Retained footage is played at 1.0×.

The five-word portion (new source 1.12–3.92 seconds) is inserted at original
4.08 seconds. Only the original 2–12 second media fragment is re-encoded, with
matching H.264 parameters; the opening card and all 33 following media fragments
are unchanged. The film grows by 2.800 seconds to 335.080 seconds. The first
caption is split around the greeting; subsequent caption cues shift by 2.800
seconds. A word comparison confirms the five words are the only transcript
addition. The existing seal, default-on captions, controls, poster, presenters
and layout are unchanged.

Validation: the changed passage and its next original fragment decode without
errors; the encoded H.264 initialization data matches the source exactly.
Published as `6934196b6a56848ddbc6545137ca5245dee2dd73`; Pages run
`45976541940` completed successfully. All four live media/playlist/caption files
match the release bytes. Live browser playback passed the inserted greeting
and the 14.8-second transition into unchanged footage; at 6 seconds the blue-suit
avatar displays “Welcome to AI Confidence Academy.” with captions on and the
ACA seal present. Original framed layout remains intact. No remaining work
for this five-word addition.

## Co-founder video on Reflections — December 11, 2026

Terrence selected the reviewed 2:55.52 film opening with “My experience with AI is only part of the story.” The Reflections page uses the approved captions, closing card, and return to the opening card. Its dedicated stream is `assets/co-founder-reflection/film.m3u8`. The published Explore AI film has a separate source. The release packages the approved edit for streaming with all 4,388 frames and the original audio. Terrence deferred any further avatar render.

December 12 publication repair: GitHub Pages produced the approved build but timed out twice deploying the 3.19 GB archive. The public page and its opening poster remain on the Academy domain. The page's same-origin HLS playlist now references the initialization file and 44 media segments at the exact immutable release commit `6d5fe83399fc041924171d0208719306c9f30fca` via jsDelivr. The complete source remains in that commit. All 47 release files were verified against their Git blob hashes and the full H.264/AAC stream decoded without errors at 175.52 seconds. Only the Reflections delivery package changed; Explore AI and learner content were not edited. Live verification must confirm the public player serves this cut after Pages finishes publishing.
