import { getAllPosts } from '../lib/posts'
import { SITE, absoluteUrl } from '../lib/site'

function xmlEscape(s) {
  return String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]))
}

export async function getServerSideProps({ res }) {
  const posts = getAllPosts().slice(0, 30)
  const items = posts
    .map(
      (p) =>
        `    <item>\n` +
        `      <title>${xmlEscape(p.title)}</title>\n` +
        `      <link>${xmlEscape(absoluteUrl(`/blog/${p.slug}`))}</link>\n` +
        `      <guid isPermaLink="true">${xmlEscape(absoluteUrl(`/blog/${p.slug}`))}</guid>\n` +
        (p.publishedAt ? `      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>\n` : '') +
        `      <dc:creator>${xmlEscape(p.author)}</dc:creator>\n` +
        p.tags.map((t) => `      <category>${xmlEscape(t)}</category>\n`).join('') +
        `      <description>${xmlEscape(p.excerpt)}</description>\n` +
        `    </item>`
    )
    .join('\n')

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">\n` +
    `  <channel>\n` +
    `    <title>${xmlEscape(SITE.name)}</title>\n` +
    `    <link>${xmlEscape(SITE.url)}</link>\n` +
    `    <atom:link href="${xmlEscape(absoluteUrl('/rss.xml'))}" rel="self" type="application/rss+xml" />\n` +
    `    <description>${xmlEscape(SITE.description)}</description>\n` +
    `    <language>${SITE.language}</language>\n` +
    `${items}\n` +
    `  </channel>\n` +
    `</rss>\n`

  res.setHeader('Content-Type', 'application/rss+xml')
  res.write(body)
  res.end()
  return { props: {} }
}

export default function Rss() {
  return null
}
