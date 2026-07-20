import Link from 'next/link'
import { SITE } from '../lib/site'
import HeaderSearch from './HeaderSearch'

// Public site chrome: brand header + footer, matching the docs portal's look
// (PLCY shield logo, blue accent, light theme). "Docs" there → "Blog" here.
export default function Layout({ children }) {
  return (
    <>
      <header className="site-header">
        <div className="container site-header-inner">
          <Link href="/" className="brand" aria-label={`${SITE.name} home`}>
            <img src="/plcy-logo.png" alt="PLCY" />
            <span className="brand-word">Blog</span>
          </Link>
          <HeaderSearch />
          <nav className="nav">
            <Link href="/" className="nav-link-lg">Latest</Link>
            <Link href="/tags" className="nav-link-lg">Topics</Link>
            <a href="https://plcy.app" target="_blank" rel="noreferrer" className="nav-link-lg">Product</a>
            <Link href="/admin" className="btn-primary">Write</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="container site-footer-inner">
          <div className="brand">
            <img src="/plcy-logo.png" alt="PLCY" style={{ height: 22 }} />
            <span className="muted">© {new Date().getFullYear()} {SITE.organization} · Blog</span>
          </div>
          <div className="foot-links">
            <Link href="/">Latest</Link>
            <Link href="/tags">Topics</Link>
            <a href="/rss.xml">RSS</a>
            <a href="/sitemap.xml">Sitemap</a>
            <a href="https://plcy.app" target="_blank" rel="noreferrer">plcy.app</a>
          </div>
        </div>
      </footer>
    </>
  )
}
