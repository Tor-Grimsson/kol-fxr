/* PLACES ON THE ACCOUNT (plan 77 1.5): the folders, which folder each file is in, Trash and stars travel in the account's
 * `prefs.places` (the Worker merges prefs key by key), stamped `at` on every change. On a session the newer side wins
 * whole: the account's copy is adopted when it is newer, this browser's is pushed when it is.
 * ponytail: last writer wins on the whole set; two devices changed offline keep the later one's places (never a file).
 * Per-entry stamps if that ever bites. */
export function syncStep(local, remote) {
  const l = local?.at ?? 0
  const r = remote?.at ?? 0
  if (r > l) return 'adopt'
  if (l > r) return 'push'
  return null
}
