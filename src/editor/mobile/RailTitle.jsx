/* RailTitle: a rail's title, 17 / 21 semibold. */
export default function RailTitle({ children }) {
  return <p className="m-0 text-[17px] leading-[21px] font-semibold whitespace-nowrap text-text" data-rail-title>{children}</p>
}
