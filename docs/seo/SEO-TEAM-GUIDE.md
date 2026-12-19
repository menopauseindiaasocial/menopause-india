# SEO team guide

How to work in this repository without affecting the live site. Back to [README.md](README.md).

## 1. Get set up

You need Node.js 24 and Git. Cloning needs no account; pushing needs collaborator access to
`menopauseindiaasocial/menopause-india`.

```bash
git clone -b fix/client-website-seo-audit https://github.com/menopauseindiaasocial/menopause-india.git
cd menopause-india
npm ci
npm run build
```

The `-b` option matters while the release is unmerged: the default branch does not have these
documents. No `.env` file or production credential is needed to build, test or preview.

The repository is **public**. Do not commit keyword research, reports, Search Console exports, lead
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

**First find out whether the release is merged:** `git fetch && git ls-tree origin/main docs/seo`.
No output means it is not.

| Release state | Branch from | Open the pull request into |
|---|---|---|
| Not merged | `origin/fix/client-website-seo-audit` | `fix/client-website-seo-audit`, **never `main`** |
| Merged | `origin/main` | `main` |

```bash
git fetch
git checkout -b seo/<short-topic> --no-track origin/fix/client-website-seo-audit   # or origin/main once merged
```

> **Warning.** A branch cut from the unmerged release branch carries every release change. Merging it
> into `main` **publishes the entire release**. Check the base branch of every pull request.

Then edit the files the [file map](SEO-FILE-MAP.md) points to, and keep each branch to SEO work only.
Content inside this shared repository needs a developer or owner to approve the pull request.

### Add a blog

1. Add an object to `blogs` in `src/content/blogs.js`. Position matters: the home page shows the first three.
2. Required fields:

| Field | Notes |
|---|---|
| `slug` | Unique; becomes `/blogs/<slug>`. |
| `title` | The page heading and breadcrumb. |
| `seoTitle` | The browser and search title. Must be unique. |
| `excerpt` | Visible summary **and** meta description. Must be unique. |
| `short` | Short label, kept for consistency; blog pages do not currently show it. |
| `category` | One of `blogTopics` at the top of the file, or the topic filter will not show it. |
| `keywords` | Array of strings. |
| `body` | Array of blocks. Only `p`, `h2` and `h3`, each with `text`. Other types break the page. |
| `references` | Array of `{ label, url }`. Required: use `[]` if none, or the build fails. |

3. In `body` text you may use `**bold**` and `[text](/path)`. An `h2` starting "Frequently asked",
   followed by `h3` + `p` pairs, becomes FAQ schema.
4. Link it in `blogLinks` in `src/content/related.js`; to link from episodes, add the slug to their
   `related.blogs` in `src/content/episodes.js`. Unknown slugs are silently ignored.
5. Optionally draw an illustration in `src/components/BlogArt.jsx`.

### Add a Learn page

1. Add an object to `articles` in `src/content/articles.js` with `slug`, `short`, `title`, `excerpt`,
   `category` (one of `categories` in the same file) and `body`. `featured: true` is optional.
2. Body blocks: `p`, `h2` and `callout` take `text`; `ul` takes `items` (an array). There is no `h3`,
   and `**bold**` and Markdown links are **not** converted on Learn pages.
3. Link it, or nothing will point to it: add it to `blogLinks` or `learnDeeper` in
   `src/content/related.js`, or to `related.learn` on an episode. The `/learn` page does **not** list
   articles automatically.

### Add a podcast episode

1. Add an object at the **top** of `episodes` in `src/content/episodes.js` (newest first): the first
   one is shown as the latest and dates the `/podcast` sitemap entry.
2. Copy an existing object: `slug`, `youtubeId`, `title`, `youtubeTitle`, `datePublished`
   (`YYYY-MM-DD`), `durationSeconds`, `topic`, `guests`, `summary`, `keyQuestions`, `chapters`
   (`{ start, title }`, start in seconds), `transcript`, `related` (`blogs`, `learn`, `guides`).
3. Leave `chapters: []` or `transcript: null` when there is nothing real to publish. Set a guest's
   credentials only as supplied, and `verified: true` only once the client has confirmed them.

### Change a URL or slug

Changing a slug changes a live URL: get developer approval, ask for a redirect in `vercel.json`, and
search the whole project for the old slug (`git grep "old-slug"`). It can appear in:

* the content file that defines it;
* `src/content/related.js` and `src/content/episodes.js` (`related`);
* `src/content/guides.js` (episode credit);
* links written inside body text, and a blog's `basedOn` episode, in `blogs.js`;
* fixed links in `src/pages/Home.jsx` and other page components;
* the illustration key in `src/components/BlogArt.jsx`;
* `docs/trackers/*.csv` (regenerate with `npm run trackers`, keeping any typed-in data first).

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

Open the pull request into the base branch from the table in section 4. **Merging into `main`
publishes to the live site.** The developer or site owner approves and merges. After release, check the changed URLs on the live domain.

Rollback is a developer task: see [the release handover](../website-handover.md).

## 8. Changes that need developer approval

* Anything in `api/`, `tests/`, the forms or lead tracking.
* `vercel.json` (including redirects), `vite.config.js`, `package.json`, environment variables.
* `index.html` and the Tag Manager snippet.
* `src/routes.jsx`, `src/main.jsx`, `src/entry-server.jsx`, `scripts/prerender.mjs`.
* Renaming or removing URLs, adding new page types or routes, adding dependencies. (A new blog,
  Learn page or episode in the existing content files is normal SEO work, reviewed in the pull request.)
* Design, styling or layout changes.
* Any change in Vercel, DNS or domain settings.

Full split of responsibilities: [SEO-OWNERSHIP.md](SEO-OWNERSHIP.md).
