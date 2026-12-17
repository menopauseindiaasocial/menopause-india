// Everything the client is likely to change lives here.
export const site = {
  name: 'Menopause India',
  
  description:
    'Honest conversations, a podcast and easy-to-read articles about perimenopause and menopause for Indian women 35+.',
  // Canonical production origin. Used for canonical links, sitemap, robots.txt and social previews.
  // VITE_SITE_URL can override it (e.g. for a staging domain), but production must stay on www.themenopauseindia.com.
  url: ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) || 'https://www.themenopauseindia.com').replace(/\/$/, ''),
  locale: 'en_IN',
  ogImage: '/brand/og-image.png',
  logo: '/brand/brandmark.png',
  social: {
    instagram: 'https://www.instagram.com/menopauseindia',
    instagramHandle: '@menopauseindia',
    youtube: 'https://www.youtube.com/@MenopauseIndia',
    youtubeChannelId: 'UCsf60WSQKe0i2wmo5MxC4Lg',
  },
}

// Podcast episodes live in src/content/episodes.js.

export const nav = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { label: 'Learn', to: '/learn' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/podcast', label: 'Podcast' },
  { to: '/contact', label: 'Contact' },
]
