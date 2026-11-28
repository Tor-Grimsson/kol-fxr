import { useEffect } from 'react'
import { BRAND } from '../../index.jsx'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${BRAND.name}` : BRAND.name
  }, [title])
}
