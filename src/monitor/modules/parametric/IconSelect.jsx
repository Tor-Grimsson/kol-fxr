// IconSelect — the face is KOL's `IconButtonSelect` (kol-ds-ui plan-2026-12-09-fxr-forks-home 4.4); Monitor's icon
// set rides in through `iconComponent`, as in `IconButton.jsx`.
import { IconButtonSelect } from '@kolkrabbi/kol-hardware'
import { IconLoader } from '@kolkrabbi/kol-icons'

export default function IconSelect(props) {
  return <IconButtonSelect iconComponent={IconLoader} {...props} />
}
