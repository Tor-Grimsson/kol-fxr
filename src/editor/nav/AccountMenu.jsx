import { IconLoader } from '@kolkrabbi/kol-icons'

/* AccountMenu: fxr's own account chip (plan 64 1.4), on Home's rail foot and the editor's right rail. The trigger only;
   the caller opens its own menu. Drawn on Figma's own chip as it reads in Chrome's dev tools (the user, 2026-11-28, his
   two shots: "should be this"), read again the same day on his "why do you not know how to keep sizes correct?" (plan
   66 8.1): the picture a 24 circle; over its right edge the chevron's disc, a 28 box that is 2 of ring in the ground's
   colour round a 24 disc on the field fill (Figma's #383838 inside a 2 px #2c2c2c border), set 3 over the picture's edge
   and 2 past it above and below. So the picture and the disc read as one size, the ring parting them. The first build
   filled the whole 28, which is what read too large. The chevron drawn 6 by 3 with the 1 px line, in the ink; 2 of
   padding at the right: 51 by 24 in all.
   The picture is the account's (`src`), else its `initial` on the field fill, else, signed out, the person glyph: the
   circle is never empty. Other props land on the button. */
export default function AccountMenu({ initial, src, name = 'Account', className = '', variant: _variant, ...rest }) {
  return (
    <button type="button" aria-label={name} aria-haspopup="menu" data-account-chip
      className={`group/chip inline-flex h-6 shrink-0 items-center rounded-full pr-0.5 text-text outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`.trim()} {...rest}>
      <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-text)_14%,var(--color-panel))] text-[11px] leading-4 font-medium antialiased" data-account-picture>
        {src ? <img alt="" src={src} draggable={false} className="size-full object-cover" /> : initial ? String(initial).toUpperCase() : <IconLoader name="user" size={14} className="kol-kolbox-icon" />}
      </span>
      <span className="relative -my-0.5 -ml-[3px] box-border flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-panel bg-field group-hover/chip:bg-(--kol-fg-12)" data-account-arrow>
        <IconLoader name="chevron-down" size={8} className="kol-kolbox-icon" />
      </span>
    </button>
  )
}
