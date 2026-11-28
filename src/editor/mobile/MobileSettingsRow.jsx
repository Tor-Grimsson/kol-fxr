import { IconLoader } from '@kolkrabbi/kol-icons'

/* MobileSettingsRow: the row's words (15 / 18) at the left and its control, or the chevron when it opens something, at the
   right; at least 44 tall. `tone`: `muted` (Clear cache's) or `error` (Delete account's) words. */
const TONE = { text: 'text-text', muted: 'text-muted', error: 'text-error' }
export default function MobileSettingsRow({ label, children, chevron = false, tone = 'text', onClick }) {
  const words = <span className={`shrink-0 text-[15px] leading-[18px] whitespace-nowrap ${TONE[tone]}`}>{label}</span>
  const end = chevron ? <span className="text-text"><IconLoader name="chevron-right" size={14} /></span> : children
  const cls = 'flex min-h-11 w-full items-center justify-between gap-4 py-1 text-left'
  return onClick
    ? <button type="button" onClick={onClick} className={`${cls} outline-none`} data-mobile-settings-row>{words}{end}</button>
    : <div className={cls} data-mobile-settings-row>{words}<span className="flex min-w-0 justify-end">{end}</span></div>
}
