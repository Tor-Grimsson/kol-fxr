import { Button, Card, useMediaQuery, useMobile } from '@kolkrabbi/kol-component'

/* THE TOO-NARROW MESSAGE (review 2026-12-29 P34), on KOL's Card: the screen's name, what it needs, what works at this size
   and the ways on, one icon a button. The Editor's gate (GateNarrow) and mobile's (GatePhone) draw the same one. On a
   tablet held upright it says to turn it on its side (P48).
   doors: [{ label, icon, run, variant }] */
const go = (hash) => () => { window.location.hash = hash }
export const LABS = { label: 'Labs', icon: 'globe', variant: 'accent', run: go('#/labs') }
export const RANDOMISER = { label: 'Randomiser', icon: 'refresh', run: go('#/randomiser') }
export const HOME = { label: 'Home', icon: 'home-01', run: go('#/home') }

/* a tablet held upright: KOL's mobile layout on a touch screen wider than a phone */
export function useTabletUpright() {
  const mobile = useMobile()
  const tablet = useMediaQuery('(min-width: 768px) and (pointer: coarse)')
  return mobile && tablet
}

export default function CardGate({ title, name, width, doors, ...props }) {
  const upright = useTabletUpright()
  return (
    <div className="flex h-full w-full items-center justify-center p-4" {...props}>
      <Card role="dialog" aria-label={title} className="w-full max-w-sm" title={title}
        description={upright ? 'Turn the tablet on its side' : `Needs a window at least ${width} wide`}>
        <div className="flex flex-col gap-4">
          {name && <span className="truncate text-surface-on-primary" data-gate-file>{name}</span>}
          <span>Labs and the randomiser work at this size.</span>
          <div className="flex flex-col gap-2">
            {doors.map(({ label, icon, run, variant = 'secondary' }) => (
              <Button key={label} size="lg" variant={variant} iconLeft={icon} className="w-full" onClick={run}>{label}</Button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
