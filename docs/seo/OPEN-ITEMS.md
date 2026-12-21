# Open items at project handover

Back to [README.md](README.md). Status on 19 December 2026, when the release went live. None of these
stops the website or the forms from working.

## Client and SEO team

| Item | What is needed |
|---|---|
| Search Console | Verify the site and submit `https://www.themenopauseindia.com/sitemap.xml`. |
| Analytics | Mark `generate_lead` as a key event; decide on the internal-traffic filter ([release handover](../website-handover.md)). |
| Authors, dates and medical review | Supply real names, dates and reviewers. Fields are empty until then. Agree an editorial and review policy. |
| Medical review of the 10 newest blogs | The source document marks them "Draft for review" and advises medical review (supplements, creatine, early menopause, joint pain, belly fat, walking, rosemary oil). Confirm the review before or soon after publication. |
| Podcast episodes | Add the missing chapters and transcripts, and confirm guest names and credentials. |
| Blog and video credits | Confirm who should be credited. |
| Article updates and new topics | Plan and write them; medical content needs clinical review first. |
| Content trackers | Share and fill in `docs/trackers/*.csv`. Keep search data out of this public repository. |

## Developer follow-ups (optional)

| Item | Detail |
|---|---|
| Home page speed on mobile | Lab tests show the headline appearing after about 3.3 s, against 2.9 s before the release. Cause not yet investigated. |
| Learn page accessibility | Two Lighthouse warnings: contrast of the logo lettering, and the accessible label of the "scroll to Resource Library" button. |
| Unused file | `src/content/learnPaths.js` is not used by any page. |
