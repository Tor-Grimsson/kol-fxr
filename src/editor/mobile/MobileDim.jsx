/* MobileDim: the whole screen under fg-ab-24 (bg-dim), behind a rail; a tap on it closes what it is behind. */
export default function MobileDim({ onClick }) {
  return <div className="fixed inset-0 z-50 bg-dim" onClick={onClick} data-mobile-dim />
}
