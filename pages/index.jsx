import Link from 'next/link'
import Layout from '../components/Layout'
import Seo from '../components/Seo'
import PostCard from '../components/PostCard'
import { getAllPosts, getAllTags } from '../lib/posts'
import { buildListingSeo, blogJsonLd } from '../lib/seo'
import { SITE } from '../lib/site'
import { formatDateShort, initials } from '../lib/format'

export default function Home({ posts, tags }) {
  const seo = buildListingSeo({})
  const featured = posts.find((p) => p.featured) || posts[0]
  const rest = posts.filter((p) => p.id !== (featured && featured.id))

  return (
    <Layout>
      <Seo seo={seo} jsonLd={blogJsonLd(posts)} />

      <section className="hero">
        <div className="container">
          <span className="eyebrow">PLCY Blog</span>
          <h1>Governing AI, in practice.</h1>
          <p>{SITE.tagline}</p>
        </div>
      </section>

      <div className="container">
        {posts.length === 0 ? (
          <div className="empty" style={{ marginTop: '2.5rem' }}>
            <h3>No posts yet</h3>
            <p>
              Head to the <Link href="/admin">writing studio</Link> to publish your first
              article.
            </p>
          </div>
        ) : (
          <>
            {featured ? (
              <>
                <div className="section-title" style={{ marginTop: '2.5rem' }}>
                  <h2>Featured</h2>
                </div>
                <FeaturedCard post={featured} />
              </>
            ) : null}

            {rest.length > 0 ? (
              <>
                <div className="section-title">
                  <h2>Latest articles</h2>
                  <Link className="see-all" href="/tags">Browse topics →</Link>
                </div>
                <div className="grid">
                  {rest.map((p) => (
                    <PostCard post={p} key={p.id} />
                  ))}
                </div>
              </>
            ) : null}

            {tags.length > 0 ? (
              <>
                <div className="section-title">
                  <h2>Topics</h2>
                </div>
                <div className="tag-cloud" style={{ marginBottom: '1rem' }}>
                  {tags.map((t) => (
                    <Link className="btn-ghost" href={`/tag/${t.slug}`} key={t.slug}>
                      {t.tag} <span className="text-muted">· {t.count}</span>
                    </Link>
                  ))}
                </div>
              </>
            ) : null}
          </>
        )}
      </div>
    </Layout>
  )
}

function FeaturedCard({ post }) {
  const href = `/blog/${post.slug}`
  return (
    <article className="featured">
      {post.coverImage ? (
        <Link href={href} className="featured-media">
          <img src={post.coverImage} alt={post.coverAlt || post.title} />
        </Link>
      ) : (
        <Link href={href} className="featured-media placeholder">
          <span style={{ fontSize: '3rem', fontWeight: 800, color: '#1f6fd0', opacity: 0.5 }}>
            {initials(post.title)}
          </span>
        </Link>
      )}
      <div className="featured-body">
        <div className="card-meta">
          {post.tags[0] ? <span className="tag-chip">{post.tags[0]}</span> : null}
          <span>{post.readingTime} min read</span>
        </div>
        <h2>
          <Link href={href}>{post.title}</Link>
        </h2>
        <p>{post.excerpt}</p>
        <div className="card-foot">
          <span className="avatar">{initials(post.author)}</span>
          <span className="byline">
            <span className="name">{post.author}</span>
            {post.publishedAt ? (
              <>
                {' '}
                <span className="dot">·</span> {formatDateShort(post.publishedAt)}
              </>
            ) : null}
          </span>
        </div>
      </div>
    </article>
  )
}

export async function getStaticProps() {
  const posts = getAllPosts()
  const tags = getAllTags()
  return { props: { posts, tags }, revalidate: 30 }
}
