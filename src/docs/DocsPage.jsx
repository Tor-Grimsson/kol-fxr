/* fxr's docs (plan 85), at /docs on their own, outside the Chassis (kol-ds-ui review 2026-12-29 P63): KOL's DocsSite,
 * with the top bar over the full width, the filter in its rail and the front page of cards. fxr keeps the docs and
 * their addresses (content.js). They open signed out too. The page they were on in the Chassis is in
 * `_local/retired/146-docs-in-the-chassis/`. */
import { Navigate, useLocation } from 'react-router-dom'
import { DocsSite } from '@kolkrabbi/kol-shell'
import mark from '../assets/fxr-mark.svg?raw'
import { ALL, GROUPS, RAIL, SECTIONS as NAMES, featureOf, movedTo, sourceOf } from './content.js'

const page = (p) => ({ href: p.route, title: p.title, description: p.description, isIndex: p.isIndex, source: sourceOf(p) })
const SECTIONS = NAMES.map(([label]) => ({ label, groups: GROUPS.filter((g) => g.section === label).map((g) => ({ ...g, pages: g.pages.map(page) })) }))
const UNLISTED = ALL.filter((p) => !RAIL.includes(p)).map(page)

export default function DocsPage() {
  const moved = movedTo(useLocation().pathname)
  if (moved) return <Navigate to={moved} replace />
  return (
    <DocsSite name="fxr" markSvg={mark} home="/docs" sections={SECTIONS} unlisted={UNLISTED} back={{ label: 'Open fxr', href: '/' }} featureOf={featureOf}
      line="How fxr works and how to use it: the frame every screen shares, the Editor and its layers, and the apps beside it." />
  )
}
