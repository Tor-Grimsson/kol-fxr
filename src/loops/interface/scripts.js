// The interface board's scripts: the board's own pixel letters are Latin only (pixels.js), so every other script is drawn
// from the machine's own font onto the same pixels. A text is set once on a small canvas, cut to ink or no ink, and kept,
// so two draws of one text are the same pixels. `cell` is how many of the board's pixels a line of the script is high: the
// smallest at which it still reads. A widget's name is the word for it in the script, or how the script writes the
// English one; `letters` and `digits` are what the running text (Code, Counter, a gauge's number) is made of, and `dna`
// the first sign of the four bases' names.
const names = (list) => Object.fromEntries(['radar', 'spectrum', 'gauge', 'waveform', 'levels', 'map', 'reel', 'sequencer', 'matrix', 'counter', 'bitmap', 'code', 'progress', 'helix', 'creature'].map((id, i) => [id, list[i]]))
const KANJI_DIGITS = '〇一二三四五六七八九'

const LIST = [
  {
    id: 'katakana', label: 'Katakana', cell: 8, block: /^[\u30A0-\u30FF]+$/,
    font: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif',
    letters: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン', digits: KANJI_DIGITS, dna: 'アシグチ',
    names: names(['レーダー', 'スペクトル', 'ゲージ', 'ウェーブ', 'レベル', 'マップ', 'テープ', 'シーケンサー', 'マトリックス', 'カウンター', 'ビットマップ', 'コード', 'プログレス', 'ヘリックス', 'クリーチャー']),
  },
  {
    id: 'hiragana', label: 'Hiragana', cell: 8, block: /^[\u3040-\u309F\u30FC]+$/,
    font: '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif',
    letters: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん', digits: KANJI_DIGITS, dna: 'あしぐち',
    names: names(['れーだー', 'すぺくとる', 'けいき', 'はけい', 'おんりょう', 'ちず', 'てーぷ', 'しーけんさー', 'ぎょうれつ', 'けいすう', 'びっとまっぷ', 'あんごう', 'しんこう', 'らせん', 'いきもの']),
  },
  {
    id: 'chinese', label: 'Chinese', cell: 12, weight: 400, block: /^[\u4E00-\u9FFF]+$/,
    font: '"PingFang HK", "PingFang TC", "Microsoft JhengHei", "Noto Sans TC", sans-serif',
    letters: '天地玄黃宇宙洪荒日月盈昃辰宿列張寒來暑往秋收冬藏', digits: KANJI_DIGITS, dna: '腺胞鳥胸',
    names: names(['雷達', '頻譜', '儀表', '波形', '電平', '地圖', '磁帶', '音序器', '矩陣', '計數器', '位圖', '代碼', '進度', '螺旋', '生物']),
  },
  {
    id: 'hangul', label: 'Hangul', cell: 10, block: /^[\uAC00-\uD7A3]+$/,
    font: '"Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif',
    letters: '가나다라마바사아자차카타파하', digits: '영일이삼사오육칠팔구', dna: '아사구티',
    names: names(['레이더', '스펙트럼', '게이지', '파형', '레벨', '지도', '테이프', '시퀀서', '매트릭스', '카운터', '비트맵', '코드', '진행', '나선', '생물']),
  },
  {
    id: 'devanagari', label: 'Devanagari', cell: 12, block: /^[\u0900-\u097F]+$/,
    font: '"Kohinoor Devanagari", "Devanagari Sangam MN", "Nirmala UI", "Noto Sans Devanagari", sans-serif',
    letters: 'कखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह', digits: '०१२३४५६७८९', dna: 'एसगथ',
    names: names(['रडार', 'स्पेक्ट्रम', 'गेज', 'तरंग', 'स्तर', 'नक्शा', 'टेप', 'सीक्वेंसर', 'मैट्रिक्स', 'काउंटर', 'बिटमैप', 'कोड', 'प्रगति', 'हेलिक्स', 'जीव']),
  },
  {
    id: 'thai', label: 'Thai', cell: 15, block: /^[\u0E00-\u0E7F]+$/,
    font: 'Thonburi, "Leelawadee UI", "Noto Sans Thai", sans-serif',
    letters: 'กขคงจฉชซญดตถทนบปผฝพฟภมยรลวศสหอ', digits: '๐๑๒๓๔๕๖๗๘๙', dna: 'อซกท',
    names: names(['เรดาร์', 'สเปกตรัม', 'เกจ', 'คลื่น', 'ระดับ', 'แผนที่', 'เทป', 'ซีเควนเซอร์', 'เมทริกซ์', 'ตัวนับ', 'บิตแมป', 'รหัส', 'คืบหน้า', 'เกลียว', 'สัตว์']),
  },
  {
    id: 'arabic', label: 'Arabic', cell: 13, weight: 700, rtl: true, block: /^[\u0600-\u06FF]+$/,
    font: '"Geeza Pro", "Segoe UI", "Noto Sans Arabic", sans-serif',
    letters: 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي', digits: '٠١٢٣٤٥٦٧٨٩', dna: 'أسغث',
    names: names(['رادار', 'طيف', 'مقياس', 'موجة', 'مستوى', 'خريطة', 'شريط', 'سيكونسر', 'مصفوفة', 'عداد', 'نقطية', 'رمز', 'تقدم', 'لولب', 'مخلوق']),
  },
]

