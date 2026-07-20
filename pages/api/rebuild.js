// POST /api/rebuild → runs a production build, then an optional deploy command
// (env BLOG_DEPLOY_CMD). This is the "one-click deploy" for static hosts. On a
// running Node server, publishing already goes live via on-demand revalidation
// (see api/posts/[id].js) — this route is for shipping a fresh static build to a
// host such as Netlify/S3/Cloudflare Pages via your own deploy command.
import { exec } from 'child_process'
import { apiGuard } from '../../lib/auth'

function tail(s, n = 60) {
  const lines = String(s || '').split(/\r?\n/).filter(Boolean)
  return lines.slice(-n).join('\n')
}

export default function handler(req, res) {
  if (!apiGuard(req, res)) return
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const deployCmd = process.env.BLOG_DEPLOY_CMD
  const cmd = deployCmd ? `npm run build && ${deployCmd}` : 'npm run build'

  exec(cmd, { cwd: process.cwd(), timeout: 6 * 60 * 1000, maxBuffer: 20 * 1024 * 1024 }, (err, stdout, stderr) => {
    const log = tail(`${stdout || ''}\n${stderr || ''}`)
    if (err) {
      return res.status(500).json({ ok: false, error: err.killed ? 'Build timed out' : 'Build failed', log })
    }
    return res.status(200).json({ ok: true, deployed: !!deployCmd, log })
  })
}
