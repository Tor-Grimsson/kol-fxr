import Icon from '../ui/Icon.jsx'

/* SectionText: fxr's own title row (plan 64 2.1), carried from kol-component's SectionText (0.381.0) with the DS
   stylesheet's rules for it written as utilities. Two of its variants, the two fxr draws:
   - `variant="kolbox"`, Home's and the Library's title row (Figma `BrowserTitleRow`): 64 high, 12 under the top bar,
     inset 32; the 40 folder glyph in the full ink, the rail's icons' (plan 77 2.3; `glyph` stands in its place, Home's
     folder colour button), the `headline` 24 / 32 at the title weight tracked -0.017em, 4 in, and its
     `menu` at the left; `actions` (the filters and the view switch) at the right. Under 768 it wraps.
   - `level` (or `variant`) `"content"`, the Dev page's section heads: the `eyebrow` in caps, the `headline` an h3
     (balanced), the `body` to 64ch, 16 under the block. Its type classes are carried verbatim from the DS part.
   Dropped from the DS part: every other level and slot (no caller in fxr). */
export default function SectionText({ variant, eyebrow, label, headline, glyph, menu, body, actions, className = '' }) {
  if (variant === 'kolbox') {
    return (
      <div className={`mt-3 flex h-16 shrink-0 items-center gap-4 px-8 max-md:h-auto max-md:flex-wrap max-md:gap-y-2 max-md:px-4 ${className}`.trim()} data-browser-title-row>
        {glyph ?? <Icon name="folder" size={40} className="text-text" />}
        <div className="flex min-w-0 flex-1 items-center gap-1 max-md:flex-wrap">
          <h1 className="truncate px-[4px] text-[24px] leading-[32px] tracking-[-0.017em] [font-weight:var(--kol-kolbox-title-weight,500)] text-text">{headline}</h1>
          {menu}
        </div>
        <div className="flex shrink-0 items-center gap-2 max-md:w-full max-md:flex-wrap">{actions}</div>
      </div>
    )
  }
  /* the content level (DevSectionHeader): the DS's default branch with SECTION_TEXT_LEVELS.content filled in */
  const eb = eyebrow ?? label
  return (
    <div className={`flex flex-col gap-2 items-start text-left ${className}`.trim()} style={{ marginBottom: 'var(--kol-page-header-mb, 16px)' }}>
      {eb && <span className="uppercase kol-eyebrow text-fg-48">{eb}</span>}
      {headline && <h3 className="text-balance text-fg-96 kol-sans-heading-04">{headline}</h3>}
      {body && (typeof body === 'string'
        ? <p className="kol-sans-body-01 text-fg-64 min-w-0" style={{ maxWidth: '64ch' }}>{body}</p>
        : <div className="kol-sans-body-01 text-fg-64 min-w-0" style={{ maxWidth: '64ch' }}>{body}</div>)}
    </div>
  )
}
