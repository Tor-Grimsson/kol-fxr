import { useEffect } from 'react'
import { openFile } from '../files/openFile.js'

/* #/tune AFTER THE TUNER (plan 113 1.5): the Tuner screen is retired (`_local/retired/135-tuner-screen/`); Generate and
   Tune are tools in the Editor. #/tune/<id> converts that tune file, or one of the Library's 24 examples, to an LYR file
   and opens it (../../lyr/fromTune.js); #/tune lands on Home's Recents, LYR files only. */
export default function TuneOpen() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.replace(/^#\/tune\/?/, '').split('?')[0])
    if (!id) { window.location.replace('#/home?place=lyr'); return }
    import('../../lyr/fromTune.js').then((m) => m.openTuneAsLyr(id)).then((lyr) => {
      if (lyr) openFile(lyr, 'lyr')
      else window.location.replace('#/home?place=lyr')
    })
  }, [])
  return null
}
