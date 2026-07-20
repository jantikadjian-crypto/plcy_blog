import Link from 'next/link'
import Layout from '../../components/Layout'
import Seo from '../../components/Seo'
import PostCard from '../../components/PostCard'
import { getAllPosts, getPostBySlug } from '../../lib/posts'
import { buildPostSeo, blogPostingJsonLd, breadcrumbJsonLd } from '../../lib/seo'
import { formatDate, initials } from '../../lib/format'

export default function Article({ post, related }) {
  const seo = buildPostSeo(post)
  const jsonLd = [
    blogPostingJsonLd(post),
    breadcrumbJsonLd([
      { name: 'Blog', href: '/' },
      { name: post.category, href: `/tag/${(post.tags[0] || 'general').toLowerCase().replace(/\s+/g, '-')}` },
      { name: post.title, href: `/blog/${post.slug}` },
    ]),
  ]

  return (
    <Layout>
      <Seo seo={seo} jsonLd={jsonLd} />

      <article>
        <div className="container-narrow article-header">
          <nav className="article-crumbs" aria-label="Breadcrumb">
            <Link href="/">Blog</Link> <span aria-hidden="true">›</span>{' '}
            {post.tags[0] ? (
              <>
                <Link href={`/tag/${post.tags[0].toLowerCase().replace(/\s+/g, '-')}`}>
                  {post.tags[0]}
                </Link>{' '}
                <span aria-hidden="true">›</span>{' '}
              </>
            ) : null}
            <span>{post.title}</span>
          </nav>

          {post.tags.length ? (
            <div className="card-meta" style={{ marginBottom: '0.4rem' }}>
              {post.tags.slice(0, 3).map((t) => (
                <Link
                  href={`/tag/${t.toLowerCase().replace(/\s+/g, '-')}`}
                  className="tag-chip"
                  key={t}
                >
                  {t}
                </Link>
              ))}
              <span>{post.readingTime} min read</span>
            </div>
          ) : null}

          <h1 className="article-title">{post.title}</h1>
          {post.excerpt ? <p className="article-dek">{post.excerpt}</p> : null}

          <div className="article-byline">
            <span className="avatar avatar-lg">{initials(post.author)}</span>
            <span className="meta">
              <div className="name" style={{ fontWeight: 600 }}>{post.author}</div>
              <div className="sub">
                {post.authorTitle ? `${post.authorTitle} · ` : ''}
                {formatDate(post.publishedAt) || 'Draft'}
              </div>
            </span>
          </div>
        </div>

        {post.coverImage ? (
          <div className="container-narrow">
            <figure className="article-cover">
              <img src={post.coverImage} alt={post.coverAlt || post.title} />
              {post.coverAlt ? <figcaption>{post.coverAlt}</figcaption> : null}
            </figure>
          </div>
        ) : null}

        <div className="container-narrow">
          <div
            className="prose"
            dangerouslySetInnerHTML={{ __html: post.contentHtml }}
          />
        </div>
      </article>

      {related.length > 0 ? (
        <div className="container">
          <div className="section-title">
            <h2>More from the blog</h2>
            <Link className="see-all" href="/">All posts →</Link>
          </div>
          <div className="grid">
            {related.map((p) => (
              <PostCard post={p} key={p.id} />
            ))}
          </div>
        </div>
      ) : null}
    </Layout>
  )
}

export async function getStaticPaths() {
  const posts = getAllPosts()
  return {
    paths: posts.map((p) => ({ params: { slug: p.slug } })),
    fallback: 'blocking',
  }
}

export async function getStaticProps({ params }) {
  const post = getPostBySlug(params.slug, { includeDrafts: false })
  if (!post) return { notFound: true }
  const related = getAllPosts()
    .filter((p) => p.id !== post.id)
    .filter((p) => p.tags.some((t) => post.tags.includes(t)))
    .slice(0, 3)
  const filler = getAllPosts()
    .filter((p) => p.id !== post.id && !related.find((r) => r.id === p.id))
    .slice(0, 3 - related.length)
  return { props: { post, related: [...related, ...filler] }, revalidate: 30 }
}
