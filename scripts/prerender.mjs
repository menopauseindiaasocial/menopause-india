// Build-time prerendering (SSG). Runs after `vite build` and `vite build --ssr`.
// For every route in src/routes.jsx it renders the React app to HTML and writes a static file, so the
// full article/blog/episode content and per-page <head> tags are in the initial HTML (no JavaScript
// needed). Also writes 404.html (served with a real 404 status by Vercel/Netlify), sitemap.xml and robots.txt.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
const SSR_ENTRY = join('dist-ssr', 'entry-server.js')

const { render, staticPaths, site } = await import(pathToFileURL(SSR_ENTRY).href)
const { articles } = await import(pathToFileURL('src/content/articles.js').href)
const { blogs } = await import(pathToFileURL('src/content/blogs.js').href)
const { episodes } = await import(pathToFileURL('src/content/episodes.js').href)

const template = readFileSync(join(DIST, 'index.html'), 'utf8')
if (!template.includes('<!--ssr-head-->') || !template.includes('<!--ssr-outlet-->')) {
  throw new Error('index.html is missing the <!--ssr-head--> / <!--ssr-outlet--> placeholders')
}

// React 19 emits <title>, <meta>, <link> and the JSON-LD script from <Seo> inside the markup.
// Move the document-metadata ones into <head> and mark them data-ssr (main.jsx removes them before
// hydrating, because React re-inserts identical tags itself).
const HEAD_TAG = /<(title)\b[^>]*>[\s\S]*?<\/title>|<(meta|link)\b[^>]*\/?>/g
function splitHead(markup) {
  const head = []
  const body = markup.replace(HEAD_TAG, (tag) => {
    if (/^<link\b/.test(tag) && !/rel="(canonical|alternate|prev|next)"/.test(tag)) return tag
    head.push(tag.replace(/^<(\w+)/, '<$1 data-ssr=""'))
    return ''
  })
  return { head: head.join('\n    '), body }
}

function fileFor(path) {
  if (path === '/') return join(DIST, 'index.html')
  return join(DIST, `${path.slice(1)}.html`)
}

function page(markup) {
  const { head, body } = splitHead(markup)
  return template.replace('<!--ssr-head-->', head).replace('<!--ssr-outlet-->', body)
}

const titles = new Map()
const descriptions = new Map()
for (const path of staticPaths) {
  const html = page(await render(path))
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1]
  const description = html.match(/<meta data-ssr="" name="description" content="([^"]*)"/)?.[1]
  if (!title || !description) throw new Error(`${path}: missing title or description`)
  if (titles.has(title)) throw new Error(`${path}: duplicate <title> (also on ${titles.get(title)})`)
  if (descriptions.has(description)) throw new Error(`${path}: duplicate meta description (also on ${descriptions.get(description)})`)
  titles.set(title, path)
  descriptions.set(description, path)
  if (html.includes('%VITE_')) throw new Error(`${path}: unreplaced %VITE_ placeholder`)
  const file = fileFor(path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

// 404 page: rendered from the catch-all route.
writeFileSync(join(DIST, '404.html'), page(await render('/404')))

// sitemap.xml: lastmod only where the content has a real date (no fake "today" stamps).
const lastmod = new Map([
  ...articles.filter((a) => a.dateModified || a.datePublished).map((a) => [`/learn/${a.slug}`, a.dateModified || a.datePublished]),
  ...blogs.filter((b) => b.dateModified || b.datePublished).map((b) => [`/blogs/${b.slug}`, b.dateModified || b.datePublished]),
  ...episodes.map((e) => [`/podcast/${e.slug}`, e.datePublished]),
])
lastmod.set('/podcast', episodes[0].datePublished)
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticPaths
  .map((p) => `  <url><loc>${site.url}${p}</loc>${lastmod.has(p) ? `<lastmod>${lastmod.get(p)}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`
writeFileSync(join(DIST, 'sitemap.xml'), xml)
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`)

rmSync('dist-ssr', { recursive: true, force: true })
console.log(`prerendered ${staticPaths.length} pages + 404.html for ${site.url}; sitemap.xml has ${staticPaths.length} URLs`)
