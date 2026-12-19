# Menopause India website

React + Vite site, prerendered to static HTML: Home, About, Learn, Blogs, Podcast (with episode pages) and Contact.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/: prerendered HTML for every page, sitemap.xml and robots.txt
npm test         # /api/contact tests
npm run preview  # serve the built site locally
```

## Before going live

The site builds without any `.env` file: the live domain is the default, and Google Tag Manager
(`GTM-MRN4WNCB`) is already in `index.html`. See `.env.example` for the variables.

| Variable | Where | What it does |
|---|---|---|
| `RESEND_API_KEY` | Vercel (server only) | Lead emails from `/api/contact`. |
| `FORMS_SHEET_URL` | Vercel (server only) | Apps Script URL of the leads Google Sheet (`docs/google-sheets-leads.gs`). |
| `VITE_SITE_URL` | Build | Leave unset in production. Only for a staging domain. |
| `VITE_GSC_VERIFICATION` | Build | Search Console HTML-tag code, if that verification method is used. |
| `VITE_GA_ID` | Build | Leave unset. GA4 is loaded by Tag Manager, so setting it counts every hit twice. |

See `docs/website-handover.md` for lead delivery, release and rollback. Rebuild after changing `.env`.

## Editing content

- **Podcast episodes:** add new full episodes to `src/content/episodes.js`. The home page, `/podcast` and the episode pages are built from that list.
- **Blogs:** `src/content/blogs.js`. **Learn pages:** `src/content/articles.js`. Copy an existing object and edit it. The sitemap updates on the next build.
- **Guides:** `src/content/guides.js`. **Related links:** `src/content/related.js`.
- **Site name, default description, social links, navigation:** `src/site.config.js`.
- **Colours and fonts:** `src/styles/global.css`, top of the file.

## Hosting

Works on Vercel (`vercel.json`) or Netlify (`public/_redirects`) as-is. Every page is a real HTML file, and unknown URLs return a 404.
