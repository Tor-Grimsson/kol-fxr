/* COPIED FROM kol-ds-ui apps/folio/src/folio (plan 61 1.1, 2026-11-28) and mounted at #/write in fxr's frame: Folio's
   Frame, Masthead and search are cut (fxr's kolbox frame holds the screen), the shelves and documents are fxr's library
   (fxrClient.js), the routes are fxr's hash (route.jsx). Laid out again as the Editor (plan 65): EditorShell, the
   library a left Rail, Document a right Rail under RightRailTop, the seven menus under the wave mark, one tool row.
   Folio — the document editor (Figma 234:14649 · 236:1146), /demo-4/new and /demo-4/edit/<collection>/<id>. Source and
   preview side by side (Write · Split · Preview), Markdown shortcuts, autosave, Export (.md) and Done. Built locally in the
   Folio look; the frame's Input · Button · SegmentedToggle are local here too. Writes go through record's dev server
   (vite.config.js folioEditPlugin), so the editor lives on his machine only. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, hrefOf } from './route'
import Rich, { withFonts, withoutFonts, lorem, LOREM_SENTENCE, LOREM_PARAGRAPH, LOREM_WRAP, CANVASES, groundOf, paperTheme } from './Rich'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Icon } from './parts'
import { SHELVES, findDoc } from './fxrClient'
import { ago, useSKey, useSettings, setSettings, CanvasTheme } from './settings'
import { fenceOf, CodeLine, CODE_LANGS, prismOf, useCodeTheme } from './Fence'
import { Button, ButtonSplit, CodeBlock, ColorInputRow, Dropdown, EditorShell, Figure, Input, LabeledControl, LabeledControlSection, Menu, Rail, RailHeader, TabsRow, Textarea, Tooltip } from '@kolkrabbi/kol-component'
import MenuZoom from '../editor/ui/MenuZoom.jsx'
import { PopoverSolid } from '../editor/ui/PopoverPaint.jsx'
import { Act, Field as NumberField } from '../editor/shell/properties/parts.jsx'
import { useAppSettings } from '../editor/lib/appSettings.js'
import WindowShortcuts from '../editor/shell/windows/WindowShortcuts.jsx'
import { RailResize } from '@kolkrabbi/kol-component'
import { RightRailTop, RAIL_ZOOM } from '../editor/ui/RightRail.jsx'
import MenuFile from '../editor/ui/MenuFile.jsx'
import { appRows } from '../editor/ui/MenuMain.jsx'
import { useMainMenu } from '../editor/app/chrome.js'
import { FindBar, StatusBar, LibraryTree, CommandPalette, ToolRow, menuItems, mainMenus } from './EditorChrome'
import CodeEditor, { formatDocument } from './CodeEditor'
import { undo as cmUndo, redo as cmRedo, toggleComment, selectAll as cmSelectAll } from '@codemirror/commands'
import { foldAll, unfoldAll } from '@codemirror/language'
import { nextDiagnostic, openLintPanel } from '@codemirror/lint'
import { ImagePicker, embeds, pastedImage, MEDIA_LISTED } from './Media'
/* the image's figure is kol-framework's (ticket FolioHomeFromKol); fxr's copy, with Player and mediaKind, is in
   _local/retired/097-writer-figure-and-player/ */
import { figureOf } from '@kolkrabbi/kol-framework'
import { urlOf } from './fxrClient'
import { client } from './client'
import { createFolder, listFolders, usePlaces } from '../editor/files/places.js'
import { askPrompt } from '../editor/ui/ask.js'
import { mdOf } from './toMd.js'
import { VersionsHost, openVersions } from '../editor/files/Autosave.jsx'

/* the data seam (client.js): record's dev-server endpoints, now the client's verbs */
const post = (verb, body) => client()[verb](body)

/* the source, line by line, with the Markdown marks in the accent (the frame's green lines) */
const MARKED = /^(#{1,6}\s|>|```|\[.*\]\(.*\)\s*$)/
/* inside a line: `code`, **bold**, *italic*, [links](…) — same characters, only coloured, so the caret stays aligned */
const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)]*\))/g
const Tokens = ({ line }) => line.split(TOKEN).map((part, i) => (i % 2 ? <span key={i} className="text-accent-primary">{part}</span> : part))
const STARTER = '# Untitled\n\nA first line.\n'
/* three formats (user, 2026-11-04: "Markdown, Text, Code"); Text is rich or plain, switched any time like TextEdit's
   Make Plain Text ⇧⌘T — not a choice made once */
/* Text first: it is what Write opens on */
/* two formats (the user, 2026-11-28: "only 2 buttons TEXT and CODE, what is markdown? either its text or code"):
   Markdown is one of Code's languages, the first in its picker (plan 66 2.1). Stored, a Markdown file is still `md` */
const FORMATS = [['text', 'Text'], ['code', 'Code']]
const kindOf = (f) => (f === 'rich' || f === 'txt' ? 'text' : 'code')
/* Code's languages as the footer's picker and the Format menu list them: Markdown first */
const LANGUAGES = [['md', 'Markdown'], ...CODE_LANGS.map(([e, , label]) => [e, label])]
/* Text to Markdown (MW7): toMd.js, given the page's HTML as nodes */
const toMd = (html) => { const d = document.createElement('div'); d.innerHTML = html; return mdOf(d) }
const toPlain = (html) => { const d = document.createElement('div'); d.innerHTML = html.replace(/<\/(p|h\d|li|blockquote|div)>/gi, '$&\n'); return (d.textContent ?? '').replace(/\n{3,}/g, '\n\n') }
/* a new file's first lines, per format and language (16.4) */
const CODE_START = { js: '// untitled.js\n\n', jsx: 'export default function Untitled() {\n  return <div />\n}\n', ts: '// untitled.ts\n\n', json: '{\n  \n}\n', css: '/* untitled.css */\n\n', py: '# untitled.py\n\n', sh: '#!/usr/bin/env bash\n\n', yaml: '# untitled.yaml\n\n' }
const starterOf = (f, ext) => (f === 'md' ? STARTER : f === 'code' ? CODE_START[ext] ?? '' : '')
const extOf = (f, ext) => ({ md: 'md', txt: 'txt', rich: 'html' }[f] ?? ext)
/* code: brackets and quotes close themselves */
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' }
const toRich = (text) => text.replace(/\n$/, '').split('\n').map((l) => `<p>${l ? l.replace(/&/g, '&amp;').replace(/</g, '&lt;') : '<br>'}</p>`).join('')

/* a source line with every find match marked (same characters, so the caret stays aligned) */
const Found = ({ line, finder }) => {
  finder.lastIndex = 0
  const parts = []
  let at = 0
  for (const m of line.matchAll(finder)) {
    parts.push(line.slice(at, m.index), <mark key={m.index} className="rounded-xs bg-accent-tint text-inherit">{m[0]}</mark>)
    at = m.index + m[0].length
  }
  parts.push(line.slice(at))
  return parts
}

/* one Markdown shortcut: wrap the selection, or start the line */
const SHORTCUTS = [
  { label: 'Heading', icon: 'heading-6', line: '## ' },
  { label: 'Bold', icon: 'bold', wrap: ['**', '**'] },
  { label: 'Italic', icon: 'italic-a', wrap: ['*', '*'] },
  { label: 'Link', icon: 'link', wrap: ['[', '](https://)'] },
  { label: 'List', icon: 'list-bullet', line: '- ' },
  { label: 'Code', icon: 'code', wrap: ['`', '`'] },
  /* a fence: ``` and the language on the first line, the code, ``` on its own line */
  { label: 'Code block', icon: 'code', block: true },
]

/* the preview, set as the frame's right pane */
const PREVIEW = {
  /* headings and body are writer.css `.write-type`, the styleset Text's page shares (plan 65 W7) */
  p: ({ node, children }) => (node?.children?.length === 1 && node.children[0].tagName === 'img' ? <>{children}</> : <p className="[h1+&]:text-oq-64">{children}</p>),
  ul: ({ children }) => <ul className="flex flex-col pl-4.5 marker:text-surface-on-primary">{children}</ul>,
  ol: ({ children }) => <ol className="flex flex-col pl-4.5">{children}</ol>,
  strong: ({ children }) => <b className="font-semibold">{children}</b>,
  blockquote: ({ children }) => <blockquote className="border-l-2 border-accent-primary bg-accent-tint px-5 py-3.25 text-sm leading-5.5 text-accent-primary [&_p]:text-accent-primary">{children}</blockquote>,
  pre: ({ children }) => {
    const dark = useCodeTheme() === 'dark'
    const fence = fenceOf(children)
    return fence ? <CodeBlock variant="folio" {...fence} dark={dark} /> : <pre className="overflow-x-auto bg-ui-field px-4 py-3 font-mono text-value leading-6 [&_code]:bg-transparent [&_code]:p-0">{children}</pre>
  },
  code: ({ children }) => <code className="rounded-xs bg-ui-field px-1.25 py-px font-mono text-value">{children}</code>,
  a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer" className="text-accent-primary underline">{children}</a>,
  table: ({ children }) => <table className="w-full border-collapse text-document">{children}</table>,
  th: ({ children }) => <th className="border-b border-surface-on-primary py-1.5 pr-3 text-left">{children}</th>,
  td: ({ children }) => <td className="border-b border-ui-line py-1.5 pr-3 align-top">{children}</td>,
  hr: () => <hr className="border-ui-line" />,
  img: (props) => <Figure variant="folio" {...figureOf(props)} />,
}

/* the screen's menus under the wave mark (MenuMain, as the Editor and Labs publish theirs): Write's seven, then the app's
   rows. A part of its own so it follows the menus Rich hands in on its own renders */
