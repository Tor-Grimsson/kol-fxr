import { useState } from 'react'
import MobileScreen from '../MobileScreen.jsx'
import MobileLargeTitle from '../MobileLargeTitle.jsx'
import MobileFilter from '../MobileFilter.jsx'
import MobileDivider from '../MobileDivider.jsx'
import MobileNotification from '../MobileNotification.jsx'

/* THE ACTIVITY TAB (plan 63 5.1, frame 3148): the title, the filter (All, Unread), the rule, then a MobileNotification a
   notification. fxr keeps no notifications, so the list is empty (the row is on #/dev/mobile with the drawn example). */
const NOTIFICATIONS = []

export default function ScreenActivity() {
  const [filter, setFilter] = useState('All')
  const shown = NOTIFICATIONS.filter((n) => filter === 'All' || n.unread)
  return (
    <MobileScreen data-screen="activity">
      <MobileLargeTitle className="absolute top-[58px] left-[22px]">Activity</MobileLargeTitle>
      <div className="absolute top-[121px] left-4"><MobileFilter options={['All', 'Unread']} value={filter} onChange={setFilter} /></div>
      <MobileDivider className="absolute top-[154px] left-0" />
      <div className="absolute inset-x-4 top-[171px] flex flex-col gap-4" data-activity-list>
        {shown.map((n) => <MobileNotification key={n.id} {...n} />)}
      </div>
    </MobileScreen>
  )
}
