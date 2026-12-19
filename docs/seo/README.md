# SEO team: start here

This folder is the technical map of the Menopause India website (<https://www.themenopauseindia.com>)
for the incoming SEO team. It describes what exists. It contains no SEO strategy or recommendations.

## Read in this order

1. This page: how the site works.
2. [SEO-FILE-MAP.md](SEO-FILE-MAP.md): where every SEO-related item lives.
3. [SEO-TEAM-GUIDE.md](SEO-TEAM-GUIDE.md): how to work, preview and hand over changes safely.
4. [SEO-OWNERSHIP.md](SEO-OWNERSHIP.md): who owns what, and what needs developer approval.

Also useful: [the release handover](../website-handover.md) (analytics events, lead delivery, rollback).

## Check this first: which branch is live

These documents describe branch `fix/client-website-seo-audit`
([pull request 1](https://github.com/menopauseindiaasocial/menopause-india/pull/1)). When they were
written (19 December 2026) it had **not been merged**: `main`, and therefore the live site, was the
older build without prerendering, per-page metadata, podcast pages or real 404s, and without these
documents or `CLAUDE.md`.

```bash
git clone -b fix/client-website-seo-audit https://github.com/menopauseindiaasocial/menopause-india.git
cd menopause-india
git fetch && git log --oneline origin/main -3
```

> **Warning.** While the release is unmerged, any branch cut from it contains the whole release.
> Merging such a branch into `main` would **publish the entire release** to the live site. See
> [branches and pull requests](SEO-TEAM-GUIDE.md#4-make-a-change).

If `main` contains `docs/seo/`, the release is merged: clone and branch from `main`.

## Architecture in brief

| Item | What it is |
|---|---|
| Stack | React 19, React Router 7, Vite 8. No CMS and no database: content is JavaScript files in `src/content/`. |
| Rendering | Every URL is prerendered to static HTML at build time, then React hydrates it in the browser. |
| Hosting | Vercel, deployed from GitHub. `main` is production; other branches get preview deployments. |
| Server code | Two functions in `api/` (lead forms and a YouTube feed). Not SEO files. |
| Node.js | 24.x (`package.json` → `engines`). |

How a page is produced:

```text
src/content/*.js ──► src/pages/*.jsx ──► src/components/Seo.jsx (title, meta, canonical, JSON-LD)
                           │
src/routes.jsx (routes + list of indexable URLs)
                           │
scripts/prerender.mjs ──► dist/*.html, dist/404.html, dist/sitemap.xml, dist/robots.txt
```

`dist/` is generated output. Never edit it or commit it; change the source and rebuild.

## Pages

| URL | Count | Page component | Content source |
|---|---|---|---|
| `/` | 1 | `src/pages/Home.jsx` | component and content files |
| `/about` | 1 | `src/pages/About.jsx` | component |
| `/learn` | 1 | `src/pages/Learn.jsx` | component, `articles.js` (cards for all Learn pages), `guides.js` |
| `/learn/<slug>` | 7 | `src/pages/Article.jsx` | `src/content/articles.js` |
| `/blogs` | 1 | `src/pages/Blogs.jsx` | `src/content/blogs.js` |
| `/blogs/<slug>` | 12 | `src/pages/BlogPost.jsx` | `src/content/blogs.js` |
| `/podcast` | 1 | `src/pages/Podcast.jsx` | `src/content/episodes.js` |
| `/podcast/<slug>` | 15 | `src/pages/Episode.jsx` | `src/content/episodes.js` |
| `/contact` | 1 | `src/pages/Contact.jsx` | component |

40 indexable URLs, plus the 404 page (`src/pages/NotFound.jsx`, `noindex`).
