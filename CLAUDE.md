# PLCY Blog

Dedicated, SEO- and AI-search-friendly blog for PLCY (AI Governance & Policy
Enforcement). Sibling to `plcy_docs_portal` and sharing its design language —
PLCY blue (`#1f6fd0`), the shield brand mark, light mode only — but built as a
**custom Next.js app** (not Nextra) so it can ship an in-browser writing studio
with rich media.

Stack: **Next.js 13 (pages router) · React 18 · TipTap 2** WYSIWYG editor.
No database — posts are JSON files on disk, written by the studio through API
routes. This mirrors the docs portal's file-based, git-trackable content model.

Runs on **port 3001** so it can run alongside the docs portal (port 3000).

---

## Two halves

### 1. Public blog (SEO / AI-search optimized)
- `pages/index.jsx` — home: hero, featured post, latest grid, topic cloud.
- `pages/blog/[slug].jsx` — the article reading layout + `BlogPosting` JSON-LD.
- `pages/tag/[tag].jsx`, `pages/tags.jsx` — topic pages.
- `pages/sitemap.xml.js`, `pages/rss.xml.js`, `pages/robots.txt.js`,
  `pages/llms.txt.js` — discovery surfaces for search engines and AI crawlers.
- `components/Seo.jsx` — the full meta/OG/Twitter/JSON-LD head.
- `lib/seo.js` — builds the metadata + schema.org structured data.
- `lib/site.js` — **edit site name, URL, tagline, socials here.** Set
  `NEXT_PUBLIC_SITE_URL` in the deploy env so canonical URLs are absolute.

### 2. Writing studio (`/admin`, noindex, password-gated)
- **Auth** — `lib/auth.js` gates the studio with a signed httpOnly cookie.
  Password = `BLOG_ADMIN_PASSWORD` (default `plcy-admin`). `pages/admin/login.jsx`
  + `pages/api/auth/{login,logout}.js`. Studio pages guard via `requireAuth()` in
  `getServerSideProps`; API routes guard via `apiGuard(req,res)`.
- **Publish → live** — public pages use ISR (`revalidate: 30`); `api/posts/[id].js`
  calls `res.revalidate()` on save/delete so a publish is live instantly on a
  running server. `components/RebuildButton.jsx` + `pages/api/rebuild.js` run a
  full build + optional `BLOG_DEPLOY_CMD` for static hosts.
- `pages/admin/index.jsx` — dashboard: list / create / delete, draft vs published.
- `pages/admin/edit/[id].jsx` — the editor: title, summary, cover image, rich
  body, per-post SEO panel, tags, feature toggle, **autosave**, publish/unpublish.
- `components/Editor/RichEditor.jsx` — the TipTap toolbar + surface. Supports
  headings, formatting, lists, quotes, code, links, **image upload**, and
  **video** (YouTube/Vimeo/Loom embeds + uploaded `.mp4`/`.webm` files).
- `components/Editor/extensions.js` — custom `Video`/`Embed` nodes + URL resolver.

### Data + media
- `content/posts/<slug>.json` — one file per post (metadata + rendered HTML).
- `lib/posts.js` — the server-side store (read/write/normalize). Server-only.
- `pages/api/posts/*` — CRUD. `pages/api/upload.js` — base64 media → `public/uploads/`.
- Uploaded media lives in `public/uploads/` (git-ignored except `.gitkeep`).

## Commands
```bash
npm install
npm run dev     # http://localhost:3001  (public site + /admin studio)
npm run build   # production build
npm start       # serve the production build on :3001
```

## Authoring a post
1. `npm run dev` → open `http://localhost:3001/admin`.
2. **New post** → write in the studio → fill the SEO panel → **Publish**.
3. New/edited posts appear immediately in dev. For a static production deploy,
   re-run `npm run build` after publishing (posts are read at build time).

## Ship checklist (for the assistant)
`npm run build` (must exit 0) → browser-verify the changed page(s) → commit.
End the message with a **How to see it** block: the exact dev URL, and the
commit/PR so the diff can be read.
