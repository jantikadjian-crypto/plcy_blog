// GET  /api/posts        → list all posts (incl. drafts) for the studio
// POST /api/posts        → create a new post
import { getAllPosts, savePost } from '../../../lib/posts'
import { slugify } from '../../../lib/slug'
import { apiGuard } from '../../../lib/auth'

export default function handler(req, res) {
  if (!apiGuard(req, res)) return

  if (req.method === 'GET') {
    const posts = getAllPosts({ includeDrafts: true }).map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      status: p.status,
      excerpt: p.excerpt,
      coverImage: p.coverImage,
      author: p.author,
      tags: p.tags,
      readingTime: p.readingTime,
      featured: p.featured,
      updatedAt: p.updatedAt,
      publishedAt: p.publishedAt,
    }))
    return res.status(200).json({ posts })
  }

  if (req.method === 'POST') {
    const body = req.body || {}
    const now = new Date().toISOString()
    const slug = slugify(body.slug || body.title || 'untitled-post')
    const post = savePost({
      id: slug,
      slug,
      title: body.title || 'Untitled post',
      status: 'draft',
      contentHtml: body.contentHtml || '',
      contentJson: body.contentJson || null,
      author: body.author || 'PLCY Team',
      tags: body.tags || [],
      createdAt: now,
      updatedAt: now,
    })
    return res.status(201).json({ post })
  }

  res.setHeader('Allow', 'GET, POST')
  return res.status(405).json({ error: 'Method not allowed' })
}