function MainMenu({ menus }) {
  useMainMenu({ menus: mainMenus(menus), app: appRows({ mode: 'home' }) })
  return null
}

/* the field and the tool button wear kolbox's look (plan-2026-11-23 W8.2): Input kolbox, Button kolbox ghost */
const Field = (props) => <Input variant="kolbox" {...props} />
const Tool = ({ icon, children, ...rest }) => (
  <Button variant="kolbox" tone="ghost" iconLeft={icon} pressed={rest['aria-pressed']} {...rest} className="shrink-0 whitespace-nowrap">{children}</Button>
)

/* the tool row (ToolRow) moved to EditorChrome.jsx (plan 68 2.1), so the type lab's screen draws the same one */

/* the shortcut reference the rail lists */
const KEYS = [
  ['Heading', '## Title', ''], ['Bold', '**text**', '⌘B'], ['Italic', '*text*', '⌘I'], ['Link', '[text](url)', '⌘K'],
  ['List', '- item', ''], ['Inline code', '`code`', ''], ['Code block', '``` … ```', ''], ['Quote', '> text', ''],
  ['Image', '![caption](url)', ''], ['Image from the bucket', '![[name.png]]', ''], ['… with a width', '![[name.png|300]]', ''], ['… with a caption', '![[name.png|Caption]]', ''],
  ['Save now', '', '⌘S'], ['Shortcuts (opens the rail)', '', 'S or ⌥S'], ['Settings rail', '', ','],
]

/* the Rail's Shortcuts: [group, [[what, keys, markdown?]]] for the format in front of him */
function shortcutsFor(format) {
  const everywhere = ['Everywhere', [
    ['Save now', '⌘S'], ['Undo', '⌘Z'], ['Redo', '⇧⌘Z'], ['Cut, copy, paste', '⌘X ⌘C ⌘V'], ['Select all', '⌘A'],
    ['Find & replace', '⌘F'], ['Next, previous match', '↩ ⇧↩'], ['Command list', '⇧⌘P or F1'], ['Shortcuts', 'S or ⌥S'],
    ['The menu for what is under the pointer', 'right-click'],
  ]]
  const bands = ['Show and hide', [['Writing mode', keyOf('W')], ...BANDS.filter(([k]) => k !== 'ruler' || format === 'Rich text').map(([, l, key]) => [l, keyOf(key)])]]
  const own = format === 'Markdown' ? ['Markdown', [
    ['Bold', '⌘B'], ['Italic', '⌘I'], ['Link', '⌘K'], ['Indent, outdent', 'Tab ⇧Tab'],
    ...KEYS.filter(([what]) => !['Save now', 'Shortcuts (opens the rail)', 'Settings rail', 'Bold', 'Italic', 'Link'].includes(what)).map(([what, md, key]) => [what, key, md]),
  ]] : format === 'Rich text' ? ['Text', [
    ['Bold, italic, underline', '⌘B ⌘I ⌘U'], ['List level deeper', '⇥'], ['List level back', '⇧⇥'], ['Make plain text', '⇧⌘T'],
  ]] : format === 'Plain text' ? ['Text', [
    ['Make rich text', '⇧⌘T'], ['Indent, outdent', 'Tab ⇧Tab'],
  ]] : ['Code', [
    ['Indent, outdent', 'Tab ⇧Tab'], ['Indent, outdent the lines', '⌘] ⌘['], ['Re-indent the selection', '⌥⌘\\'],
    ['Comment line', '⌘/'], ['Block comment', '⇧⌥A'], ['Format document', '⇧⌥F'],
    ['Fold, unfold here', '⌥⌘[ ⌥⌘]'], ['Fold all, unfold all', '⌃⌥[ ⌃⌥]'],
    ['Move line up, down', '⌥↑ ⌥↓'], ['Copy line up, down', '⇧⌥↑ ⇧⌥↓'], ['Delete line', '⇧⌘K'], ['New line below', '⌘↩'],
    ['Matching bracket', '⇧⌘\\'], ['Select the enclosing block', '⌘I'], ['Undo the last selection', '⌘U'],
    ['Next problem', 'F8'], ['List of problems', '⇧⌘M'],
  ]]
  return [own, everywhere, bands]
}
/* the same rows as the sheet's sections (WindowShortcuts `sections`): a row's keys, or its Markdown when it has none */
const sheetOf = (format) => shortcutsFor(format).map(([section, rows]) => ({ section, items: rows.map(([label, keys, md], i) => ({ id: `${section}-${i}`, label, keys: keys || md })) }))

/* Details (user, 2026-11-04: "yes detail button"): the frontmatter the library reads — date, language, description —
   as a form; it writes or updates the --- block at the top and leaves every other line of it as it was */
const FM = /^---\n([\s\S]*?)\n---\n?/
const readFm = (src) => Object.fromEntries((FM.exec(src)?.[1] ?? '').split('\n').map((l) => /^([\w-]+):\s*(.*)$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]))
function writeFm(src, fields) {
  const block = FM.exec(src)?.[1] ?? ''
  const lines = block ? block.split('\n') : []
  for (const [k, v] of Object.entries(fields)) {
    const at = lines.findIndex((l) => l.startsWith(`${k}:`))
    const line = `${k}: ${/[:#]/.test(v) ? JSON.stringify(v) : v}`
    if (!v) { if (at >= 0) lines.splice(at, 1) } else if (at >= 0) lines[at] = line; else lines.push(line)
  }
  const rest = src.replace(FM, '')
  return lines.length ? `---\n${lines.join('\n')}\n---\n${rest}` : rest
}
const LANGS = ['is', 'en', 'de']
const NEW_FOLDER = 'new-folder'

/* the right rail's sections (user, 2026-11-04: "siderail settings … where we can reference"; plan 65 4.2: drawn as the
   Editor's Properties are): Document (shelf, format, file, counts) and, in Markdown, Details (written live into the ---
   block), each a LabeledControlSection of LabeledControl rows. The Rail and its top row are the shell's. */
function DocumentSections({ source, onApply, isMd, shelf, onShelf, format, fileName, words, lines }) {
  const fm = readFm(source)
  const langs = (fm.lang ?? '').toLowerCase().split(/[-,\s]+/).filter(Boolean)
  const set = (fields) => onApply(writeFm(source, { date: fm.date ?? '', lang: langs.join(', '), description: fm.description ?? '', ...fields }))
  /* a bare value starts where a field's text does (plan 66 6.1): the kolbox field's 1 of line and 8 of padding, the
     line unseen */
  const Value = ({ children }) => <span className="min-w-0 flex-1 truncate border border-transparent px-2 text-surface-on-primary">{children}</span>
  usePlaces()
  const folders = listFolders()
  return (
    <>
      <LabeledControlSection variant="editor" label="Document">
        {/* the document's folder (plan 66 6.2): Home's word and Home's folders, ending with New folder… as Save as and
            Home's Move to do; a new one is made with Home's prompt and the document moved into it */}
        <LabeledControl variant="kolbox" horizontal label="Folder">
          <Dropdown variant="kolbox" ariaLabel="Folder" className="min-w-0 flex-1" value={shelf} options={[...folders.map((x) => ({ value: x.id, label: x.name })), { value: NEW_FOLDER, label: 'New folder…' }]}
            onChange={async (v) => {
              if (v !== NEW_FOLDER) return onShelf(v)
              const n = (await askPrompt({ title: 'New folder', value: '', placeholder: 'Folder name', action: 'Create' }))?.trim()
              const id = n && createFolder(n)
              if (id) onShelf(id)
            }} />
        </LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Format"><Value>{format}</Value></LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="File"><Value>{fileName}</Value></LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="Length"><Value>{words} words, {lines} lines</Value></LabeledControl>
      </LabeledControlSection>
      {isMd && (
        <LabeledControlSection variant="editor" label="Details">
          <LabeledControl variant="kolbox" label="Date">
            <Field type="date" value={/^\d{4}-\d{2}-\d{2}$/.test(fm.date ?? '') ? fm.date : ''} onChange={(e) => set({ date: e.target.value })} className="min-w-0 flex-1" />
          </LabeledControl>
          <LabeledControl variant="kolbox" label="Language">
            {LANGS.map((l) => {
              const on = langs.includes(l)
              return <Button variant="kolbox" key={l} pressed={on} aria-pressed={on} onClick={() => set({ lang: (on ? langs.filter((x) => x !== l) : [...langs, l]).join(', ') })} className="flex-1 uppercase">{l}</Button>
            })}
          </LabeledControl>
          <LabeledControl variant="kolbox" label="Description">
            <Textarea variant="kolbox" value={fm.description ?? ''} onChange={(e) => set({ description: e.target.value })} rows={3} className="min-w-0 flex-1 resize-none" />
          </LabeledControl>
        </LabeledControlSection>
      )}
      {/* the shortcuts left the rail (plan 65 4.1): S, or ⌥S while writing, opens fxr's shortcuts sheet with them */}
    </>
  )
}

/* the zoom's look in the rail's second row (RightRail's RAIL_ZOOM), lit while its menu is open: the selected tile and its
   text (plan 66 1.2, Figma's open zoom, the split button's arrow) in place of the field's fill */
const RAIL_ZOOM_LIT = 'font-sans bg-transparent hover:bg-ui-field [&_.kol-dd-caret--kolbox]:text-surface-on-primary aria-expanded:bg-(--kol-ui-selected) aria-expanded:text-(--kol-ui-selected-ink) aria-expanded:[&_.kol-dd-caret--kolbox]:text-(--kol-ui-selected-ink)'

