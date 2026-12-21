# The Menopause India website: handover

For the client team and their SEO team. Repository `menopauseindiaasocial/menopause-india`, branch `main` (released 19 December 2026).

## What the release contains

* **Search-ready pages.**
  * All 50 pages are served as finished HTML, each with its own title, description, canonical URL,
    social preview and structured data.
  * The sitemap and `robots.txt` are on `https://www.themenopauseindia.com`.
  * Missing pages return a real 404, and `/about/` and `/index.html` redirect to the clean URL.
* **Podcast.** A page for each of the 15 full episodes, linked to the related articles and guides.
  The home page button opens the latest full interview.
* **Linking.**
  * "Keep exploring" links on every article, episode and guide.
  * Learn answers link to the detailed blogs.
  * The guides credit the episode they come from.
* **Forms.**
  * Consent boxes start unticked.
  * Visitors outside India can get a guide with just an email address.
  * A lead is counted only after it has been delivered, and once only, even if the visitor retries.
  * The forms have server-side checks, spam protection and rate limiting.
* **Sharing.** WhatsApp share and Copy Link work on all Learn pages and blogs.
* **Accessibility.** The approved contrast changes are in. The logo pink is unchanged.
* **Preserved.**
  * The 12 original blogs, 7 Learn pages, 3 guide PDFs and images, unchanged; one broken reference was corrected. Ten further blogs were added on 21 December 2026 (22 in total).
  * The fonts, layout and branding.
  * The existing Google Tag Manager / Google Analytics tag (`GTM-MRN4WNCB`, `G-LZX7JEBMTK`), with no
    account settings changed.

## For the SEO team (no website changes needed)

| Item | Where |
|---|---|
| Sitemap to submit after launch | `https://www.themenopauseindia.com/sitemap.xml` (50 URLs) |
| Lead event | `generate_lead`, fired once per delivered lead, with parameter `lead_type` = `guide_download`, `newsletter` or `care_enquiry` (also `form_type`, `source`, `guide_slug`, `region`). Companion events: `guide_lead`, `newsletter_signup`, `care_enquiry`. Mark only `generate_lead` as a key event, to avoid double counting. |
| Other events | `resource_gate_open`, `resource_download`, `share`, `article_feedback`, `podcast_play`, `lead_popup_shown` |
| Test traffic | Previews and non-live hosts tag their hits `traffic_type=internal`. GA4's built-in *Internal Traffic* data filter excludes them once set to Active. The live domain never sets it. |
| Personal data | No name, email or phone number is sent to Analytics. The container's *automatic user-provided data collection* setting is the team's decision. |
| Search Console verification | No DNS, meta-tag or file verification exists today. The GTM/GA tag that a GA/GTM verification relies on is unchanged. |
| Trackers | `docs/trackers/*.csv` (episodes → articles, and pages with blank search columns). Regenerate with `npm run trackers`. |

## Editing content

The content lives in `src/content/`:

| What | File |
|---|---|
| Blogs | `blogs.js` |
| Learn pages | `articles.js` |
| Episodes | `episodes.js` |
| Guides | `guides.js` |
| Related links | `related.js` |

Publication dates, authors and clinical reviewers appear automatically once they are filled in.
Medical content should only be published after clinical review.

## Lead delivery and environment variables

The forms post to `/api/contact`, which is the **original production function**, minimally patched:

* international email-only sign-ups;
* a hidden spam field and minimum fill time;
* origin check and rate limit;
* an idempotency key on each email.

Its destinations are unchanged:

| Destination | Configuration |
|---|---|
| Email via Resend, from `contact@themenopauseindia.com` to `menopauseindiaasocial@gmail.com` (set in `api/contact.js`) | `RESEND_API_KEY`: existing variable, unchanged |
| Google Sheet via Apps Script, all forms in the `Responses` tab | `FORMS_SHEET_URL`: existing variable, unchanged |

* A lead succeeds if either destination accepts it. Failures are logged in Vercel → Logs.
* No new variables, databases or services are needed.
* The Sheet script is `docs/google-sheets-leads.gs`. It skips an identical retry for up to 6 hours and
  stores formula-like text as plain text. To update it: *Deploy → Manage deployments → edit the existing
  deployment → New version*, so the URL stays the same. Email duplicates are already prevented by
  Resend's idempotency key.

## Release and rollback

* Production deploys from `main`. Merging into `main` publishes the live site.
* Other branches get preview deployments automatically.

Rollback: Vercel → Deployments → previous production deployment → **Instant Rollback** (under a
minute, no data affected). The pre-release production deployment is `dpl_AsvWvhowS7wRQsenAvUdkoxv3hWD` (commit `3fce08c`). Rolling the
website back does not roll back the Sheet script, which works with both the old and new website.
