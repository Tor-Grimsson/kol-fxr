import { ModalProvider } from '@kolkrabbi/kol-component'
import EditorErrorBoundary from './EditorErrorBoundary'
import { ToolProvider }       from './state/tools'
import { GeneratorLibraryProvider } from './library/LibraryProvider'
import UrlIntents from './library/UrlIntents'
import { ComposeStateProvider } from './compose/state'
import { PaletteStateProvider } from './modes/palette/state'
import { PatternStateProvider } from './modes/pattern/state'
import { TypeStateProvider }    from './modes/type/state'
import ModalColorModes from './color/ModalColorModes'

/**
 * EditorProviders — the full context stack (error boundary + library > tool >
 * compose > palette > pattern > type), split out of the old `Editor.jsx` (plan 60 2.1) for the chromeless output
 * window (`./OutputView`), the one screen that still mounts it; the kolbox screens mount `app/Providers.jsx`, the
 * same stack in the same order. Library outermost: every save-to-library flow reads it.
 *
 * `persistDraft` / `draftKey` are the draft-surface knobs: off entirely for
 * ephemeral chromes, or pointed at a separate slot so a second persisting
 * chrome can autosave without touching the editor's composition.
 */
export function EditorProviders({ children, persistDraft = true, draftKey, modalVariant }) {
  return (
    <EditorErrorBoundary>
      {/* ModalProvider outermost of the state stack — WITHOUT it every
        * useModal() (draft restore, discard confirms, save prompts) silently
        * falls back to the NATIVE browser dialog. */}
      <ModalProvider variant={modalVariant}>
        <GeneratorLibraryProvider>
          <ToolProvider>
            <ComposeStateProvider persistDraft={persistDraft} draftKey={draftKey}>
              <PaletteStateProvider>
                <PatternStateProvider>
                  <TypeStateProvider>
                    <UrlIntents />
                    {children}
                    {/* in the shared stack, so every chrome's Color row opens it (plan 41 § 6.1) */}
                    <ModalColorModes />
                  </TypeStateProvider>
                </PatternStateProvider>
              </PaletteStateProvider>
            </ComposeStateProvider>
          </ToolProvider>
        </GeneratorLibraryProvider>
      </ModalProvider>
    </EditorErrorBoundary>
  )
}
