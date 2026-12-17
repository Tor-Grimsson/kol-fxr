/* THE RETIRED BRAND COLOURS, AS FILES SAVED THEM (ColourOwnSwatches-fxr, 2026-12-16). fxr ships no brand swatches and
   reads no colour from CSS; a file saved before carries a colour as a token name (`var(--kol-color-blue-400)`,
   `var(--grey-500)`), and this table, the values those names held on that day, turns it into its hex so the file
   opens looking the same. Nothing offers these as swatches: they are old files' data. */
const RAMPS = {
  yellow: ['#FFEA57', '#FFDF43', '#FFCF33', '#FFBC1F', '#FFA113'],
  red: ['#CC7762', '#AD5038', '#913F2B', '#662C1E', '#522418'],
  blue: ['#497DA2', '#3F6485', '#314152', '#222D3D', '#181F29'],
  orange: ['#F5CF81', '#E3A054', '#DF760B', '#A54209', '#7C2900'],
  teal: ['#9BCCCD', '#6FB6B7', '#49A0A2', '#387E7F', '#275A5B'],
  green: ['#A8CBA0', '#7FB073', '#4C9A5F', '#37733F', '#285229'],
  purple: ['#B9A8D6', '#9179B8', '#6B4E9E', '#4E3873', '#38285A'],
  cream: ['#FAF7F0', '#F5F0E6', '#F5EBD8', '#F0E0C0', '#EBD5A9'],
}
const GREYS = { 50: '#FCFBFB', 100: '#EBEBEB', 200: '#DBDBDB', 300: '#A3A3A4', 400: '#5B5B5D', 500: '#363639', 600: '#2E2E30', 700: '#242427', 800: '#1B1B1E', 900: '#131316' }

export const LEGACY_HEX = Object.fromEntries([
  ...Object.entries(RAMPS).flatMap(([hue, hexes]) => hexes.map((hex, i) => [`--kol-color-${hue}-${(i + 1) * 100}`, hex])),
  ...Object.entries(GREYS).map(([n, hex]) => [`--grey-${n}`, hex]),
])

const VAR = /var\((--[a-z0-9-]+)\)/g

/* one colour value: a retired token name to its hex, anything else as it is */
export const legacyHex = (v) => (typeof v === 'string' ? v.replace(VAR, (m, name) => LEGACY_HEX[name] ?? m) : v)

/* a whole saved document (layers, palette, paint, canvas): every retired token name in it to its hex */
export function legacyToHex(doc) {
  if (typeof doc === 'string') return legacyHex(doc)
  if (Array.isArray(doc)) return doc.map(legacyToHex)
  if (doc && typeof doc === 'object' && Object.getPrototypeOf(doc) === Object.prototype) {
    const out = {}
    for (const k in doc) out[k] = legacyToHex(doc[k])
    return out
  }
  return doc
}
