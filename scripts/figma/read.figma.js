// plan 119 3.3: a drawn screen read back, one row an instance: set~box~props~icon~hex/alpha~opacity~visible~opacityOwn~published (compact2readback.mjs reads it).
// Arguments: ids ([[name, node id]]), keep (rows of an earlier read to keep in front), shots (a text to pack the same way). Published means the set comes from a library and still imports by its key.
const OUT = []; const live = {}; const pub = async (m) => { if (!m.remote) return 0; const s = m.parent?.type === 'COMPONENT_SET' ? m.parent : m; return (live[s.key] ??= (s === m ? figma.importComponentByKeyAsync(s.key) : figma.importComponentSetByKeyAsync(s.key)).then(() => 1, () => 0)) }
const r1 = (v) => Math.round(v * 10) / 10; const hex = (c) => [c.r, c.g, c.b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
for (const [NAME, SID] of ids) {
  const s = await figma.getNodeByIdAsync(SID); const ox = s.absoluteTransform[0][2], oy = s.absoluteTransform[1][2]; const rows = []
  const ink = (n) => { const v = n.findOne((x) => x.type === 'VECTOR' || x.type === 'BOOLEAN_OPERATION'); const p = v?.strokes?.find((q) => q.visible !== false) || (v?.fills !== figma.mixed && v?.fills?.find((q) => q.visible !== false)); return p?.color ? hex(p.color) + '/' + Math.round((p.opacity ?? 1) * 100) / 100 : '' }
  const walk = async (n, op, vis) => { for (const c of n.children ?? []) { const o = op * (c.opacity ?? 1), v = vis && c.visible !== false; if (!v) continue
    if (c.type === 'INSTANCE') { const mc = await c.getMainComponentAsync(); const set = mc?.parent?.type === 'COMPONENT_SET' ? mc.parent : mc; const bare = set && /^[a-z0-9-]+$/.test(set.name)
      if (set && !(bare && n.name === 'IconLoader')) { const pr = []; for (const [k, q] of Object.entries(c.componentProperties)) { const kk = k.split('#')[0]; if (bare) continue; pr.push(kk + '=' + (q.type === 'INSTANCE_SWAP' ? (await figma.getNodeByIdAsync(q.value))?.name : q.type === 'SLOT' ? 'slot' : String(q.value).slice(0, 60).replace(/[~|\n]/g, ' '))) }
        let icon = '', f = ''; if (set.name === 'IconLoader' || bare) { const g = bare ? c : c.findOne((x) => x.type === 'INSTANCE'); const gm = g && await g.getMainComponentAsync(); icon = gm ? (gm.parent?.type === 'COMPONENT_SET' ? gm.parent.name + (gm.variantProperties?.solid === 'true' ? '-solid' : '') : gm.name) : ''; f = ink(c) } else { const p = c.fills !== figma.mixed && c.fills?.find((q) => q.visible !== false); if (p?.color) f = hex(p.color) + '/' + Math.round((p.opacity ?? 1) * 100) / 100 }
        const b = c.absoluteBoundingBox; rows.push([set.name, [r1(b.x - ox), r1(b.y - oy), r1(b.width), r1(b.height)].join(','), pr.join('|'), icon, f, Math.round(o * 100) / 100, 1, (!c.boundVariables?.opacity && Math.abs(c.opacity - mc.opacity) > 0.01) ? 1 : 0, await pub(mc)].join('~')) } }
    await walk(c, o, v) } }
  await walk(s, 1, true); OUT.push('@@' + NAME + '\n' + rows.join('\n'))
}
/* the rows leave as the pixels' neighbour: a PNG with a text chunk, set on the carrier */
const T = []; for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[i] = c >>> 0 }
const crc = (a) => { let c = 0xffffffff; for (const b of a) c = T[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }; const u32 = (v) => [v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255]
const png = (text) => { const utf = unescape(encodeURIComponent(text)); const parts = [[137, 80, 78, 71, 13, 10, 26, 10]]; const chunk = (n, d) => { const b = [...n].map((x) => x.charCodeAt(0)); const body = new Uint8Array(b.length + d.length); body.set(b); body.set(d, b.length); parts.push(u32(d.length), body, u32(crc(body))) }
const raw = [0, 40, 40, 40]; let A = 1, B = 0; for (const x of raw) { A = (A + x) % 65521; B = (B + A) % 65521 }
chunk('IHDR', [...u32(1), ...u32(1), 8, 2, 0, 0, 0]); const d = new Uint8Array(utf.length + 4); d.set([107, 111, 108, 0]); for (let i = 0; i < utf.length; i++) d[i + 4] = utf.charCodeAt(i); chunk('tEXt', d); chunk('IDAT', [120, 1, 1, 4, 0, 251, 255, ...raw, ...u32((B * 65536 + A) >>> 0)]); chunk('IEND', []); const f = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of parts) { f.set(p, at); at += p.length } return f }
const all = (keep ? keep + '\n' : '') + OUT.join('\n'); const img = figma.createImage(png(all)); const car = await figma.getNodeByIdAsync('432:9332'); car.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: img.hash }]
return { bytes: all.length, hash: img.hash, shots: shots ? figma.createImage(png(shots)).hash : null }
