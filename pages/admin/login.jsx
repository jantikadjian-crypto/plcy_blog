import { useState } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import { isAuthed, usingDefaultPassword } from '../../lib/auth'

export default function Login({ defaultPassword }) {
  const router = useRouter()
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || 'Sign in failed')
      }
      const next = typeof router.query.next === 'string' ? router.query.next : '/admin'
      router.replace(next)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      <Head>
        <title>Sign in · PLCY Blog Studio</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="login-wrap">
        <form className="login-card" onSubmit={submit}>
          <div className="brand" style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
            <img src="/plcy-logo.png" alt="PLCY" style={{ height: 26 }} />
            <span className="brand-word" style={{ color: 'var(--plcy-blue)' }}>Studio</span>
          </div>
          <h1>Sign in</h1>
          <p className="text-muted">Enter the studio password to manage the blog.</p>
          <div className="field" style={{ marginTop: '1rem' }}>
            <label htmlFor="pw">Password</label>
            <input
              id="pw"
              type="password"
              autoFocus
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          {error ? <div className="login-error">{error}</div> : null}
          <button className="btn-primary" style={{ width: '100%', marginTop: '0.75rem', justifyContent: 'center' }} disabled={busy}>
            {busy ? <span className="spin" /> : 'Sign in'}
          </button>
          {defaultPassword ? (
            <p className="login-hint">
              No <code>BLOG_ADMIN_PASSWORD</code> is set — the default is <code>plcy-admin</code>.
              Set one before exposing the studio.
            </p>
          ) : null}
          <p className="login-hint">
            <Link href="/">← Back to the blog</Link>
          </p>
        </form>
      </div>
    </>
  )
}

export async function getServerSideProps(ctx) {
  // Already signed in → go straight to the studio (or the requested page).
  if (isAuthed(ctx.req)) {
    const next = typeof ctx.query.next === 'string' ? ctx.query.next : '/admin'
    return { redirect: { destination: next, permanent: false } }
  }
  return { props: { defaultPassword: usingDefaultPassword() } }
}
