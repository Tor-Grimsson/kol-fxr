import { Breadcrumb } from '@kolkrabbi/kol-component'

/* The browser's top bar (Figma `BrowserTopBar`): 49 high, the breadcrumb at the left, inset 32; actions at the right
   (Create, Share, the adjust icon, the star). crumbs: KOL's Breadcrumb items, strings or { label, onPress }. lead: a node before the breadcrumb (Home's KOL mark and
   its one menu, round 4 W12: Home has no top rail, so the way out sits here). */
export default function BrowserTopBar({ crumbs = [], lead, actions }) {
  return (
    <header className="flex h-[49px] shrink-0 items-center gap-4 px-8 max-md:order-first max-md:gap-2 max-md:px-4" data-browser-top-bar>
      {lead}
      <Breadcrumb size="lg" items={crumbs} className="flex-1" />
      <div className="flex shrink-0 items-center gap-2">{actions}</div>
    </header>
  )
}
