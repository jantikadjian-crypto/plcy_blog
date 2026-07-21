# PLCY Blog

A dedicated, SEO- and AI-search-friendly blog for PLCY, with an in-browser
writing studio for creating and publishing rich posts (images, video, beautiful
layout). Sibling to `plcy_docs_portal`, sharing its brand and design language.

## Quick start

**Easiest (Windows):** double-click **`start-blog.cmd`** — it installs
dependencies on first run, starts the server, and opens your browser. Close the
window to stop it.

**Or from a terminal:**

```bash
npm install
npm run dev
```

Then open:

- **Public blog** → http://localhost:3001
- **Writing studio** → http://localhost:3001/admin  (password: `plcy-admin`)

Click **New post**, write, drop in images and video, fill the SEO panel, and hit
**Publish**. Posts are saved as JSON under `content/posts/`.

## Features

- **In-browser WYSIWYG editor** (TipTap): headings, bold/italic/underline, lists,
  quotes, code blocks, links, image upload, and video (YouTube/Vimeo/Loom embeds
  or uploaded `.mp4`/`.webm`). Autosaves as you type.
- **Per-post SEO controls**: meta title/description, slug, focus keywords,
  canonical URL, social/cover image, reading time.
- **AI-search ready**: `BlogPosting` JSON-LD, Open Graph & Twitter cards,
  `sitemap.xml`, `rss.xml`, `robots.txt` (welcomes GPTBot/PerplexityBot/ClaudeBot),
  and an `llms.txt` index.
- **Beautiful, responsive reading layout** in PLCY's brand system, light mode.

## Signing in to the studio

The `/admin` studio is password-gated. Set the password before exposing it:

```bash
# .env.local
BLOG_ADMIN_PASSWORD=your-strong-password
```

Without it, the studio still works with the default password **`plcy-admin`**
(a warning is shown on the sign-in page). The gate protects both the studio
pages and every content/upload API route; sessions are a signed, httpOnly,
30-day cookie.

## Publishing & deploying

- **On a running server** (`next start` or any Node host like Vercel): hitting
  **Publish** goes live **instantly** — the affected pages are revalidated
  on-demand (ISR). No rebuild needed.
- **For static hosts**: click **Rebuild & deploy** in the studio (top-right). It
  runs `npm run build`, then your deploy command if `BLOG_DEPLOY_CMD` is set:

  ```bash
  # .env.local — examples
  BLOG_DEPLOY_CMD=netlify deploy --prod --dir=.next
  # or: BLOG_DEPLOY_CMD=npx vercel deploy --prod
  # or an rsync/scp of the build output to your host
  ```

## Deploy to Vercel (public site, author-locally model)

The public blog runs great on Vercel. You author posts **locally**, commit, and
push — Vercel rebuilds automatically. (The `/admin` studio writes to the
filesystem, which is read-only on serverless, so saving happens locally, not on
the deployed site.)

1. Push this repo to GitHub (done: `jantikadjian-crypto/plcy_blog`).
2. On [vercel.com](https://vercel.com): **Add New → Project → Import** the repo.
   Vercel auto-detects Next.js — no build config needed.
3. Set **Environment Variables** (Project → Settings → Environment Variables):
   - `BLOG_ADMIN_PASSWORD` — studio password.
   - `NEXT_PUBLIC_SITE_URL` — your production URL. After the first deploy, set it
     to the assigned `*.vercel.app` URL (or a custom domain) and redeploy so
     canonical/OG/sitemap URLs are correct.
4. **Deploy.** To publish new posts: write locally (`npm run dev` → `/admin`),
   commit the changed files in `content/posts/` (and any `public/uploads/`), and
   push — Vercel rebuilds and the post goes live.

> `next.config.mjs` uses `outputFileTracingIncludes` to ship `content/posts` with
> the serverless functions, so search and the read APIs work in production.

## Configuration

Edit `lib/site.js` for the site name, tagline, socials, and public URL. In
production set `NEXT_PUBLIC_SITE_URL` so canonical/OG URLs and the sitemap are
absolute.

| Env var | Purpose |
| --- | --- |
| `BLOG_ADMIN_PASSWORD` | Studio sign-in password (default `plcy-admin`). |
| `NEXT_PUBLIC_SITE_URL` | Public origin for canonical/OG URLs, sitemap, RSS. |
| `BLOG_DEPLOY_CMD` | Optional shell command run after build by **Rebuild & deploy**. |
