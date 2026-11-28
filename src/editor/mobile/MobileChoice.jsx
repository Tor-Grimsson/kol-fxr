import { useRef, useState } from 'react'
import { IconLoader } from '@kolkrabbi/kol-icons'
import MenuMobile from './MenuMobile.jsx'
import MenuItemMobile from './MenuItemMobile.jsx'

/* MobileChoice: a row's choice on a phone: the picked value (15 / 18, muted) and a chevron, pressed on a 44 high band;
   a tap opens MenuMobile under it with the options, the picked one ticked. `options`: words, or { value, label }. */
export default function MobileChoice({ label, options, value, onChange }) {
  const ref = useRef(null)
  const [at, setAt] = useState(null)
  const list = options.map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }))
  const picked = list.find((o) => String(o.value) === String(value))
  const open = () => {
    const r = ref.current.getBoundingClientRect()
    const height = Math.min(list.length * 44 + 20, window.innerHeight - 140)
    setAt({ top: Math.max(60, Math.min(r.bottom, window.innerHeight - height - 20)), maxHeight: height, overflowY: 'auto' })
  }
  return (
    <>
      <button ref={ref} type="button" aria-label={label} aria-haspopup="menu" aria-expanded={!!at} onClick={open}
        className="flex h-11 min-w-0 items-center gap-2 text-[15px] leading-[18px] text-muted outline-none" data-mobile-choice>
        <span className="truncate">{picked?.label ?? String(value ?? '')}</span>
        <span className="text-text"><IconLoader name="chevron-down" size={14} /></span>
      </button>
      <MenuMobile open={!!at} onClose={() => setAt(null)} label={label} className="right-[17px]" style={at ?? undefined}>
        {list.map((o) => (
          <MenuItemMobile key={String(o.value)} check={o === picked} onClick={() => { setAt(null); onChange?.(o.value) }}>{o.label}</MenuItemMobile>
        ))}
      </MenuMobile>
    </>
  )
}
