import { useState } from 'react'

// One-click "Rebuild & deploy": runs a production build (and an optional deploy
// command set via BLOG_DEPLOY_CMD) so the static site reflects the latest posts.
export default function RebuildButton() {
  const [open, setOpen] = useState(false)
  const [state, setState] = useState('idle') // idle|running|done|error
  const [result, setResult] = useState(null)

  async function run() {
    setState('running')
    setResult(null)
    try {
      const res = await fetch('/api/rebuild', { method: 'POST' })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error(data.error || 'Build failed')
      setState('done')
      setResult(data)
    } catch (e) {
      setState('error')
      setResult({ error: e.message })
    }
  }

  return (
    <>
      <button className="btn-ghost" onClick={() => { setOpen(true); setState('idle'); setResult(null) }}>
        ⟳ Rebuild &amp; deploy
      </button>

      {open ? (
        <div className="modal-backdrop" onClick={() => state !== 'running' && setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Rebuild &amp; deploy</h3>
            <p className="muted">
              Publishing a post already updates the live site instantly on a running server.
              Use this to generate a fresh <strong>static</strong> build (and run your deploy
              command, if <code>BLOG_DEPLOY_CMD</code> is set) for static hosts.
            </p>

            {state === 'running' ? (
              <p style={{ marginTop: '1rem' }}><span className="spin" /> Building… this can take up to a minute.</p>
            ) : null}

            {state === 'done' ? (
              <p style={{ marginTop: '1rem', color: '#157347', fontWeight: 600 }}>
                ✓ {result?.deployed ? 'Built and deployed.' : 'Build complete.'}
              </p>
            ) : null}

            {state === 'error' ? (
              <p style={{ marginTop: '1rem', color: '#b91c1c', fontWeight: 600 }}>✕ {result?.error}</p>
            ) : null}

            {result?.log ? <pre className="deploy-log">{result.log}</pre> : null}

            <div className="modal-actions">
              <button className="btn-ghost" disabled={state === 'running'} onClick={() => setOpen(false)}>
                {state === 'done' || state === 'error' ? 'Close' : 'Cancel'}
              </button>
              <button className="btn-primary" disabled={state === 'running'} onClick={run}>
                {state === 'running' ? <span className="spin" /> : state === 'done' ? 'Run again' : 'Start build'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
