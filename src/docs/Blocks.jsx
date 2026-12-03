/* Blocks (plan 85 1.1): a doc's parsed markdown (content.js) drawn as plain elements under `.docs-prose`, styled by
 * docs.css. Taken from kol-atlas's docs reader (apps/website/src/site/docs/blocks/Blocks.jsx and Code.jsx, 2026-12-03),
 * cut to the blocks fxr's docs use, in fxr's type and colours. A link to another doc is its route on the site; one to a
 * doc outside the site (the repo's operations vault) is drawn as its text. */
import { useState } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import { featureOf, resolve } from './content.js'

const KW = 'import|from|export|default|const|let|var|new|return|await|async|function|if|else|for|in|of|while|class|true|false|null|try|catch|with|as|yield|type|interface'
const RULES = (lang) => new RegExp([
  /^(sh|bash|shell|python|py|yaml|toml|ini)$/.test(lang) ? '(#.*$)' : '(\\/\\/.*$)',
  '("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'|`[^`]*`)',
  '(\\b\\d[\\d_.]*\\b)',
  `\\b(${KW})\\b`,
  '([A-Za-z_][\\w.]*)(?=\\()',
  '(\\s--?[a-z][\\w-]*)',
].join('|'), 'g')
const KIND = [null, 'c', 's', 'n', 'k', 'f', 'a']
/* tokens: comment, string, number, keyword, a name before "(", a flag; everything else plain */
function tint(line, lang) {
  if (lang === 'json') lang = 'js'
  if (!lang || lang === 'text' || lang === 'md') return [line]
  const out = []
  let at = 0
  for (const m of line.matchAll(RULES(lang))) {
    if (m.index > at) out.push(line.slice(at, m.index))
    const g = m.findIndex((x, i) => i > 0 && x !== undefined)
    out.push(<span key={m.index} data-t={KIND[g]}>{m[0]}</span>)
    at = m.index + m[0].length
  }
  if (at < line.length) out.push(line.slice(at))
  return out
}

export function Copy({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false)
  return (
    <button type="button" aria-label={label} onClick={() => { navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1200) }}
      className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted transition-colors hover:bg-hover hover:text-text">
      <IconLoader name={done ? 'check' : 'copy'} size={16} />
    </button>
  )
}

function Code({ b }) {
  const shell = /^(sh|bash|shell)$/.test(b.lang)
  const lines = b.code.replace(/\n$/, '').split('\n')
  return (
    <figure className="docs-code">
      <figcaption className="docs-code-bar"><span className="docs-code-title">{b.lang || 'text'}</span><Copy text={b.code} /></figcaption>
      <pre className="docs-code-body"><code>{lines.map((l, i) => <span key={i} className="docs-code-line" data-prompt={(shell && l.trim() && !l.trim().startsWith('#')) || undefined}>{tint(l, b.lang)}{'\n'}</span>)}</code></pre>
    </figure>
  )
}

export function Inline({ tokens = [], from }) {
  return tokens.map((t, i) => {
    if (t.type === 'code') return <code key={i}>{t.content}</code>
    if (t.type === 'bold') return <strong key={i}>{t.tokens ? <Inline tokens={t.tokens} from={from} /> : t.content}</strong>
    if (t.type === 'italic') return <em key={i}>{t.tokens ? <Inline tokens={t.tokens} from={from} /> : t.content}</em>
    if (t.type === 'link') {
      const to = resolve(t.url, from)
      if (to === null) return <span key={i}>{t.text}</span>
      return <a key={i} href={to} {...(/^https?:/.test(to) ? { target: '_blank', rel: 'noreferrer' } : {})}>{t.text}</a>
    }
    if (t.type === 'image') return <img key={i} src={t.src} alt={t.alt} />
    if (t.type === 'hashtag') return <span key={i}>#{t.tag}</span>
    if (t.type === 'footnote') return <sup key={i}>{t.key}</sup>
    const parts = String(t.content ?? '').split(/<kbd>(.*?)<\/kbd>/g)
    return parts.map((p, j) => (j % 2 ? <kbd key={i + '-' + j}>{p}</kbd> : p))
  })
}

/* a feature's identity line (Names and icons): the glyph as the strip draws it, the name, the address, the icon's name */
function Feature({ id }) {
  const f = featureOf(id)
  if (!f) return null
  return (
    <p data-docs-feature={id} data-label={f.label} data-icon={f.icon} className="flex flex-wrap items-center gap-3">
      <IconLoader name={f.icon} size={18} className="text-text" /><strong>{f.label}</strong><code>{f.address}</code><code>{f.icon}</code>
    </p>
  )
}

const CALLOUT = { NOTE: ['info', 'Note'], TIP: ['sparkle', 'Tip'], WARNING: ['alert-triangle', 'Warning'] }

export function Block({ b, from }) {
  const I = (p) => <Inline from={from} {...p} />
  switch (b.type) {
    case 'h': {
      const H = 'h' + b.level
      return <H id={b.id} className="docs-h"><I tokens={b.tokens} /><a href={'#' + b.id} className="docs-anchor" aria-label="Link to this heading"><IconLoader name="link" size={14} /></a></H>
    }
    case 'p': return <p><I tokens={b.tokens} /></p>
    case 'list': {
      const L = b.ordered ? 'ol' : 'ul'
      return <L>{b.items.map((it, i) => <li key={i}><I tokens={it.tokens} />{it.children && <Block b={it.children} from={from} />}</li>)}</L>
    }
    case 'code': return b.lang === 'feature' ? <Feature id={b.code.trim()} /> : <Code b={b} />
    case 'callout': return (
      <aside className="docs-callout" data-kind={b.kind.toLowerCase()}>
        <IconLoader name={CALLOUT[b.kind][0]} size={18} className="docs-callout-icon" />
        <div><p className="docs-callout-title">{CALLOUT[b.kind][1]}</p><Blocks blocks={b.blocks} from={from} /></div>
      </aside>
    )
    case 'quote': return <blockquote><Blocks blocks={b.blocks} from={from} /></blockquote>
    case 'hr': return <hr />
    case 'table': return (
      <div className="docs-table" data-kind={b.kind}>
        <table>
          {b.kind !== 'kv' && <thead><tr>{b.head.map((h, i) => <th key={i} style={{ textAlign: b.align[i] }}><I tokens={h} /></th>)}</tr></thead>}
          <tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((c, j) => (b.kind === 'kv' && j === 0 ? <th key={j} scope="row"><I tokens={c} /></th> : <td key={j} style={{ textAlign: b.align[j] }}><I tokens={c} /></td>))}</tr>)}</tbody>
        </table>
      </div>
    )
    case 'figure': return b.src ? <figure className="docs-figure-img"><img src={b.src} alt={b.alt} loading="lazy" />{b.caption.length > 0 && <figcaption><I tokens={b.caption} /></figcaption>}</figure> : null
    default: return null
  }
}

export default function Blocks({ blocks, from }) {
  return blocks.map((b, i) => <Block key={i} b={b} from={from} />)
}
