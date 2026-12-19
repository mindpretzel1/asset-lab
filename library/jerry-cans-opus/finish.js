// What is pressed into every can before any wear: the X in each broad face, the seam round the middle, and on one
// face the letters of the 1942 photo: G (gasoline) above the X and QMC (Quartermaster Corps) below it.
// Both are relief on the painted sheet (millimetres raised), not triangles: they show in the light, cost nothing,
// and leave the faces flat for the cans that rest on them.
finish('jerry-cans-opus', settings => {
  const { can, places } = settings, W = can.width, D = can.depth, H = can.body, all = places(settings)
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  // a point and its normal in the frame of the can it is on: the steps of `put` in cans.js, undone
  const local = (q, n, p) => {
    let v = v3turn(v3sub(q, p.at), { y: -p.yaw }, [0, 0, 0]), m = v3turn(n, { y: -p.yaw }, [0, 0, 0])
    if (p.stand) { v = v3turn(v3sub(v, [0, H / 2, 0]), { x: 90 }, [0, 0, 0]); m = v3turn(m, { x: 90 }, [0, 0, 0]) }
    if (p.flip) { v = [-v[0], v[1], -v[2]]; m = [-m[0], m[1], -m[2]] }
    return { v, m }
  }
  const find = c => {
    for (const p of all) {
      const l = local(c.p, c.n, p)
      if (Math.abs(l.v[0]) < W / 2 + 0.01 && Math.abs(l.v[1]) < D / 2 + 0.01 && Math.abs(l.v[2]) < H / 2 + 0.06) return l
    }
    return null
  }
  // the X: two ridges from corner to corner of a panel inset 35 mm from the face's edges, 5 mm proud, 55 mm wide
  const A = W / 2 - 0.045, B = H / 2 - 0.05, L = Math.hypot(A, B)
  const pressed = { kind: 'pressed X and seam', paint(c) {
    if (c.part !== 'cans') return
    const l = find(c)
    if (!l) return
    const [x, y, z] = l.v
    if (Math.abs(l.m[1]) > 0.8) {
      const d = Math.min(Math.abs(x * B - z * A), Math.abs(x * B + z * A)) / L
      const inPanel = (1 - smooth(W / 2 - 0.05, W / 2 - 0.03, Math.abs(x))) * (1 - smooth(H / 2 - 0.05, H / 2 - 0.03, Math.abs(z)))
      c.high += 5 * (1 - smooth(0, 0.028, d)) * inPanel
      // dirt keeps to the foot of each ridge, where a rag does not reach
      const foot = Math.max(0, 1 - Math.abs(d - 0.03) / 0.012) * inPanel, k = 1 - 0.14 * foot
      c.col[0] *= k; c.col[1] *= k; c.col[2] *= k
      // the flat rim round the panel stands a little proud of the panel itself
      c.high += 1.2 * (1 - inPanel)
      // the letters, 30 mm high, pressed out of both faces, reading left to right on each
      const h = 0.030, across = l.m[1] > 0 ? -x : x, letters = (text, z0) => blockInk(text, (across + text.length * 0.42 * h) / h, (z - z0) / h)
      if (letters('QMC', -H / 2 + 0.050) || letters('G', H / 2 - 0.085)) c.high += 1.0
    } else if (Math.abs(l.m[1]) < 0.5) {
      // the seam where the two halves are welded, on the narrow sides and the ends
      const s = Math.abs(y)
      c.high += 1.2 * (1 - smooth(0.002, 0.006, s))
      const k = 1 - 0.25 * (1 - smooth(0.0008, 0.0025, s))
      c.col[0] *= k; c.col[1] *= k; c.col[2] *= k
    }
  } }
  return [pressed]
})
