import Link from 'next/link'
import { formatDateShort, initials } from '../lib/format'

// Compact card used in the home grid and tag pages.
export default function PostCard({ post }) {
  const href = `/blog/${post.slug}`
  return (
    <article className="card">
      <Link href={href} className="card-media-link" aria-hidden="true" tabIndex={-1}>
        {post.coverImage ? (
          <div className="card-media">
            <img src={post.coverImage} alt={post.coverAlt || post.title} loading="lazy" />
          </div>
        ) : (
          <div className="card-media placeholder">
            <span>{initials(post.title)}</span>
          </div>
        )}
      </Link>
      <div className="card-body">
        <div className="card-meta">
          {post.tags[0] ? <span className="tag-chip">{post.tags[0]}</span> : null}
          <span>{post.readingTime} min read</span>
        </div>
        <h3>
          <Link href={href}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <div className="card-foot">
          <span className="avatar">{initials(post.author)}</span>
          <span className="byline">
            <span className="name">{post.author}</span>
            {post.publishedAt ? (
              <>
                {' '}
                <span className="dot">·</span> {formatDateShort(post.publishedAt)}
              </>
            ) : null}
          </span>
        </div>
      </div>
    </article>
  )
}
