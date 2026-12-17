// Cross-links between blogs, Learn articles, podcast episodes and downloadable guides.
// One editorial map (blog → Learn articles and guides) plus each episode's `related` field;
// every link is made two-way automatically, so a Learn article lists the blogs and episodes that point to it.
import { articles } from './articles.js'
import { blogs } from './blogs.js'
import { episodes } from './episodes.js'
import { guides } from './guides.js'

const blogLinks = {
  'signs-of-perimenopause-after-40': { learn: ['signs-of-perimenopause', 'perimenopause-menopause-postmenopause'], guides: ['menopause-101-starter-guide'] },
  'perimenopause-vs-menopause': { learn: ['perimenopause-menopause-postmenopause'], guides: ['menopause-101-starter-guide'] },
  'menopause-brain-fog-after-40': { learn: ['sleep-mood-and-menopause'], guides: ['menopause-101-starter-guide'] },
  'menopause-sleep-problems-after-40': { learn: ['sleep-mood-and-menopause'], guides: ['menopause-101-starter-guide'] },
  'menopause-in-indian-women': { learn: ['perimenopause-menopause-postmenopause', 'talking-to-family-about-menopause'], guides: ['menopause-101-starter-guide'] },
  'menopause-skin-changes-after-40': { learn: [], guides: ['skin-and-hair-after-40'] },
  'acne-after-40': { learn: [], guides: ['skin-and-hair-after-40'] },
  'skincare-routine-for-women-over-40': { learn: [], guides: ['skin-and-hair-after-40'] },
  'hair-fall-during-menopause': { learn: [], guides: ['hair-care-pyramid', 'skin-and-hair-after-40'] },
  'collagen-supplements-after-40': { learn: ['strength-training-after-40'], guides: ['skin-and-hair-after-40'] },
  'pigmentation-dark-spots-after-40': { learn: [], guides: ['skin-and-hair-after-40'] },
  'foods-for-healthy-skin-hair-after-40': { learn: [], guides: ['hair-care-pyramid', 'skin-and-hair-after-40'] },
}

// Short Learn answers → the detailed blog on the same question (signs, stages, sleep).
const learnDeeper = {
  'signs-of-perimenopause': 'signs-of-perimenopause-after-40',
  'perimenopause-menopause-postmenopause': 'perimenopause-vs-menopause',
  'sleep-mood-and-menopause': 'menopause-sleep-problems-after-40',
}

export const deeperForArticle = (slug) => blogs.find((b) => b.slug === learnDeeper[slug])

const byType = {
  blogs: (slug) => blogs.find((b) => b.slug === slug),
  learn: (slug) => articles.find((a) => a.slug === slug),
  episodes: (slug) => episodes.find((e) => e.slug === slug),
  guides: (slug) => guides.find((g) => g.slug === slug),
}

const uniq = (list) => [...new Set(list)]
const resolve = (type, slugs) => uniq(slugs).map(byType[type]).filter(Boolean)

export function relatedForBlog(slug) {
  const map = blogLinks[slug] || { learn: [], guides: [] }
  return {
    learn: resolve('learn', map.learn),
    episodes: resolve('episodes', episodes.filter((e) => e.related.blogs.includes(slug)).map((e) => e.slug)),
    guides: resolve('guides', map.guides),
  }
}

export function relatedForArticle(slug) {
  const fromBlogs = Object.entries(blogLinks).filter(([, m]) => m.learn.includes(slug)).map(([b]) => b)
  const eps = episodes.filter((e) => e.related.learn.includes(slug))
  const guideSlugs = [...eps.flatMap((e) => e.related.guides), ...fromBlogs.flatMap((b) => blogLinks[b].guides)]
  return {
    blogs: resolve('blogs', fromBlogs),
    episodes: resolve('episodes', eps.map((e) => e.slug)),
    guides: resolve('guides', guideSlugs.length ? guideSlugs : ['menopause-101-starter-guide']),
  }
}

export function relatedForEpisode(episode) {
  const sameTopic = episodes.filter((e) => e.slug !== episode.slug && e.topic === episode.topic).map((e) => e.slug)
  return {
    blogs: resolve('blogs', episode.related.blogs),
    learn: resolve('learn', episode.related.learn),
    guides: resolve('guides', episode.related.guides),
    episodes: resolve('episodes', sameTopic).slice(0, 3),
  }
}
