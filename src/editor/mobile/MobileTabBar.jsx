import MobileTab from './MobileTab.jsx'

/* MobileTabBar (Figma 413:8603): four MobileTab in a 62 high pill, 21 from each side and from the bottom; one lit. */
export const TABS = [
  { value: 'recents', icon: 'clock', size: 28, label: 'Recents' },
  { value: 'search', icon: 'search', size: 28, label: 'Search' },
  { value: 'activity', icon: 'bell', size: 28, label: 'Activity' },
  { value: 'mirror', icon: 'cursor-click', size: 27, label: 'Mirror' },
]

export default function MobileTabBar({ value, onChange }) {
  return (
    <nav aria-label="Tabs" data-mobile-tab-bar
      className="fixed inset-x-[21px] bottom-[21px] z-40 flex h-[62px] items-center justify-between overflow-hidden rounded-full border border-(--kol-fg-08) bg-(--kol-oq-16) px-[6px] font-sans text-text">
      {TABS.map((t) => <MobileTab key={t.value} {...t} selected={value === t.value} onClick={() => onChange?.(t.value)} />)}
    </nav>
  )
}
