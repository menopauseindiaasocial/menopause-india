# SEO file map

Paths are from the repository root. Back to [README.md](README.md).

## Pages and routing

| File | What it does |
|---|---|
| `src/routes.jsx` | Defines the routes and `staticPaths`, the list of every indexable URL. It drives prerendering and the sitemap. |
| `src/pages/` | One component per page type (table in [README.md](README.md)). |
| `src/App.jsx` | Shared layout: header, page, footer. |
| `src/site.config.js` | Site name, default description, canonical origin, locale, default social image, logo, social profiles and the navigation menu. |
| `src/components/Header.jsx`, `src/components/Footer.jsx` | Site-wide internal links. |

## Content

| File | What it holds |
|---|---|
| `src/content/blogs.js` | 12 blogs: `slug`, `title`, `seoTitle`, `excerpt`, `category`, `keywords`, `body`, `references`. |
| `src/content/articles.js` | 7 Learn pages: `slug`, `title`, `short`, `excerpt`, `category`, `body`; also the category list. |
| `src/content/episodes.js` | 15 podcast episodes: `slug`, `youtubeId`, `title`, `youtubeTitle`, `datePublished`, `durationSeconds`, `topic`, `guests`, `summary`, `keyQuestions`, `chapters`, `transcript`, `related`. |
| `src/content/guides.js` | 3 PDF guides: title, description, file path, episode credit. |
| `src/content/learnPaths.js` | **Not used.** Nothing imports it, so editing it changes nothing on the site. |
| `src/content/related.js` | Internal linking: blog → Learn and guides, Learn → detailed blog, and the "Keep exploring" lists. |
| `src/pages/*.jsx` | Headings and copy that are not in `src/content/` are written directly in the page components. |

Optional fields `author`, `reviewedBy`, `datePublished` and `dateModified` on blogs and Learn pages
appear on the page (`src/components/Byline.jsx`) and in the schema once filled in. Only the two
dates affect the sitemap. Blogs also accept `basedOn` (an episode slug). Fill these only with real, approved information.

Not every episode is complete: 9 of the 15 have chapters and none has a transcript yet. The page
shows each section only when there is data for it.

## Titles and meta descriptions

`src/components/Seo.jsx` renders them. It appends ` | Menopause India` to any title it is given.

| Page | Title comes from | Description comes from |
|---|---|---|
| Home | default in `Seo.jsx` | `site.description` in `src/site.config.js` |
| About, Learn, Blogs, Contact | `<Seo>` in that page's component | same |
| Podcast index | `<Seo>` in `src/pages/Podcast.jsx` | template in the same file |
| Blog | `seoTitle` in `blogs.js` | `excerpt` |
| Learn page | `title` in `articles.js` | `excerpt` |
| Episode | `title` in `episodes.js` + ` \| Podcast` | template in `src/pages/Episode.jsx` (not `summary`) |
| 404 | `src/pages/NotFound.jsx` | same |

The build **fails** if a page has no title or description, or if two pages share either one.
A new blog therefore needs its own `seoTitle` and `excerpt`.

## Canonical URLs and social previews

| File | What it does |
|---|---|
| `src/components/Seo.jsx` | Canonical link (from `path`), Open Graph, Twitter and `article:*` tags. `noindex` pages get no canonical. |
| `src/site.config.js` → `url` | Canonical origin, `https://www.themenopauseindia.com`. `VITE_SITE_URL` overrides it; leave that unset in production. |
| `index.html` | `og:site_name`, `lang="en-IN"`, icons, preconnect. Per-page tags are inserted at `<!--ssr-head-->`; do not remove the `<!--ssr-head-->` or `<!--ssr-outlet-->` markers. |

## Sitemap and robots.txt

Neither is a file in the repository. `scripts/prerender.mjs` writes both into `dist/` on every build.

* **Sitemap:** one entry per item in `staticPaths`. `lastmod` appears only where content has a real
  date: blogs and Learn pages use `dateModified`, else `datePublished` (none are filled in yet);
  episodes use `datePublished`; `/podcast` uses the first episode's date. Other pages have none.
* **robots.txt:** allows everything and points to the sitemap. To change it, edit the string near the end of the script.

## Structured data (JSON-LD)

