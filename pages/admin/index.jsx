import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import AdminShell from '../../components/AdminShell'
import RebuildButton from '../../components/RebuildButton'
import { initials, formatDateShort } from '../../lib/format'
import { requireAuth } from '../../lib/auth'

// Studio dashboard: lists every post (draft + published), with quick actions.
export default function Dashboard() {
  const router = useRouter()
  const [posts, setPosts] = useState(null)
  const [filter, setFilter] = useState('all')
  const [creating, setCreating] = useState(false)

  async function load() {
    const res = await fetch('/api/posts')
    const data = await res.json()
    setPosts(data.posts || [])
  }
  useEffect(() => { load() }, [])

  async function createPost() {
    setCreating(true)
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled post' }),
      })
      const data = await res.json()
      router.push(`/admin/edit/${data.post.id}`)
    } finally {
      setCreating(false)
    }
  }

  async function remove(id, title) {
    if (!confirm(`Delete “${title}”? This cannot be undone.`)) return
    await fetch(`/api/posts/${id}`, { method: 'DELETE' })
    load()
  }

  const shown = (posts || []).filter((p) => (filter === 'all' ? true : p.status === filter))

  return (
    <AdminShell
      actions={
        <div className="row gap-sm">
          <RebuildButton />
          <button className="btn-primary" onClick={createPost} disabled={creating}>
            {creating ? <span className="spin" /> : '＋'} New post
          </button>
        </div>
      }
    >
      <div className="dash-head">
        <div>
          <h1>Writing Studio</h1>
          <p>Create, edit, and publish SEO-ready articles for the PLCY blog.</p>
        </div>
      </div>

      <div className="filters">
        {['all', 'published', 'draft'].map((f) => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
            {f[0].toUpperCase() + f.slice(1)}
            {posts ? ` · ${posts.filter((p) => (f === 'all' ? true : p.status === f)).length}` : ''}
          </button>
        ))}
      </div>

      {posts === null ? (
        <p className="text-muted"><span className="spin" /> Loading…</p>
      ) : shown.length === 0 ? (
        <div className="empty">
          <h3>No posts here yet</h3>
          <p>Click <strong>New post</strong> to start writing.</p>
        </div>
      ) : (
        shown.map((p) => (
          <div className="post-row" key={p.id}>
            <div className="post-thumb">
              {p.coverImage ? <img src={p.coverImage} alt="" /> : <span>{initials(p.title)}</span>}
            </div>
            <div>
              <div className="rtitle">{p.title}</div>
              <div className="rmeta">
                <span className={`badge ${p.status}`}>{p.status}</span>
                {p.featured ? <span className="badge featured">Featured</span> : null}
                {p.tags && p.tags[0] ? <span>{p.tags.join(', ')}</span> : null}
                <span>· {p.readingTime} min</span>
                {p.updatedAt ? <span>· edited {formatDateShort(p.updatedAt)}</span> : null}
              </div>
            </div>
            <div className="actions">
              {p.status === 'published' ? (
                <a className="btn-ghost" href={`/blog/${p.slug}`} target="_blank" rel="noreferrer">View</a>
              ) : null}
              <Link className="btn-ghost" href={`/admin/edit/${p.id}`}>Edit</Link>
              <button className="btn-ghost btn-danger" onClick={() => remove(p.id, p.title)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </AdminShell>
  )
}

export async function getServerSideProps(ctx) {
  const gate = requireAuth(ctx)
  if (gate) return gate
  return { props: {} }
}
