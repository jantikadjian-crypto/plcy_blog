import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        {/* Typography uses a native system font stack (see --font-sans in
            globals.css) — no external font request, so the site is fully
            self-contained, fast, and privacy-preserving. */}
        <link rel="alternate" type="application/rss+xml" title="PLCY Blog" href="/rss.xml" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
