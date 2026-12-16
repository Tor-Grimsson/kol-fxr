# Plan — The landing, the stars, the account menu and the settings window

**Raised:** 2026-12-15, the user, with five pictures: *"we should talk about this landing"*; *"we shouldnt show all the stars"* and *"hover state should only show star outline, only favorite has star in yellow"* (Figma's file list as the reference); *"theres no plan, so free plan is just a rip of figma. it should rather give you a shortcut to account settings from there"*; *"i dont get why this is broken here, look at the middle dividers?"* (the settings window's Profile and Invites).
**Status:** BUILT 2026-12-15 except W1 (TALK, waits on his word). Two kol-ds-ui tickets out: FileStarAtRest (W4) and SettingsAccountTabInset (2.1's dividers, measured 16 short a side).
**Order:** W5, W2, W3; W4 is a ticket and waits on nothing.
**Shape:** W › phase › list.
**Laws carried:** The DS owns every part fxr draws; a part KOL draws wrong is a ticket to kol-ds-ui, never an fxr patch (ARCHITECTURE §2). User-facing words change only where he named them. Nothing is deleted: what leaves goes to `_local/retired/`. A doc changes with its code (`pnpm docs:check`). No middot.
**How a phase closes:** on its measurable acceptance line. The browser look and the gates happen once, when the plan closes, by the size in CLAUDE.md § Checks.

## W1 — The landing — TALK

### 1.1 — What the landing is for — TALK
- **Filed:** SignedOutLanding to kol-ds-ui 2026-12-15, TALK first: KOL names the components before building. fxr keeps the words, the stills and the mark.
- What his picture 1 shows: the hero's right half is empty, the six pictures are too small to read, and Sign in stands twice.
- What the code adds: the pictures are from 2026-12-02 and show the old Home (`public/previews/apps/`, `pnpm stills`); Try the demo is passed as the main action but KOL's `AppLanding` draws it the same grey as Sign in on a desk; the landing wears the wave mark while the tab and Home wear the FXR mark.
- The question under it: signed out on the website, a reload always gives the landing (`src/landing/boot.js`), so the files Sign out says "stay on this device" cannot be reached without signing in again.
- My idea: one large current picture of Home beside the words, the six screens as a row he can step through, Sign in only in the top bar, Try the demo as the one blue button, the FXR mark. The page is KOL's `AppLanding`, so its layout is a ticket; the words, pictures and mark are fxr's.
- **Acceptance:** written after his ruling.

## W2 — The settings window: the account is its own tab

### 2.1 — Profile and Invites become the window's Account tab
- **Built:** Built. Measured: the Account tab's sections sit 16 in from each edge and its labels at x 32 against Settings' 16; that is HubSettingsRail's `px-4`, filed as SettingsAccountTabInset. Acceptance waits on it.
- Cause: `WindowSettings.jsx` hands `SettingsAccount`, two whole sections, to the window as one row (`PROFILE`, `stack: true`), so the row lays them side by side and their dividers start wherever each one lands.
- Pass `<Profile />` as `HubSettingsRail`'s `account={{ content }}` while signed in and drop the `PROFILE` row. Settings stays the tab the window opens on.
- The Account tab pads its content 16 a side and the two sections carry their own inset, so the dividers may still stop short of the window's edges. Measure it first; if they do, that padding is KOL's and goes in a ticket, not an fxr patch.
- **Acceptance:** signed in, the tabs read Account, Settings, Shortcuts, About; Invites stands under Profile; every divider in the window runs from its left edge to its right edge, on both tabs.

### 2.2 — The window opens on the tab it is asked for
- **Built:** Built, measured: Account and Settings both open as asked on Home and on the Editor.
- Cause: `SettingsHost` asks the screen first with `kol:open-settings` and drops the tab on the way, so the Editor, Labs and Morph always open on Settings.
- Carry the tab in that event and hand it to `WindowSettings` in `shell/Windows.jsx`. `WindowSettings` is drawn on both paths.
- **Acceptance:** `openSettings('account')` opens the Account tab on Home and on the Editor; `openSettings()` opens Settings on both.

## W3 — The account menu has no plan

### 3.1 — The plan row becomes Account settings
- **Built:** Built, measured: the menu reads the name, Account settings…, Sign out; `.plan` is gone from `src`.
- Cause: fxr has no plans; `Home.jsx` invents "Free" when the account names none, which is always.
- The menu: the name, then Account settings… (`openSettings('account')`), then Sign out. The plan tag on All folders goes too; it never draws today.
- Needs 2.1 for the tab and 5.2 for Sign out.
- **Acceptance:** `grep -rn "\.plan\b" src` finds nothing; Account settings… opens the window on Account; on a phone-sized window nothing changed.

## W4 — The stars (ticket to kol-ds-ui)

### 4.1 — FileTable draws a star only where it means something
- **Built:** Filed as FileStarAtRest. Home's own folder star in the top bar was fxr's: yellow only while starred, built.
- Cause: KOL's `FileTable` (0.450.0, the latest) draws the outline star on every row, and a starred row differs only by a pressed ground, never `star-solid` or yellow.
- The ticket: no star at rest; the outline on row hover and on keyboard focus; a starred file keeps the solid star in `--kol-accent-secondary`. KOL's `FolderCard` already hides and shows its star this way, so the list follows it.
- The same ticket covers the grid: `ContentCard`'s star takes the same yellow and the same rest state, so list and grid agree.
- A touch screen has no hover: the star stays reachable from the file's menu, which has Star.
- **Acceptance:** one file starred, pointer away: exactly one star is visible and it is yellow; hovering another row shows one outline star beside it; the same two readings on the grid.

## W5 — One account connection (ticket SignInProtocol-fxr)

Corrected cause: fxr has one sign-in, not two. `App.jsx` builds the editor's `account` from the library session, and `files/account.js` only reads it. What is wrong is Sign out: `signOutLibrary()` clears the session first and ignores the server's answer, and the same function also runs when the server says the session has ended (five callers: `App.jsx`, two in `libraryApi.js`, two in `LibraryProvider.jsx`).

### 5.1 — The two packages
- **Built:** Built: kol-shell 0.169.0, kol-media-client 0.8.0, nothing outdated.
- kol-shell 0.169.0 and kol-media-client 0.8.0, exact. Neither names a breaking change; media-client's `signOut()` now throws on a refusal, so check fxr's callers.
- **Acceptance:** `pnpm outdated --config.minimum-release-age=0 "@kolkrabbi/*"` lists nothing; the app loads with 0 console errors.

### 5.2 — Sign out waits, and a lapse is not a sign-out
- **Built:** Built, measured on the local API: 500 and offline keep the session with the error shown, 200 and 401 sign out; a 401 on a star (through `/api/me`, a path the plan missed) opens the sign-in window over Home.
- One `AccountConnection` in `src/editor/library/`, over `libraryApi.js`: `session()` maps `avatar` to `picture`; `signIn(values)` signs in, or creates the account when the values carry an invite; `signOut()` waits for the server and throws when it refuses; `signInUrl()` is `/?signin`.
- A 401 on sign-out means the session is already gone: that counts as signed out. Any other failure, offline included, keeps the session and shows the error.
- The four automatic callers move to a local `lapse` that drops the session without asking the server. It opens the sign-in window over the work, never a page change: `useSession`'s own `lapse()` navigates and would drop unsaved work in the Editor.
- **Acceptance:** with the sign-out route answering 500, and again with the network off, the chip keeps the account, the error is on screen and `kol.fxr.library-session` is still stored; with it answering 200 or 401 the session is gone; a 401 on a push opens the sign-in window with the open file untouched.

### 5.3 — Every surface reads the one connection
- **Built:** Built, measured: sign-up by invite and sign-in both through the connection; a name changed on the Account tab reached Home's row without a reload.
- `useSession` reads once and does not hear changes made outside it, while fxr's session also changes on restore, on a profile edit and on a lapse. Subscribe its `refresh` to `subscribeLibrarySession`, in one place, the account `App.jsx` hands down.
- `WindowSignIn` signs in and creates accounts through the connection; asking for an invite is not a sign-in and stays as it is. The landing mounts the same window with no app around it, so the connection cannot depend on the editor's host.
- Both Sign out presses go through it: Home's menu and `SettingsHost`'s confirm.
- fxr has no `?next=` and no password asked in a prompt, so `safeNext` and the ticket's `modal.prompt` line need nothing here; say so when closing.
- **Acceptance:** `signInLibrary`, `signUpLibrary` and `signOutLibrary` are called only inside the connection; signing in from the landing, from Home and from an invite link each lands signed in; changing the name in Account changes Home's row without a reload.

### 5.4 — The docs and the ticket
- **Built:** Built: four docs, docs:check ok, SignInProtocol-fxr closed on both sides.
- `docs/documentation/03-files-and-accounts/04-the-account.md`, `05-settings-and-theme.md` and `01-frame/06-windows.md` follow W2, W3 and W5.
- **Acceptance:** `pnpm docs:check` passes; the ledger row reads 🟢 and kol-ds-ui's receipt is written.

## Close

- One look in dark and light on the built app: the account menu, both settings tabs signed in, a refused sign-out. Signing in needs an account, so it runs against the local API (`pnpm api:dev`), never his live one.
- The star and any KOL ticket from 2.1 close on their own when they return.
