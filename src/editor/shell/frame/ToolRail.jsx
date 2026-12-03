import { ButtonSplit, KbdKeys, ToolRailSlot } from '@kolkrabbi/kol-component'

/* ToolRail: fxr's own tool dock; its slot is KOL's ToolRailSlot (plan 90 4.9, 2026-12-03). The dock (plan 64 3.1, 2026-11-28; the user: "WHY THE FUCK wouldnt
   we OWN OUR OWN"). Copied from kol-shell 0.132.0's `ToolRail.jsx`, the kolbox variant fxr draws (the dock on
   the Editor, Labs, Morph and Monitor), the float default dropped. The look that lived in
   kol-theme's `.kol-tool-rail--kolbox` and `.kol-tool-slot--kolbox` rules is written here as
   utilities on kolbox's tokens; the names and props are the DS's, so a user changes its import line only.

   The dock: the panel fill, radius 13 (Figma's toolbar), padding 8, on the one floating surface (`kol-kolbox-surface`).
   The tools 8 apart; a rule 1 by 24 in the line ink between groups; `end` a second group after a rule. `tools`
   [{ id, icon, label, kbd, more: [{ id, icon, label, kbd }] }], `value` a tool's id or one of its `more` ids (the tool
   shows its current member's glyph), `onChange(id)`. Two more kinds: `{ divider: true }` and a one-shot
   `{ id, icon, label, kbd, disabled, onClick }`. A tool with `more` is `ButtonSplit variant="kolbox"` icon-only,
   `onVariants(tool, element)` its chevron's press, `variantsOpen` the id whose menu is open. `children` replace the
   tools. Under 768 the dock and its end wrap onto a second row. */

function ToolRailKolbox({ tools = [], value, onChange, onVariants, variantsOpen, end, children, className = '' }) {
  const rule = (key) => <span key={key} className="h-6 w-px shrink-0 bg-border" />
  return (
    <div data-kol-dock className={`kol-kolbox-surface inline-flex items-center gap-2 rounded-(--kol-radius-13) bg-panel p-2 max-md:max-w-full max-md:flex-wrap max-md:justify-center ${className}`.trim()}>
      {/* under 768 the tools wrap as the end group does (plan 77 W1: Monitor's dock ran 400 wide in a 374 dock at 390) */}
      <div className="flex items-center gap-2 max-md:flex-wrap max-md:justify-center">
        {children ??
          tools.map((t, i) => {
            if (t.divider) return rule(`d${i}`)
            if (t.onClick) return <ToolRailSlot key={t.id} icon={t.icon} label={t.label} kbd={t.kbd} disabled={t.disabled} onClick={t.onClick} />
            const current = t.more?.find((v) => v.id === value)
            const icon = current?.icon ?? t.icon
            const label = current?.label ?? t.label
            const kbd = current ? current.kbd : t.kbd
            const active = value === t.id || !!current
            const arm = () => onChange?.(current?.id ?? t.id)
            if (!t.more?.length) return <ToolRailSlot key={t.id} icon={icon} label={label} kbd={kbd} active={active} onClick={arm} />
            return (
              <ButtonSplit key={t.id} variant="kolbox" iconOnly={icon} aria-label={label} pressed={active} onClick={arm}
                tooltip={kbd ? <>{label}<KbdKeys variant="kolbox" size="sm" keys={kbd} className="ml-2" /></> : label}
                menuLabel={`${t.label} variants`} menuOpen={variantsOpen === t.id} onMenu={(e) => onVariants?.(t, e.currentTarget)} />
            )
          })}
      </div>
      {end && (
        <>
          {rule('end')}
          <div className="flex items-center gap-1 max-md:flex-wrap max-md:justify-center">{end}</div>
        </>
      )}
    </div>
  )
}

export function ToolRail(props) {
  return <ToolRailKolbox {...props} />
}

export default ToolRail
