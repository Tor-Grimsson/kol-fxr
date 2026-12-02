/* Images in Folio's documents (user, 2026-11-04): standard Markdown `![caption](url "title")` and Obsidian embeds
   `![[name.png]]`, `![[name.png|300]]` (a width), `![[name.png|A caption]]`. An embed is looked up in the private
   bucket's index (data/records/bucket.json) by its key or its file name; every image renders as a figure with its
   caption. In dev the private files come through record's dev server (shelf.js urlOf). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { client } from './client'
import { Input, MediaPlayer, ModalShell, TabsRow } from '@kolkrabbi/kol-component'
import FileCard from '../editor/ui/FileCard.jsx'

const IMAGE = /\.(png|jpe?g|webp|gif|svg)$/i
const BUCKET = client().read('bucket')
export const IMAGES = BUCKET.folders.flatMap((f) => f.files).filter((f) => IMAGE.test(f.key))
/* fxr has no private index (plan 61 1.2): an embed is looked up in the Media bucket too (the picker's first), listed
   the first time a document holds one; `kol:write-media` tells the page to draw it again once the list lands */
let media = null
export const MEDIA_LISTED = 'kol:write-media'
const listMedia = () => {
  if (media) return
  media = []
  listOf(BUCKETS[0]).then((l) => { media = l; window.dispatchEvent(new Event(MEDIA_LISTED)) }).catch(() => {})
}
const findIn = (list, name) => list.find((f) => f.key === name) ?? list.find((f) => f.name === name.split('/').pop())
const byName = (name) => findIn(IMAGES, name) ?? findIn(media, name)

/* `![[name|opt]]` → `![caption](url "w=300")`; an embed that finds no file stays as written */
export function embeds(md, urlOf) {
  if (md.includes('![[')) listMedia()
  return md.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (all, name, opt) => {
    const file = byName(name.trim())
    if (!file) return all
    const width = /^\d+(x\d+)?$/.test(opt ?? '') ? opt.split('x')[0] : null
    const caption = width ? '' : (opt ?? '')
    return `![${caption}](${urlOf(file)}${width ? ` "w=${width}"` : ''})`
  })
}

/* a pasted image link (a bucket or any image URL) becomes Markdown */
export const pastedImage = (text) => (/^https?:\/\/\S+$/.test(text.trim()) && (IMAGE.test(text.trim().split('?')[0]) || BUCKETS.some((b) => b.host && text.includes(`//${b.host}/`))) ? `![](${text.trim()})` : null)

/* the image as a figure (KOL's Figure variant="folio" since Folio batch E): the caption from the alt text, a width from
   `"w=300"` */
export function figureOf({ src, alt, title }) {
  const width = /^w=(\d+)$/.exec(title ?? '')?.[1]
  return { src, alt, width, caption: alt || (width ? undefined : title) }
}

/* the editor's Image picker — the four buckets, named (user, 2026-11-04: "what bucket? I have 4"). Private comes from
   record's own index of kol-private and inserts `![[key]]` (resolved through the sign-in); the three public buckets are
   listed live from media's API and insert their full link `![](url)`, so nothing needs resolving later. */
/* the buckets and their lists come through the client (record: its four buckets and media's /api/list) */
const BUCKETS = client().read('buckets')
const SHOWN = 120
const lists = {}
const listOf = (b) => (lists[b.id] ??= client().list(b.id))

