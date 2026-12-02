// the one runnable check — `node src/editor/files/placesSync.check.mjs` (plan 77 1.5)
import assert from 'node:assert/strict'
import { syncStep } from './placesSync.js'

/* a second browser (nothing local) takes the account's places */
assert.equal(syncStep({ folders: [] }, { at: 5, folders: [{ id: 'f' }] }), 'adopt')
/* places made signed out, or before this sync existed (no stamp on the account), go up */
assert.equal(syncStep({ at: 9 }, null), 'push')
assert.equal(syncStep({ at: 9 }, { at: 3 }), 'push')
/* equal: nothing moves (the echo of our own push) */
assert.equal(syncStep({ at: 4 }, { at: 4 }), null)
assert.equal(syncStep({}, null), null)
console.log('placesSync: 5 of 5 cases')
