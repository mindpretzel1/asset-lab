// A mechanic's portable tool chest of the 1940s: a "hip roof" box of pressed sheet steel, its lid sloped on all
// four sides to a flat top, a leather strap handle on two steel loops, a piano hinge along the back, two catches
// and a hasp on the front, and a lift-out tray inside that carries the tools most often wanted.
asset('tool-chest-opus', {
  about: 'hip roof steel tool chest: lift-out tray, leather handle, two catches and a hasp',
  status: 'draft',
  settings: {
    lid: { default: 100, min: 0, max: 105, unit: 'degrees', note: 'how far the lid is open: 0 is shut, 105 rests it on its hinge' },
    paint: { default: 'olive drab', options: { 'olive drab': '#4a4f33', grey: '#5b5f60', red: '#6b1d16' }, note: 'olive drab as the services bought them, or the grey and red of the makers\' own catalogues' },
    tools: { default: true, note: 'a few tools lie in the tray' },
    wear: { default: 0.6, min: 0, max: 1, note: 'how hard a life: chipped edges, oily tray, worn handle' },
  },
  layout: {
    // outside, in metres (reference: sources 1 and 2): length along x, depth along z, the body's height, then the lid
    chest: { length: 0.535, depth: 0.215, body: 0.145, skirt: 0.030, roof: 0.055, ridge: 0.075, wall: 0.0025 },
    // the paint as this box has it: no two boxes faded alike, so each seed is a little lighter or darker, warmer or greyer
    tint: (paint, seed) => { const r = seeded(seed * 3 + 11), k = r.between(0.75, 1.3), w = r.between(-0.12, 0.12), c = colour(paint); return [c[0] * k * (1 + w), c[1] * k, c[2] * k * (1 - w)] },
    // a rectangle with corners rounded to radius r (three points to a corner), level at height y: a ring for loft()
    ring: (length, depth, r, y) => {
      const out = []
      for (const [sx, sz, from] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]])
        for (let i = 0; i < 3; i++) { const t = (from + i * 45) * DEG; out.push([sx * (length / 2 - r) + r * Math.cos(t), y, sz * (depth / 2 - r) + r * Math.sin(t)]) }
      return out
    },
  },
  poses: [
    { name: 'shut', set: { lid: 0 } },
    { name: 'open', set: { lid: 105 } },
  ],
  assemble: (parts, { seed }) => join(parts.body, parts.catches, parts.lid, parts.hinge, parts.handle, parts.tray, parts.ledges, parts.tools)
    .dent({ count: 4, depth: 0.007, size: 0.06, seed, from: 0.01, to: 0.05 })      // knocks low on the sides, below the tray
    .warp({ amount: 0.0006, scale: 0.2, seed }),
  wear: ({ wear, chest }) => [
    chips({ amount: 0.3 + 0.6 * wear, size: 0.006 }),           // every edge and corner has been dropped on concrete
    rust({ amount: 0.15 + 0.5 * wear }),
    oil({ at: [[0.1, chest.body - 0.05, 0.02], [-0.12, chest.body - 0.05, -0.03]], reach: 0.06, amount: 0.3 + 0.5 * wear, part: 'tray' }),
    stains({ amount: 0.3 + 0.5 * wear, size: 0.08 }),            // oil and whatever stood on it
    polish({ amount: 0.4 * wear, reach: 0.01 }),
    scuffs({ amount: 0.3 + 0.5 * wear }),                       // slid across benches and floors
    dust({ amount: 0.4 }),
    grime({ amount: 0.35 + 0.4 * wear, floor: 0.04 }),
  ],
})
