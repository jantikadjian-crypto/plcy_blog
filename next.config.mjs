/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  // Blog media can be large (cover images, uploads). Allow generous inline body
  // for the base64 upload API route.
  experimental: {},
}

export default nextConfig
