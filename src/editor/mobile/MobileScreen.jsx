/* MobileScreen (plan 63, Figma 149:27241): the phone's 428 by 926 screen. The top 47 is the phone's own status bar,
   left empty (the system draws it); the body below holds the screen. `ground`: the darker ground (the file view, the Got
   it card's Recents), else the panel's. Marked `data-mobile-screen`, so kolbox's desk-to-touch stretch (kolbox.css, THE
   PHONE SIZE) stands aside while a phone screen is up. */
export default function MobileScreen({ ground = false, children, className = '', ...rest }) {
  return (
    <div data-mobile-screen className={`fixed inset-0 flex flex-col overflow-hidden pt-[47px] font-sans text-text ${ground ? 'bg-ground' : 'bg-panel'} ${className}`} {...rest}>
      <div className="relative min-h-0 flex-1" data-mobile-body>{children}</div>
    </div>
  )
}
