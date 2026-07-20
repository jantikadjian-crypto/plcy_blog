import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
import AdminShell from '../../../components/AdminShell'
import { fileToDataUrl, uploadDataUrl } from '../../../components/Editor/upload-client'
import { slugify } from '../../../lib/slug'
import { requireAuth } from '../../../lib/auth'

// TipTap must run client-only.
const RichEditor = dynamic(() => import('../../../components/Editor/RichEditor'), {
  ssr: false,
  loading: () => <div className="ProseMirror" style={{ color: '#c7ccd6' }}>Loading editor…</div>,
})

const EMPTY = {
  title: '', excerpt: '', contentHtml: '', contentJson: null,
  author: 'PLCY Team', authorTitle: '', tags: [], coverImage: '', coverAlt: '',
  seoTitle: '', seoDescription: '', slug: '', keywords: [], canonicalUrl: '',
  featured: false, status: 'draft',
}

export default function EditPost() {
  const router = useRouter()
  const { id } = router.query
  const [post, setPost] = useState(null)
  const [saveState, setSaveState] = useState('idle') // idle|saving|saved|error
  const [toast, setToast] = useState(null)
  const initialHtmlRef = useRef('')
  const dirtyRef = useRef(false)
  const coverInputRef = useRef(null)

  // Load the post once.
  useEffect(() => {
    if (!id) return
    let alive = true
    fetch(`/api/posts/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Not found'))))
      .then((data) => {
        if (!alive) return
        const p = { ...EMPTY, ...data.post }
        p.slug = p.slug || slugify(p.title)
        initialHtmlRef.current = p.contentHtml || ''
        setPost(p)
      })
      .catch(() => setToast({ type: 'error', msg: 'Could not load this post.' }))
    return () => { alive = false }
  }, [id])

  const update = useCallback((patch) => {
    dirtyRef.current = true
    setPost((prev) => ({ ...prev, ...patch }))
  }, [])

  // Debounced autosave whenever the post changes after first load.
  const serialized = useMemo(() => (post ? JSON.stringify(stripForSave(post)) : ''), [post])
  useEffect(() => {
    if (!post || !dirtyRef.current) return
    setSaveState('saving')
    const t = setTimeout(() => save(post, { silent: true }), 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized])

  async function save(current, { silent } = {}) {
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stripForSave(current)),
      })
      if (!res.ok) throw new Error('Save failed')
      const data = await res.json()
      // Keep slug in sync if the server disambiguated it.
      setPost((prev) => (prev ? { ...prev, slug: data.post.slug } : prev))
      dirtyRef.current = false
      setSaveState('saved')
      if (!silent) setToast({ type: 'ok', msg: 'Saved' })
    } catch (e) {
      setSaveState('error')
      if (!silent) setToast({ type: 'error', msg: e.message })
    }
  }

  async function setStatus(status) {
    const next = { ...post, status }
    setPost(next)
    await save(next)
    setToast({ type: 'ok', msg: status === 'published' ? 'Published — live on the blog' : 'Moved to draft' })
  }

  async function onCover(file) {
    if (!file) return
    try {
      const dataUrl = await fileToDataUrl(file)
      const { url } = await uploadDataUrl(dataUrl, file.name)
      update({ coverImage: url })
    } catch (e) {
      setToast({ type: 'error', msg: 'Cover upload failed: ' + e.message })
    }
  }

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  if (!post) {
    return (
      <AdminShell crumb="Loading…">
        <p className="text-muted"><span className="spin" /> Loading editor…</p>
      </AdminShell>
    )
  }

  const seoTitleLen = (post.seoTitle || post.title).length
  const seoDescLen = (post.seoDescription || post.excerpt).length

  return (
    <AdminShell
      crumb={post.status === 'published' ? 'Editing (live)' : 'Editing draft'}
      actions={
        <div className="row gap-sm">
          <span className={`save-state ${saveState}`}>
            {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'All changes saved' : saveState === 'error' ? 'Save failed' : ''}
          </span>
          {post.status === 'published' ? (
            <button className="btn-ghost" onClick={() => setStatus('draft')}>Unpublish</button>
          ) : (
            <button className="btn-primary" onClick={() => setStatus('published')}>Publish</button>
          )}
        </div>
      }
    >
      <div className="editor-shell">
        {/* ---- Main column ---- */}
        <div className="editor-main">
          <input
            className="title-input"
            placeholder="Post title"
            value={post.title}
            onChange={(e) => {
              const title = e.target.value
              // Auto-track the slug only while it still mirrors the title.
              const auto = slugify(post.title)
              update({ title, slug: !post.slug || post.slug === auto ? slugify(title) : post.slug })
            }}
          />
          <textarea
            className="excerpt-input"
            placeholder="Write a one-line summary (used on cards, search results, and social shares)…"
            rows={2}
            value={post.excerpt}
            onChange={(e) => update({ excerpt: e.target.value })}
          />
          <RichEditor
            initialHTML={initialHtmlRef.current}
            onChange={(html, json) => update({ contentHtml: html, contentJson: json })}
          />
        </div>

        {/* ---- Side panel ---- */}
        <aside className="side-panel">
          <div className="panel">
            <h4>Cover image</h4>
            <div className="panel-body">
              <div className="cover-drop" onClick={() => !post.coverImage && coverInputRef.current?.click()}>
                {post.coverImage ? (
                  <>
                    <img src={post.coverImage} alt="" />
                    <button className="remove" onClick={(e) => { e.stopPropagation(); update({ coverImage: '' }) }}>Remove</button>
                  </>
                ) : (
                  <span>Click to upload<br />16:9 recommended</span>
                )}
              </div>
              <div className="field">
                <label>Cover caption / alt text</label>
                <input type="text" value={post.coverAlt} onChange={(e) => update({ coverAlt: e.target.value })} placeholder="Describe the image (accessibility + SEO)" />
              </div>
              <input ref={coverInputRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; onCover(f) }} />
            </div>
          </div>

          <div className="panel">
            <h4>Post settings</h4>
            <div className="panel-body">
              <div className="field">
                <label>Author</label>
                <input type="text" value={post.author} onChange={(e) => update({ author: e.target.value })} />
              </div>
              <div className="field">
                <label>Author title</label>
                <input type="text" value={post.authorTitle} onChange={(e) => update({ authorTitle: e.target.value })} placeholder="e.g. Head of Policy" />
              </div>
              <div className="field">
                <label>Tags <span className="hint">(comma-separated)</span></label>
                <input
                  type="text"
                  value={post.tags.join(', ')}
                  onChange={(e) => update({ tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                  placeholder="AI Governance, Compliance"
                />
              </div>
              <div className="toggle-row">
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Feature on homepage</label>
                <label className="switch">
                  <input type="checkbox" checked={post.featured} onChange={(e) => update({ featured: e.target.checked })} />
                  <span className="slider" />
                </label>
              </div>
            </div>
          </div>

          <div className="panel">
            <h4>SEO &amp; AI search</h4>
            <div className="panel-body">
              <div className="field">
                <label>URL slug</label>
                <input type="text" value={post.slug} onChange={(e) => update({ slug: slugify(e.target.value) })} />
                <span className="hint">/blog/{post.slug || 'your-slug'}</span>
              </div>
              <div className="field">
                <label>Meta title <span className="hint">(≤ 60 chars)</span></label>
                <input type="text" value={post.seoTitle} onChange={(e) => update({ seoTitle: e.target.value })} placeholder={post.title || 'Defaults to post title'} />
                <span className={`char-count ${seoTitleLen > 60 ? 'warn' : ''}`}>{seoTitleLen}/60</span>
              </div>
              <div className="field">
                <label>Meta description <span className="hint">(≤ 160 chars)</span></label>
                <textarea value={post.seoDescription} onChange={(e) => update({ seoDescription: e.target.value })} placeholder={post.excerpt || 'Defaults to the summary above'} />
                <span className={`char-count ${seoDescLen > 160 ? 'warn' : ''}`}>{seoDescLen}/160</span>
              </div>
              <div className="field">
                <label>Focus keywords <span className="hint">(comma-separated)</span></label>
                <input type="text" value={post.keywords.join(', ')} onChange={(e) => update({ keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean) })} />
              </div>
              <div className="field">
                <label>Canonical URL <span className="hint">(optional)</span></label>
                <input type="url" value={post.canonicalUrl} onChange={(e) => update({ canonicalUrl: e.target.value })} placeholder="Leave blank for default" />
              </div>
            </div>
          </div>

          <div className="panel">
            <h4>Danger zone</h4>
            <div className="panel-body">
              <button
                className="btn-ghost btn-danger"
                onClick={async () => {
                  if (!confirm(`Delete “${post.title}”? This cannot be undone.`)) return
                  await fetch(`/api/posts/${id}`, { method: 'DELETE' })
                  router.push('/admin')
                }}
              >
                Delete post
              </button>
            </div>
          </div>
        </aside>
      </div>

      {toast ? <div className={`toast ${toast.type === 'error' ? 'error' : ''}`}>{toast.msg}</div> : null}
    </AdminShell>
  )
}

export async function getServerSideProps(ctx) {
  const gate = requireAuth(ctx)
  if (gate) return gate
  return { props: {} }
}

// Only send the fields the API persists; drop derived/read-only ones.
function stripForSave(p) {
  return {
    title: p.title,
    excerpt: p.excerpt,
    contentHtml: p.contentHtml,
    contentJson: p.contentJson,
    author: p.author,
    authorTitle: p.authorTitle,
    tags: p.tags,
    coverImage: p.coverImage,
    coverAlt: p.coverAlt,
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    slug: p.slug,
    keywords: p.keywords,
    canonicalUrl: p.canonicalUrl,
    featured: p.featured,
    status: p.status,
  }
}
