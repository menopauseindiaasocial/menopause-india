# Ownership

Back to [README.md](README.md).

## SEO team

* Keyword research.
* On-page SEO.
* Content optimisation.
* Technical SEO.
* Indexing and Search Console.
* Sitemap management.
* Structured data improvements.
* SEO reporting and performance monitoring.

## Development team

* Website functionality.
* Application architecture.
* Contact forms and backend.
* Security.
* Hosting and deployment.
* Technical bug fixes.
* Development infrastructure.

## Shared files

Some SEO work lives in application code. The SEO team decides **what** it should say or do; the
developer reviews **how** the code changes before release.

| File | SEO team may change | Developer review needed for |
|---|---|---|
| `src/content/*.js` | Text, titles, excerpts, keywords, internal links | New or changed slugs, new fields |
| `src/pages/*.jsx` | Title and description strings, schema values | Any other code |
| `src/components/Seo.jsx` | Metadata and schema output | Always |
| `src/site.config.js` | Default description | `url`, navigation |
| `scripts/prerender.mjs` | Sitemap and robots.txt rules | Always |
| `vercel.json` | Redirect requests | Always (developer makes the change) |
| `index.html` | Meta tag requests | Always |

## Rules

* The SEO team does not change application functionality or production infrastructure.
* Nothing reaches production without the site owner's approval.
* Tag Manager, Analytics and Search Console accounts are managed in Google, outside this repository.
