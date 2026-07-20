import { SITE, absoluteUrl } from '../lib/site'

export async function getServerSideProps({ res }) {
  const body =
    `User-agent: *\n` +
    `Allow: /\n` +
    `Disallow: /admin\n` +
    `Disallow: /api\n\n` +
    `# AI search crawlers are welcome to read and cite posts\n` +
    `User-agent: GPTBot\nAllow: /\n\n` +
    `User-agent: PerplexityBot\nAllow: /\n\n` +
    `User-agent: ClaudeBot\nAllow: /\n\n` +
    `User-agent: Google-Extended\nAllow: /\n\n` +
    `Sitemap: ${absoluteUrl('/sitemap.xml')}\n`
  res.setHeader('Content-Type', 'text/plain')
  res.write(body)
  res.end()
  return { props: {} }
}

export default function Robots() {
  return null
}
