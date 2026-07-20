import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import Layout from '../components/Layout'
import Seo from '../components/Seo'
import { buildListingSeo } from '../lib/seo'
import { loadIndex, search, tokenize, highlight } from '../lib/search'
import { formatDateShort } from '../lib/format'

function Marked({ text, terms }) {
  return (
    <>
      {highlight(text, terms).map(([chunk, hit], i) =>
        hit ? <mark key={i} className="hit">{chunk}</mark> : <span key={i}>{chunk}</span>
      )}
    </>
  )
}

export default function SearchPage() {
  const [docs, setDocs] = useState(null)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  // On mount: seed the query straight from the URL (no dependency on router-ready
  // timing), load the index, and focus the box.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q') || ''
    setQuery(q)
    loadIndex().then(setDocs)
    inputRef.current?.focus()
  }, [])

  // Reflect the query back into the URL (debounced) so results are shareable and
  // the back button works — without a navigation/reload.
  useEffect(() => {
    const current = new URLSearchParams(window.location.search).get('q') || ''
    if (query === current) return
    const t = setTimeout(() => {
      const url = query ? `/search?q=${encodeURIComponent(query)}` : '/search'
      window.history.replaceState(window.history.state, '', url)
    }, 300)
    return () => clearTimeout(t)
  }, [query])

  const terms = useMemo(() => tokenize(query), [query])
  const results = useMemo(() => (docs ? search(docs, query, { limit: 50 }) : []), [docs, query])
  const seo = buildListingSeo({ title: query ? `Search: ${query}` : 'Search', description: 'Search the PLCY blog.', path: '/search' })

  return (
    <Layout>
      <Seo seo={seo} />
      <section className="tag-hero">
        <div className="container">
          <span className="eyebrow">Search</span>
          <h1 style={{ fontSize: '2rem', letterSpacing: '-0.02em', margin: '0.5rem 0 1rem' }}>Search the blog</h1>
          <div className="search-box">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M9 3a6 6 0 104.47 10.03l3.25 3.25 1.06-1.06-3.25-3.25A6 6 0 009 3zm0 1.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9z" fill="currentColor" /></svg>
            <input
              ref={inputRef}
              type="search"
              className="search-input"
              value={query}
              placeholder="Search posts by title, topic, author, or text…"
              aria-label="Search the blog"
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {query.trim() ? (
            <p className="search-count">
              {docs === null ? 'Searching…' : `${results.length} result${results.length === 1 ? '' : 's'} for “${query}”`}
            </p>
          ) : (
            <p className="search-count">Start typing to search every published post.</p>
          )}
        </div>
      </section>

      <div className="container">
        {query.trim() && docs !== null && results.length === 0 ? (
          <div className="empty" style={{ marginTop: '2rem' }}>
            <h3>No matches</h3>
            <p>Try a different term, or <Link href="/">browse the latest posts</Link>.</p>
          </div>
        ) : (
          <ul className="results">
            {results.map(({ doc, snippet }) => (
              <li className="result" key={doc.route}>
                <div className="result-head">
                  <Link href={doc.route} className="result-title">
                    <Marked text={doc.title} terms={terms} />
                  </Link>
                  {doc.section ? <span className="result-section">{doc.section}</span> : null}
                </div>
                <div className="result-meta">
                  {doc.author}
                  {doc.publishedAt ? <> · {formatDateShort(doc.publishedAt)}</> : null}
                  {doc.readingTime ? <> · {doc.readingTime} min read</> : null}
                </div>
                <p className="result-snippet"><Marked text={snippet} terms={terms} /></p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  )
}
