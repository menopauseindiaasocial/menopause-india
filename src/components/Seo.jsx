import { site } from '../site.config'

const absolute = (pathOrUrl) => (pathOrUrl.startsWith('http') ? pathOrUrl : `${site.url}${pathOrUrl}`)

// Site-wide entities, referenced by @id from page-level schema.
export const organizationSchema = {
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  url: `${site.url}/`,
  logo: { '@type': 'ImageObject', url: absolute(site.logo) },
  sameAs: [site.social.instagram, site.social.youtube],
}

export function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absolute(item.path),
    })),
  }
}

// Builds the author/reviewer part of Article schema. Only uses data that is actually filled in:
// nothing is invented when a post has no named author or clinical reviewer yet.
export function authorshipSchema(entry) {
  const out = {}
  out.author = entry.author
    ? { '@type': 'Person', name: entry.author.name, ...(entry.author.role && { jobTitle: entry.author.role }), ...(entry.author.url && { url: absolute(entry.author.url) }) }
    : { '@id': `${site.url}/#organization` }
  if (entry.reviewedBy) {
    out.reviewedBy = { '@type': 'Person', name: entry.reviewedBy.name, ...(entry.reviewedBy.credentials && { jobTitle: entry.reviewedBy.credentials }) }
    if (entry.reviewedBy.date) out.lastReviewed = entry.reviewedBy.date
  }
  if (entry.datePublished) out.datePublished = entry.datePublished
  if (entry.dateModified || entry.datePublished) out.dateModified = entry.dateModified || entry.datePublished
  return out
}

// React 19 hoists <title>, <meta> and <link> into <head>. At build time scripts/prerender.mjs moves
// them into the static HTML so crawlers and WhatsApp/Facebook/X previews see per-page tags without JS.
export default function Seo({
  title,
  description = site.description,
  path = '/',
  image = site.ogImage,
  imageAlt = `${site.name}: menopause support for Indian women 35+`,
  type = 'website',
  article,
  noindex = false,
  jsonLd,
}) {
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name}: Menopause support for Indian women 35+`
  const url = `${site.url}${path === '/' ? '/' : path}`
  const imageUrl = absolute(image)
  const graph = jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : []

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex ? <meta name="robots" content="noindex, follow" /> : <link rel="canonical" href={url} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {!noindex && <meta property="og:url" content={url} />}
      <meta property="og:type" content={type} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta property="og:locale" content={site.locale} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
      <meta name="twitter:image:alt" content={imageAlt} />
      {article?.publishedTime && <meta property="article:published_time" content={article.publishedTime} />}
      {article?.modifiedTime && <meta property="article:modified_time" content={article.modifiedTime} />}
      {article?.section && <meta property="article:section" content={article.section} />}
      {article?.author && <meta property="article:author" content={article.author} />}
      {graph.length > 0 && (
        <script
          type="application/ld+json"
          // JSON is serialised here (not as a text child) so "<" can be escaped safely.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c'),
          }}
        />
      )}
    </>
  )
}
