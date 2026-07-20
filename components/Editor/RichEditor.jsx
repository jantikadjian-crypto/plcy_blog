import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Youtube from '@tiptap/extension-youtube'
import { useCallback, useRef, useState } from 'react'
import { Video, Embed, resolveMediaUrl } from './extensions'
import { fileToDataUrl, uploadDataUrl } from './upload-client'

// The WYSIWYG editing surface: toolbar + ProseMirror. Controlled from the parent
// via `initialHTML` (once) and `onChange(html)`.
export default function RichEditor({ initialHTML = '', onChange }) {
  const [popover, setPopover] = useState(null) // 'image' | 'video' | 'link' | null
  const [busy, setBusy] = useState(false)
  const imgInputRef = useRef(null)
  const vidInputRef = useRef(null)

  const editor = useEditor({
    immediatelyRender: false, // required for Next.js SSR
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Image.configure({ inline: false, HTMLAttributes: { loading: 'lazy' } }),
      Placeholder.configure({ placeholder: 'Write your story… Use the toolbar to add headings, images, and video.' }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Youtube.configure({ width: 960, height: 540, nocookie: true, HTMLAttributes: { class: 'yt-embed' } }),
      Video,
      Embed,
    ],
    content: initialHTML || '',
    onUpdate: ({ editor }) => onChange && onChange(editor.getHTML(), editor.getJSON()),
  })

  const insertImageFromFile = useCallback(
    async (file) => {
      if (!file || !editor) return
      setBusy(true)
      try {
        const dataUrl = await fileToDataUrl(file)
        const { url } = await uploadDataUrl(dataUrl, file.name)
        editor.chain().focus().setImage({ src: url, alt: file.name.replace(/\.[^.]+$/, '') }).run()
      } catch (e) {
        alert('Image upload failed: ' + e.message)
      } finally {
        setBusy(false)
      }
    },
    [editor]
  )

  const insertVideoFromFile = useCallback(
    async (file) => {
      if (!file || !editor) return
      setBusy(true)
      try {
        const dataUrl = await fileToDataUrl(file)
        const { url } = await uploadDataUrl(dataUrl, file.name)
        editor.chain().focus().insertContent({ type: 'video', attrs: { src: url } }).run()
      } catch (e) {
        alert('Video upload failed: ' + e.message)
      } finally {
        setBusy(false)
      }
    },
    [editor]
  )

  const insertMediaUrl = useCallback(
    (raw) => {
      const resolved = resolveMediaUrl(raw)
      if (!resolved || !editor) {
        alert('Could not recognise that URL.')
        return
      }
      if (resolved.type === 'youtube') {
        editor.commands.setYoutubeVideo({ src: resolved.src })
      } else if (resolved.type === 'video') {
        editor.chain().focus().insertContent({ type: 'video', attrs: { src: resolved.src } }).run()
      } else {
        editor.chain().focus().insertContent({ type: 'embed', attrs: { src: resolved.src } }).run()
      }
      setPopover(null)
    },
    [editor]
  )

  const setLink = useCallback(
    (href) => {
      if (!editor) return
      if (!href) {
        editor.chain().focus().extendMarkRange('link').unsetLink().run()
      } else {
        const url = /^https?:\/\/|^mailto:|^\//.test(href) ? href : `https://${href}`
        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
      }
      setPopover(null)
    },
    [editor]
  )

  if (!editor) {
    return <div className="ProseMirror" style={{ color: '#c7ccd6' }}>Loading editor…</div>
  }

  const B = ({ cmd, active, label, title, disabled }) => (
    <button
      type="button"
      className={`tt-btn ${active ? 'active' : ''}`}
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={cmd}
    >
      {label}
    </button>
  )

  return (
    <div className="rich-editor" style={{ position: 'relative' }}>
      <div className="tt-toolbar">
        <B title="Bold" label={<strong>B</strong>} active={editor.isActive('bold')} cmd={() => editor.chain().focus().toggleBold().run()} />
        <B title="Italic" label={<em>I</em>} active={editor.isActive('italic')} cmd={() => editor.chain().focus().toggleItalic().run()} />
        <B title="Underline" label={<span style={{ textDecoration: 'underline' }}>U</span>} active={editor.isActive('underline')} cmd={() => editor.chain().focus().toggleUnderline().run()} />
        <B title="Strikethrough" label={<s>S</s>} active={editor.isActive('strike')} cmd={() => editor.chain().focus().toggleStrike().run()} />
        <B title="Inline code" label={'</>'} active={editor.isActive('code')} cmd={() => editor.chain().focus().toggleCode().run()} />
        <span className="tt-sep" />
        <B title="Heading 2" label="H2" active={editor.isActive('heading', { level: 2 })} cmd={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
        <B title="Heading 3" label="H3" active={editor.isActive('heading', { level: 3 })} cmd={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
        <span className="tt-sep" />
        <B title="Bullet list" label="•—" active={editor.isActive('bulletList')} cmd={() => editor.chain().focus().toggleBulletList().run()} />
        <B title="Numbered list" label="1." active={editor.isActive('orderedList')} cmd={() => editor.chain().focus().toggleOrderedList().run()} />
        <B title="Quote" label="❝" active={editor.isActive('blockquote')} cmd={() => editor.chain().focus().toggleBlockquote().run()} />
        <B title="Code block" label="{ }" active={editor.isActive('codeBlock')} cmd={() => editor.chain().focus().toggleCodeBlock().run()} />
        <B title="Divider" label="―" cmd={() => editor.chain().focus().setHorizontalRule().run()} />
        <span className="tt-sep" />
        <B title="Link" label="🔗" active={editor.isActive('link')} cmd={() => setPopover(popover === 'link' ? null : 'link')} />
        <B title="Insert image" label="🖼" cmd={() => imgInputRef.current && imgInputRef.current.click()} />
        <B title="Insert video / embed" label="🎬" cmd={() => setPopover(popover === 'video' ? null : 'video')} />
        <span className="tt-sep" />
        <B title="Undo" label="↺" disabled={!editor.can().undo()} cmd={() => editor.chain().focus().undo().run()} />
        <B title="Redo" label="↻" disabled={!editor.can().redo()} cmd={() => editor.chain().focus().redo().run()} />
        {busy ? <span className="spin" style={{ marginLeft: 6 }} /> : null}
      </div>

      {popover === 'video' ? (
        <MediaPopover
          title="Insert video or embed"
          placeholder="YouTube, Vimeo, Loom, or .mp4 URL"
          onSubmitUrl={insertMediaUrl}
          onPickFile={() => vidInputRef.current && vidInputRef.current.click()}
          fileLabel="Upload a video file"
          onClose={() => setPopover(null)}
        />
      ) : null}

      {popover === 'link' ? (
        <MediaPopover
          title="Add link"
          placeholder="https://…  (leave empty to remove)"
          submitLabel="Apply"
          initial={editor.getAttributes('link').href || ''}
          onSubmitUrl={setLink}
          onClose={() => setPopover(null)}
        />
      ) : null}

      <EditorContent editor={editor} />

      <input
        ref={imgInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const f = e.target.files && e.target.files[0]
          e.target.value = ''
          if (f) insertImageFromFile(f)
        }}
      />
      <input
        ref={vidInputRef}
        type="file"
        accept="video/*"
        hidden
        onChange={(e) => {
          const f = e.target.files && e.target.files[0]
          e.target.value = ''
          if (f) {
            setPopover(null)
            insertVideoFromFile(f)
          }
        }}
      />
    </div>
  )
}

function MediaPopover({ title, placeholder, initial = '', submitLabel = 'Insert', onSubmitUrl, onPickFile, fileLabel, onClose }) {
  const [val, setVal] = useState(initial)
  return (
    <div className="tt-pop" style={{ top: 52, left: 8 }}>
      <h5>{title}</h5>
      <div className="row">
        <input
          autoFocus
          value={val}
          placeholder={placeholder}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); onSubmitUrl(val) }
            if (e.key === 'Escape') onClose()
          }}
        />
        <button type="button" className="btn-primary" onClick={() => onSubmitUrl(val)}>{submitLabel}</button>
      </div>
      {onPickFile ? (
        <>
          <div className="or">— or —</div>
          <button type="button" className="btn-ghost" style={{ width: '100%' }} onClick={onPickFile}>
            {fileLabel}
          </button>
        </>
      ) : null}
    </div>
  )
}
