import Link from 'next/link'
import Head from 'next/head'
import { useRouter } from 'next/router'

// Chrome for the /admin studio. Kept deliberately distinct from the public
// Layout so the writing environment reads as a tool, not the published site.
export default function AdminShell({ children, crumb, actions }) {
  const router = useRouter()
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.replace('/admin/login')
  }
  return (
    <>
      <Head>
        <title>Writing Studio · PLCY Blog</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <header className="admin-header">
        <div className="admin-wrap admin-header-inner" style={{ paddingTop: 0, paddingBottom: 0 }}>
          <Link href="/admin" className="brand" aria-label="Studio home">
            <img src="/plcy-logo.png" alt="PLCY" style={{ height: 22 }} />
            <span className="brand-word">Studio</span>
          </Link>
          {crumb ? <span className="admin-crumb">/ {crumb}</span> : null}
          <span className="spacer" />
          <a href="/" target="_blank" rel="noreferrer" className="admin-crumb" style={{ marginRight: '0.5rem' }}>
            View site ↗
          </a>
          <button onClick={logout} className="admin-crumb" style={{ background: 'none', border: 0, cursor: 'pointer', marginRight: '0.5rem' }}>
            Sign out
          </button>
          {actions}
        </div>
      </header>
      <div className="admin-wrap">{children}</div>
    </>
  )
}
