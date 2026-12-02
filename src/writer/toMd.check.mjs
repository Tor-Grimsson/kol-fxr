// Text to Markdown (plan 77 1.27, 1.34): run with `node src/writer/toMd.check.mjs`. Headings keep their marks,
// paragraphs stand a blank line apart, lists, bold, italic, code, links and images take their marks.
// The page's HTML is read by a small stand-in for the DOM: the few node fields mdOf reads.
import assert from 'node:assert/strict'
import { mdOf } from './toMd.js'

const VOID = new Set(['br', 'hr', 'img'])
function parse(html) {
  const root = el('div', {}); const stack = [root]
  for (const m of html.matchAll(/<\/?([a-z0-9]+)([^>]*)>|([^<]+)/gi)) {
    const top = stack.at(-1)
    if (m[3] != null) { top.childNodes.push({ nodeType: 3, textContent: m[3] }); continue }
    if (m[0][1] === '/') { stack.pop(); continue }
    const attrs = Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]))
    const node = el(m[1], attrs); top.childNodes.push(node)
    if (!VOID.has(m[1].toLowerCase())) stack.push(node)
  }
  return root
}
function el(tag, attrs) {
  const n = { nodeType: 1, tagName: tag.toUpperCase(), childNodes: [], getAttribute: (k) => attrs[k] ?? null }
  Object.defineProperty(n, 'children', { get: () => n.childNodes.filter((c) => c.nodeType === 1) })
  Object.defineProperty(n, 'textContent', { get: () => n.childNodes.map((c) => c.textContent).join('') })
  return n
}
const md = (html) => mdOf(parse(html))

assert.equal(md('<h1>Title</h1><p>One</p><p>Two</p>'), '# Title\n\nOne\n\nTwo\n')
assert.equal(md('<h3>Three</h3>'), '### Three\n')
assert.equal(md('<p>a <b>bold</b>, <i>it</i>, <code>x</code> and <a href="https://k.is">link</a></p>'), 'a **bold**, *it*, `x` and [link](https://k.is)\n')
assert.equal(md('<ul><li>one</li><li>two<ol><li>deep</li></ol></li></ul>'), '- one\n- two\n  1. deep\n')
assert.equal(md('<p><br></p><blockquote>said</blockquote><hr>'), '> said\n\n---\n')
assert.equal(md('<p><img alt="cap" src="i.png"></p>'), '![cap](i.png)\n')
console.log('toMd: 6 of 6 hold')
