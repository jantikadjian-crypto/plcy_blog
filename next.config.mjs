/** @type {import('next').NextConfig} */

// The posts live as JSON files in content/posts and are read at runtime by the
// search index and read APIs. On serverless hosts (Vercel), a function's bundle
// only includes files the tracer can see — computed fs paths aren't traced — so
// we explicitly include content/posts (and uploads) with the routes that read
// them. Without this, search and the read APIs return empty in production.
const POSTS = ['./content/posts/**/*', './public/uploads/**/*']

const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  experimental: {
    outputFileTracingIncludes: {
      '/': POSTS,
      '/blog/[slug]': POSTS,
      '/tag/[tag]': POSTS,
      '/tags': POSTS,
      '/search': POSTS,
      '/sitemap.xml': POSTS,
      '/rss.xml': POSTS,
      '/llms.txt': POSTS,
      '/api/search-index': POSTS,
      '/api/posts': POSTS,
      '/api/posts/[id]': POSTS,
    },
  },
}

export default nextConfig
