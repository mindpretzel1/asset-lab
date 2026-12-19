// A pile of US Army 5 gallon fuel cans, the copy of the German 20 litre can that US plants made from 1943. Pressed
// steel in two halves welded round the middle, an X pressed into each broad face to stiffen it, three handles
// across the top, and a spout with a screw cap at one corner. Cans lie flat in a pile, three, two, one, each
// resting on two below it, and one or two more stand against its end.
asset('jerry-cans-opus', {
  about: 'pile of US 5 gallon fuel cans: pressed steel, three handles, screw cap',
  status: 'draft',
  settings: {
    cans: { default: 6, min: 0, max: 6, step: 1, note: 'how many lie in the pile: three on the floor, two on those, one on top' },
    standing: { default: 1, min: 0, max: 2, step: 1, note: 'how many stand on end against the pile (alone, with none in the pile)' },
    paint: { default: 'olive drab', options: { 'olive drab': '#4a4f33', 'faded olive drab': '#5d5f45' }, note: 'the colour they were painted; each can then differs a little from the next' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life: chips at the edges, rust, fuel stains under the caps' },
  },
  layout: {
    // the can, in metres (reference: sources 1 to 3)
    can: { width: 0.350, depth: 0.165, body: 0.440, corner: 0.022, handleRise: 0.032 },
    // Where each can is, from the settings: [{ at, yaw, stand, flip }]. `at` is the middle of its body, yaw in
    // degrees about the vertical. A can's own frame has its height along z, its broad faces looking along y, and
    // its spout toward -x; one that stands is turned so that its height is up. Parts and the finish both read this.
    places: ({ cans, standing, seed }) => {
      const rng = seeded(seed * 7 + 3), W = 0.350, D = 0.165, PITCH = W + 0.020, out = []
      // the pile in brick bond: each can of a row rests on two of the row below, half a millimetre above them
      const rows = [[-PITCH, 0, PITCH], [-PITCH / 2, PITCH / 2], [0]]
      let k = 0
      rows.forEach((row, r) => row.forEach(x => {
        if (k++ >= cans) return
        const loose = r === 2 ? 1 : 0                                                     // the top can is free to lie askew
        out.push({ at: [x + loose * rng.between(-0.03, 0.03), D / 2 + r * (D + 0.0005), rng.between(-0.05, 0.05)],
          yaw: rng.between(-2, 2) + loose * rng.between(-5, 5), stand: false, flip: rng() < 0.25 })
      }))
      // standing cans: against the narrow side of the end can of the bottom row, broad face to it, then side by side
      const end = out.length ? out[Math.min(out.length, 3) - 1] : null
      for (let s = 0; s < standing; s++) {
        if (!end) { out.push({ at: [s * (W + 0.0005), 0.0, 0], yaw: 0, stand: true, flip: false }); continue }
        const yaw = end.yaw + 90, a = end.yaw * DEG, b = yaw * DEG
        const along = [Math.cos(a), 0, -Math.sin(a)], side = [Math.cos(b), 0, -Math.sin(b)]     // the end can's +x; the standing can's +x
        const off = W / 2 + D / 2 + 0.0005, slide = 0.06 - s * (W + 0.0005)
        out.push({ at: [end.at[0] + along[0] * off + side[0] * slide, 0, end.at[2] + along[2] * off + side[2] * slide], yaw, stand: true, flip: false })
      }
      return out
    },
  },
  assemble: (parts, { seed }) => join(parts.cans, parts.handles, parts.caps)
    .dent({ count: 4, depth: 0.006, size: 0.08, seed, from: 0.02, to: 0.5 })                 // knocks: shallow, the steel is stiff
    .warp({ amount: 0.0008, scale: 0.3, seed }),
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.5 * wear, size: 0.004 }),           // edges and handles take the knocks
    rust({ amount: 0.1 + 0.4 * wear }),
    stains({ amount: 0.3 + 0.5 * wear, size: 0.06 }),          // fuel spilt from the spouts, dried
    streaks({ amount: 0.2 + 0.4 * wear, length: 0.1 }),
    polish({ amount: 0.5 * wear, reach: 0.01, part: 'handles' }), // the grips worn bright by hands
    dust({ amount: 0.45 }),
    grime({ amount: 0.35 + 0.35 * wear, floor: 0.08 }),
  ],
})
