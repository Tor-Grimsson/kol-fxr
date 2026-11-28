import MobileScreen from '../MobileScreen.jsx'
import MobileLargeTitle from '../MobileLargeTitle.jsx'
import MobileEmptyState from '../MobileEmptyState.jsx'

/* THE MIRROR TAB (plan 63 5.2, frame 3149): the title and the empty state, as drawn; nothing is behind it in fxr. The
   state sits 382 down the body, centred on the screen. */
export default function ScreenMirror() {
  return (
    <MobileScreen data-screen="mirror">
      <MobileLargeTitle className="absolute top-[58px] left-[22px]">Mirror</MobileLargeTitle>
      <MobileEmptyState icon="cursor-click" iconSize={61} title="Select a frame or component" lines={['Click a top-level frame or component on', 'computer to get started.']}
        className="absolute top-[382px] left-1/2 -translate-x-1/2" />
    </MobileScreen>
  )
}
