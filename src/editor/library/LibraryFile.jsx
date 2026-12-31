import { Image } from '@kolkrabbi/kol-component'
import { CatalogFile } from '@kolkrabbi/kol-shell'
import { CHROMES } from './files.js'

/* A file's own page (the real Library's StudioDetail at /library/<chrome>/<id>) is kol-shell's `CatalogFile` (kol-ds-ui
   plan-2026-12-09-fxr-forks-home 3.6) on the hub's strings: Back, the name, "<Chrome> — <Group> › <Category>", then
   Description, Specifications, Steps (a morph), Tags, Open and Duplicate, the preview. A file not in the list: "File not
   found" with the address' id. fxr's own drawing in `_local/retired/111-library-file/`. */
export default function LibraryFile({ file, slug, onBack, onOpen, onDuplicate }) {
  const back = { label: 'Back', onClick: onBack }
  if (!file) return <CatalogFile back={back} title="File not found" subtitle={slug} data-library-file />
  const chrome = CHROMES[file.chrome].label
  return (
    <CatalogFile
      back={back}
      title={file.name}
      subtitle={`${chrome}${file.group ? ` — ${file.group}` : ''}${file.sub ? ` › ${file.sub}` : ''}`}
      sections={[
        { title: 'Description', text: `A shipped ${chrome} file. Open loads it in its chrome; Duplicate makes it yours.` },
        { title: 'Specifications', lines: file.details.map((d) => `${d.label}: ${d.value}`) },
        file.steps && { title: 'Steps', lines: file.steps, numbered: true },
        file.tags.length > 0 && { title: 'Tags', lines: [file.tags.join(', ')] },
      ].filter(Boolean)}
      actions={[{ label: 'Open', onClick: onOpen, primary: true }, { label: 'Duplicate', onClick: onDuplicate }]}
      preview={file.cover && <Image src={file.cover} alt={file.name} className="aspect-square w-full object-contain" />}
      data-library-file={file.id}
    />
  )
}
