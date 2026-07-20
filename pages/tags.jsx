import Link from 'next/link'
import Layout from '../components/Layout'
import Seo from '../components/Seo'
import { getAllTags } from '../lib/posts'
import { buildListingSeo } from '../lib/seo'

export default function TagsIndex({ tags }) {
  const seo = buildListingSeo({ title: 'Topics', description: 'Browse PLCY blog posts by topic.', path: '/tags' })
  return (
    <Layout>
      <Seo seo={seo} />
      <section className="tag-hero">
        <div className="container">
          <span className="eyebrow">Browse</span>
          <h1 style={{ fontSize: '2rem', letterSpacing: '-0.02em', margin: '0.5rem 0 0' }}>Topics</h1>
          <p className="text-muted">Every subject we write about.</p>
        </div>
      </section>
      <div className="container">
        {tags.length ? (
          <div className="tag-cloud" style={{ marginTop: '2rem' }}>
            {tags.map((t) => (
              <Link className="btn-ghost" href={`/tag/${t.slug}`} key={t.slug}>
                {t.tag} <span className="text-muted">· {t.count}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="empty" style={{ marginTop: '2rem' }}>
            <h3>No topics yet</h3>
            <p>Tags appear here once posts are published with them.</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export async function getStaticProps() {
  return { props: { tags: getAllTags() }, revalidate: 30 }
}
