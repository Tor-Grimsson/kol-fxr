/**
 * libraryApi — where the library syncs to, and the backend that talks to it (plan 07, 2026-10-08).
 *
 * The host names the API once (`setLibraryApi(import.meta.env.VITE_FXR_API)`); unset, nothing
 * in the editor shows a Sign in and the library is localStorage only, exactly as before. The
 * backend is the provider's seam: `hydrate()` and `push(op)`. A module setter in the idiom of
 * `setMediaProxyBase` — one copy, the host sets it before the editor mounts.
 */
import { useSyncExternalStore } from 'react'
import { loadLibrary, saveLibrary } from './LibraryProvider'
import { mergeRemote } from './mergeRemote'
import { uploadPendingVersions } from '../files/versions.js'

let apiBase = null
export function setLibraryApi(base) {
  apiBase = typeof base === 'string' && base.trim() ? base.trim().replace(/\/+$/, '') : null
  restoreSession()
}
export function getLibraryApi() { return apiBase }

export class UnauthorizedError extends Error { constructor() { super('unauthorized'); this.name = 'UnauthorizedError' } }

/* `{ hydrate, push }` over the Worker, on the session token `/api/session` issued. A 401 throws
 * UnauthorizedError and the provider drops the backend (and with it the stored token). */
export function createD1Backend(base, token) {
  const auth = `Bearer ${token}`
  const call = async (path, init = {}) => {
    const res = await fetch(`${base}${path}`, { ...init, headers: { authorization: auth, 'content-type': 'application/json', ...(init.headers || {}) } })
    if (res.status === 401) throw new UnauthorizedError()
    if (!res.ok) throw new Error(`library api ${res.status}`)
    return res.json()
  }
  return {
    async hydrate() {
      const { documents } = await call('/api/documents')
      return documents
    },
    async push(op) {
      if (op.op === 'remove') return call(`/api/documents/${encodeURIComponent(op.id)}`, { method: 'DELETE' })
      const it = op.item
      return call(`/api/documents/${encodeURIComponent(it.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ kind: op.kind, name: it.name ?? null, spec: it, updatedAt: it.updatedAt ?? it.savedAt ?? Date.now() }),
      })
    },
    /* plan 61 4.2: a file's versions on the account (files/versions.js) */
    async listVersions(fileId) {
      return (await call(`/api/versions?file=${encodeURIComponent(fileId)}`)).versions
    },
    async putVersion({ id, fileId, at, recordedAt, item }) {
      return call(`/api/versions/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify({ fileId, at, recordedAt, item }) })
    },
  }
}

/* THE SESSION — one per tab, module level, so it outlives a chrome switch (each chrome mounts its own
 * LibraryProvider; a ref inside one would vanish on the next route). Set by sign-in or sign-up, read by every
 * provider as it mounts. The session is an ACCOUNT since plan 43 (2026-10-28): `{ backend, user }`, the user being
 * `{ id, email, name, avatar, prefs }` from the Worker. A wrong email or password throws UnauthorizedError and
 * nothing changes.
 *
 * PERSISTENT (the user, 2026-10-09: "it should try as possible to remain signed in"). The TOKEN and the last-known
 * user are kept in localStorage — never the password — and restored when the host names the API, so a reload stays
 * signed in until the token's 90 days run out or Sign out. The previous shared-password session lives in
 * `_tmp/2026-10-28-accounts/libraryApi.js`. */
const SESSION_KEY = 'kol.fxr.library-session'
let session = null
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())
export function getLibrarySession() { return session }
/* outside React: places and settings follow the account (files/places.js, App.jsx; plan 77 1.5) */
export const subscribeLibrarySession = (l) => { listeners.add(l); return () => listeners.delete(l) }
export const useLibrarySession = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, getLibrarySession, getLibrarySession)
/* the signed-in user, or null */
export const useAccount = () => useLibrarySession()?.user ?? null
function storeSession(value) {
  try { value ? localStorage.setItem(SESSION_KEY, JSON.stringify(value)) : localStorage.removeItem(SESSION_KEY) } catch { /* storage blocked — the session lasts the tab */ }
}
const readStored = () => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') } catch { return null } }

/* the cloud files land in the library NOW, not on the next provider mount: merged into the stored library, so Home and
 * the Library page show them the moment sign-in returns. Local-only items go up in the same pass. */
function mergeInto(backend, rows) {
  const { next, pushes } = mergeRemote(loadLibrary(), rows)
  saveLibrary({ ...loadLibrary(), ...next })
  for (const op of pushes) backend.push(op).catch(() => {})
  /* versions made signed out or offline go up now (plan 61 4.2); the session is set by then (open and restore) */
  queueMicrotask(() => uploadPendingVersions().catch((e) => console.warn('version sync: upload failed —', e?.message || e)))
}

