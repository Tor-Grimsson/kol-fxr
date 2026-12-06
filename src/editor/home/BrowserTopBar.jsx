import { Breadcrumb, Button } from '@kolkrabbi/kol-component'

/* The browser's top bar (Figma `BrowserTopBar`): 49 high, the breadcrumb at the left, inset 32; actions at the right
   (Create, Share, the adjust icon, the star). crumbs: KOL's Breadcrumb items, strings or { label, onPress }. lead: a node before the breadcrumb (Home's KOL mark and
   its one menu, round 4 W12: Home has no top rail, so the way out sits here).
   nav { back, forward } (plan 93 2.2, his pictures 08 to 10 measured): Figma's two arrows before the breadcrumb, each a
   24 button, the first 20 in, touching, the breadcrumb 8 after them (76 in); a missing handler dims its arrow. */
export default function BrowserTopBar({ crumbs = [], lead, nav, actions }) {
  return (
    <header className={`flex h-[49px] shrink-0 items-center gap-4 ${nav ? 'pl-5' : 'pl-8'} pr-8 max-md:order-first max-md:gap-2 max-md:px-4`} data-browser-top-bar>
      {lead}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {nav && (
          <div className="flex shrink-0 items-center" data-browser-nav>
            <Button variant="kolbox" size="sm" iconOnly="chevron-left" iconSize={12} aria-label="Back" disabled={!nav.back} onClick={nav.back} />
            <Button variant="kolbox" size="sm" iconOnly="chevron-right" iconSize={12} aria-label="Forward" disabled={!nav.forward} onClick={nav.forward} />
          </div>
        )}
        <Breadcrumb size="lg" items={crumbs} className="flex-1" />
      </div>
      <div className="flex shrink-0 items-center gap-2">{actions}</div>
    </header>
  )
}
