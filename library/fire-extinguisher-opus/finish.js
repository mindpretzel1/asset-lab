// What is on the body before any wear: the seam up the back, a band of rivets round the top and the bottom of the
// wall where the ends are joined to it (the 1943 photo shows both), and the printed label on the front that told
// a man how to use it. The label's print is lines too fine to read: no period wording was found, so none is written.
finish('fire-extinguisher-opus', ({ body }) => {
  const R = body.radius, LABEL = colour('#a39878')
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  // the label: 64 degrees of the round, 0.19 to 0.33 m up, facing +z
  const LO = 0.19, HI = 0.33, HALF = 32 * DEG
  const at = (deg, y) => [(R + 0.0002) * Math.sin(deg * DEG), y, (R + 0.0002) * Math.cos(deg * DEG)]
  const plate = { kind: 'plate and seam', paint(c) {
    if (c.part !== 'body') return
    const a = Math.atan2(c.p[0], c.p[2]), y = c.p[1], r = Math.hypot(c.p[0], c.p[2])
    if (r < R - 0.002 || y < 0.03 || y > body.wall) return
    // the seam: a thin raised line straight up the back
    const back = Math.abs(Math.abs(a) - Math.PI) * R
    if (back < 0.004) { c.high += 0.5 * (1 - smooth(0.001, 0.004, back)); const k = 1 - 0.18 * (1 - smooth(0.0006, 0.002, back)); c.col[0] *= k; c.col[1] *= k; c.col[2] *= k }
    if (Math.abs(a) > HALF || y < LO || y > HI) return
    const edge = Math.min((HALF - Math.abs(a)) * R, y - LO, HI - y)
    const fine = 0.5 + 0.5 * Math.sin(y * 900)                             // rows of engraving, every 7 mm
    const rows = y > LO + 0.02 && y < HI - 0.015 && Math.abs(a) < HALF - 0.12 ? smooth(0.6, 0.9, fine) : 0
    const k = 0.78 + 0.12 * smooth(0, 0.004, edge) - 0.45 * rows
    c.col[0] = LABEL[0] * k; c.col[1] = LABEL[1] * k; c.col[2] = LABEL[2] * k
    c.metal = 0; c.rough = 0.85
  } }
  // two bands of 24 rivets each
  const band = y => Array.from({ length: 24 }, (v, i) => at(i * 15 + 7.5, y))
  return [plate, rivets({ at: [...band(0.040), ...band(body.wall - 0.012)], radius: 0.0035, part: 'body' })]
})
