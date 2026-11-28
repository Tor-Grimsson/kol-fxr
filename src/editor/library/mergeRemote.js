/**
 * mergeRemote — reconcile the local library with the rows a hydrate returned (plan 07).
 *
 * Newest `updatedAt ?? savedAt` wins, both ways. A remote tombstone drops a local row only when
 * the tombstone is newer. Whatever local has that remote lacks, or has older, goes back up — so
 * a machine that saved offline reconciles on its next sign-in. Pure, so it has a check beside it.
 *
 * @param {Object} local   { preset: [...], palette: [...], pattern: [...], type: [...] }
 * @param {Array}  rows    [{ id, kind, name, spec, updatedAt, deleted }]
 * @returns {{ next, pushes }}  next = the merged library · pushes = [{ op:'put', kind, item }] to send up,
 *                              plus [{ op:'remove', kind, id }] for walk saves
 */
const stamp = (it) => it?.updatedAt ?? it?.savedAt ?? 0

/* THE 2026-10-08 WALK SCRIPTS' SAVES (`Plan08 …`, `Sync A <ms>`, `Morph W <ms>`) — never merged in, and removed from the
   cloud on the next merge (plan 40 § 2.1). A one-time local clean left the cloud copies, and every sign-in brought them back. */
export const isWalkSave = (it) => /^(Plan08 |Sync [A-Z] \d{13}|Morph [A-Z] \d{13})/.test(it?.name ?? '')

export function mergeRemote(local, rows) {
  const next = {}
  const pushes = []
  const byKind = new Map()
  for (const r of rows || []) {
    if (!byKind.has(r.kind)) byKind.set(r.kind, new Map())
    byKind.get(r.kind).set(r.id, r)
  }
  const kinds = new Set([...Object.keys(local || {}), ...byKind.keys()])
  for (const kind of kinds) {
    const remote = byKind.get(kind) ?? new Map()
    const out = []
    const walked = new Set()
    for (const it of local?.[kind] ?? []) {
      const r = remote.get(it.id)
      /* a shipped file is local only (shipped.js), and so is a Home example (plan 56 2.1) — kept, never sent up */
      if (it?.shipped || it?.sample) { out.push(it); continue }
      if (isWalkSave(it)) { walked.add(it.id); if (r && !r.deleted) pushes.push({ op: 'remove', kind, id: it.id }); continue }
      if (!r) { out.push(it); pushes.push({ op: 'put', kind, item: it }); continue }
      if (r.deleted) { if (r.updatedAt > stamp(it)) continue; out.push(it); pushes.push({ op: 'put', kind, item: it }); continue }
      if (r.updatedAt > stamp(it)) out.push(r.spec)
      else { out.push(it); if (r.updatedAt < stamp(it)) pushes.push({ op: 'put', kind, item: it }) }
    }
    const seen = new Set(out.map((it) => it.id))
    for (const r of remote.values()) {
      if (r.deleted || seen.has(r.id) || walked.has(r.id)) continue
      if (isWalkSave(r.spec)) { pushes.push({ op: 'remove', kind, id: r.id }); continue }
      out.push(r.spec)
    }
    next[kind] = out
  }
  return { next, pushes }
}

/* plan 61 4.2: a file's versions, this browser's (`local`, each with its IndexedDB `key`) and the account's (`remote`),
 * one per id, newest first, at most `max`. An account-only row's `key` is its id. A local row from before 4.2 has no id
 * and is always kept. */
export function mergeVersions(local, remote, max = 30) {
  const ids = new Set((local || []).map((r) => r.id).filter(Boolean))
  const at = (r) => r.recordedAt ?? r.at
  return [...(local || []), ...(remote || []).filter((r) => !ids.has(r.id)).map((r) => ({ ...r, key: r.id }))]
    .sort((a, b) => at(b) - at(a)).slice(0, max)
}