export function ImagePicker({ urlOf, onPick, onClose }) {
  const [q, setQ] = useState('')
  /* fxr has no private bucket (plan 61 1.2): the picker opens on the first one */
  const [bucket, setBucket] = useState(BUCKETS[0].id)
  const [files, setFiles] = useState(IMAGES)
  const [state, setState] = useState('')
  const input = useRef(null)
  /* the public lists take ~2 s each — ask for all three as the picker opens */
  useEffect(() => { input.current?.focus(); BUCKETS.filter((b) => b.id !== 'private').forEach((b) => listOf(b).catch(() => {})) }, [])
  useEffect(() => {
    if (bucket === 'private') { setFiles(IMAGES); setState(''); return }
    let live = true
    setFiles([]); setState('Loading…')
    listOf(BUCKETS.find((b) => b.id === bucket)).then((l) => { if (live) { setFiles(l); setState('') } }).catch((e) => live && setState(`Could not list it — ${e.message}`))
    return () => { live = false }
  }, [bucket])
  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    return n ? files.filter((f) => `${f.key} ${f.what ?? ''}`.toLowerCase().includes(n)) : files
  }, [q, files])
  const here = BUCKETS.find((b) => b.id === bucket)
  const src = (f) => f.url ?? urlOf(f)
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/32 px-4 pt-[10vh]" onMouseDown={onClose}>
      {/* kolbox's window (plan-2026-11-23 W8.2): the bucket tabs (TabsRow, plan 65 1.2) in its header row beside the close, the
          bucket's note moved into the find row; the tiles are fxr's FileCard (double-click or Enter inserts, as a card opens) */}
      <ModalShell variant="kolbox" aria-label="Insert an image" width={820} onClose={onClose} onMouseDown={(e) => e.stopPropagation()} onKeyDown={(e) => e.key === 'Escape' && onClose()} className="max-h-[75vh] max-w-full"
        leading={<TabsRow variant="kolbox" tabs={BUCKETS.map((b) => ({ value: b.id, label: b.label }))} value={bucket} onChange={setBucket} className="mr-auto" />}>
        <div className="flex h-13 shrink-0 items-center gap-3 border-y border-border px-4">
          <Input variant="kolbox" size="md" ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Find an image in ${here.label}`} className="min-w-0 flex-1" />
          <span className="text-help text-muted">{here.note}</span>
          <span className="text-help text-muted">{state || `${list.length} images${list.length > SHOWN ? `, first ${SHOWN} shown — search to narrow` : ''}, esc`}</span>
        </div>
        <div role="list" className="grid auto-rows-max grid-cols-4 gap-3 overflow-y-auto p-4">
          {list.slice(0, SHOWN).map((f) => /* one click picks (a FileCard alone opens on a double click, as on Home); `contents` keeps the card the grid's cell */
            <span key={f.key} className="contents" onClick={() => onPick(f)}><FileCard file={{ id: f.key, name: f.name, thumb: src(f), icon: 'image' }} meta="" onOpen={() => onPick(f)} /></span>)}
          {!state && !list.length && <p className="col-span-4 py-6 text-label text-muted">No image matches “{q}” in {here.label}.</p>}
        </div>
      </ModalShell>
    </div>
  )
}

/* Sound and video in Folio's documents (user, 2026-11-05: "implement video/audio media player in the folio ebook reader.
   just take something from media"): a link to an audio or video file plays where it stands, in media's own player —
   kol-component `MediaPlayer`, the one Quick Look uses. The link's text stays above it as its name. */
const AUDIO = /\.(mp3|wav|m4a|flac|aac|ogg)$/i
const VIDEO = /\.(mp4|mov|webm|m4v)$/i
export const mediaKind = (href = '') => {
  const path = href.split(/[?#]/)[0]
  return AUDIO.test(path) ? 'audio' : VIDEO.test(path) ? 'video' : null
}
export function Player({ href, children }) {
  const kind = mediaKind(href)
  return (
    <span className="my-[0.5em] flex flex-col gap-1.5">
      <span className="text-muted text-[0.8em]">{children}</span>
      <MediaPlayer variant={kind} src={href} ext={href.split(/[?#]/)[0].split('.').pop()} preload={kind === 'video' ? 'metadata' : 'none'} className={kind === 'video' ? 'w-full overflow-hidden rounded-lg' : 'w-full'} />
    </span>
  )
}
