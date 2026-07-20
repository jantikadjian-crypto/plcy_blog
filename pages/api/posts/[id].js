// GET    /api/posts/:id  → full post (for the editor)
// PUT    /api/posts/:id  → update / publish
// DELETE /api/posts/:id  → remove
import { getPostById, savePost, deletePost, getAllPosts } from '../../../lib/posts'
import { slugify } from '../../../lib/slug'
import { apiGuard } from '../../../lib/auth'

export const config = {
  api: {
    // Post bodies carry rich HTML + optional inline media references; raise the limit.
    bodyParser: { sizeLimit: '12mb' },
  },
}

// Regenerate the static pages a post appears on, so a publish/edit goes live
// immediately on a running production server (no full rebuild). No-ops in dev.
async function revalidatePost(res, post) {
  const paths = ['/', '/tags', `/blog/${post.slug}`, ...post.tags.map((t) => `/tag/${slugify(t)}`)]
  await Promise.all(
    paths.map((p) => res.revalidate(p).catch(() => {}))
  )
}

export default async function handler(req, res) {
  if (!apiGuard(req, res)) return
  const { id } = req.query

  if (req.method === 'GET') {
    const post = getPostById(id, { includeDrafts: true })
    if (!post) return res.status(404).json({ error: 'Not found' })
    return res.status(200).json({ post })
  }

  if (req.method === 'PUT') {
    const existing = getPostById(id, { includeDrafts: true })
    if (!existing) return res.status(404).json({ error: 'Not found' })
    const body = req.body || {}
    const now = new Date().toISOString()

    // Keep the on-disk id/slug stable unless the author explicitly changes the slug.
    const nextSlug = body.slug ? slugify(body.slug) : existing.slug

    // Enforce slug uniqueness across other posts.
    const clash = getAllPosts({ includeDrafts: true }).some(
      (p) => p.id !== existing.id && p.slug === nextSlug
    )
    const slug = clash ? `${nextSlug}-${existing.id.slice(-4)}` : nextSlug

    const wasPublished = existing.status === 'published'
    const nowPublished = body.status === 'published'

    const post = savePost({
      ...existing,
      ...body,
      id: existing.id,
      slug,
      updatedAt: now,
      // Stamp publishedAt the first time it goes live; keep it stable afterwards.
      publishedAt:
        nowPublished && !existing.publishedAt ? now : existing.publishedAt || (nowPublished ? now : ''),
    })
    // Push the change live if a production server is running. Cover the old slug
    // too, in case it changed.
    await revalidatePost(res, post)
    if (existing.slug !== post.slug) await res.revalidate(`/blog/${existing.slug}`).catch(() => {})
    if (wasPublished !== nowPublished) await res.revalidate('/').catch(() => {})
    return res.status(200).json({ post })
  }

  if (req.method === 'DELETE') {
    const existing = getPostById(id, { includeDrafts: true })
    const ok = deletePost(id)
    if (!ok) return res.status(404).json({ error: 'Not found' })
    if (existing) await revalidatePost(res, existing)
    return res.status(200).json({ ok: true })
  }

  res.setHeader('Allow', 'GET, PUT, DELETE')
  return res.status(405).json({ error: 'Method not allowed' })
}