/* the page's own section (plan 66 3.1, 7.1), under Document: Paper and Ink at its head, each the Editor's Page row
   (Canvas.jsx: the kolbox ColorInputRow opening fxr's one picker, PopoverSolid) under its name, then in Text the four
   margins as the Editor's number cells, and Reset in its head as the Editor's section actions are (Effects' Reset to
   defaults). No opacity segment: beside the row's name the rail's column is 124 wide, and the hex was cut to four
   digits with it. `margins`: the numbers on the page now (the view's own where the document has none); unset, no
   margin rows */
const hexOf = (c) => (c ? `#${String(c).replace('#', '').slice(0, 6).toUpperCase()}` : null)
export function ColorRow({ label, value, onChange }) {
  return (
    <LabeledControl variant="kolbox" horizontal label={label}>
      <div className="min-w-0 flex-1">
        <ColorInputRow variant="kolbox" picker={PopoverSolid} clearable label={label} value={hexOf(value)} resolved={hexOf(value)} opacity={null} onChange={(v) => onChange(hexOf(v))} />
      </div>
    </LabeledControl>
  )
}
export const MARGINS = [['l', 'Left'], ['r', 'Right'], ['t', 'Top'], ['b', 'Bottom']]
function PageSection({ page, onPage, margins, defaults }) {
  const set = (k) => (v) => onPage((p) => { const n = { ...p }; if (v) n[k] = v; else delete n[k]; return n })
  return (
    <LabeledControlSection variant="editor" label="Page" end={margins && <Act icon="refresh" label="Reset margins" onClick={() => onPage((p) => { const { margins: _m, ...rest } = p; return defaults ? { ...rest, margins: { ...defaults } } : rest })} />}>
      <ColorRow label="Paper" value={page.paper} onChange={set('paper')} />
      <ColorRow label="Ink" value={page.ink} onChange={set('ink')} />
      {margins && MARGINS.map(([k, label]) => (
        <LabeledControl key={k} variant="kolbox" horizontal label={label}>
          <NumberField aria-label={`${label} margin`} value={Math.round(margins[k])} onCommit={(n) => onPage((p) => ({ ...p, margins: { ...p.margins, [k]: Math.max(0, Math.min(400, Math.round(n))) } }))} />
        </LabeledControl>
      ))}
    </LabeledControlSection>
  )
}

/* each open document's working state for this browser session — its source, caret and undo history — so switching
   tabs (13.3) never loses a word; keyed by its address */
/* kept in sessionStorage, so the reload Vite does when a new file joins the library loses nothing */
const SESSION = {
  all() { try { return JSON.parse(sessionStorage.getItem('folio-write') ?? '{}') } catch { return {} } },
  get(k) { return k ? this.all()[k] : undefined },
  set(k, v) {
    const all = this.all()
    all[k] = { ...v, hist: v.hist && { past: v.hist.past.slice(-60), future: v.hist.future.slice(-60), at: 0 } }
    try { sessionStorage.setItem('folio-write', JSON.stringify(all)) } catch { /* full or blocked */ }
  },
  delete(k) { const all = this.all(); delete all[k]; try { sessionStorage.setItem('folio-write', JSON.stringify(all)) } catch { /* blocked */ } },
}
/* a new document keeps its component when its first save gives it an address (no remount, no lost caret) */
export const ALIAS = { from: null, to: null, keys: {} }
const BOOT = Math.random().toString(36).slice(2)
/* addresses a document has left (Text switched rich ⇄ plain) — never re-added as a tab */
const MOVED = new Set()

/* 19.7 — every band shows or hides on one letter, like S and comma: the bare key outside a field, ⌥ and the key while
   writing (user, 2026-11-04: "T tabs H header M menu B toolbar F footer L library rail is , and R ruler"). The Rails
   keep their own settings (Library · Rail buttons); the rest live in `hidden`. */
/* plan 65 2.2: the document header and the menu bar are gone (the name is the library rail's header, the menus the wave
   mark's), so H and M left the list */
/* the two rails are on [ and ] (the user, 2026-11-28: "left and right sould open on [ and ] not L and whatever") */
const BANDS = [['tools', 'Toolbar', 'B'], ['foot', 'Footer', 'F'], ['tree', 'Library', '['], ['rail', 'Rail', ']'], ['ruler', 'Ruler', 'R']]
/* a band's key as the keyboard reports it: the key's place, so a layout that moves the character keeps the key */
const codeOf = (key) => ({ '[': 'BracketLeft', ']': 'BracketRight' }[key] ?? `Key${key}`)
const RAILS = { tree: 'editorTree', rail: 'editorRail' }
const flipBand = (k) => setSettings((st) => (RAILS[k] ? { [RAILS[k]]: !st[RAILS[k]] } : { hidden: { ...st.hidden, [k]: !st.hidden?.[k] } }))
/* W — writing mode ("take Tabs, Header and Menu and close rails if open"); W again puts back what was there */
const flipWriting = () => setSettings((st) => (st.writing
  ? { ...st.writing, writing: null }
  : { writing: { hidden: st.hidden ?? {}, editorTree: st.editorTree, editorRail: st.editorRail }, editorTree: false, editorRail: false }))
const keyOf = (key) => `${key} or ⌥${key}`

/* the document tabs (13.3), kept per viewer: [{ path, label }] */
function useTabs(path, label) {
  const { openDocs = [] } = useSettings()
  useEffect(() => {
    if (!path || MOVED.has(path)) return
    setSettings((st) => {
      const list = st.openDocs ?? []
      const at = list.findIndex((t) => t.path === path)
      const tab = { path, label }
      const next = at >= 0 ? list.map((t, i) => (i === at ? tab : t)) : [...list, tab]
      /* a bare /demo-4/new tab (before 19.1 gave each new document its own address) leads nowhere — dropped */
      return { openDocs: next.filter((t, i) => t.path !== '/new' && next.findIndex((x) => x.path === t.path) === i) }
    })
  }, [path, label])
  return openDocs
}

/* each document its own editor: an address is its key; every visit to /demo-4/new is a new document (the router's
   location key), and a new document keeps its editor through its first save (ALIAS) */
export default function WriterRoute() {
  const { pathname, key, search } = useLocation()
  /* the first location of a page load is keyed "default" by the router — give it this load's own id; once it is
     chosen, a new document carries that id as ?d= (19.1), so its tab returns to it instead of starting another */
  const d = pathname === '/new' ? new URLSearchParams(search).get('d') : null
  const k = ALIAS.keys[pathname] ?? (pathname === '/new' ? `new:${d ?? (key === 'default' ? BOOT : key)}` : pathname)
  return <FolioWrite key={k} routeKey={k} />
}

