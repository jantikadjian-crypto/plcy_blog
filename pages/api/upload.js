// POST /api/upload → save a base64 data-URL (image or video) into public/uploads
// and return its public path. Base64 keeps the pipeline dependency-free (no
// multipart parser); the editor reads the picked file as a data URL and posts it.
import fs from 'fs'
import path from 'path'
import { slugify } from '../../lib/slug'
import { apiGuard } from '../../lib/auth'

export const config = {
  api: {
    bodyParser: { sizeLimit: '64mb' }, // videos can be large
  },
}

const EXT_BY_MIME = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/ogg': 'ogv',
  'video/quicktime': 'mov',
}

export default function handler(req, res) {
  if (!apiGuard(req, res)) return
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { dataUrl, filename } = req.body || {}
    if (!dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Missing dataUrl' })
    }
    const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/)
    if (!match) return res.status(400).json({ error: 'Invalid data URL' })

    const mime = match[1]
    const ext = EXT_BY_MIME[mime]
    if (!ext) return res.status(415).json({ error: `Unsupported type: ${mime}` })

    const buffer = Buffer.from(match[2], 'base64')
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

    const base = slugify((filename || 'media').replace(/\.[^.]+$/, '')) || 'media'
    // Content-hash-ish unique suffix without Date.now/random: use byte length + a
    // short digest of the first bytes so re-uploads of the same file are stable.
    const sig = buffer.length.toString(36) + '-' + hash(buffer).toString(36)
    const name = `${base}-${sig}.${ext}`
    fs.writeFileSync(path.join(uploadsDir, name), buffer)

    return res.status(201).json({ url: `/uploads/${name}`, kind: mime.startsWith('video') ? 'video' : 'image' })
  } catch (err) {
    return res.status(500).json({ error: String(err && err.message ? err.message : err) })
  }
}

// Tiny deterministic FNV-1a over the first 4KB — enough to disambiguate files.
function hash(buf) {
  let h = 0x811c9dc5
  const n = Math.min(buf.length, 4096)
  for (let i = 0; i < n; i++) {
    h ^= buf[i]
    h = (h * 0x01000193) >>> 0
  }
  return h >>> 0
}
