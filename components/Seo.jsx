import Head from 'next/head'
import { SITE } from '../lib/site'

// Renders the full metadata head for a page: title, description, canonical,
// Open Graph, Twitter cards, article timestamps, and any JSON-LD blocks passed
// in. This is what search engines and AI crawlers read.
export default function Seo({ seo, jsonLd = [] }) {
  if (!seo) return null
  const blocks = Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : [jsonLd].filter(Boolean)
  return (
    <Head>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description || ''} />
      {seo.keywords ? <meta name="keywords" content={seo.keywords} /> : null}
      <link rel="canonical" href={seo.canonical || seo.url} />
      <meta name="robots" content="index, follow, max-image-preview:large" />

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE.name} />
      <meta property="og:type" content={seo.type || 'website'} />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description || ''} />
      <meta property="og:url" content={seo.url} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:locale" content={SITE.locale} />
      {seo.publishedTime ? <meta property="article:published_time" content={seo.publishedTime} /> : null}
      {seo.modifiedTime ? <meta property="article:modified_time" content={seo.modifiedTime} /> : null}
      {seo.author ? <meta property="article:author" content={seo.author} /> : null}
      {(seo.tags || []).map((t) => (
        <meta property="article:tag" content={t} key={t} />
      ))}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={SITE.twitter} />
      <meta name="twitter:title" content={seo.title} />
      <meta name="twitter:description" content={seo.description || ''} />
      <meta name="twitter:image" content={seo.image} />

      {/* Structured data for Google + AI search */}
      {blocks.map((block, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}
    </Head>
  )
}