function FolioWrite({ routeKey }) {
  const { collection } = useParams()
  const id = useParams()['*']
  const existing = collection ? findDoc(collection, id) : null
  const navigate = useNavigate()

  const location = useLocation()
  const isNew = location.pathname === '/new'
  const memory = isNew ? SESSION.get(routeKey) : (SESSION.get(location.pathname) ?? SESSION.get(routeKey))
  /* W18 — the right half of a split is this editor in a frame (?pane): no tabs of its own */
  const pane = new URLSearchParams(location.search).has('pane')
  /* 16.3 had a new document ask what it is first, in a window over the page. His rulings (2026-11-28: "when you enter
     write we dont want this overlay modal", "text edit should be default"): Write opens straight on a new Text document;
     the format is changed from the Format menu or the footer's format picker. The window is in
     _tmp/2026-11-28-plan65/retired/. */
  /* this document's address: a new one is /demo-4/new?d=<its id> */
  const here = isNew ? `/new?d=${routeKey.slice(4)}` : location.pathname
  useEffect(() => { if (isNew && !pane && location.pathname + location.search !== here) navigate(here, { replace: true }) }, [])
  const [file, setFile] = useState(memory?.file ?? existing?.file ?? null)
  const [where, setWhere] = useState(memory?.where ?? (existing ? { collection: existing.collection, id: existing.id } : null))
  /* a new document is Text (plan 65 W3), so it starts empty: Text's starter is no text */
  const [source, setSource] = useState(memory?.source ?? existing?.source ?? starterOf('rich'))
  /* the name given with Rename… (none for a stored document: its title is the stored one) */
  const [name, setName] = useState(memory?.name ?? '')
  /* fxr: a stored document's shelf is its folder, which Home's Move to can change while the tab's memory still holds
     the old one, so the folder it is in wins */
  const [shelf, setShelf] = useState(existing?.shelf ?? memory?.shelf ?? 'drafts')
  const [mode, setMode] = useState('split')
  const { editorRail: rail, editorTree: tree, editorPair: pair, theme, palette, accent, hidden = {}, writing, codeZoom = 100, codeMap = false } = useSettings()
  /* the page's own settings, saved with the document beside its source (plan 66 3.1, 7.1): { margins: { l, r, t, b },
     paper, ink }, each unset for the app's own. A new document starts from Settings' Write section (7.2) */
  const { writePage } = useAppSettings()
  const [page, setPage] = useState(() => memory?.page ?? (existing ? existing.page ?? {} : structuredClone(writePage ?? {})))
  const onPage = (fn) => { dirty.current = true; setPage((p) => (typeof fn === 'function' ? fn(p) : fn)) }
  /* View › Light canvas, Dark canvas are the two quick pairs of Paper and Ink; Canvas matches the theme clears them. The
     page's ground alone takes them (the user, 2026-11-28: "should only be the canvas"): the ruler over it and the rest
     of the frame stay the app's */
  const canvas = !page.paper && !page.ink ? 'match' : Object.keys(CANVASES).find((k) => CANVASES[k].paper === page.paper && CANVASES[k].ink === page.ink) ?? null
  const canvasTheme = paperTheme(page) ?? theme
  const ground = groundOf(page)
  /* S, or ⌥S while writing, opens fxr's shortcuts sheet with Write's keys (plan 65 4.1); the app's own ask for the sheet
     (kol:show-shortcuts, app/SettingsHost.jsx) is answered here too, as a chrome answers it */
  const [keysOpen, setKeysOpen] = useState(false)
  useSKey(() => setKeysOpen((o) => !o))
  useEffect(() => {
    const on = (e) => { e.preventDefault(); setKeysOpen((o) => !o) }
    addEventListener('kol:show-shortcuts', on)
    return () => removeEventListener('kol:show-shortcuts', on)
  }, [])
  /* 19.7 — the band letters and W (the rule useSKey keeps: bare outside a field, ⌥ while writing); 19.5 — ⇧⌘P or F1 opens the command list */
  const [commands, setCommands] = useState(false)
  useEffect(() => {
    const codes = Object.fromEntries(BANDS.map(([k, , key]) => [codeOf(key), k]))
    const on = (e) => {
      if (e.key === 'F1' || ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'p')) { e.preventDefault(); setCommands(true); return }
      const band = codes[e.code], writing = e.code === 'KeyW'
      if ((!band && !writing) || e.metaKey || e.ctrlKey || e.shiftKey) return
      if (!e.altKey && e.target?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) return
      e.preventDefault(); writing ? flipWriting() : flipBand(band)
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])
  /* the format (user, 2026-11-04): Markdown, Plain text or Code — chosen before the first save; after it, the file's
     extension decides */
  const [format, setFormat] = useState(memory?.format ?? existing?.format ?? 'rich')
  const [ext, setExt] = useState(memory?.ext ?? existing?.ext ?? 'md')
  const isMd = format === 'md'
  const isRich = format === 'rich'
  const extension = extOf(format, ext)
  const [saved, setSaved] = useState(existing ? Date.now() : null)
  const [state, setState] = useState('')
  const [, tick] = useState(0)
  const area = useRef(null)
  /* the Code format's CodeMirror view (CodeEditor.jsx) and what its check found */
  const codeView = useRef(null)
  const [problems, setProblems] = useState({ errors: 0, warnings: 0 })
  const scroller = useRef(null)
  const dirty = useRef(false)

  /* the title (MW3): the first heading while there is one, else the name given with Rename…, else the stored one; each
     save carries it */
  const heading1 = (isMd && /^#\s+(.+)$/m.exec(source)?.[1]?.trim()) || (isRich && /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(source)?.[1]?.replace(/<[^>]+>/g, '').trim()) || ''
  const title = heading1 || (name ? name.replace(/\.\w+$/, '') : '') || existing?.title || 'Untitled'
  const lines = source.split('\n')
  const words = (source.match(/[\p{L}\p{N}’'-]+/gu) ?? []).length
  const shelfLabel = SHELVES.find((s) => s.id === shelf)?.label ?? shelf
  const fileName = `${(name || title).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\.\w+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'}.${extension}`

  /* autosave: a second after the last keystroke; a new document is created on its first save */
  const save = async () => {
    setState('Saving…')
    try {
      if (!file) {
        const made = await post('create', { name: fileName, ext: extension, title, shelf, page, source: isRich ? withFonts(source) : source })
        setFile(made.file); setWhere({ collection: made.collection, id: made.id })
        const to = `/edit/${made.collection}/${made.id}`
        ALIAS.from = location.pathname; ALIAS.to = to; ALIAS.keys[to] = routeKey
        /* 19.6 — the render between this save and the address change must not add the old address back as a second tab */
        MOVED.add(here)
        SESSION.set(to, { source, page, file: made.file, where: { collection: made.collection, id: made.id }, hist: hist.current, format, ext, name, shelf, sel: caret() })
        setSettings((st) => {
          const next = (st.openDocs ?? []).map((t) => (t.path === here ? { ...t, path: to } : t))
          return { openDocs: next.filter((t, i) => next.findIndex((x) => x.path === t.path) === i) }
        })
        navigate(to, { replace: true })
      } else {
        const made = await post('save', { file, page, title, source: isRich ? withFonts(source) : source })
        if (made?.file && made.file !== file) setFile(made.file)
        if (where && shelf !== existing?.shelf) await post('meta', { key: `${where.collection}/${where.id}`, ...(existing?.own ?? {}), shelf })
      }
      dirty.current = false
      setSaved(Date.now()); setState('')
    } catch (e) { setState(`Not saved — ${e.message}`) }
  }
  useEffect(() => {
    if (!dirty.current) return
    const t = setTimeout(save, 1000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, shelf, page, name])
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t) }, [])

  /* undo / redo (13.2): the editor's own history — a shortcut, a paste, Details or an image is one step; typing joins
     the step before it until a pause of 800ms */
  const hist = useRef(memory?.hist ?? { past: [], future: [], at: 0 })
  const [, bump] = useState(0)
  const caret = () => [area.current?.selectionStart ?? 0, area.current?.selectionEnd ?? 0]
  const edit = (next, selStart, selEnd) => {
    const h = hist.current
    const now = Date.now()
    const typing = selStart == null
    if (!(typing && h.typing && now - h.at < 800)) { h.past.push({ source, sel: caret() }); if (h.past.length > 300) h.past.shift() }
    h.future = []; h.at = now; h.typing = typing
    dirty.current = true
    setSource(next); bump((n) => n + 1)
    /* the caret lands in the same commit as the text (a frame later, a fast next key would land at the end) */
    if (selStart != null) pendingSel.current = [selStart, selEnd ?? selStart]
  }
  const pendingSel = useRef(null)
  useLayoutEffect(() => {
    if (!pendingSel.current || !area.current) return
    area.current.focus(); area.current.setSelectionRange(...pendingSel.current)
    pendingSel.current = null
  })
  const travel = (from, to) => {
    const h = hist.current
    const step = h[from].pop()
    if (!step) return
    h[to].push({ source, sel: caret() }); h.typing = false
    dirty.current = true
    setSource(step.source); bump((n) => n + 1)
    requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(...step.sel) })
  }
  const undo = () => travel('past', 'future')
  const redo = () => travel('future', 'past')
  useEffect(() => { SESSION.set(file && location.pathname !== '/new' ? location.pathname : routeKey, { source, page, file, where, hist: hist.current, format, ext, name, shelf, sel: caret() }) })
  useEffect(() => { if (memory?.sel) requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(...memory.sel) }) }, [])
  const shortcut = (s) => {
    const el = area.current
    const a = el?.selectionStart ?? source.length
    const b = el?.selectionEnd ?? source.length
    if (s.line) {
      const start = source.lastIndexOf('\n', a - 1) + 1
      edit(source.slice(0, start) + s.line + source.slice(start), a + s.line.length, b + s.line.length)
    } else if (s.block || (s.label === 'Code' && source.slice(a, b).includes('\n'))) {
      /* the caret lands after the opening ``` — type the language there */
      const lead = a > 0 && source[a - 1] !== '\n' ? '\n' : ''
      const block = `${lead}\`\`\`\n${source.slice(a, b) || ''}\n\`\`\`\n`
      edit(source.slice(0, a) + block + source.slice(b), a + lead.length + 3)
    } else {
      const [l, r] = s.wrap
      edit(source.slice(0, a) + l + source.slice(a, b) + r + source.slice(b), a + l.length, b + l.length)
    }
  }
  /* a heading level for the caret's line, H1–H6, or 0 for body text — it replaces the line's own #s */
  const heading = (n) => {
    const a = area.current?.selectionStart ?? 0
    const start = source.lastIndexOf('\n', a - 1) + 1
    const old = /^#{1,6}\s+/.exec(source.slice(start))?.[0] ?? ''
    const mark = n ? `${'#'.repeat(n)} ` : ''
    edit(source.slice(0, start) + mark + source.slice(start + old.length), Math.max(start + mark.length, a - old.length + mark.length))
  }
  /* Tab indents (a selection: every line; ⇧Tab outdents); in code, Enter keeps the indent and brackets close themselves */
  const codeKey = (e) => {
    const el = area.current
    const a = el.selectionStart, b = el.selectionEnd
    const start = source.lastIndexOf('\n', a - 1) + 1
    if (e.key === 'Tab') {
      e.preventDefault()
      /* Markdown: on a list line, Tab takes the item a level deeper and ⇧Tab back, by the width its parent's marker
         needs (2 for a bullet, 3 for "1. "; plan 66 10.1), wherever the caret is in the line */
      const item = isMd && a === b && /^(\s*)([-*+]|\d+[.)])\s/.exec(source.slice(start))
      if (item) {
        const w = item[2].length + 1
        if (!e.shiftKey) return edit(source.slice(0, start) + ' '.repeat(w) + source.slice(start), a + w)
        const cut = Math.min(w, item[1].length)
        return cut ? edit(source.slice(0, start) + source.slice(start + cut), Math.max(start, a - cut)) : undefined
      }
      if (a === b && !e.shiftKey) return edit(source.slice(0, a) + '  ' + source.slice(b), a + 2)
      const block = source.slice(start, b)
      const out = e.shiftKey ? block.replace(/^ {1,2}/gm, '') : block.replace(/^/gm, '  ')
      return edit(source.slice(0, start) + out + source.slice(b), start, start + out.length)
    }
    if (format !== 'code' || e.altKey) return
    if (e.key === 'Enter') {
      e.preventDefault()
      const indent = /^[ \t]*/.exec(source.slice(start, a))[0]
      if ('([{'.includes(source[a - 1] || 'x') && PAIRS[source[a - 1]] === source[b]) return edit(`${source.slice(0, a)}\n${indent}  \n${indent}${source.slice(b)}`, a + indent.length + 3)
      const ins = `\n${indent}${/[({[:]$/.test(source.slice(start, a).trimEnd()) ? '  ' : ''}`
      return edit(source.slice(0, a) + ins + source.slice(b), a + ins.length)
    }
    /* typing the closer that is already there steps over it */
    if (a === b && source[a] === e.key && /[)\]}"'`]/.test(e.key)) { e.preventDefault(); el.setSelectionRange(a + 1, a + 1); return }
    if (PAIRS[e.key] && !(e.key in { '"': 1, "'": 1, '`': 1 } && a === b && /\w/.test(source[a - 1] ?? ''))) {
      e.preventDefault()
      return edit(source.slice(0, a) + e.key + source.slice(a, b) + PAIRS[e.key] + source.slice(b), a + 1, b + 1)
    }
    if (e.key === 'Backspace' && a === b && source[a] && PAIRS[source[a - 1]] === source[a]) { e.preventDefault(); edit(source.slice(0, a - 1) + source.slice(a + 1), a - 1) }
  }
  const onKey = (e) => {
    if (!(e.metaKey || e.ctrlKey)) return codeKey(e)
    const k = e.key.toLowerCase()
    const s = { b: SHORTCUTS[1], i: SHORTCUTS[2], k: SHORTCUTS[3] }[k]
    if (s) { e.preventDefault(); shortcut(s) }
    if (k === 's') { e.preventDefault(); save() }
    if (k === 't' && e.shiftKey) { e.preventDefault(); switchText(); return }
    if (k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
    if (k === 'y') { e.preventDefault(); redo() }
    if (k === 'f') { e.preventDefault(); setFinding(true) }
  }
  /* 19.9 — the page's own right-click menu everywhere, in place of the browser's; text fields keep the browser's */
  const [ctx, setCtx] = useState(null)
  /* the file name's own menu, from the library rail's header */
  const fileAt = useRef(null)
  const [fileOpen, setFileOpen] = useState(false)
  const closeCtx = useCallback(() => setCtx(null), [])
  const openCtx = (e, items) => {
    if (e.target.closest?.('input, select, [role=dialog], [role=menu]')) return
    e.preventDefault(); e.stopPropagation()
    setCtx({ x: e.clientX, y: e.clientY, items })
  }
  const clip = async (kind) => {
    const v = codeView.current
    if (v) {
      const { from, to } = v.state.selection.main
      if (kind === 'paste') { const text = await navigator.clipboard.readText().catch(() => null); if (text != null) v.dispatch(v.state.replaceSelection(text)) }
      else { await navigator.clipboard.writeText(v.state.sliceDoc(from, to)).catch(() => {}); if (kind === 'cut') v.dispatch({ changes: { from, to } }) }
      v.focus(); return
    }
    const el = area.current
    const a = el.selectionStart, b = el.selectionEnd
    if (kind === 'paste') {
      const text = await navigator.clipboard.readText().catch(() => null)
      if (text != null) edit(source.slice(0, a) + text + source.slice(b), a + text.length)
      return
    }
    await navigator.clipboard.writeText(source.slice(a, b)).catch(() => {})
    if (kind === 'cut') edit(source.slice(0, a) + source.slice(b), a)
  }
  /* a pasted image link becomes ![](link); the Image button opens the bucket picker and inserts ![[key]] */
  const [picking, setPicking] = useState(false)
  const onPaste = (e) => {
    if (!isMd) return
    const md = pastedImage(e.clipboardData.getData('text/plain'))
    if (!md) return
    e.preventDefault()
    const a = area.current.selectionStart, b = area.current.selectionEnd
    edit(source.slice(0, a) + md + source.slice(b), a + 2, a + 2)
  }
  const insertImage = (f) => {
    setPicking(false)
    const el = area.current
    const a = el?.selectionStart ?? source.length, b = el?.selectionEnd ?? source.length
    /* a private file by its key (resolved through the sign-in), a public one by its full link */
    const md = f.url ? `![](${f.url})` : `![[${f.key}]]`
    edit(source.slice(0, a) + md + source.slice(b), a + md.length)
  }
  /* find & replace (13.4) */
  const [finding, setFinding] = useState(false)
  const [find, setFind] = useState('')
  const [repl, setRepl] = useState('')
  const [matchCase, setMatchCase] = useState(false)
  const [hit, setHit] = useState(0)
  const finder = useMemo(() => (find ? new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), matchCase ? 'g' : 'gi') : null), [find, matchCase])
  const hits = useMemo(() => (finder ? [...source.matchAll(finder)].map((m) => m.index) : []), [finder, source])
  const goTo = (n) => {
    if (!hits.length) return
    const i = (n + hits.length) % hits.length
    setHit(i)
    const a = hits[i]
    if (codeView.current) { codeView.current.dispatch({ selection: { anchor: a, head: a + find.length }, scrollIntoView: true }); codeView.current.focus(); return }
    area.current?.focus(); area.current?.setSelectionRange(a, a + find.length)
    const line = source.slice(0, a).split('\n').length - 1
    const sec = scroller.current?.closest('section')
    const row = scroller.current?.children[0]?.children[line]
    if (sec && row) sec.scrollTop = row.offsetTop - sec.clientHeight / 3
  }
  const replaceOne = () => {
    if (!hits.length) return
    const a = hits[hit % hits.length]
    edit(source.slice(0, a) + repl + source.slice(a + find.length), a, a + repl.length)
  }
  const replaceAll = () => { if (finder && hits.length) edit(source.replace(finder, () => repl), 0, 0) }

  /* the document tabs (13.3) */
  const tabLabel = file ? file.split('/').pop() : fileName
  const tabs = useTabs(pane ? null : here, tabLabel)
  const openTab = async (path) => { if (path === here) return; if (dirty.current) await save(); navigate(path) }
  const closeTab = (path) => {
    if (path === here && dirty.current && !confirm('This document has unsaved changes. Close it anyway?')) return
    const list = tabs.filter((t) => t.path !== path)
    SESSION.delete(path)
    setSettings({ openDocs: list, ...(pair === path ? { editorPair: null } : {}) })
    if (path === here) navigate(list.at(-1)?.path ?? '/library')
  }
  /* 19.8 — another document beside this one: from a tab's menu, View → Split with…, the tree, or a tab dropped on the right half */
  const openBeside = (path, label) => path !== here && setSettings((st) => ({
    openDocs: (st.openDocs ?? []).some((t) => t.path === path) ? st.openDocs : [...(st.openDocs ?? []), { path, label }],
    editorPair: path,
  }))
  const closeOthers = async (path) => { await openTab(path); setSettings((st) => ({ openDocs: (st.openDocs ?? []).filter((t) => t.path === path), editorPair: null })) }
  const [drop, setDrop] = useState(false)
  const TAB = 'text/x-folio-tab'
  const rightHalf = (e) => { const r = e.currentTarget.getBoundingClientRect(); return e.clientX > r.left + r.width / 2 }

  /* the page's paper and ink go with the file (plan 66 7.1), so it reads the same outside Write */
  const bodyStyle = [page.paper && `background-color: ${page.paper}`, page.ink && `color: ${page.ink}`].filter(Boolean).join('; ')
  const exported = () => new Blob([isRich ? `<!doctype html>\n<html><head><meta charset="utf-8"><title>${title}</title></head><body${bodyStyle ? ` style="${bodyStyle}"` : ''}>\n${withFonts(source)}\n</body></html>\n` : source], { type: isRich ? 'text/html' : isMd ? 'text/markdown' : 'text/plain' })
  const exportMd = () => {
    const url = URL.createObjectURL(exported())
    Object.assign(document.createElement('a'), { href: url, download: fileName }).click()
    URL.revokeObjectURL(url)
  }
  /* the rail top's Preview (the Editor's split button, plan 65 2.2): Markdown flips to its Preview; Text and Code open
     the file Export would write in a new tab. Decided for review */
  const preview = () => {
    if (isMd) { setMode((v) => (v === 'preview' ? 'split' : 'preview')); return }
    window.open(URL.createObjectURL(exported()), '_blank', 'noopener')
  }

  const done = async () => {
    if (dirty.current || !file) await save()
    if (pane) { setSettings({ editorPair: null }); return }
    navigate(where ? `/${where.collection}/${where.id}` : '/library')
  }

  /* an embed's Media list lands after the first draw (Media.jsx): draw the preview again then */
  const [listed, setListed] = useState(0)
  useEffect(() => { const on = () => setListed((n) => n + 1); addEventListener(MEDIA_LISTED, on); return () => removeEventListener(MEDIA_LISTED, on) }, [])
  const body = useMemo(() => embeds(source.replace(/^---\n[\s\S]*?\n---\n?/, ''), urlOf), [source, listed])

  /* 16.2 — any format to any other, from every format, before or after the first save. A saved file changes its
     extension in place (only the ones written here — the library's own Markdown stays Markdown). Text is rich or plain
     (TextEdit's Make Plain Text, ⇧⌘T). */
  /* in fxr every document is written here (plan 61 1.1): every one converts */
  const canConvert = true
  async function convertTo(f, lang) {
    /* Code opens on the language it had last (`ext` keeps it, Markdown's is `md`); from a Text that never was code, on
       Markdown, which Text turns into without losing a word */
    const language = f === 'code' ? (lang ?? (format === 'md' ? 'md' : LANGUAGES.some(([e]) => e === ext) ? ext : 'md')) : null
    const to = f === 'text' ? (kindOf(format) === 'text' ? format : 'rich') : f === 'code' ? (language === 'md' ? 'md' : 'code') : f
    const toExt = to === 'code' ? language : extOf(to)
    if (to === format && toExt === extension) return
    const fresh = !source.trim() || source === starterOf(format, ext)
    const next = fresh ? starterOf(to, toExt)
      : to === 'rich' ? (format === 'rich' ? source : toRich(source))
        : format === 'rich' ? (to === 'md' ? toMd(withoutFonts(source)) : toPlain(withoutFonts(source))) : source
    hist.current = { past: [], future: [], at: 0 }
    const nextExt = to === 'code' || to === 'md' ? toExt : ext
    if (file) {
      try {
        const made = await post('convert', { file, ext: toExt, page, source: to === 'rich' ? withFonts(next) : next })
        const path = `/edit/${made.collection}/${made.id}`
        ALIAS.keys[path] = routeKey
        MOVED.add(location.pathname); MOVED.delete(path)
        setSettings((st) => ({ openDocs: (st.openDocs ?? []).map((t) => (t.path === here ? { path, label: made.file.split('/').pop() } : t)) }))
        setFile(made.file); setWhere({ collection: made.collection, id: made.id })
        SESSION.set(path, { source: next, page, file: made.file, where: { collection: made.collection, id: made.id }, hist: hist.current, format: to, ext: nextExt, name, shelf })
        navigate(path, { replace: true })
      } catch (e) { setState(`Not changed — ${e.message}`); return }
    }
    dirty.current = false
    setSource(next); setFormat(to); setExt(nextExt)
  }
  const switchText = () => kindOf(format) === 'text' && convertTo(format === 'rich' ? 'txt' : 'rich')
  /* Version history (MW1, the Editor's window): Restore writes the version over the file (the copy it replaces kept as a
     version, as any save), then the page takes its text, format and page; Text's page is drawn again (`rev`) */
  const [rev, setRev] = useState(0)
  const restore = async (v) => {
    const w = v.item?.write
    if (!w || !file || !where) return
    try { await post('convert', { file, ext: w.ext, page: w.page ?? {}, source: w.source ?? '' }) } catch (e) { setState(`Not restored — ${e.message}`); return }
    const doc = findDoc(where.collection, where.id)
    hist.current = { past: [], future: [], at: 0 }
    dirty.current = false
    setSource(doc.source); setPage(doc.page ?? {}); setFormat(doc.format); setExt(doc.ext); setFile(doc.file); setName('')
    setSaved(Date.now()); setRev((n) => n + 1)
  }

  const showSource = !isMd || mode !== 'preview'
  const showPreview = isMd && mode !== 'write'
  const langLabel = CODE_LANGS.find(([e]) => e === ext)?.[2] ?? ext
  const formatLabel = { md: 'Markdown', rich: 'Rich text', txt: 'Plain text', code: `${langLabel} code` }[format]
  const insertText = (t) => { if (codeView.current) { codeView.current.dispatch(codeView.current.state.replaceSelection(t)); codeView.current.focus(); return } const a = area.current?.selectionStart ?? source.length, b = area.current?.selectionEnd ?? source.length; edit(source.slice(0, a) + t + source.slice(b), a + t.length) }
  const today = () => new Date().toISOString().slice(0, 10)
  /* placeholder text in Markdown's source (plan 66 9.1): a sentence at the caret, more as paragraphs of their own */
  const fillMd = (n) => {
    const a = area.current?.selectionStart ?? source.length, b = area.current?.selectionEnd ?? source.length
    if (n === LOREM_SENTENCE) return insertText(`${a && !/\s/.test(source[a - 1]) ? ' ' : ''}${lorem(n)}`)
    const pre = source.slice(0, a), post = source.slice(b)
    insertText(`${!pre || pre.endsWith('\n\n') ? '' : pre.endsWith('\n') ? '\n' : '\n\n'}${lorem(n).replace(/\n/g, '\n\n')}${!post || post.startsWith('\n\n') ? '' : post.startsWith('\n') ? '\n' : '\n\n'}`)
  }

  /* 19.7 — the bands he can hide, in his numbering */
  const shown = (k) => (k === 'tree' ? Boolean(tree) : k === 'rail' ? Boolean(rail) : !hidden[k])
  const bandItems = [['Writing mode', flipWriting, keyOf('W'), Boolean(writing)], ...BANDS.map(([k, l, key]) => (k === 'ruler' && !isRich ? null : [l, () => flipBand(k), keyOf(key), shown(k)])).filter(Boolean)]
  const splitItems = () => [
    ...tabs.filter((t) => t.path !== here).map((t) => [`Split with ${t.label}`, () => openBeside(t.path, t.label), '', t.path === paired]),
    ...(paired ? [['Close split', () => setSettings({ editorPair: null })]] : []),
  ]
  const chromeItems = () => [
    ['New document…', () => navigate('/new')], ['Back to library', done], '-',
    ...bandItems,
    ...(splitItems().length ? ['-', ...splitItems()] : []),
  ]

  /* ── the one shell (W16): every format hands in its own parts — `m` — and wears the same chrome ── */
  const shell = (m) => {
    /* the file's rows: the File menu, and the file name's own menu in the library rail's header */
    const fileRows = [['New document…', () => navigate('/new')], ['Rename…', heading1 ? null : () => { const n = prompt('File name', name || fileName); if (n != null && n.trim()) { dirty.current = true; setName(n.trim()) } }], ['Save', save, '⌘S'], [`Export .${extension}`, exportMd], '-', ['Version history…', file ? openVersions : null], '-', ['Back to library', done]]
    const menus = [
      ['File', fileRows],
      ['Edit', [['Undo', m.undo, '⌘Z'], ['Redo', m.redo, '⇧⌘Z'], '-', ...m.edit, '-', ['Find & replace', () => setFinding(true), '⌘F']]],
      ['Insert', m.insert],
      ['Format', [
        ...FORMATS.map(([f, l]) => [l, canConvert ? () => convertTo(f) : null, '', kindOf(format) === f]),
        ...(kindOf(format) === 'text' ? ['-', [format === 'rich' ? 'Make Plain Text' : 'Make Rich Text', switchText, '⇧⌘T']] : []),
        ...(m.format.length ? ['-', ...m.format] : []),
      ]],
      ['View', [...m.view, ...(m.view.length ? ['-'] : []), ...[['match', 'Canvas matches the theme'], ['light', 'Light canvas'], ['dark', 'Dark canvas']].map(([v, l]) => [l, () => onPage((p) => { const { paper: _p, ink: _i, ...rest } = p; return v === 'match' ? rest : { ...rest, ...CANVASES[v] } }), '', canvas === v]), '-', ...bandItems, ...(splitItems().length ? ['-', ...splitItems()] : [])]],
      ['Tools', [[`${m.stats.words} words, ${m.stats.chars} characters`], '-', ['Find & replace', () => setFinding(true), '⌘F'], ...(m.tools ?? []), '-', ['Command list…', () => setCommands(true), '⇧⌘P']]],
      ['Help', [['Undo, redo', null, '⌘Z ⇧⌘Z'], ['Save, find', null, '⌘S ⌘F'], ...m.help, ['Library, Rail', null, '[ ]'], ['Writing mode', null, 'W'], ['Show or hide a band', null, 'B F [ ] R'], ['Command list', null, '⇧⌘P or F1']]],
    ]
    /* the frame (plan 65 2.2, the Editor's): the library a left Rail with the file's name and saved line as its header;
       Document a right Rail under the Editor's rail top; over the page one tool row on the panel, at the page's text
       inset (80: the stage's 24 and the page's 56); the page on the stage; the status bar on the panel */
    /* the library rail's header is the Editor's (LeftRail's, pages/Editor.jsx): the file's name a ghost split button
       that opens the file's own menu, the saved line under it, the rail's toggle at the right. A new file is named
       from its title; Rename… names it before its first save, as the field it replaces did */
    const fileHeader = (
      <RailHeader docked size="sm"
        title={(
          <span ref={fileAt} className="-my-px -ml-1.5 flex min-w-0 max-w-[calc(100%+0.375rem)]">
            <ButtonSplit variant="kolbox" tone="ghost" menuLabel="File menu" aria-expanded={fileOpen}
              onClick={() => setFileOpen((o) => !o)} onMenu={() => setFileOpen((o) => !o)}
              className={`min-w-0 [&>button]:px-[5px]! [&>button:first-child]:min-w-0 ${fileOpen ? 'is-open' : ''}`}>
              <span className="truncate">{file ? file.split('/').pop() : fileName}</span>
            </ButtonSplit>
          </span>
        )}
        subtitle={<span role="status" className="flex items-center gap-1">{state || (saved ? <><Icon name="check" size={14} />Saved {ago(saved)}</> : 'Not saved yet')}</span>}
        /* plan 91 13.1 (audit 2026-12-03, as the File, Type and Deck heads): KOL's 24 button 12 down and 16 in, its
           tooltip under it with its key */
        actions={<Tooltip label="Hide the library" shortcut="[" triggerClassName="mt-1 mr-2 inline-flex"><Button variant="kolbox" iconOnly="panel-left" aria-label="Hide the library" onClick={() => flipBand('tree')} iconSize={16} /></Tooltip>} />
    )
    /* the rail's second row, as the Editor's Design and Prototype and its zoom: Write's two formats, and the zoom
       of the format that has one (Text's page, Code's type) */
    const kind = kindOf(format)
    const steps = m.zoom ? [...new Set([50, 75, 100, 125, 150, 200, m.zoom.value])].sort((a, b) => a - b) : []
    /* Text's zoom opens the Editor's own zoom menu (plan 66 1.2, Figma's): under the button, the field focused and
       selected, the zoom rows with their keys (no Zoom to fit in Wrap), then under a line Write's show and hide rows */
    const zoomRows = m.zoom?.in && [
      { label: 'Zoom in', shortcut: '⌘+', run: m.zoom.in },
      { label: 'Zoom out', shortcut: '⌘−', run: m.zoom.out },
      ...(m.zoom.fit ? [{ label: 'Zoom to fit', shortcut: '⇧1', run: m.zoom.fit }] : []),
      { label: 'Zoom to 50%', run: () => m.zoom.set(50) },
      { label: 'Zoom to 100%', shortcut: '⌘0', run: () => m.zoom.set(100) },
      { label: 'Zoom to 200%', run: () => m.zoom.set(200) },
    ]
    const bandRows = [...BANDS.filter(([k]) => k === 'ruler'), ...BANDS.filter(([k]) => k !== 'ruler')].map(([k, label, key]) => ({ label, shortcut: key, check: shown(k), run: () => flipBand(k) }))
    const railRow = <>
      {/* two formats (plan 66 2.1): the Editor's own tab part, as its Design and Prototype (RightRail.jsx, the zoom row) */}
      <TabsRow variant="kolbox" size="md" tabs={FORMATS.map(([value, label]) => ({ value, label }))} value={kind} onChange={(v) => v !== kind && convertTo(v)} className="bg-transparent!" />
      <span className="flex-1" />
      {zoomRows ? <Dropdown variant="kolbox" tone="grey" ariaLabel="Zoom" value={`${m.zoom.value}%`}
        menu={(z) => <MenuZoom {...z} zoom={m.zoom.value / 100} onZoom={(s) => m.zoom.set(s * 100)} rows={zoomRows} groups={[bandRows]} under select />}
        /* 4 of lead in place of the field's 12 (it has no fill at rest); lit while its menu is open, the selected tile and
           its text (Figma's, the split button's) */
        className={`${RAIL_ZOOM_LIT} shrink-0 pl-1!`} />
        : m.zoom && <Dropdown variant="kolbox" tone="grey" ariaLabel="Zoom" value={m.zoom.value} onChange={m.zoom.set} options={steps.map((n) => ({ value: n, label: `${n}%` }))}
        /* 4 of lead in place of the field's 12 (it has no fill at rest), or 100% does not fit beside three formats at 240 */
        className={`${RAIL_ZOOM} shrink-0 pl-1!`} />}
    </>
    return (
      <EditorShell docked
        left={tree && (
          <RailResize token="kol-kolbox-rail-left" side="left">
            <LibraryTree current={location.pathname} header={fileHeader} onNew={() => navigate('/new')} onContext={(e, path, label) => openCtx(e, [['Open', () => openTab(path)], ['Open beside', path === here ? null : () => openBeside(path, label)]])} />
          </RailResize>
        )}
        right={rail && (
          <RailResize token="kol-kolbox-rail-right" side="right">
            <Rail mode="docked" side="right" aria-label="Document" header={<RightRailTop row={railRow} onPreview={preview} onExport={exportMd} />}>
              {m.rail}
              <DocumentSections source={source} onApply={(next) => edit(next)} isMd={isMd} shelf={shelf} onShelf={(v) => { dirty.current = true; setShelf(v) }}
                format={formatLabel} fileName={file ? file.split('/').pop() : fileName} words={m.stats.words} lines={m.stats.lines} />
              <PageSection page={page} onPage={onPage} margins={m.margins} defaults={writePage?.margins} />
            </Rail>
          </RailResize>
        )}>
        <MainMenu menus={menus} />
        <MenuFile anchor={fileAt} open={fileOpen} onClose={() => setFileOpen(false)} groups={mainMenus([['File', fileRows]])[0].groups} />
        {commands && <CommandPalette menus={menus} onClose={() => setCommands(false)} />}
        <div className="flex h-full min-h-0 flex-col"
          onContextMenu={(e) => openCtx(e, [['Undo', m.undo, '⌘Z'], ['Redo', m.redo, '⇧⌘Z'], '-', ...m.edit, ...(m.context ?? (m.format.length && format !== 'code' ? ['-', ...m.format] : [])), '-', ['Find & replace', () => setFinding(true), '⌘F']])}>
          {!hidden.tools && (
            <ToolRow more={[...m.format, ...(m.format.length && m.insert.length ? ['-'] : []), ...m.insert, ...(m.tools?.length ? ['-', ...m.tools] : [])]}
              /* Undo and Redo at the toolbar's right end (user, 2026-11-04) */
              end={<div className="flex shrink-0 items-center gap-1">
                <Tooltip variant="kolbox" asChild label="Undo ⌘Z"><Button variant="kolbox" iconOnly="undo" aria-label="Undo" disabled={m.canUndo === false} onMouseDown={(e) => e.preventDefault()} onClick={m.undo} /></Tooltip>
                <Tooltip variant="kolbox" asChild label="Redo ⇧⌘Z"><Button variant="kolbox" iconOnly="redo" aria-label="Redo" disabled={m.canRedo === false} onMouseDown={(e) => e.preventDefault()} onClick={m.redo} /></Tooltip>
              </div>}>
              {m.toolbar}
            </ToolRow>
          )}
          {finding && <FindBar query={find} onQueryChange={(v) => { setFind(v); setHit(0) }} replacement={repl} onReplacementChange={setRepl} matchCase={matchCase} onMatchCase={setMatchCase}
            count={m.find.count} onPrev={m.find.prev} onNext={m.find.next} onReplace={m.find.replaceOne} onReplaceAll={m.find.replaceAll} onClose={() => setFinding(false)} />}
          {/* the ground round the page, the page's own colour (the user, 2026-11-28: "it shoud be same color but keep the padding"); View › Canvas flips it alone */}
          <CanvasTheme.Provider value={canvasTheme}>
            <div className="flex min-h-0 flex-1 flex-col">{m.surface}</div>
          </CanvasTheme.Provider>
          {!hidden.foot && <StatusBar variant="page" left={`${m.stats.words} words      ${m.stats.chars} characters      ${m.stats.lines} ${isRich ? 'paragraphs' : 'lines'}`}>
            {kindOf(format) === 'code' && <Dropdown variant="kolbox" tone="grey" size="xs" ariaLabel="Language" value={isMd ? 'md' : ext} disabled={!canConvert} onChange={(e) => convertTo('code', e)} options={LANGUAGES.map(([value, label]) => ({ value, label }))} />}
            {m.status}
          </StatusBar>}
        </div>
      </EditorShell>
    )
  }

  /* the plain surfaces: Markdown (source + preview), plain text and code share the textarea editor */
  const isCode = format === 'code'
  const cm = (fn) => () => { const v = codeView.current; if (v) { fn(v); v.focus() } }
  /* 19.5 — Code's own tools: on its toolbar row, in Tools, in the right-click menu and the command list */
  const codeTools = [['Format document', cm(formatDocument), '⇧⌥F'], ['Check', cm((v) => { openLintPanel(v); nextDiagnostic(v) })], ['Comment line', cm(toggleComment), '⌘/'], ['Fold all', cm(foldAll), '⌃⌥['], ['Unfold all', cm(unfoldAll), '⌃⌥]']]
  const zoomTo = (z) => setSettings({ codeZoom: Math.max(50, Math.min(200, z)) })
  const plain = () => shell({
    undo: isCode ? cm(cmUndo) : undo, redo: isCode ? cm(cmRedo) : redo,
    canUndo: isCode ? undefined : hist.current.past.length > 0, canRedo: isCode ? undefined : hist.current.future.length > 0,
    tools: isCode ? codeTools : [],
    zoom: isCode ? { value: codeZoom, set: zoomTo } : undefined,
    context: isCode ? ['-', ...codeTools] : undefined,
    stats: { words, chars: source.length, lines: lines.length },
    find: { count: find ? (hits.length ? `${Math.min(hit + 1, hits.length)} of ${hits.length}` : 'none') : '', next: () => goTo(hit + 1), prev: () => goTo(hit - 1), replaceOne, replaceAll },
    edit: [['Cut', () => clip('cut'), '⌘X'], ['Copy', () => clip('copy'), '⌘C'], ['Paste', () => clip('paste'), '⌘V'], ['Select all', isCode ? cm(cmSelectAll) : () => { area.current?.focus(); area.current?.select() }, '⌘A']],
    insert: isMd
      ? [['Image…', () => setPicking(true)], ['Link', () => shortcut(SHORTCUTS[3]), '⌘K'], ['Code block', () => shortcut(SHORTCUTS[6])], ['Horizontal rule', () => insertText('\n---\n')], '-', ['Date', () => insertText(today())],
        /* plan 66 9.1: as plain lines; Markdown has no sheet, so A page is Wrap's 400 words */
        { heading: 'Placeholder text' }, ['A sentence', () => fillMd(LOREM_SENTENCE)], ['A paragraph', () => fillMd(LOREM_PARAGRAPH)], ['A page', () => fillMd(LOREM_WRAP)]]
      : [['Date', () => insertText(today())], ['Date and time', () => insertText(new Date().toLocaleString('en-GB'))]],
    format: isMd ? [...[1, 2, 3, 4, 5, 6].map((n) => [`Heading ${n}`, () => heading(n)]), ['Body text', () => heading(0)], '-', ['Bold', () => shortcut(SHORTCUTS[1]), '⌘B'], ['Italic', () => shortcut(SHORTCUTS[2]), '⌘I'], ['Inline code', () => shortcut(SHORTCUTS[5])], ['List', () => shortcut(SHORTCUTS[4])], ['Quote', () => shortcut({ line: '> ' })]]
      : format === 'code' ? LANGUAGES.map(([e, label]) => [label, canConvert ? () => convertTo('code', e) : null, '', ext === e]) : [],
    view: isMd ? [['Write', () => setMode('write'), '', mode === 'write'], ['Split', () => setMode('split'), '', mode === 'split'], ['Preview', () => setMode('preview'), '', mode === 'preview']]
      : isCode ? [['Minimap', () => setSettings({ codeMap: !codeMap }), '', codeMap], '-', ['Zoom in', () => zoomTo(codeZoom + 10)], ['Zoom out', () => zoomTo(codeZoom - 10)], ['Actual size', () => zoomTo(100)]] : [],
    help: isMd ? [['Bold, italic, link', null, '⌘B ⌘I ⌘K']] : format === 'code' ? [['Indent, outdent', null, 'Tab ⇧Tab'], ['Comment line', null, '⌘/'], ['Fold, unfold here', null, '⌥⌘[ ⌥⌘]']] : [['Make Rich Text', null, '⇧⌘T']],
    toolbar: isMd ? <>
      {/* the mode tabs sit on the toolbar's bottom rule (13.1) */}
      <TabsRow variant="kolbox" tabs={[{ value: 'write', label: 'Write' }, { value: 'split', label: 'Split' }, { value: 'preview', label: 'Preview' }]} value={mode} onChange={setMode} className="mr-8 shrink-0" />
      <Dropdown variant="kolbox" tone="grey" ariaLabel="Heading" value={<span className="flex items-center gap-2"><Icon name="heading-6" />Heading</span>} onChange={heading} options={[...[1, 2, 3, 4, 5, 6].map((n) => ({ value: n, label: `Heading ${n}` })), { value: 0, label: 'Body text' }]}
        className="shrink-0" />
      {SHORTCUTS.slice(1).map((sc) => <Tool key={sc.label} icon={sc.icon} onMouseDown={(e) => e.preventDefault()} onClick={() => shortcut(sc)}>{sc.label}</Tool>)}
      <Tool icon="image" onClick={() => setPicking(true)}>Image</Tool>
    </> : format === 'txt' ? <>
      <Tool onClick={switchText}>Make Rich Text</Tool>
      <p className="ml-2 text-help text-oq-64">Plain text — no formatting, nothing to preview.</p>
    </> : <>
      {codeTools.map(([label, fn]) => <Button variant="kolbox" key={label} onClick={fn}>{label}</Button>)}
      <span className="mx-1 h-5 w-px shrink-0 bg-ui-line" />
      <Button variant="kolbox" iconLeft="search" onClick={() => setCommands(true)}>Commands</Button>
    </>,
    status: isCode ? <>
      <Button variant="kolbox" tone="ghost" onClick={cm((v) => { openLintPanel(v); nextDiagnostic(v) })} title="Go to the next problem">
        <span className="flex items-center gap-2.5 tabular-nums"><span className={problems.errors ? 'text-ui-error' : ''}>ⓧ {problems.errors}</span><span className={problems.warnings ? 'text-[#b7791f]' : ''}>⚠ {problems.warnings}</span></span>
      </Button>
      <span className="text-oq-64">{'UTF-8      LF'}</span>
    </> : <span className="text-oq-64">{'UTF-8      LF'}</span>,
    surface: isCode ? (
      /* the page on the stage: the stage's 24 round it, the page its own ground (one step off the stage) */
      <div {...ground} className="flex min-h-0 flex-1 bg-surface-primary p-6 text-surface-on-primary"><section className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface-primary pt-6" onKeyDown={(e) => {
        if (e.code === 'KeyF' && e.altKey && e.shiftKey && !e.metaKey) { e.preventDefault(); cm(formatDocument)(); return }
        if (!(e.metaKey || e.ctrlKey)) return
        const k = e.key.toLowerCase()
        if (k === 's') { e.preventDefault(); save() }
        if (k === 'f') { e.preventDefault(); setFinding(true) }
      }}>
        <div className="flex items-baseline justify-between px-14 pb-4.5">
          <p className="font-mono text-value/3 font-medium uppercase tracking-wider text-oq-64">Source</p>
          <p className="text-help text-oq-64">{tabLabel}</p>
        </div>
        <CodeEditor value={source} onChange={(v) => { if (v === source) return; dirty.current = true; setSource(v) }} ext={ext} dark={canvasTheme === 'dark'} zoom={codeZoom} minimap={codeMap} viewRef={codeView} onProblems={setProblems} />
      </section></div>
    ) : (
      <div {...ground} className="flex min-h-0 flex-1 bg-surface-primary p-6 text-surface-on-primary"><div className="grid min-h-0 flex-1 bg-surface-primary" style={{ gridTemplateColumns: showSource && showPreview ? '1fr 1fr' : '1fr' }}>
        {showSource && (
          <section className="flex min-h-0 min-w-0 flex-col overflow-y-auto overscroll-contain px-14 pt-6 pb-10">
            <div className="flex items-baseline justify-between pb-8.5">
              <p className="font-mono text-value/3 font-medium uppercase tracking-wider text-oq-64">Source</p>
              <p className="text-help text-oq-64">{isMd ? 'Plain text, with a little structure.' : tabLabel}</p>
            </div>
            {/* the highlighted lines sit under a transparent textarea with the same metrics, so the caret writes on them */}
            <div ref={scroller} className="relative font-mono text-sm/6">
              <div aria-hidden className="pointer-events-none">
                {lines.map((line, n) => (
                  <div key={n} className="grid grid-cols-[3rem_1fr]">
                    <span className="select-none text-xs/6 tabular-nums text-oq-64">{String(n + 1).padStart(2, ' ')}</span>
                    <span className={`whitespace-pre-wrap break-words ${isMd && MARKED.test(line) ? 'text-accent-primary' : ''}`}>{line ? (finding && finder && line.search(finder) >= 0 ? <Found line={line} finder={finder} /> : format === 'code' ? <CodeLine language={prismOf(ext)} line={line} /> : !isMd ? line : MARKED.test(line) ? line : <Tokens line={line} />) : '​'}</span>
                  </div>
                ))}
              </div>
              <textarea ref={area} data-source value={source} onChange={(e) => edit(e.target.value)} onKeyDown={onKey} onPaste={onPaste} spellCheck={format !== 'code'} aria-label="Source"
                className="absolute inset-y-0 right-0 left-12 resize-none overflow-hidden whitespace-pre-wrap break-words bg-transparent p-0 text-transparent caret-surface-on-primary outline-none selection:bg-accent-tint selection:text-transparent" />
            </div>
          </section>
        )}
        {showPreview && (
          <section className="min-h-0 min-w-0 overflow-y-auto overscroll-contain border-l border-ui-line px-14 pt-6 pb-10">
            <div className="flex items-baseline justify-between pb-7.5">
              <p className="font-mono text-value/3 font-medium uppercase tracking-wider text-oq-64">Preview</p>
              <p className="text-help text-oq-64">How your document reads</p>
            </div>
            <div className="write-type flex max-w-152 flex-col gap-5">
              <Markdown remarkPlugins={[remarkGfm]} components={PREVIEW}>{body}</Markdown>
            </div>
          </section>
        )}
      </div></div>
    ),
  })

  /* W18 — a second document beside this one: the paired tab opens in a frame on the right */
  const paired = !pane && pair && pair !== here && tabs.some((t) => t.path === pair) ? pair : null

  const editor = <>
    {/* the document header (the crumb, the name, Export, Done, the shelf) left the top (plan 65 2.2): the name and
        the saved line are the library rail's header, Export the rail top's, Done is File › Back to library, the shelf
        is Document's; the old block is in _tmp/2026-11-28-plan65/retired/Writer.before-two.jsx.txt */}
    {isRich
      ? <Rich key={`${routeKey}:${rev}`} source={source} sheet={page} onSheet={onPage} find={find} repl={repl} matchCase={matchCase} onFind={() => setFinding(true)} onSave={save} onPlain={switchText}
          onInput={(html) => { if (html === source || (!source && html === '<p><br></p>')) return; dirty.current = true; setSource(html) }}>
          {(r) => shell({ ...r, edit: r.menus.edit, insert: r.menus.insert, format: r.menus.format, view: r.menus.view, help: [...r.menus.help, ['Make Plain Text', null, '⇧⌘T']] })}
        </Rich>
      : plain()}
  </>

  return (
    <>
      {/* the editor fills the window and never scrolls as a page — source and preview scroll inside; no masthead here,
          the breadcrumb leads back (user, 2026-11-04) */}
      <div className="flex h-full flex-col overflow-hidden" onContextMenu={(e) => openCtx(e, chromeItems())}>

      {/* the document tab strip is gone (his, 2026-11-28: "we dont want the tabs, we have tabs in the browser, we will
          use tabs in the taurus app later"); the block is kept in _tmp/2026-11-28-writer/tab-strip.jsx.txt */}

      <div className="relative flex min-h-0 flex-1 flex-col"
        onDragOver={(e) => { if (!e.dataTransfer.types.includes(TAB)) return; e.preventDefault(); setDrop(rightHalf(e)) }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false) }}
        onDrop={(e) => { const raw = e.dataTransfer.getData(TAB); setDrop(false); if (!raw) return; e.preventDefault(); const t = JSON.parse(raw); if (rightHalf(e)) openBeside(t.path, t.label) }}>
      {paired ? (
        <div className="flex min-h-0 flex-1">
          <div className="flex min-w-0 flex-1 flex-col">{editor}</div>
          {/* ponytail: the second document is the same editor in a frame — its own state, the library and settings shared
              through storage; one component tree holding two documents when a frame gets in the way */}
          <iframe title="The document beside" src={hrefOf(`${paired}${paired.includes('?') ? '&' : '?'}pane`)} className="min-w-0 flex-1 border-l border-ui-line bg-surface-primary" />
        </div>
      ) : editor}
      {drop && <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-40 w-1/2 border-2 border-accent-primary bg-accent-tint" />}
      </div>

      <VersionsHost fileId={file ? where?.id : null} onRestore={restore} />
      {picking && <ImagePicker urlOf={urlOf} onPick={insertImage} onClose={() => setPicking(false)} />}

      {keysOpen && <WindowShortcuts sections={sheetOf(formatLabel)} onClose={() => setKeysOpen(false)} />}
      {ctx && <Menu open anchor={ctx} aria-label="Context" items={menuItems(ctx.items)} onClose={closeCtx} />}
      </div>
    </>
  )
}
