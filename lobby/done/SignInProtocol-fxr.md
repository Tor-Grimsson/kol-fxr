# SignInProtocol-fxr — move fxr's sign-in onto the shared account connection

**Staged:** 2026-12-15, from kol-ds-ui (closing SignInProtocol)
**Change:** bump to kol-shell 0.169.0 and use the shared account connection

## The problem

kol-shell 0.169.0 and kol-media-client 0.8.0 ship one sign-in protocol (kol-ds-ui ticket SignInProtocol, from kol-website): one account connection every app hands its shell, a full-screen `SignInPage`, and written rules. The protocol: kol-ds-ui `docs/documentation/04-compositions/31-sign-in.md`.

- `AccountConnection`: `{ session(), signIn(values), signOut(), signInUrl(next) }`, `session()` returns `{ signedIn, name?, email?, picture? }`.
- `useSession(connection)` returns `{ session, error, signIn, signOut, lapse, refresh }`; `signOut` waits for the server and shows a failure instead of reloading.
- `safeNext(next, allow, fallback)` for the return address after sign-in.
- A locked app redirects to its `SignInPage`; an open app opens `WindowSignIn`. No `modal.prompt` for passwords.

fxr is an open app: its `src/editor/app/WindowSignIn.jsx` stays the look, over its own account API (email and password, sign up, invite).

## The fix

- Bump to `@kolkrabbi/kol-shell@0.169.0` (and `@kolkrabbi/kol-media-client@0.8.0`, which this repo also uses).
- Write fxr's account API as one `AccountConnection`; `signIn` takes the form's values.
- Drive the window and the account chip through `useSession(connection)`: sign in, sign out and a lapsed session.
- Any password asked with `modal.prompt` moves into the window.

## Definition of done

- [x] One `AccountConnection` in fxr, and no other sign-in path.
- [x] A failed sign-out shows its error and keeps the session.

## ✅ RESOLUTION — 2026-12-15 · kol-shell@0.169.0

Bumped to kol-shell 0.169.0 and kol-media-client 0.8.0. fxr's account is one AccountConnection, src/editor/library/connection.js: session(), signIn(values) (with an invite it creates the account), signOut() and signInUrl() ('/?signin'). App.jsx reads it with useSession, refreshed on every library session change, and hands the editor its account; the Sign in window signs in and up through it; both Sign out presses go through it. Sign out waits for the server: a 500 or offline keeps the session and says so, a 200 or a 401 signs out (measured against the local API). A 401 to any signed-in request is a lapse: the session ends here and the sign-in window opens over the screen, never a page change, since useSession's lapse() would navigate away from unsaved work. fxr has no ?next= and asked no password in a prompt, so safeNext and the modal.prompt item needed nothing. Docs: 03-files-and-accounts/04-the-account.md.

**Remainder here:** none — kol-ds-ui none.

