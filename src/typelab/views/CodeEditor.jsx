/* The Code rail (plan 06, 4.1 and 4.2; plan 13; plan 70 1.4: a panel, no longer a view; plan 71 1.2: a rail with a drag
 * edge): beside the canvas at its right edge, full height. The text is the letter's recipe, regenerated live; edits are
 * kept as a draft and not parsed yet. */

import { Rail } from '@kolkrabbi/kol-component'
import { useState } from 'react'
import { StatusBar } from '../../writer/EditorChrome.jsx'

/* number, string, key: enough colour to read the shape of the recipe, in fxr's roles (plan 69 1.1: was three fixed hexes) */
const TOKEN = /("[^"]*")|(-?\d+(?:\.\d+)?)|([A-Za-z_][\w.]*)(?=\s*[:(])/g

function highlight(line) {
  const out = []
  let at = 0
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > at) out.push(line.slice(at, m.index))
    const cls = m[1] ? 'text-oq-64' : m[2] ? 'text-(--kol-accent-secondary)' : 'text-accent-primary'
    out.push(<span key={m.index} className={cls}>{m[0]}</span>)
    at = m.index + m[0].length
  }
  out.push(line.slice(at))
  return out
}

export default function CodeEditor({ name, recipe }) {
  const [draft, setDraft] = useState(null)
  const [base, setBase] = useState(name)
  /* a new letter drops the draft */
  if (base !== name) { setBase(name); setDraft(null) }
  const text = draft ?? recipe
  const lines = text.split('\n')
  const font = 'font-mono text-[14px] leading-[22px] whitespace-pre'

  return (
    /* fxr (plan 68 2.1, his ruling: one ground colour, edges are 1 px lines). Plan 71 1.2: a Rail (fxr's, its 1 px line
       at its left, the rails' fill), sized by its RailResize wrapper (TypeScreen.jsx) through `--kol-kolbox-rail-w`, its
       default wide enough for the recipe's longest line (`--kol-kolbox-rail-code-w`, kolbox.css). It may shrink to keep
       the canvas 200 wide, so its body still scrolls sideways.
       Plan 69 1.1: the header is Write's Code header (its Source label and the help beside it, Writer.jsx) and the foot
       Write's status bar (EditorChrome.jsx StatusBar), same parts, same numbers */
    <Rail mode="docked" side="right" aria-label="Code" className="max-w-full pt-6 text-surface-on-primary"
      header={(
        <header data-code-editor-head className="flex items-baseline justify-between px-14 pb-4.5">
          <p className="font-mono text-value/3 font-medium uppercase tracking-wider text-oq-64">{name}.recipe</p>
          <p className="text-help text-oq-64">{draft == null ? 'Live' : 'Edited'}</p>
        </header>
      )}
      footer={(
        <div data-recipe-status>
          <StatusBar variant="page" left={draft == null ? 'Recipe live, follows the parameters' : 'Edited, the recipe is not parsed yet'} />
        </div>
      )}>
      <div data-code-body className="flex min-h-full overflow-x-auto py-5">
        <div aria-hidden className={`${font} select-none pl-6 pr-5 text-right text-oq-64`}>{lines.map((_, i) => <div key={i}>{i + 1}</div>)}</div>
        <div className="relative min-w-0 flex-1 pr-6">
          <pre aria-hidden className={`${font} m-0 text-surface-on-primary`}>{lines.map((l, i) => <div key={i}>{l ? highlight(l) : ' '}</div>)}</pre>
          <textarea data-recipe spellCheck={false} value={text} onChange={(e) => setDraft(e.target.value)}
            className={`${font} absolute inset-0 resize-none overflow-hidden border-0 bg-transparent p-0 pr-6 text-transparent caret-surface-on-primary outline-none`} />
        </div>
      </div>
    </Rail>
  )
}
