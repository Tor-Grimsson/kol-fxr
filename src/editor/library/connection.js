/* THE ACCOUNT CONNECTION (ticket SignInProtocol-fxr; the protocol is kol-ds-ui docs/documentation/04-compositions/31-sign-in.md):
 * fxr's account API as kol-shell's AccountConnection, `{ session, signIn, signOut, signInUrl }`. The one sign-in: the app's
 * account (App.jsx, through useSession), the sign-in window and both Sign out presses go through it. fxr is an open app,
 * so a lapse opens the sign-in window (libraryApi.js lapseLibrary), never a page change. */
import { getLibrarySession, signInLibrary, signOutLibrary, signUpLibrary, UnauthorizedError } from './libraryApi.js'

export const connection = {
  async session() {
    const user = getLibrarySession()?.user
    return user ? { signedIn: true, id: user.id, name: user.name, email: user.email, picture: user.avatar ?? undefined } : { signedIn: false }
  },
  /* the window's values: `{ email, password }` signs in; with an `invite`, `{ invite, name, email, password }` creates the account */
  async signIn({ invite, name, email, password } = {}) {
    try {
      if (invite) await signUpLibrary({ invite, name, email: email?.trim(), password })
      else await signInLibrary({ email: email?.trim(), password })
    } catch (err) {
      throw err instanceof UnauthorizedError ? new Error('Wrong email or password.') : err
    }
  },
  async signOut() {
    try { await signOutLibrary() } catch { throw new Error('Could not sign out. You are still signed in.') }
  },
  signInUrl: () => '/?signin',
}
