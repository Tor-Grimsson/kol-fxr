import { useState } from 'react'
import { ModalProvider } from '@kolkrabbi/kol-component'
import { RackProvider } from '../../monitor/hooks/useRackContext.jsx'
import VideoModulo from '../../monitor/rack/VideoModulo.jsx'
import { refreshLibrary } from '../../monitor/hooks/useLibraryStore.js'
import PatchAutosave from '../../monitor/rack/PatchAutosave.jsx'

/* the saved patches are fxr files: read them again each time the chunk is entered (Home may have changed them) */
refreshLibrary()

/* MONITOR, A SCREEN IN FXR (plan 57 W1, 2026-11-28; the user: "making monitor available in this repo"). kol-monitor's
   rack (`src/monitor/`: its 59 modules, the rack, the stage, the render loop) copied in and mounted on #/monitor; the
   kol-monitor repo and its live site are not touched. Its own Home, Library, Settings and account sync stayed behind:
   fxr's are used.
   Since plan 61 W6 the screen is kolbox's shell round Monitor's rack (src/monitor/rack/VideoModulo.jsx), which keeps
   Monitor's own dark theme and stage inside the canvas only. */
export default function Monitor() {
  /* before the rack mounts, so a patch just made on Home (Open file…, Duplicate) is found by its id */
  useState(refreshLibrary)
  return (
    <div className="relative h-full overflow-hidden">
      <ModalProvider>
        <RackProvider>
          <VideoModulo />
          {/* plan 61 4.1: a saved patch autosaves and keeps versions, File › Version history… */}
          <PatchAutosave />
        </RackProvider>
      </ModalProvider>
    </div>
  )
}
