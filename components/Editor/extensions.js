import { Node, mergeAttributes } from '@tiptap/core'

// A block node for uploaded / linked video files (<video controls>).
export const Video = Node.create({
  name: 'video',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return {
      src: { default: null },
      poster: { default: null },
    }
  },
  parseHTML() {
    return [{ tag: 'video[src]' }, { tag: 'video source[src]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'video',
      mergeAttributes(HTMLAttributes, {
        controls: 'true',
        playsinline: 'true',
        preload: 'metadata',
      }),
    ]
  },
})

// A block node wrapping a responsive 16:9 iframe embed (Vimeo, Loom, etc.).
export const Embed = Node.create({
  name: 'embed',
  group: 'block',
  atom: true,
  draggable: true,
  selectable: true,
  addAttributes() {
    return { src: { default: null } }
  },
  parseHTML() {
    return [{ tag: 'div[data-embed] iframe' }, { tag: 'iframe[data-embed]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      { class: 'video-embed', 'data-embed': 'true' },
      [
        'iframe',
        mergeAttributes(HTMLAttributes, {
          frameborder: '0',
          allowfullscreen: 'true',
          allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
        }),
      ],
    ]
  },
})

// Normalise a pasted video/embed URL into an embeddable form.
// Returns { type: 'youtube'|'embed'|'video', src } or null.
export function resolveMediaUrl(raw) {
  const url = String(raw || '').trim()
  if (!url) return null

  // Direct video file
  if (/\.(mp4|webm|ogg|ogv|mov)(\?.*)?$/i.test(url)) return { type: 'video', src: url }

  // YouTube (handled by the Youtube extension via setYoutubeVideo)
  if (/(?:youtube\.com|youtu\.be)/i.test(url)) return { type: 'youtube', src: url }

  // Vimeo
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)
  if (vimeo) return { type: 'embed', src: `https://player.vimeo.com/video/${vimeo[1]}` }

  // Loom
  const loom = url.match(/loom\.com\/share\/([a-z0-9]+)/i)
  if (loom) return { type: 'embed', src: `https://www.loom.com/embed/${loom[1]}` }

  // Wistia / generic iframe-friendly host → embed as-is
  if (/^https?:\/\//i.test(url)) return { type: 'embed', src: url }
  return null
}
