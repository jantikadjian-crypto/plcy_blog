import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import { loadIndex, search, tokenize, highlight } from '../lib/search'

const MAX_PREVIEW = 5

function Marked({ text, terms }) {
  return (
    <>
      {highlight(text, terms).map(([chunk, hit], i) =>
        hit ? <mark key={i} className="hit">{chunk}</mark> : <span key={i}>{chunk}</span>
      )}
    </>
  )
}

// The blog header search box: previews the top hits inline, hands off to the
// full /search page on Enter / "See all". Shares lib/search with that page so
// ranking is identical. Index is fetched from /api/search-index on first focus.
export default function HeaderSearch() {
  const router = useRouter()
  const [docs, setDocs] = useState(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [picked, setPicked] = useState(false)
  const wrapRef = useRef(null)
  const inputRef = useRef(null)

  function ensureIndex() {
    if (docs === null) loadIndex().then(setDocs)
  }

  const results = useMemo(() => (docs ? search(docs, query, { limit: MAX_PREVIEW }) : []), [docs, query])
  const terms = useMemo(() => tokenize(query), [query])
  const total = useMemo(
    () => (docs && query.trim() ? search(docs, query, { limit: 200 }).length : 0),
    [docs, query]
  )

  useEffect(() => {
    setActive(0)
    setPicked(false)
  }, [query])

  useEffect(() => {
    function onDown(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  // Cmd/Ctrl-K focuses the box.
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        ensureIndex()
        inputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  function go(route) {
    setOpen(false)
    setQuery('')
    inputRef.current?.blur()
    router.push(route)
  }

  function seeAll() {
    if (!query.trim()) return
    go(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setPicked(true)
      setActive((i) => Math.min(i + 1, results.length - 1))
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setPicked(true)
      setActive((i) => Math.max(i - 1, 0))
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      if (open && picked && results[active]) go(results[active].doc.route)
      else seeAll()
    }
  }

  const showPanel = open && query.trim().length > 0

  return (
    <div ref={wrapRef} className="hsearch">
      <svg className="hsearch-icon" viewBox="0 0 20 20" aria-hidden="true" width="16" height="16">
        <path d="M9 3a6 6 0 104.47 10.03l3.25 3.25 1.06-1.06-3.25-3.25A6 6 0 009 3zm0 1.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9z" fill="currentColor" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        className="hsearch-input"
        value={query}
        placeholder="Search the blog…"
        aria-label="Search the blog"
        autoComplete="off"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls="hsearch-list"
        onFocus={() => { ensureIndex(); setOpen(true) }}
        onChange={(e) => { ensureIndex(); setQuery(e.target.value); setOpen(true) }}
        onKeyDown={onKeyDown}
      />
      <kbd className="hsearch-kbd" aria-hidden="true">⌘K</kbd>

      {showPanel && (
        <div className="hsearch-panel" id="hsearch-list" role="listbox">
          {docs === null ? (
            <div className="hsearch-empty">Loading…</div>
          ) : results.length === 0 ? (
            <div className="hsearch-empty">No results for “{query}”.</div>
          ) : (
            results.map(({ doc, snippet }, i) => (
              <button
                key={doc.route}
                type="button"
                role="option"
                aria-selected={i === active}
                className={`hsearch-item ${i === active ? 'is-active' : ''}`}
                onMouseEnter={() => { setActive(i); setPicked(true) }}
                onClick={() => go(doc.route)}
              >
                <span className="hsearch-title">
                  <Marked text={doc.title} terms={terms} />
                  {doc.section && <span className="hsearch-section">{doc.section}</span>}
                </span>
                <span className="hsearch-snippet">
                  <Marked text={snippet} terms={terms} />
                </span>
              </button>
            ))
          )}
          {docs !== null && total > 0 && (
            <button type="button" className="hsearch-all" onClick={seeAll}>
              See all {total} result{total === 1 ? '' : 's'} →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
