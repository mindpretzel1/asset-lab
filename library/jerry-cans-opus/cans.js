// The cans: the bodies, their handles and their caps, built once in the can's own frame and then put in place.
// A body is a loft along its height through rounded rectangles; its ends are rounded over by rings drawn in.
part('jerry-cans-opus/cans', settings => {
  const { can, places, paint, seed } = settings
  const W = can.width, D = can.depth, H = can.body, R = can.corner
  // a rectangle with rounded corners, in the plane square to z, at height z of the can: four points to a corner
  const ring = (z, inset) => {
    const w = W / 2 - inset, d = D / 2 - inset, r = Math.max(0.004, R - inset), out = []
    for (const [sx, sy, from] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]])
      for (let i = 0; i < 4; i++) { const t = (from + i * 30) * DEG; out.push([sx * (w - r) + r * Math.cos(t), sy * (d - r) + r * Math.sin(t), z]) }
    return out
  }
  // how far each ring is drawn in: the pressed ends turn over in about 15 mm
  const ends = [[0, 0.011], [0.003, 0.005], [0.008, 0.0015], [0.016, 0]]
  const rings = [...ends.map(([z, i]) => ring(z - H / 2, i)), ...ends.slice().reverse().map(([z, i]) => ring(H / 2 - z, i))]
  const body = col => loft({ rings, colour: col, material: 'painted steel' })
  // three handles across the top, front to back: a 16 mm tube bent into a low bridge, its feet inside the top
  const handle = (x, col) => rod({
    path: [[x, -0.056, H / 2 - 0.004], [x, -0.050, H / 2 + can.handleRise - 0.008], [x, -0.040, H / 2 + can.handleRise], [x, 0.040, H / 2 + can.handleRise], [x, 0.050, H / 2 + can.handleRise - 0.008], [x, 0.056, H / 2 - 0.004]],
    radius: 0.008, sides: 6, colour: col, material: 'painted steel',
  })
  const handles = col => join(handle(-0.030, col), handle(0.040, col), handle(0.110, col))
  // the spout: a short neck at the corner and a screw cap, one turned shape (a lathe stands along y: turned 90
  // degrees about x it stands along the can's height, then leans a little toward -x, as in the 1942 photo)
  const cap = col => lathe({
    profile: [[0, -0.012], [0.019, -0.012], [0.019, 0.030], [0.026, 0.031], [0.027, 0.052], [0.023, 0.056], [0, 0.056]],
    sides: 10, colour: col, material: 'painted steel',
  }).turn({ x: 90 }).turn({ y: -8 }).move([-0.118, 0, H / 2 - 0.006])
  // a can in its place: flipped end for end if its handles face the back, stood up, turned, moved
  const put = (s, p) => {
    let out = p.flip ? s.turn({ y: 180 }) : s
    if (p.stand) out = out.turn({ x: -90 }).move([0, H / 2, 0])
    return out.turn({ y: p.yaw }).move(p.at)
  }
  // no two cans the same: each a little lighter or darker, warmer or greyer, than its neighbour
  const tints = places(settings).map((p, i) => {
    const rng = seeded(seed * 13 + i), base = colour(paint), k = rng.between(0.84, 1.12), warm = rng.between(-0.06, 0.06)
    return [base[0] * k * (1 + warm), base[1] * k, base[2] * k * (1 - warm)]
  })
  const all = places(settings)
  return {
    cans: join(...all.map((p, i) => put(body(tints[i]), p))),
    handles: join(...all.map((p, i) => put(handles(tints[i]), p))),
    caps: join(...all.map((p, i) => put(cap(tints[i]), p))),
  }
})
