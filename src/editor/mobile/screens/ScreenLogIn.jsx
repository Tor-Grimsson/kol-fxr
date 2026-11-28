import MobileScreen from '../MobileScreen.jsx'
import IconButtonMobile from '../IconButtonMobile.jsx'
import MobileIllustration from '../MobileIllustration.jsx'
import MobileCaption from '../MobileCaption.jsx'
import ButtonMobile from '../ButtonMobile.jsx'
import { signIn } from '../../app/SettingsHost.jsx'

/* LOG IN (plan 63 6.2, frame 3143): the round button top right (back to Recents), the picture box, the caption, the
   filled button (fxr's sign-in), the plain one (its sign-up: Request an invite, or Create account from an invite link)
   and the link. The layout is the frame's; the words and the picture are fxr's own, never the frame's (it is drawn from
   another app): the mark (public/touch-icons), the app's own description (index.html), and the sign-in window's words
   (Sign in, Sign up, Request an invite: app/WindowSignIn.jsx). Over the tab bar. */
export default function ScreenLogIn({ onClose }) {
  return (
    <MobileScreen className="z-50" data-screen="log-in">
      <IconButtonMobile icon="globe" size={26} variant="light" label="Close" className="absolute top-[9px] right-[11px]" onClick={onClose} />
      <MobileIllustration picture="/touch-icons/icon-512.png" className="absolute top-[92px] left-1/2 -translate-x-1/2" />
      <MobileCaption lines={['A design compositor — frames, layers', 'and vector tools, with generative,', 'kinetic-type and effects layers', 'on one engine.']} className="absolute top-[446px] left-1/2 -translate-x-1/2" />
      <ButtonMobile variant="filled" className="absolute top-[584px] left-1/2 w-[350px] -translate-x-1/2" onClick={() => signIn()}>Sign in</ButtonMobile>
      <ButtonMobile variant="plain" className="absolute top-[644.5px] left-1/2 w-[350px] -translate-x-1/2" onClick={() => signIn('up')}>Sign up</ButtonMobile>
      <button type="button" className="absolute top-[696.5px] left-1/2 h-11 -translate-x-1/2 text-[17px] leading-[21px] font-medium whitespace-nowrap text-(--kol-palette-teal) outline-none" data-log-in-help onClick={() => signIn('up')}>Request an invite</button>
    </MobileScreen>
  )
}