async function call(path, init = {}, token) {
  const res = await fetch(`${apiBase}${path}`, { ...init, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(init.headers || {}) } })
  if (res.status === 401) throw new UnauthorizedError()
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || `library api ${res.status}`)
  return body
}

function restoreSession() {
  if (session || !apiBase) return
  const stored = readStored()
  if (!stored?.token || stored.base !== apiBase || !(stored.expiresAt > Date.now()) || !stored.user) return
  const backend = createD1Backend(apiBase, stored.token)
  session = { backend, user: stored.user, token: stored.token }
  emit()
  /* a restored session merges the cloud files into storage NOW, as sign-in does, and refreshes the user (a profile
     edited on another device) */
  call('/api/me', {}, stored.token).then(({ user }) => {
    if (session?.token !== stored.token) return
    session = { ...session, user }
    storeSession({ ...stored, user })
    emit()
  }).catch((e) => { if (e instanceof UnauthorizedError) lapseLibrary() })
  backend.hydrate().then((rows) => mergeInto(backend, rows)).catch((e) => {
    if (e instanceof UnauthorizedError) lapseLibrary()
    else console.warn('library sync: hydrate failed —', e?.message || e)
  })
}

async function open({ token, expiresAt, user }) {
  const backend = createD1Backend(apiBase, token)
  const rows = await backend.hydrate()
  mergeInto(backend, rows)
  session = { backend, user, token }
  storeSession({ base: apiBase, token, expiresAt, user })
  emit()
  return rows.filter((r) => !r.deleted).length
}

/* `{ email, password }` → the number of files in the cloud library */
export async function signInLibrary({ email, password } = {}) {
  if (!apiBase) throw new Error('no library api')
  return open(await call('/api/auth/signin', { method: 'POST', body: JSON.stringify({ email, password }) }))
}
/* `{ invite, email, name, password }` — only through an invite link (plan 43 § 2.4) */
export async function signUpLibrary(fields) {
  if (!apiBase) throw new Error('no library api')
  return open(await call('/api/auth/signup', { method: 'POST', body: JSON.stringify(fields) }))
}
/* the session ends here, on this device only */
function endSession() {
  storeSession(null)
  if (!session) return
  session = null
  emit()
}
/* SIGN OUT (ticket SignInProtocol-fxr, kol-ds-ui 31-sign-in): the server first. A 401 means the session was already gone,
 * so it is signed out; any other failure, offline included, throws and the session stays */
export async function signOutLibrary() {
  const token = session?.token ?? readStored()?.token
  if (token && apiBase) {
    try { await call('/api/auth/signout', { method: 'POST', body: '{}' }, token) } catch (e) { if (!(e instanceof UnauthorizedError)) throw e }
  }
  endSession()
}
/* A LAPSE: a request answered signed out mid-use. The session ends here without asking the server, and the sign-in
 * window opens over the screen (app/SettingsHost.jsx), so the open file is never navigated away from */
export function lapseLibrary() {
  if (!session && !readStored()) return
  endSession()
  setTimeout(() => window.dispatchEvent(new CustomEvent('kolbox:sign-in', { detail: { lapse: true } })))
}
/* a call on the signed-in session: a 401 there is a lapse (the session ended elsewhere), never a silent warning */
async function authed(path, init) {
  try { return await call(path, init, session.token) } catch (e) { if (e instanceof UnauthorizedError) lapseLibrary(); throw e }
}
/* `{ name?, avatar?, prefs? }` — prefs merge key by key on the Worker */
export async function updateAccount(patch) {
  if (!session) throw new UnauthorizedError()
  const { user } = await authed('/api/me', { method: 'PATCH', body: JSON.stringify(patch) })
  session = { ...session, user }
  storeSession({ ...readStored(), user })
  emit()
  return user
}
/* a one-use sign-up link, good for 7 days */
export async function mintInvite() {
  if (!session) throw new UnauthorizedError()
  const { token, expiresAt } = await authed('/api/invites', { method: 'POST', body: '{}' })
  return { url: `${window.location.origin}/join?invite=${encodeURIComponent(token)}`, expiresAt }
}

/* INVITE REQUESTS — anyone asks (`/join` with no link); the signed-in user lists them and turns one into a link */
export async function requestInvite({ name, email }) {
  if (!apiBase) throw new Error('no library api')
  return call('/api/invite-requests', { method: 'POST', body: JSON.stringify({ name, email }) })
}
export async function listInviteRequests() {
  if (!session) throw new UnauthorizedError()
  return (await authed('/api/invite-requests', {})).requests
}
export async function inviteFromRequest(id) {
  if (!session) throw new UnauthorizedError()
  const { token, expiresAt, email, name } = await authed(`/api/invite-requests/${encodeURIComponent(id)}/invite`, { method: 'POST', body: '{}' })
  return { url: `${window.location.origin}/join?invite=${encodeURIComponent(token)}`, expiresAt, email, name }
}
