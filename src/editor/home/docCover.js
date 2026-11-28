/* A DOCUMENT'S COVER (plan 61 2.1): the document's first lines set as text, no render pass. Markdown loses its `---`
 * frontmatter block, rich text its tags; the rest is the source as written. The lines are one text layer on the
 * writer's white page (`--kol-folio-page` #fff, its ink `--kol-folio-page-ink` #262922, kol-theme kol-color.css), drawn
 * by the export path every other cover takes (liveCovers.js), so the text is outlines.
 * ponytail: CHARS keeps the outlined cover under liveCovers' 64 KB cap (Inter is about 550 B a glyph); a longer cover
 * needs that cap raised for documents. */
const FM = /^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/
const LINES = 4
const CHARS = 110
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const decode = (s) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#'
  ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)))
  : ENTITIES[e.toLowerCase()] ?? m))

/* the first lines of a document `{ ext, source }`, blank lines left out */
export function coverText({ ext, source } = {}) {
  let t = String(source ?? '')
  if (ext === 'md') t = t.replace(FM, '')
  if (ext === 'html') t = decode(t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, '\n').replace(/<[^>]*>/g, ''))
  const out = []
  let left = CHARS
  for (const line of t.split(/\r?\n/)) {
    if (!line.trim() || left <= 0 || out.length === LINES) continue
    out.push(line.trimEnd().slice(0, left))
    left -= out[out.length - 1].length
  }
  return out.join('\n')
}

/* the cover's file: a 16:9 page (the card's cover) holding the lines */
export const coverSpec = (write) => ({
  aspect: '16:9',
  layers: [
    { id: 'doc-page', type: 'background', visible: true, opacity: 1, blend: 'normal', color: '#ffffff' },
    {
      id: 'doc-text', type: 'text', visible: true, opacity: 1, blend: 'normal', text: coverText(write),
      /* the lines start under the card's kind badge (its top 40 px of a 285 px card) and on its left edge */
      x: 64, y: 160, w: 952, h: 392, size: 56, weight: 400, italic: false, tracking: 0, lineHeight: 1.25,
      case: 'original', textAlign: 'left', verticalAlign: 'top', color: '#262922',
    },
  ],
})
