/* A GIF WRITER (plan 105 2.4): frames of RGBA in, the file's bytes out. Each frame has its own palette: its exact colours when
   there are 256 or fewer, else 256 cut from them (median cut over 5 bits a channel). GIF counts time in hundredths of a
   second, so a frame's delay is rounded against the clip's own clock and the clip keeps its length. */
const u16 = (n) => [n & 255, (n >> 8) & 255]

/* RGBA → { palette: [[r, g, b]], index: Uint8Array } */
export function indexed(data) {
  const px = new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4), index = new Uint8Array(px.length)
  const seen = new Map(), palette = []
  let last = -1, li = 0, i = 0
  for (; i < px.length; i++) {
    const c = px[i] & 0xffffff
    if (c !== last) {
      let k = seen.get(c)
      if (k === undefined) { if (palette.length === 256) break; k = palette.length; seen.set(c, k); palette.push([c & 255, (c >> 8) & 255, (c >> 16) & 255]) }
      last = c; li = k
    }
    index[i] = li
  }
  if (i === px.length) return { palette, index }
  /* too many: the colours in buckets of 5 bits, the box of buckets with the widest side cut at its middle until there are 256 */
  const cell = (c) => ((c & 0xf8) << 7) | (((c >> 8) & 0xf8) << 2) | (((c >> 16) & 0xf8) >> 3)
  const n = new Uint32Array(32768), sum = [new Float64Array(32768), new Float64Array(32768), new Float64Array(32768)]
  for (const c of px) { const b = cell(c); n[b]++; sum[0][b] += c & 255; sum[1][b] += (c >> 8) & 255; sum[2][b] += (c >> 16) & 255 }
  const side = (b, a) => (b >> (10 - a * 5)) & 31
  const box = (cells) => {
    let axis = 0, wide = -1
    for (let a = 0; a < 3; a++) { let lo = 31, hi = 0; for (const b of cells) { const v = side(b, a); if (v < lo) lo = v; if (v > hi) hi = v } if (hi - lo > wide) { wide = hi - lo; axis = a } }
    return { cells, axis, wide }
  }
  const boxes = [box([...n.keys()].filter((b) => n[b]))]
  while (boxes.length < 256) {
    let at = 0
    boxes.forEach((b, k) => { if (b.wide > boxes[at].wide) at = k })
    if (boxes[at].wide <= 0) break
    const { cells, axis } = boxes[at]
    cells.sort((a, b) => side(a, axis) - side(b, axis))
    let half = cells.reduce((s, b) => s + n[b], 0) / 2, k = 0
    while (k < cells.length - 2 && half > n[cells[k]]) half -= n[cells[k++]]
    boxes.splice(at, 1, box(cells.slice(0, k + 1)), box(cells.slice(k + 1)))
  }
  const of = new Uint8Array(32768)
  const cut = boxes.map(({ cells }, k) => {
    let m = 0; const s = [0, 0, 0]
    for (const b of cells) { of[b] = k; m += n[b]; for (let a = 0; a < 3; a++) s[a] += sum[a][b] }
    return s.map((v) => Math.round(v / m))
  })
  for (let j = 0; j < px.length; j++) index[j] = of[cell(px[j])]
  return { palette: cut, index }
}

/* GIF's LZW: codes grow from `size` + 1 bits to 12, then the table starts over */
function lzw(index, size) {
  const out = [], clear = 1 << size, end = clear + 1
  let bits = 0, held = 0, width = size + 1, next = end + 1, table = new Map()
  const put = (code) => { held |= code << bits; bits += width; while (bits >= 8) { out.push(held & 255); held >>>= 8; bits -= 8 } }
  put(clear)
  let cur = index[0]
  for (let i = 1; i < index.length; i++) {
    const k = index[i], key = (cur << 8) | k, code = table.get(key)
    if (code !== undefined) { cur = code; continue }
    put(cur)
    if (next < 4096) { if (next === 1 << width) width++; table.set(key, next++) } else { put(clear); table = new Map(); width = size + 1; next = end + 1 }
    cur = k
  }
  put(cur)
  /* a reader makes its entry one code later, so its width can step up for the end code */
  if (next === 1 << width && width < 12) width++
  put(end)
  if (bits) out.push(held & 255)
  return out
}

export function gifWriter(width, height, { loop = true } = {}) {
  const parts = [Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, ...u16(width), ...u16(height), 0x70, 0, 0,
    ...(loop ? [0x21, 0xff, 11, ...[...'NETSCAPE2.0'].map((c) => c.charCodeAt(0)), 3, 1, 0, 0, 0] : [])])]
  let clock = 0
  return {
    /* a frame that stands from `clock` to `until`, both in seconds from the start */
    frame(data, until) {
      const { palette, index } = indexed(data)
      const size = Math.max(2, Math.ceil(Math.log2(Math.max(2, palette.length))))
      const delay = Math.max(2, Math.round(until * 100) - clock); clock += delay
      const colours = Array.from({ length: 1 << size }, (_, i) => palette[i] ?? [0, 0, 0]).flat()
      const codes = lzw(index, size), body = new Uint8Array(codes.length + Math.ceil(codes.length / 255) + 1)
      let at = 0
      for (let i = 0; i < codes.length; i += 255) { const n = Math.min(255, codes.length - i); body[at++] = n; for (let j = 0; j < n; j++) body[at++] = codes[i + j] }
      parts.push(Uint8Array.from([0x21, 0xf9, 4, 4, ...u16(delay), 0, 0, 0x2c, 0, 0, 0, 0, ...u16(width), ...u16(height), 0x80 | (size - 1), ...colours, size]), body)
    },
    end: () => new Blob([...parts, Uint8Array.from([0x3b])], { type: 'image/gif' }),
  }
}
