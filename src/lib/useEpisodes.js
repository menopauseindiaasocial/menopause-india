import { episodes } from '../content/episodes'

// Full-length podcast episodes, newest first, from src/content/episodes.js.
// This used to read /api/episodes (YouTube's channel RSS feed). That feed mixes in Shorts, so the home
// page's "latest episode" was often a short clip, and it now returns errors (YouTube answers 503).
// Using the curated list keeps the button on a full interview and lets the episodes be prerendered.
const list = episodes.map((e) => ({ ...e, published: e.datePublished }))

export default function useEpisodes() {
  return list
}
