// Library entry `@kolkrabbi/design-editor/kolbox-pages` (2026-11-27): the kolbox Home and Library, for a host to hand
// `<DesignEditor variant="kolbox">` as `pages={{ '/home': Home, '/library': Library }}`. Built beside the root entry, so
// the library store, the media client and the account they read are the root entry's own instances.
export { default as Home } from './editor/kolbox/pages/Home.jsx'
export { default as Library } from './editor/kolbox/pages/Library.jsx'
export { Media } from './editor/kolbox/pages/Library.jsx'
