/* node src/editor/home/docCover.check.mjs — a document cover's lines (docCover.js) */
import assert from 'node:assert/strict'
import { coverText, coverSpec } from './docCover.js'

assert.equal(coverText({ ext: 'md', source: '---\ndate: 2026-11-28\nlanguage: en\n---\n# Title\n\nFirst line\n' }), '# Title\nFirst line')
assert.equal(coverText({ ext: 'md', source: '---\r\ndate: x\r\n---\r\nBody' }), 'Body')
assert.equal(coverText({ ext: 'txt', source: '---\nkept in text\n' }), '---\nkept in text')
assert.equal(coverText({ ext: 'html', source: '<link rel="stylesheet" href="x">\n<h1>Hello &amp; <b>world</b></h1><p>Second&nbsp;line<br>third</p>' }), 'Hello & world\nSecond line\nthird')
assert.equal(coverText({ ext: 'js', source: 'a\nb\nc\nd\ne\nf' }), 'a\nb\nc\nd')
assert.equal(coverText({ ext: 'md', source: 'x'.repeat(300) }).length, 110)
assert.equal(coverText({ ext: 'md', source: '' }), '')
assert.equal(coverSpec({ ext: 'md', source: 'One\nTwo' }).layers[1].text, 'One\nTwo')
console.log('docCover: ok')
