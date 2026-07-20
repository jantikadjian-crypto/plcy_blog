// /llms.txt — a concise, machine-readable index of the blog for AI search
// engines and assistants, following the emerging llms.txt convention.
import { getAllPosts } from '../lib/posts'
import { SITE, absoluteUrl } from '../lib/site'

export async function getServerSideProps({ res }) {
  const posts = getAllPosts()
  const lines = []
  lines.push(`# ${SITE.name}`)
  lines.push('')
  lines.push(`> ${SITE.description}`)
  lines.push('')
  lines.push(`Published by ${SITE.organization}. ${SITE.tagline}`)
  lines.push('')
  lines.push('## Articles')
  lines.push('')
  for (const p of posts) {
    lines.push(`- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.excerpt}`)
  }
  lines.push('')
  lines.push('## Feeds')
  lines.push('')
  lines.push(`- [RSS](${absoluteUrl('/rss.xml')})`)
  lines.push(`- [Sitemap](${absoluteUrl('/sitemap.xml')})`)
  lines.push('')

  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.write(lines.join('\n'))
  res.end()
  return { props: {} }
}

export default function LlmsTxt() {
  return null
}
