// Client-side search engine, shared by the header box and the /search page so
// both rank identically. It operates on a small index fetched from
// /api/search-index (built live from the published posts — never stale). No fs
// or server imports here: this module is safe in the browser.

export function tokenize(q) {
  return String(q || '').toLowerCase().match(/[a-z0-9]+/g) || []
}

let _cache = null
export async function loadIndex() {
  if (_cache) return _cache
  const res = await fetch('/api/search-index')
  const data = await res.json()
  _cache = data.docs || []
  return _cache
}

function countOccurrences(haystack, needle) {
  let n = 0
  let i = 0
  while ((i = haystack.indexOf(needle, i)) >= 0) {
    n++
    i += needle.length
  }
  return n
}

// Rank a query against the index. Field weights: title ≫ tags > author > excerpt
// > body, with a bonus when every term is matched (AND-ish relevance).
export function search(docs, query, { limit = 20 } = {}) {
  const terms = [...new Set(tokenize(query))]
  if (!terms.length) return []
  const out = []
  for (const d of docs) {
    const hay = {
      title: (d.title || '').toLowerCase(),
      tags: (d.tags || []).join(' ').toLowerCase(),
      author: (d.author || '').toLowerCase(),
      excerpt: (d.excerpt || '').toLowerCase(),
      body: (d.body || '').toLowerCase(),
    }
    let score = 0
    let matched = 0
    for (const t of terms) {
      let hit = false
      if (hay.title.includes(t)) { score += hay.title.startsWith(t) ? 14 : 9; hit = true }
      if (hay.tags.includes(t)) { score += 6; hit = true }
      if (hay.author.includes(t)) { score += 4; hit = true }
      if (hay.excerpt.includes(t)) { score += 3; hit = true }
      const c = countOccurrences(hay.body, t)
      if (c > 0) { score += 2 + Math.min(4, c); hit = true }
      if (hit) matched++
    }
    if (!matched) continue
    if (matched === terms.length) score += 6
    out.push({ doc: d, score, snippet: snippet(d.body || d.excerpt || '', terms) })
  }
  out.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title))
  return out.slice(0, limit)
}

// A short window of body text centered on the first matched term.
export function snippet(text, terms, radius = 18) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  if (!words.length) return ''
  const lower = words.map((w) => w.toLowerCase())
  let idx = -1
  outer: for (let i = 0; i < lower.length; i++) {
    for (const t of terms) {
      if (lower[i].includes(t)) { idx = i; break outer }
    }
  }
  if (idx < 0) {
    return words.slice(0, radius * 2).join(' ') + (words.length > radius * 2 ? '…' : '')
  }
  const start = Math.max(0, idx - radius)
  const end = Math.min(words.length, idx + radius)
  return (start > 0 ? '… ' : '') + words.slice(start, end).join(' ') + (end < words.length ? ' …' : '')
}

// Split text into [chunk, isHit] pairs for <mark> highlighting.
export function highlight(text, terms) {
  const t = [...new Set((terms || []).filter(Boolean))]
  if (!t.length) return [[text, false]]
  const esc = t
    .map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length)
  const re = new RegExp('(' + esc.join('|') + ')', 'ig')
  const parts = []
  let last = 0
  let m
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push([text.slice(last, m.index), false])
    parts.push([m[0], true])
    last = m.index + m[0].length
    if (m.index === re.lastIndex) re.lastIndex++
  }
  if (last < text.length) parts.push([text.slice(last), false])
  return parts
}
