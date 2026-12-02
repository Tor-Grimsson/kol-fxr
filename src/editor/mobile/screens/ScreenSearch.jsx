import { useState } from 'react'
import MobileScreen from '../MobileScreen.jsx'
import MobileLargeTitle from '../MobileLargeTitle.jsx'
import SearchFieldMobile from '../SearchFieldMobile.jsx'
import MobileSectionHeader from '../MobileSectionHeader.jsx'
import MobileFileCard from '../MobileFileCard.jsx'
import MobileFileRow from '../MobileFileRow.jsx'

/* THE SEARCH TAB (plan 63 4.1, frame 3152): the field, then Drafts and Starred as sideways rows of cards and Your folders
   as rows with their stars. Typing lists the files and folders whose names hold the words, in place of the groups; a
   group's title opens it as a list (its large title its name), as does a folder's row. The Search tab brings the groups
   back. `files` are Home's live files, `folders` the account's, `starredIds` the rail's Starred in its order. */
/* `start`: a place to open on (the app carousel's File opens Designs: the design files, Home's Designs place) */
const MOTION = new Set(['labs', 'morph', 'randomiser'])
export default function ScreenSearch({ files, folders, starredIds, onOpen, start = null }) {
  const [q, setQ] = useState('')
  const [place, setPlace] = useState(start)
  const byName = (n) => n.toLowerCase().includes(q.trim().toLowerCase())
  const drafts = files.filter((f) => f.place === 'drafts').sort((a, b) => b.modified - a.modified)
  const starred = starredIds.map((id) => folders.find((d) => d.id === id) ?? files.find((f) => f.id === id)).filter(Boolean)
  const fileRow = (f) => <MobileFileRow key={f.id} data-file-id={f.id} src={f.cover} glyph={f.mark.icon} name={f.name} sub={f.folderName} starred={f.starred} onClick={() => onOpen(f)} />
  const folderRow = (d) => <MobileFileRow key={d.id} data-folder-id={d.id} folder name={`↳  ${d.name}`} starred={d.starred} onClick={() => { setQ(''); setPlace({ id: d.id, name: d.name }) }} />
  const row = (x) => (x.folder ? folderRow(x) : fileRow(x))
  const card = (x, sub) => <MobileFileCard key={x.id} folder={x.folder} src={x.cover} glyph={x.mark?.icon} name={x.name} sub={sub && !x.folder ? x.folderName : undefined} onClick={() => (x.folder ? setPlace({ id: x.id, name: x.name }) : onOpen(x))} />

  if (place) {
    const list = place.id === 'designs' ? files.filter((f) => !MOTION.has(f.type) && f.type !== 'monitor' && f.type !== 'write' && f.type !== 'type' && f.type !== 'tune').sort((a, b) => b.modified - a.modified) : place.id === 'drafts' ? drafts : place.id === 'starred' ? starred : place.id === 'folders' ? folders : files.filter((f) => f.place === place.id)
    return (
      <MobileScreen data-screen="search">
        <div className="absolute inset-0 overflow-y-auto pt-[58px] pb-[104px]">
          <MobileLargeTitle className="ml-[22px]">{place.name}</MobileLargeTitle>
          <div className="mt-[23px] flex flex-col gap-[17px] px-4" data-search-list>{list.map(row)}</div>
        </div>
      </MobileScreen>
    )
  }
  const hits = q.trim() ? [...folders.filter((d) => byName(d.name)), ...files.filter((f) => byName(f.name))] : null
  return (
    <MobileScreen data-screen="search">
      <div className="absolute inset-0 overflow-y-auto pt-[58px] pb-[104px]" data-mobile-scroll>
        <MobileLargeTitle className="ml-[22px]">Search</MobileLargeTitle>
        <div className="mx-5 mt-[7px]"><SearchFieldMobile value={q} onChange={setQ} /></div>
        {hits
          ? <div className="mt-[21px] flex flex-col gap-[17px] px-4" data-search-hits>{hits.map(row)}</div>
          : (
            <>
              <div className="mt-[21px] pl-[17px]"><MobileSectionHeader onClick={() => setPlace({ id: 'drafts', name: 'Drafts' })}>Drafts</MobileSectionHeader></div>
              <div className="mt-[15px] flex gap-3 overflow-x-auto px-[17px] [scrollbar-width:none]" data-group="drafts">{drafts.map((f) => card(f, false))}</div>
              <div className="mt-[42px] pl-[17px]"><MobileSectionHeader onClick={() => setPlace({ id: 'starred', name: 'Starred' })}>Starred</MobileSectionHeader></div>
              <div className="mt-[14px] flex gap-3 overflow-x-auto px-[17px] [scrollbar-width:none]" data-group="starred">{starred.map((x) => card(x, true))}</div>
              <div className="mt-6 pl-[17px]"><MobileSectionHeader>Your folders</MobileSectionHeader></div>
              <div className="mt-[29px] flex flex-col gap-[17px] px-4" data-group="folders">{folders.map(folderRow)}</div>
            </>
          )}
      </div>
    </MobileScreen>
  )
}
