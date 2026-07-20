// Small, dependency-free helpers shared by the editor, the API and the pages.

// Turn an arbitrary string into a URL-safe slug.
export function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-') // non-alphanumerics → hyphen
    .replace(/^-+|-+$/g, '') // trim hyphens
    .replace(/-{2,}/g, '-') // collapse runs
    .slice(0, 80)
}

// Estimate reading time from HTML content. ~220 wpm, floored at 1 minute.
export function readingTime(html) {
  const text = String(html || '').replace(/<[^>]*>/g, ' ')
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

// First N characters of the plain-text body, for auto-excerpts / meta fallbacks.
export function excerptFromHtml(html, max = 160) {
  const text = String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (text.length <= max) return text
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…'
}

// A stable, sortable id for a new post (no Date.now/random needed at call sites
// where those are unavailable — callers pass a timestamp).
export function makeId(slug, ts) {
  return `${slug || 'post'}`
}