/* what `paper` gives back for a text: its ink as `{ w, h, bits }`, a byte a pixel. The check sets its own. */
let paper = null
const kept = new Map(), faces = new Map()
export function setPaper(fn) { paper = fn; kept.clear(); faces.clear() }

const CUT = 96
let sheet
function pen(w, h) {
  if (sheet === undefined) sheet = globalThis.OffscreenCanvas ? new OffscreenCanvas(1, 1) : globalThis.document?.createElement('canvas') ?? null
  if (!sheet) return null
  sheet.width = w
  sheet.height = h
  const ctx = sheet.getContext('2d', { willReadFrequently: true })
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.direction = 'ltr'
  ctx.fillStyle = '#000'
  return ctx
}
/* the font size at which the tallest of the script's own signs is `cell` high, and the row its baseline stands on */
function faceOf(script, cell) {
  const key = `${script.id} ${cell}`
  if (!faces.has(key)) {
    const ctx = pen(1, 1)
    ctx.font = `${script.weight} 100px ${script.font}`
    const m = ctx.measureText(script.all), up = m.actualBoundingBoxAscent, down = m.actualBoundingBoxDescent
    const px = (cell * 100) / Math.max(1, up + down)
    faces.set(key, { font: `${script.weight} ${px}px ${script.font}`, base: Math.round((up * px) / 100) })
  }
  return faces.get(key)
}
function set(script, text, cell) {
  if (paper) return paper(script, text, cell)
  if (!pen(1, 1)) return null
  const face = faceOf(script, cell)
  let ctx = pen(1, 1)
  ctx.font = face.font
  const m = ctx.measureText(text), left = Math.ceil(Math.max(0, m.actualBoundingBoxLeft)) + 1
  const w = left + Math.ceil(Math.max(m.width, m.actualBoundingBoxRight)) + 1
  ctx = pen(w, cell)
  ctx.font = face.font
  ctx.fillText(text, left, face.base)
  const data = ctx.getImageData(0, 0, w, cell).data
  /* only the columns that hold ink, so a text stands where its ink does */
  let from = w, to = -1
  for (let x = 0; x < w; x++) for (let y = 0; y < cell; y++) if (data[(y * w + x) * 4 + 3] >= CUT) { from = Math.min(from, x); to = x; break }
  const wide = Math.max(0, to - from + 1), bits = new Uint8Array(wide * cell)
  for (let y = 0; y < cell; y++) for (let x = 0; x < wide; x++) bits[y * wide + x] = data[(y * w + from + x) * 4 + 3] >= CUT ? 1 : 0
  return { w: wide, h: cell, bits }
}

const build = (s) => {
  const letters = [...s.letters], digits = [...s.digits]
  const script = {
    weight: 500, rtl: false, ...s, letters, digits,
    signs: { mixed: [...letters, ...digits], letters, hex: [...digits, ...letters.slice(0, 6)], dna: [...s.dna] },
    all: s.letters + s.digits + s.dna + Object.values(s.names ?? {}).join(''),
    /** the ink of a text in this script, `cell` pixels high; null where there is no canvas to set it on */
    ink(text, cell = s.cell) {
      const key = `${s.id} ${cell} ${text}`
      if (!kept.has(key)) kept.set(key, set(script, String(text), cell))
      return kept.get(key)
    },
    /** a number in the script's own digits */
    count: (text) => String(text).replace(/\d/g, (d) => digits[d]),
  }
  return script
}

export const SCRIPTS = LIST.map(build)
/* a name typed in signs the pixel letters do not hold, on a Latin board: the machine's font, whatever the script */
export const OTHER = build({ id: 'other', label: 'Other', cell: 10, font: 'sans-serif', letters: '国Agあ', digits: '0123456789', dna: '' })
export const SCRIPT_OPTIONS = [{ value: 'latin', label: 'Latin' }, ...SCRIPTS.map((s) => ({ value: s.id, label: s.label }))]
/** the script of an id; null for Latin, the board's own letters */
export const scriptById = (id) => SCRIPTS.find((s) => s.id === id) ?? null
/* a text that runs right to left: Hebrew and Arabic */
export const runsLeft = (text) => /[\u0590-\u08FF\uFB1D-\uFEFC]/.test(text)
