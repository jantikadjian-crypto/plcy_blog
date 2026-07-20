import Link from 'next/link'
import Layout from '../../components/Layout'
import Seo from '../../components/Seo'
import PostCard from '../../components/PostCard'
import { getAllTags, getPostsByTagSlug } from '../../lib/posts'
import { buildListingSeo } from '../../lib/seo'

export default function TagPage({ tag, posts }) {
  const seo = buildListingSeo({
    title: `${tag} articles`,
    description: `PLCY blog posts tagged “${tag}”.`,
    path: `/tag/${tag.toLowerCase().replace(/\s+/g, '-')}`,
  })
  return (
    <Layout>
      <Seo seo={seo} />
      <section className="tag-hero">
        <div className="container">
          <nav className="article-crumbs">
            <Link href="/">Blog</Link> <span aria-hidden="true">›</span>{' '}
            <Link href="/tags">Topics</Link> <span aria-hidden="true">›</span> {tag}
          </nav>
          <span className="eyebrow">Topic</span>
          <h1 style={{ fontSize: '2rem', letterSpacing: '-0.02em', margin: '0.5rem 0 0' }}>{tag}</h1>
          <p className="text-muted">{posts.length} article{posts.length === 1 ? '' : 's'}</p>
        </div>
      </section>
      <div className="container">
        {posts.length ? (
          <div className="grid" style={{ marginTop: '2rem' }}>
            {posts.map((p) => (
              <PostCard post={p} key={p.id} />
            ))}
          </div>
        ) : (
          <div className="empty" style={{ marginTop: '2rem' }}>
            <h3>Nothing here yet</h3>
            <p>No published posts carry this tag.</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export async function getStaticPaths() {
  const tags = getAllTags()
  return { paths: tags.map((t) => ({ params: { tag: t.slug } })), fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  const posts = getPostsByTagSlug(params.tag)
  // Recover a display label from the first matching post's tag.
  const label =
    posts.length && posts[0].tags.find((t) => t.toLowerCase().replace(/\s+/g, '-') === params.tag)
  if (!label) return { notFound: true }
  return { props: { tag: label, posts }, revalidate: 30 }
}
