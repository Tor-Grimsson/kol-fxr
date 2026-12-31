import { OverlayName, SelectionOverlay } from '@kolkrabbi/kol-component'
import { useZoom } from '../shell/zoomStore'
import { useVariant as useChrome } from '../variant.js'

/* THE FRAME'S CHROME (plan-2026-11-18-kolbox-system 28.1, 28.2; his design 149:26890, SelectionBox 28:9356): the
 * outline, the four corner handles and the name label, drawn inside the stage (the frame's 1080-wide virtual space)
 * and sized in SCREEN px by dividing by the stage's screen scale (fit × zoom), so they hold at every zoom.
 *
 *   outline   KOL's SelectionOverlay, while the frame is selected, dragged or hovered (its label or its edge band)
 *   handles   SelectionOverlay's, while selected; the one built-in page's size nothing
 *   label     the frame's name: KOL's OverlayName, plain words in the accent while selected, muted otherwise
 *
 * A press on the label is the stage's (CanvasArea's onStageMouseDown): a drag moves the frame, a click selects it. A
 * double-click on the label renames the frame in place: Enter or leaving the field commits, Escape cancels. The colors
 * are the page's (kol-theme: --kol-canvas-*), not the editor's teal.
 *
 * FRAMES AS OBJECTS (plan-2026-11-19-kolbox-whats-left C1): with `box`, the chrome sits on that frame's box in the
 * page and SelectionOverlay's handles resize it (the stage's own resize path); `origin` marks the frame the rulers,
 * the guides and zoom fit read. Without `box` it is the one built-in page's, drawn round `page` (its size in virtual px). A frame turns (W5): the chrome
 * turns with it about its centre, and the selection's corner zones rotate it as they rotate a shape. */

/* screen px per virtual px (fit × zoom), as CanvasArea's ZoomProbe publishes it from inside the viewport. Shared with
   CanvasArea's selection, which sits outside the viewport's zoom context, so a frame and a layer draw the same 1 px. */
export function useScreenScale() {
  return useZoom() || 1
}

export default function FrameChrome({ stageRef, selected, hover, name, onRename, onLabelHover, box, origin, page }) {
  const s = useScreenScale()
  /* THE KOLBOX STYLE (plan-2026-11-19-kolbox-whats-left R2): a drawn frame's line, handles and size chip are the one
     selection drawing every layer has (SelectionOverlay); only the name above stays the frame's */
  const kolbox = useChrome() === 'kolbox' && !!box

  const lit = selected

  return (
    <div
      className={`absolute pointer-events-none ${box ? '' : 'inset-0'}`}
      style={{ zIndex: 5, ...(box ? { left: box.x, top: box.y, width: box.w, height: box.h, transform: box.rotation ? `rotate(${box.rotation}deg)` : undefined } : null) }}
      data-frame-chrome
      data-frame-id={box?.id}
      data-ruler-origin={origin ? '' : undefined}
    >
      {kolbox && (lit || hover) && (
        <SelectionOverlay variant="corners" box={{ x: 0, y: 0, w: box.w, h: box.h }} scale={s} showHandles={lit} showRotate={lit} showLabel={lit} />
      )}
      {/* a file with one canvas and no frames (plan 123 3.2): the page's outline is the same drawing, with no size and
          no turn, since the page takes neither here */}
      {!box && page && (lit || hover) && (
        <SelectionOverlay variant="corners" box={{ x: 0, y: 0, w: page.w, h: page.h }} scale={s} showHandles={lit} showRotate={false} showLabel={false} />
      )}
      {/* the name is KOL's OverlayName (kol-component 0.489.0): its look, its field and its keys. fxr's own label is in
          `_local/retired/216-kol-0-492-swaps/FrameChrome.jsx` */}
      <OverlayName data-frame-label="" name={name} picked={selected || (kolbox && hover)} placeholder={box ? 'Frame' : 'Canvas'} onRename={onRename} scale={s}
        onPointerEnter={() => onLabelHover?.(true)} onPointerLeave={() => onLabelHover?.(false)} style={{ pointerEvents: 'auto' }} />
    </div>
  )
}
