// Lightweight single-admin auth for the /admin studio. Server-only (uses Node
// crypto + fs-free). A password (env BLOG_ADMIN_PASSWORD) is exchanged at
// /api/auth/login for a signed, expiring, httpOnly cookie. Both the studio pages
// (via getServerSideProps) and the mutating API routes verify that cookie.
//
// This is a pragmatic gate for a single author, not a multi-user identity system.
import crypto from 'crypto'

export const AUTH_COOKIE = 'plcy_blog_auth'
const MAX_AGE_SEC = 60 * 60 * 24 * 30 // 30 days

// The default is deliberately weak so the studio works on first run; set
// BLOG_ADMIN_PASSWORD before exposing the studio beyond localhost.
export const DEFAULT_PASSWORD = 'plcy-admin'
export function usingDefaultPassword() {
  return !process.env.BLOG_ADMIN_PASSWORD
}
function password() {
  return process.env.BLOG_ADMIN_PASSWORD || DEFAULT_PASSWORD
}
function secret() {
  return crypto.createHash('sha256').update('plcy-blog::' + password()).digest()
}
function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex')
}

export function makeToken() {
  const ts = String(Date.now())
  return `${ts}.${sign(ts)}`
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string') return false
  const dot = token.indexOf('.')
  if (dot < 0) return false
  const ts = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = sign(ts)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  if (!crypto.timingSafeEqual(a, b)) return false
  const age = Date.now() - Number(ts)
  return Number.isFinite(age) && age >= 0 && age <= MAX_AGE_SEC * 1000
}

export function checkPassword(pw) {
  const a = Buffer.from(String(pw == null ? '' : pw))
  const b = Buffer.from(password())
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function parseCookies(header = '') {
  const out = {}
  for (const part of String(header).split(';')) {
    const i = part.indexOf('=')
    if (i < 0) continue
    const k = part.slice(0, i).trim()
    if (!k) continue
    out[k] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

export function isAuthed(req) {
  const cookies = parseCookies(req.headers.cookie || '')
  return verifyToken(cookies[AUTH_COOKIE])
}

export function setAuthCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${AUTH_COOKIE}=${makeToken()}; HttpOnly; Path=/; Max-Age=${MAX_AGE_SEC}; SameSite=Lax`
  )
}

export function clearAuthCookie(res) {
  res.setHeader('Set-Cookie', `${AUTH_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax`)
}

// For getServerSideProps: returns a redirect object if unauthenticated, else null.
export function requireAuth(ctx) {
  if (isAuthed(ctx.req)) return null
  const next = encodeURIComponent(ctx.resolvedUrl || '/admin')
  return { redirect: { destination: `/admin/login?next=${next}`, permanent: false } }
}

// For API routes: returns true if authed, else writes 401 and returns false.
export function apiGuard(req, res) {
  if (isAuthed(req)) return true
  res.status(401).json({ error: 'Unauthorized' })
  return false
}
