// Central site configuration. Change these once and every page's metadata,
// structured data, RSS feed and sitemap update to match.

export const SITE = {
  name: 'PLCY Blog',
  // Used in <title> suffixes and structured data publisher name.
  organization: 'PLCY, Inc.',
  tagline: 'AI Governance & Policy Enforcement — insights, product, and research.',
  description:
    'The PLCY blog: practical guidance on AI governance, policy enforcement, model risk, and building trustworthy AI systems.',
  // The public origin the site is served from. Override with NEXT_PUBLIC_SITE_URL
  // in the deploy environment so canonical URLs, OG tags and the sitemap are
  // absolute and correct.
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.plcy.app').replace(/\/$/, ''),
  logo: '/plcy-logo.png',
  ogImage: '/plcy-logo.png',
  locale: 'en_US',
  language: 'en',
  twitter: '@plcy',
  primaryHue: 224,
}

export function absoluteUrl(pathname = '/') {
  if (/^https?:\/\//i.test(pathname)) return pathname
  return `${SITE.url}${pathname.startsWith('/') ? '' : '/'}${pathname}`
}
