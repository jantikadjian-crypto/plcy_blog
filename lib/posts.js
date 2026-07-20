// Server-side post store. Each post is a single JSON file under content/posts/.
// This mirrors the docs portal's file-based, git-trackable content model, but the
// files are written by the in-browser editor through the /api/posts routes rather
// than by hand.
//
// NOTE: this module touches the filesystem and must only be imported from server
// contexts (API routes, getStaticProps/getServerSideProps) — never from client
// components.

import fs from 'fs'
import path from 'path'
import { readingTime, excerptFromHtml, slugify } from './slug'

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

function ensureDir() {
  if (!fs.existsSync(POSTS_DIR)) fs.mkdirSync(POSTS_DIR, { recursive: true })
}

// Normalise a raw stored object into the shape the app relies on, filling
// derived/back-compat fields so pages never crash on partial data.
export function normalizePost(raw) {
  const html = raw.contentHtml || ''
  const slug = raw.slug || slugify(raw.title || raw.id || 'post')
  return {
    id: raw.id || slug,
    slug,
    title: raw.title || 'Untitled',
    status: raw.status === 'published' ? 'published' : 'draft',
    excerpt: raw.excerpt || excerptFromHtml(html),
    coverImage: raw.coverImage || '',
    coverAlt: raw.coverAlt || '',
    author: raw.author || 'PLCY Team',
    authorTitle: raw.authorTitle || '',
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    category: raw.category || (Array.isArray(raw.tags) && raw.tags[0]) || 'General',
    contentHtml: html,
    contentJson: raw.contentJson || null,
    readingTime: readingTime(html),
    // SEO
    seoTitle: raw.seoTitle || '',
    seoDescription: raw.seoDescription || raw.excerpt || excerptFromHtml(html),
    seoImage: raw.seoImage || raw.coverImage || '',
    keywords: Array.isArray(raw.keywords) ? raw.keywords : [],
    canonicalUrl: raw.canonicalUrl || '',
    // Timestamps (ISO strings). publishedAt is only set once a post actually goes
    // live — never defaulted from createdAt — so the first publish stamps a real
    // date and drafts carry none.
    createdAt: raw.createdAt || raw.publishedAt || '',
    updatedAt: raw.updatedAt || raw.createdAt || '',
    publishedAt: raw.publishedAt || '',
    featured: !!raw.featured,
  }
}

function filePathFor(id) {
  const safe = String(id).replace(/[^a-z0-9-_]/gi, '')
  return path.join(POSTS_DIR, `${safe}.json`)
}

export function getAllPosts({ includeDrafts = false } = {}) {
  ensureDir()
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.json'))
  const posts = files.map((f) => {
    const raw = JSON.parse(fs.readFileSync(path.join(POSTS_DIR, f), 'utf8'))
    return normalizePost(raw)
  })
  const filtered = includeDrafts ? posts : posts.filter((p) => p.status === 'published')
  // Newest first by published/created date, falling back to title.
  return filtered.sort((a, b) => {
    const da = a.publishedAt || a.createdAt || ''
    const db = b.publishedAt || b.createdAt || ''
    if (da && db) return db.localeCompare(da)
    if (db) return 1
    if (da) return -1
    return a.title.localeCompare(b.title)
  })
}

export function getPostBySlug(slug, { includeDrafts = true } = {}) {
  const all = getAllPosts({ includeDrafts })
  return all.find((p) => p.slug === slug) || null
}

export function getPostById(id, { includeDrafts = true } = {}) {
  ensureDir()
  const fp = filePathFor(id)
  if (!fs.existsSync(fp)) return null
  const raw = JSON.parse(fs.readFileSync(fp, 'utf8'))
  const post = normalizePost(raw)
  if (!includeDrafts && post.status !== 'published') return null
  return post
}

export function savePost(data) {
  ensureDir()
  const id = data.id || slugify(data.title || 'post')
  const existing = fs.existsSync(filePathFor(id))
    ? JSON.parse(fs.readFileSync(filePathFor(id), 'utf8'))
    : {}
  const merged = { ...existing, ...data, id }
  const normalized = normalizePost(merged)
  // Persist the normalized record (keeps derived fields consistent on disk).
  fs.writeFileSync(filePathFor(id), JSON.stringify(normalized, null, 2), 'utf8')
  return normalized
}

export function deletePost(id) {
  const fp = filePathFor(id)
  if (fs.existsSync(fp)) {
    fs.unlinkSync(fp)
    return true
  }
  return false
}

// All distinct tags across published posts, with counts.
export function getAllTags() {
  const posts = getAllPosts()
  const counts = {}
  for (const p of posts) {
    for (const t of p.tags) counts[t] = (counts[t] || 0) + 1
  }
  return Object.entries(counts)
    .map(([tag, count]) => ({ tag, slug: slugify(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

export function getPostsByTagSlug(tagSlug) {
  return getAllPosts().filter((p) => p.tags.some((t) => slugify(t) === tagSlug))
}
