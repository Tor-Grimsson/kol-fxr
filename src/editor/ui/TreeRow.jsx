import Icon from './Icon.jsx'

/* TreeRow: fxr's own tree row (plan 64 1.1). Copied from KOL's TreeRow (kol-component molecules/TreeRow.jsx), its
   kolbox variant only, with its kolbox rules (kol-theme kol-components-molecules.css, "TreeRow kolbox") written here as
   utilities, so a choice made in the DS no longer lands in fxr unseen. The lists that are trees draw it (the Layers list,
   the lab picker, Find's page heads); the navigation lists draw NavRow. Here the selected row keeps the field fill: it
   is the tree's row, as Figma's layer row.
   size (not `tree`): xs 24 (8 in, a 16 glyph), sm 28 (6 in, an 18 glyph, muted at rest), md 30 (6 in, 16), lg 40 (12 in,
   20, 16 / 22 in the muted ink). `tree`: a 32 row with a 36 lead (the 12 chevron at its left, the 16 type glyph at its
   right, oq-48 at rest), 8 in, and 24 of indent per `depth`; `expanded` turns the chevron, a row with no children
   (`expanded` undefined) keeps its place empty; `onToggle` makes the chevron its own target (the row's click still
   selects). A row with `expanded` or `href` and no `tree` is drawn on the tree lead, the folder's press its toggle.
   `href` makes the row a link through `linkComponent` (a router's Link, given `to`; else an anchor). `count` (not
   `tree`) sits at the right in the meta role. `dimmed`: the lead and label at 40%. `active`: the field fill; on xs the
   heading weight. Hover: the field fill (xs and sm only when enabled; an xs link too). Other props land on the row. */
const SIZE = {
  xs: { row: 'h-6 gap-2', icon: 16, pad: 'var(--kol-spacing-2)' },
  sm: { row: 'h-7 gap-2.5', icon: 18, pad: '6px' },
  md: { row: 'h-7.5 gap-2', icon: 16, pad: '6px' },
  lg: { row: 'h-10 gap-3', icon: 20, pad: 'var(--kol-spacing-3)' },
}
/* the lg row's type, 16 / 22 in the label weight (no KOL text token carries it) */
const LG = 'text-[16px] leading-[22px] [font-weight:var(--kol-kolbox-label-weight,500)]'

export default function TreeRow({ size = 'xs', icon, label, depth = 0, tree: treeProp = false, expanded, onToggle, active = false, dimmed = false, disabled = false, onClick, trailing, count, href, linkComponent: Link = 'a', className = '', ...rest }) {
  const v = SIZE[size] ? size : 'xs'
  const implied = !treeProp && (expanded !== undefined || href != null)
  const tree = treeProp || implied
  const Tag = href != null ? Link : 'button'
  const own = href != null ? (Link === 'a' ? { href } : { to: href }) : { type: 'button', disabled }
  const type = tree || v !== 'lg' ? (v === 'xs' && active ? 'text-section' : 'text-row') : LG
  const ink = v === 'lg' && !tree && !active ? 'text-muted hover:text-text' : 'text-text'
  const hover = v === 'md' || v === 'lg' || (v === 'xs' && href != null) ? 'hover:bg-field' : 'enabled:hover:bg-field'
  return (
    <Tag
      {...own}
      aria-current={active || undefined}
      aria-expanded={tree && expanded !== undefined ? expanded : undefined}
      onClick={onClick ?? (implied && expanded !== undefined ? onToggle : undefined)}
      data-tree-row
      className={`relative flex w-full min-h-(--kol-kolbox-ctl) min-w-0 shrink-0 items-center ${tree ? 'h-8 gap-2' : SIZE[v].row} rounded-control pr-2 text-left ${type} ${ink} ${active ? 'bg-field' : hover} outline-none focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-accent disabled:opacity-40 ${className}`.trim()}
      style={{ paddingLeft: `calc(${tree ? 'var(--kol-spacing-2)' : SIZE[v].pad} + ${depth} * var(--kol-spacing-6))` }}
      {...rest}
    >
      {tree ? (
        <span className={`relative h-4 w-9 shrink-0 ${dimmed ? 'opacity-40' : ''}`}>
          {expanded !== undefined && (onToggle ? (
            <span
              role="button"
              aria-label={expanded ? 'Collapse' : 'Expand'}
              aria-expanded={expanded}
              onClick={(e) => { e.stopPropagation(); onToggle() }}
              onDoubleClick={(e) => e.stopPropagation()}
              className="absolute -top-0.5 -left-1 flex size-5 items-center justify-center rounded-control hover:text-text"
            >
              <Icon name={expanded ? 'chevron-down' : 'chevron-right'} />
            </span>
          ) : <Icon name={expanded ? 'chevron-down' : 'chevron-right'} className="absolute top-0.5 left-0" />)}
          {icon && <Icon name={icon} className={`absolute top-0 right-0 ${active ? '' : 'text-(--kol-oq-48)'}`} />}
        </span>
      ) : icon && <Icon name={icon} size={SIZE[v].icon} className={v === 'sm' && !active ? 'text-muted' : ''} />}
      <span className={`min-w-0 flex-1 truncate ${dimmed ? 'opacity-40' : ''}`}>{label}</span>
      {!treeProp && count != null && <span className="shrink-0 font-mono text-meta text-muted tabular-nums">{count}</span>}
      {trailing}
    </Tag>
  )
}
