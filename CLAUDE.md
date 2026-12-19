# Menopause India website

Instructions for any Claude session working in this repository.

## Before anything else

1. Read `docs/seo/README.md` first.
2. Before any SEO-related change, read `docs/seo/SEO-FILE-MAP.md`.
3. Understand the existing architecture before editing: content in `src/content/`, pages in
   `src/pages/`, metadata in `src/components/Seo.jsx`, build output from `scripts/prerender.mjs`.

For SEO work also follow `docs/seo/SEO-TEAM-GUIDE.md` and `docs/seo/SEO-OWNERSHIP.md`.

## Rules

* Keep SEO changes separate from application functionality: own branch, own pull request. Do not
  change `api/`, the forms, lead tracking or hosting configuration as part of SEO work.
* Never deploy to production, merge into `main` or change Vercel settings without explicit approval.
  Merging into `main` publishes the live site.
* Never submit test forms on a preview or the live site without explicit approval: they create real
  leads and emails.
* Never modify unrelated projects or repositories, or change their Git or account settings.
* Preserve existing work: no resets, force pushes or deleting files you did not create.
* Do not invent authors, medical reviewers, credentials, dates or medical claims.
* The repository is public: never commit secrets or personal data.

## Commands

* `npm run build`: prerendered site in `dist/` (fails on missing or duplicate titles and descriptions).
* `npm test`: contact API tests.
* `npm run preview`: serve the build locally.

Node.js 24.x.
