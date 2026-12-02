/* TEXT TO MARKDOWN (plan 77 MW7, 1.27; its own module for its check, 1.34): the page's blocks and marks as Markdown's,
   a blank line between blocks, anything else its words. `root`: the page's HTML as DOM nodes (Writer.jsx parses it).
   Read: nodeType, tagName, childNodes, children, textContent, getAttribute. */
export function mdOf(d) {
  const inline = (n) => [...n.childNodes].map((c) => {
    if (c.nodeType === 3) return c.textContent
    if (c.nodeType !== 1) return ''
    const t = c.tagName.toLowerCase(), inner = inline(c)
    if (t === 'br') return '\n'
    if (!inner.trim() && t !== 'img') return inner
    if (t === 'b' || t === 'strong') return `**${inner}**`
    if (t === 'i' || t === 'em') return `*${inner}*`
    if (t === 'code') return `\`${inner}\``
    if (t === 'a') return `[${inner}](${c.getAttribute('href') ?? ''})`
    if (t === 'img') return `![${c.getAttribute('alt') ?? ''}](${c.getAttribute('src') ?? ''})`
    return inner
  }).join('')
  const blocks = (n, depth = 0) => [...n.childNodes].flatMap((c) => {
    if (c.nodeType === 3) return c.textContent.trim() ? [c.textContent.trim()] : []
    if (c.nodeType !== 1) return []
    const t = c.tagName.toLowerCase()
    if (/^h[1-6]$/.test(t)) return [`${'#'.repeat(+t[1])} ${inline(c).trim()}`]
    if (t === 'ul' || t === 'ol') return [[...c.children].filter((li) => li.tagName === 'LI').map((li, i) => {
      const own = [...li.childNodes].filter((x) => !(x.nodeType === 1 && /^(UL|OL)$/.test(x.tagName)))
      const sub = [...li.children].filter((x) => /^(UL|OL)$/.test(x.tagName)).flatMap((x) => blocks({ childNodes: [x] }, depth + 1))
      return [`${'  '.repeat(depth)}${t === 'ol' ? `${i + 1}.` : '-'} ${inline({ childNodes: own }).trim()}`, ...sub].join('\n')
    }).join('\n')]
    if (t === 'blockquote') return [inline(c).trim().split('\n').map((l) => `> ${l}`).join('\n')]
    if (t === 'hr') return ['---']
    if (t === 'div' && [...c.children].some((x) => /^(P|H[1-6]|UL|OL|BLOCKQUOTE|DIV)$/.test(x.tagName))) return blocks(c, depth)
    const text = inline(c).replace(/\n+$/, '')
    return text.trim() ? [text] : []
  })
  const md = blocks(d).join('\n\n')
  return md ? `${md}\n` : ''
}
