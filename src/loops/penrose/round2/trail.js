// A picture that keeps what it drew and lets it fade: the trail of a sim that draws points or strokes each step.
// The fade is a wash that clears, so a trail ends in nothing and not in a dark veil, and a hidden colour is gone.
// A wash of a few percent cannot take the last ten levels away (8 bits round them back), so each step a band of rows
// is swept clean of what is that faint, and the whole picture in SWEEP steps.

const SWEEP = 16

export function trail(W, H) {
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  const rows = Math.ceil(H / SWEEP)
  let band = 0
  return {
    canvas, ctx,
    wipe() { ctx.clearRect(0, 0, W, H) },
    fade(amount) {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0,0,0,${amount})`
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'source-over'
      const y = band * rows, floor = Math.ceil(0.6 / amount)
      band = (band + 1) % SWEEP
      if (y >= H) return
      const img = ctx.getImageData(0, y, W, Math.min(rows, H - y)), d = img.data
      let cut = false
      for (let i = 3; i < d.length; i += 4) if (d[i] && d[i] <= floor) { d[i] = 0; cut = true }
      if (cut) ctx.putImageData(img, 0, y)
    },
  }
}
