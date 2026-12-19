/* node src/controls.check.mjs: every control is KOL's (plan 90 2.1, his ruling 2026-12-03: "any controls dropdowns,
   buttons etc. come from ds"). Runs scripts/controls.audit.mjs and fails on any hit in its swap part: a plain
   <button>, <select>, <input> or <textarea>, an element given a control role, or a `!` that changes a KOL control's
   look, outside the phone code (src/editor/mobile/, frozen until plan 81) and not in scripts/controls.allow.json (his
   layout, native and false-hit rulings, and the gaps waiting on a KOL ticket, each with its gap number).
   A new hand-made control is swapped to its KOL part, or raised with him and, on his word, entered in the allow list.
   It also fails if the sweep stops reading a whole opening tag (a forced style after an arrow handler, the kind it
   once missed). Prints the counts; exit 1 on a fail. */
import { audit, openingTag } from '../scripts/controls.audit.mjs'

const { hits } = audit()
const swap = hits.filter((h) => h.part === 'swap')
const count = (p) => hits.filter((h) => h.part === p).length
let fail = false
for (const h of swap) { console.log(`${h.file}:${h.line}  ${h.what}  (KOL: ${h.kol ?? 'none shipped'})`); fail = true }
/* on a tag of its own: the last one in src/ went with the forks (plan 105 5.1) */
if (!/rounded-full!/.test(openingTag('<Button onClick={() => a > 1} className="rounded-full!">', 0))) { console.log('the sweep no longer reads a forced style after an arrow handler'); fail = true }
console.log(`controls: swap ${swap.length}, gap ${count('gap')}, allowed ${count('allowed')}, frozen ${count('frozen')}`)
process.exit(fail ? 1 : 0)
