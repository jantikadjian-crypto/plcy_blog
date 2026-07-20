// GET /api/search-index → a compact, public index of published posts for the
// client-side search engine (lib/search.js). Built live from content/posts, so
// it reflects whatever is currently published — no rebuild step. Public on
// purpose: readers search the site, so this route is NOT behind the studio gate.
import { getAllPosts } from '../../lib/posts'

function plain(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export default function handler(req, res) {
  const docs = getAllPosts().map((p) => ({
    slug: p.slug,
    route: `/blog/${p.slug}`,
    title: p.title,
    section: p.tags[0] || p.category,
    tags: p.tags,
    author: p.author,
    excerpt: p.excerpt,
    readingTime: p.readingTime,
    publishedAt: p.publishedAt,
    body: plain(p.contentHtml).slice(0, 4000),
  }))
  // Short shared-cache TTL keeps it cheap without going stale on a new publish.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300')
  return res.status(200).json({ docs })
}
