/* the landing's words and the apps' own stills (public/previews/apps/, `pnpm stills`), handed to kol-shell's AppLanding
   and DemoBar (Landing.jsx). A PROPOSAL for his pick: the words and the pictures are his to change */
export const LANDING = {
  page: {
    name: 'fxr',
    title: 'Images, motion and type, made in the browser.',
    lede: 'fxr is Kolkrabbi’s own tool. A design editor, a bench for generative work and effects, a type lab, a rack of video modules and a writer, all on one library of files.',
    note: 'The demo opens with 14 example files. Nothing you make in it is kept.',
    footer: 'Made by Kolkrabbi. Accounts are by invite.',
    stills: [
      { label: 'Home', still: '/previews/apps/home.png', text: 'Every file you make, in one library.' },
      { label: 'Labs', still: '/previews/apps/labs.png', text: 'One generator or effect, every control in reach.' },
      { label: 'Monitor', still: '/previews/apps/monitor.png', text: 'Video modules, patched with cables.' },
      { label: 'Type', still: '/previews/apps/type.png', text: 'Letters drawn from a centre line and a nib.' },
      { label: 'Write', still: '/previews/apps/write.png', text: 'Text and code, kept with your files.' },
      { label: 'Tuner', still: '/previews/apps/tuner.png', text: 'A form rebuilt from circles and straight lines.' },
    ],
  },
  demo: { text: 'This is the demo. Nothing you make here is kept.', phoneText: 'Demo. Nothing here is kept.', action: 'Sign in' },
}
