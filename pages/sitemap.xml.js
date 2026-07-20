import { getAllPosts, getAllTags } from '../lib/posts'
import { SITE, absoluteUrl } from '../lib/site'

function xmlEscape(s) {
  return String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]))
}

export async function getServerSideProps({ res }) {
  const posts = getAllPosts()
  const tags = getAllTags()
  const urls = [
    { loc: absoluteUrl('/'), priority: '1.0', changefreq: 'daily' },
    { loc: absoluteUrl('/tags'), priority: '0.5', changefreq: 'weekly' },
    ...posts.map((p) => ({
      loc: absoluteUrl(`/blog/${p.slug}`),
      lastmod: p.updatedAt || p.publishedAt || undefined,
      priority: '0.8',
      changefreq: 'weekly',
    })),
    ...tags.map((t) => ({ loc: absoluteUrl(`/tag/${t.slug}`), priority: '0.4', changefreq: 'weekly' })),
  ]

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${xmlEscape(u.loc)}</loc>` +
          (u.lastmod ? `<lastmod>${xmlEscape(u.lastmod)}</lastmod>` : '') +
          `<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join('\n') +
    `\n</urlset>\n`

  res.setHeader('Content-Type', 'application/xml')
  res.write(body)
  res.end()
  return { props: {} }
}

export default function Sitemap() {
  return null
}
