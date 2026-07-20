// SEO + AI-search helpers: builds the meta tag set and schema.org JSON-LD that
// Google, social crawlers and AI search engines (ChatGPT, Perplexity, Claude)
// read to understand and cite a post.

import { SITE, absoluteUrl } from './site'

// Meta descriptor consumed by <Seo/>. Returns a plain object so it can be built
// in getStaticProps and passed through props.
export function buildPostSeo(post) {
  const url = absoluteUrl(`/blog/${post.slug}`)
  const title = post.seoTitle || post.title
  const description = post.seoDescription || post.excerpt
  const image = absoluteUrl(post.seoImage || post.coverImage || SITE.ogImage)
  return {
    title: `${title} · ${SITE.name}`,
    description,
    canonical: post.canonicalUrl || url,
    url,
    image,
    type: 'article',
    keywords: (post.keywords && post.keywords.length ? post.keywords : post.tags).join(', '),
    publishedTime: post.publishedAt || post.createdAt || undefined,
    modifiedTime: post.updatedAt || post.publishedAt || undefined,
    author: post.author,
    tags: post.tags,
  }
}

export function buildListingSeo({ title, description, path = '/' }) {
  return {
    title: title ? `${title} · ${SITE.name}` : `${SITE.name} · ${SITE.tagline}`,
    description: description || SITE.description,
    canonical: absoluteUrl(path),
    url: absoluteUrl(path),
    image: absoluteUrl(SITE.ogImage),
    type: 'website',
    keywords: '',
  }
}

// schema.org BlogPosting — the structured data AI crawlers prefer.
export function blogPostingJsonLd(post) {
  const url = absoluteUrl(`/blog/${post.slug}`)
  const image = absoluteUrl(post.seoImage || post.coverImage || SITE.ogImage)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    image: [image],
    datePublished: post.publishedAt || post.createdAt || undefined,
    dateModified: post.updatedAt || post.publishedAt || post.createdAt || undefined,
    author: {
      '@type': 'Person',
      name: post.author,
      ...(post.authorTitle ? { jobTitle: post.authorTitle } : {}),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.organization,
      logo: { '@type': 'ImageObject', url: absoluteUrl(SITE.logo) },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    keywords: (post.keywords && post.keywords.length ? post.keywords : post.tags).join(', '),
    articleSection: post.category,
    wordCount: String(post.contentHtml || '')
      .replace(/<[^>]*>/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean).length,
    inLanguage: SITE.language,
  }
}

// schema.org Blog + breadcrumb for the home / listing pages.
export function blogJsonLd(posts) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: SITE.name,
    description: SITE.description,
    url: absoluteUrl('/'),
    publisher: {
      '@type': 'Organization',
      name: SITE.organization,
      logo: { '@type': 'ImageObject', url: absoluteUrl(SITE.logo) },
    },
    blogPost: (posts || []).slice(0, 20).map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: absoluteUrl(`/blog/${p.slug}`),
      datePublished: p.publishedAt || p.createdAt || undefined,
      author: { '@type': 'Person', name: p.author },
    })),
  }
}

export function breadcrumbJsonLd(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.href),
    })),
  }
}