| Where | Types |
|---|---|
| `src/components/Seo.jsx` | Shared builders: `organizationSchema`, `breadcrumbSchema`, `authorshipSchema`. |
| `src/pages/Home.jsx` | `Organization`, `WebSite` |
| `src/pages/Podcast.jsx` | `Organization`, `PodcastSeries`, `BreadcrumbList` |
| `src/pages/Episode.jsx` | `Organization`, `PodcastEpisode`, `VideoObject` (with `Clip` chapters only when the episode has two or more), `BreadcrumbList` |
| `src/pages/Article.jsx` | `Organization`, `Article`, `BreadcrumbList` |
| `src/pages/BlogPost.jsx` | `Organization`, `BlogPosting`, `BreadcrumbList`, and `FAQPage` when the body has an `h2` starting "Frequently asked" followed by `h3` + `p` pairs |

The About, Learn index, Blogs index and Contact pages have no JSON-LD.

## Redirects, URL rules and 404

| Item | Where |
|---|---|
| Clean URLs, no trailing slash, asset caching | `vercel.json` |
| Custom redirects | None in the repository. `vercel.json` is where they would go. |
| `themenopauseindia.com` → `www` | Vercel project domain settings, not in the repository. |
| 404 | `scripts/prerender.mjs` writes `dist/404.html`; Vercel serves it with status 404. |
| `public/_redirects` | Netlify-style file containing comments only. |

## Images and assets

| Location | Contents |
|---|---|
| `public/brand/` | Logos, `apple-touch-icon.png`, `brandmark.png`, `og-image.png` (social image for every page except episodes). |
| `public/favicon.svg` | Favicon. |
| `public/guides/` | The 3 guide PDFs. |
| `src/components/BlogArt.jsx` | Blog illustrations, drawn in SVG and keyed by blog slug (a new slug gets a default). |
| `src/components/ArticleCover.jsx`, `src/components/Brandmark.jsx`, `src/components/Icons.jsx` | Other SVG artwork. |
| `i.ytimg.com` | Episode thumbnails, loaded from YouTube. |
| `src/assets/fonts/` | Web fonts (source TTFs in `fonts/`). |
| `src/styles/global.css` | All styling. |

## Analytics and Tag Manager

| File | What it does |
|---|---|
| `index.html` | Loads Google Tag Manager `GTM-MRN4WNCB` (which loads GA4 `G-LZX7JEBMTK`) and tags non-live hosts `traffic_type=internal`. |
| `src/lib/analytics.js` | Event helpers, including `generate_lead`, sent once per successful submission. |
| `src/lib/forms.js` | Calls the lead tracking only after the server confirms success. |
| `src/components/YouTubeEmbed.jsx`, `src/components/GuideModal.jsx`, `src/components/LeadModal.jsx`, `src/pages/Learn.jsx`, `src/pages/Article.jsx` | Send the play, download, pop-up, share and feedback events. |
| `vite.config.js` | Adds a Search Console meta tag if `VITE_GSC_VERIFICATION` is set. It can also add a GA tag from `VITE_GA_ID`: **leave that unset**, or every hit is counted twice. |

Page views come from GA4 enhanced measurement; the code deliberately sends none. Event list:
[website handover](../website-handover.md).

## Scripts, build and deployment

| File | What it does |
|---|---|
| `package.json` | `dev`, `build`, `preview`, `test`, `trackers` commands; Node version. |
| `scripts/prerender.mjs` | Prerendering, 404, sitemap, robots.txt, duplicate-metadata checks. |
| `scripts/export-trackers.mjs` | Regenerates `docs/trackers/*.csv`. It keeps its **own copy** of the fixed page list, so update it if `staticPaths` changes. |
| `docs/trackers/episode-content-tracker.csv`, `docs/trackers/page-search-tracker.csv` | Trackers with blank Search Console columns. Regenerating **overwrites** anything typed into them. |
| `src/entry-server.jsx`, `src/main.jsx` | Build-time rendering and browser hydration. |
| `vite.config.js`, `vercel.json` | Build and hosting configuration. |
| `.env.example` | Environment variable names (no values). |

## Not SEO files (developer-owned)

`api/`, `tests/`, `src/lib/forms.js`, the form components (`PhoneForm.jsx`, `NewsletterForm.jsx`,
`LeadModal.jsx`, `GuideModal.jsx` in `src/components/`) and `docs/google-sheets-leads.gs`.
