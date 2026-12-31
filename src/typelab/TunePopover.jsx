/* TUNE AS AN EFFECT (plan 107 4.1): Tune opens as the Editor opens an effect's settings, its PopoverEffect beside the
 * row that opened it, over the type lab; the canvas and the rails stay. Generate and Modify are its tabs, their rows
 * only the ones that change the letter (../tune/TunePanel.jsx `shape`). The letter on the canvas is the result while
 * it is open (TypeScreen.jsx writes it live); closing keeps it, one undo step. Its keys: ⌘Z steps the settings back
 * while a row has focus inside it, as the board's did */
import PopoverEffect from '../editor/ui/PopoverEffect.jsx'
import { TunePanels } from '../tune/TuneMode.jsx'
import { TABS } from '../tune/tune.js'

export default function TunePopover({ store, anchor, onClose }) {
  const s = store.use()
  const label = (v) => TABS.find((t) => t.value === v)?.label
  return (
    <PopoverEffect anchor={anchor} open={!!s} onClose={onClose} name="Tune" icon="bezier" width={280}
      tabs={TABS.map((t) => t.label)} tab={label(s?.tab)} onTab={(word) => store.set({ tab: TABS.find((t) => t.label === word).value })}
      footBleed
      /* the sections draw no dividing line here: `RailTweaks line={false}` (kol-component 0.491.0), set in ../tune/TunePanel.jsx on `shape` */
      foot={s && <div data-tune-popover><TunePanels store={store} shape /></div>} />
  )
}
