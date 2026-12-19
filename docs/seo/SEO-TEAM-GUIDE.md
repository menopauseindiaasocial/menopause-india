# SEO team guide

How to work in this repository without affecting the live site. Back to [README.md](README.md).

## 1. Get set up

You need GitHub access to `menopauseindiaasocial/menopause-india`, and Node.js 24.

```bash
git clone https://github.com/menopauseindiaasocial/menopause-india.git
cd menopause-india
npm install
```

Check which branch to start from: see "which branch is live" in [README.md](README.md). No `.env` file
is needed to build or preview.

The repository is **public**. Do not commit keywords research, reports, Search Console exports, lead
data, passwords or anything else the client would not want published.

## 2. Understand the site

Read [README.md](README.md), then [SEO-FILE-MAP.md](SEO-FILE-MAP.md). To find a page, take its URL:
the slug is in the matching file in `src/content/`.

## 3. Work with Claude

Open the repository folder in Claude Code. It reads [`CLAUDE.md`](../../CLAUDE.md) automatically,
which sends it to these documents. A good first message:

> Read docs/seo/README.md and the files it links to. Then tell me which branch is live before changing anything.

Ask Claude to show the diff and the build result before you commit.

## 4. Make a change

1. Start a branch: `git checkout -b seo/<short-topic>`. Never commit directly to `main`.
2. Edit the files the [file map](SEO-FILE-MAP.md) points to.
3. Keep each branch to SEO work only.

Adding a blog: add an entry to `src/content/blogs.js` (with unique `slug`, `seoTitle`, `excerpt`),
add its links in `src/content/related.js`, and optionally an illustration in
`src/components/BlogArt.jsx`. Changing an existing slug changes its URL and needs a redirect
(developer approval).

Medical content should be clinically reviewed before publishing. Do not invent authors, reviewers,
credentials or dates.

## 5. Build and check

```bash
npm run build
npm test
npm run preview
```

* `npm run build` must succeed; it rejects missing or duplicate titles and descriptions.
  It prints how many pages and sitemap URLs were written.
* Check the generated HTML in `dist/`, for example `dist/blogs/<slug>.html`, and `dist/sitemap.xml`.
* `npm run preview` serves the build at <http://localhost:4173>. Two differences from Vercel: an
  unknown URL shows the home page with status 200 (check `dist/404.html` instead), and forms fail
  because `api/` is not running. That failure is expected.
* `npm run dev` is for quick editing; it does not show the prerendered tags.

## 6. Preview deployments

Pushing a branch creates a Vercel preview. Previews are protected by Vercel login and marked
`noindex`, so ask the developer for access.

**Do not submit forms on a preview.** Previews use the real lead destinations, so every submission
creates a real Sheet row and email.

## 7. Release

Open a pull request into `main`. **Merging into `main` publishes to the live site.** The developer or
site owner approves and merges. After release, check the changed URLs on the live domain.

Rollback is a developer task: see [the release handover](../website-handover.md).

## 8. Changes that need developer approval

* Anything in `api/`, `tests/`, the forms or lead tracking.
* `vercel.json` (including redirects), `vite.config.js`, `package.json`, environment variables.
* `index.html` and the Tag Manager snippet.
* `src/routes.jsx`, `src/main.jsx`, `src/entry-server.jsx`, `scripts/prerender.mjs`.
* New or renamed URLs, removing pages, adding dependencies.
* Design, styling or layout changes.
* Any change in Vercel, DNS or domain settings.

Full split of responsibilities: [SEO-OWNERSHIP.md](SEO-OWNERSHIP.md).
