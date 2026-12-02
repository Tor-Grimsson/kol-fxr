/* Folio's parts (kol-ds-ui apps/folio/src/folio/parts.jsx): the writer reads only `Icon`, copied as it is; the shelf's
   jackets, the frame and the mockup parts stayed behind (plan 61 1.1). */
import { IconLoader as KolIcon } from '@kolkrabbi/kol-icons'

export const Icon = ({ name, size = 16 }) => <KolIcon name={name} size={size} />
