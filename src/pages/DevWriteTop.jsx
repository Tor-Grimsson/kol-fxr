import { MenuBar, ToolRail } from '@kolkrabbi/kol-shell'
import { Button, Dropdown, EditorShell, Input, LabeledControl, LabeledControlSection, Rail, RailHeader } from '@kolkrabbi/kol-component'
import { RightRailTop } from '../editor/ui/RightRail.jsx'

/* #/dev/write-top/b and #/dev/write-top/c: the two other arrangements of Write's top (plan 65 2.1), as pictures for his
   pick. Write's real parts laid out statically, no behaviour: B keeps the seven menus as a bar on the toolbar's row; C
   floats the toolbar over the page as the Editor's tool dock. A is Write itself (#/write). Dev server only. */
const MENUS = ['File', 'Edit', 'Insert', 'Format', 'View', 'Tools', 'Help'].map((label) => ({ label, items: [] }))
const none = () => {}

function Tools() {
  return <>
    <Dropdown variant="kolbox" tone="grey" ariaLabel="Paragraph style" value="p" onChange={none} options={[{ value: 'p', label: 'Body' }]} className="w-27.5 shrink-0" />
    <Dropdown variant="kolbox" tone="grey" ariaLabel="Font" value="Inter" onChange={none} options={[{ value: 'Inter', label: 'Inter' }]} className="w-27.5 shrink-0" />
    <Dropdown variant="kolbox" tone="grey" ariaLabel="Size" value={16} onChange={none} options={[{ value: 16, label: '16 pt' }]} className="w-24.25 shrink-0" />
    {['B', 'I', 'U', 'S'].map((l) => <Button key={l} variant="kolbox" tone="ghost" aria-label={l} className="w-8 shrink-0 px-0">{l}</Button>)}
    {['text-align-left', 'text-align-center', 'text-align-right'].map((i) => <Button key={i} variant="kolbox" iconOnly={i} aria-label={i} />)}
  </>
}

export default function DevWriteTop() {
  const c = window.location.hash.startsWith('#/dev/write-top/c')
  const left = (
    <Rail mode="docked" side="left" aria-label="Library" header={<RailHeader docked size="sm" title={<Input variant="kolbox" size="md" text iconLeft="file" aria-label="File name" value="a-first-page.html" readOnly className="-my-1.25 -ml-1 min-w-0 flex-1" />} subtitle="Saved just now" />}>
      <div className="px-4 pt-1 pb-2"><Input variant="kolbox" size="md" text iconLeft="search" aria-label="Filter the library" placeholder="Filter" className="w-full" /></div>
    </Rail>
  )
  const right = (
    <Rail mode="docked" side="right" aria-label="Document" header={<RightRailTop onPreview={none} onExport={none} />}>
      <LabeledControlSection variant="editor" label="Document">
        <LabeledControl variant="kolbox" horizontal label="Format"><span className="min-w-0 flex-1 truncate text-surface-on-primary">Rich text</span></LabeledControl>
        <LabeledControl variant="kolbox" horizontal label="File"><span className="min-w-0 flex-1 truncate text-surface-on-primary">a-first-page.html</span></LabeledControl>
      </LabeledControlSection>
    </Rail>
  )
  return (
    <EditorShell docked left={left} right={right} toolbar={c && <ToolRail variant="dock"><div className="flex items-center gap-2"><Tools /></div></ToolRail>}>
      <div className="flex h-full flex-col">
        {!c && <MenuBar variant="rail" menus={MENUS}><Tools /></MenuBar>}
        <div className="min-h-0 flex-1 p-6">
          <div className="write-type h-full bg-surface-primary px-14 py-8 text-surface-on-primary">
            <h1>A first page</h1>
            <p>{c ? 'C: the toolbar floats over the page as the Editor\'s tool dock; nothing sits over the page.' : 'B: the seven menus stay a bar, the toolbar on the same row; one row over the page.'}</p>
          </div>
        </div>
      </div>
    </EditorShell>
  )
}
