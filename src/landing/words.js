/* the landing's words and the apps' own stills (public/previews/landing/, 16:10, `STILLS_ONLY=landing pnpm stills`), handed
   to kol-shell's AppLanding (the hero's `picture` and the Carousel's `stills`) and DemoBar (Landing.jsx). A PROPOSAL for his pick: the words and the pictures are his to change */
export const LANDING = {
  page: {
    name: 'fxr',
    title: 'Images, motion and type, made in the browser.',
    lede: 'fxr is Kolkrabbi’s own tool. A design editor, a bench for generative work and effects, a type lab, a rack of video modules and a writer, all on one library of files.',
    note: 'The demo opens with 14 example files. Nothing you make in it is kept.',
    footer: 'Made by Kolkrabbi. Accounts are by invite.',
    picture: '/previews/landing/home.png',
    stills: [
      { label: 'Labs', still: '/previews/landing/labs.png', text: 'One generator or effect, every control in reach.' },
      { label: 'Monitor', still: '/previews/landing/monitor.png', text: 'Video modules, patched with cables.' },
      { label: 'Type', still: '/previews/landing/type.png', text: 'Letters drawn from a centre line and a nib.' },
      { label: 'Write', still: '/previews/landing/write.png', text: 'Text and code, kept with your files.' },
      { label: 'Tuner', still: '/previews/landing/tuner.png', text: 'A form rebuilt from circles and straight lines.' },
    ],
  },
  demo: { text: 'This is the demo. Nothing you make here is kept.', phoneText: 'Demo. Nothing here is kept.', action: 'Sign in' },
}
