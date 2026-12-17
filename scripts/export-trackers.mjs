// Writes the shared content trackers the client audit asks for, generated from the site's own content so
// they never drift from what is published:
//   docs/trackers/episode-content-tracker.csv: each full episode → its website page, related articles and
//     guides, plus blank columns the team fills in from YouTube Studio and Search Console.
//   docs/trackers/page-search-tracker.csv: every indexable URL with blank Search Console columns.
// Import either file into Google Sheets (File → Import) to share it with the team.
// Run: npm run trackers
import { mkdirSync, writeFileSync } from 'node:fs'
import { site } from '../src/site.config.js'
import { episodes } from '../src/content/episodes.js'
import { blogs } from '../src/content/blogs.js'
import { articles } from '../src/content/articles.js'
import { guides } from '../src/content/guides.js'
import { relatedForEpisode } from '../src/content/related.js'

// Same order as staticPaths in src/routes.jsx (that file is JSX, so it isn't imported here).
const staticPaths = [
  '/', '/about', '/learn', '/blogs', '/podcast', '/contact',
  ...articles.map((a) => `/learn/${a.slug}`),
  ...blogs.map((b) => `/blogs/${b.slug}`),
  ...episodes.map((e) => `/podcast/${e.slug}`),
]
const url = (path) => `${site.url}${path}`
const cell = (v) => {
  const s = Array.isArray(v) ? v.join('\n') : v == null ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const csv = (rows) => rows.map((r) => r.map(cell).join(',')).join('\n') + '\n'
const gscColumns = ['Indexed? (GSC URL Inspection)', 'Google-selected canonical', 'Clicks (last 28 days)', 'Impressions (last 28 days)', 'Top search queries', 'Last checked']

const episodeRows = [
  ['Published', 'Episode', 'Guest(s) and credentials (as published)', 'Credentials confirmed by client', 'YouTube video', 'Website page',
    'Related blogs', 'Related Learn pages', 'Related guides', 'Guides based on this episode',
    'Site link in YouTube description', 'Site link in pinned comment', 'Edited transcript approved', ...gscColumns, 'Notes'],
  ...episodes.map((e) => {
    const rel = relatedForEpisode(e)
    return [
      e.datePublished, e.title,
      e.guests.map((g) => (g.credentials ? `${g.name}: ${g.credentials}` : `${g.name}: (no credential stated)`)),
      e.guests.every((g) => g.verified) ? 'Yes' : 'No',
      `https://www.youtube.com/watch?v=${e.youtubeId}`, url(`/podcast/${e.slug}`),
      rel.blogs.map((b) => url(`/blogs/${b.slug}`)), rel.learn.map((a) => url(`/learn/${a.slug}`)), rel.guides.map((g) => g.title),
      guides.filter((g) => g.credit?.episode === e.slug).map((g) => g.title),
      'No', 'No', e.transcript ? 'Yes' : 'No', '', '', '', '', '', '', '',
    ]
  }),
]

const typeOf = (p) => (p.startsWith('/podcast/') ? 'Podcast episode' : p.startsWith('/blogs/') ? 'Blog' : p.startsWith('/learn/') ? 'Learn' : 'Page')
const titleOf = (p) => {
  const slug = p.split('/').pop()
  return (p.startsWith('/podcast/') ? episodes : p.startsWith('/blogs/') ? blogs : p.startsWith('/learn/') ? articles : []).find((x) => x.slug === slug)?.title || p
}
const pageRows = [['Type', 'Title', 'URL', ...gscColumns, 'Notes'], ...staticPaths.map((p) => [typeOf(p), titleOf(p), url(p), '', '', '', '', '', '', ''])]

mkdirSync('docs/trackers', { recursive: true })
writeFileSync('docs/trackers/episode-content-tracker.csv', csv(episodeRows))
writeFileSync('docs/trackers/page-search-tracker.csv', csv(pageRows))
console.log(`episode tracker: ${episodes.length} episodes; page tracker: ${staticPaths.length} URLs`)
