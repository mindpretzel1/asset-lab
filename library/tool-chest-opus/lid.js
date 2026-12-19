// The lid, built shut and then turned open about the hinge line along the top of the back. Its skirt stands half a
// millimetre above the body's rim; it slopes on all four sides to a flat top: the "hip roof". The piano hinge
// is a rod on the hinge line, and turns with the lid.
part('tool-chest-opus/lid', ({ chest, ring, tint, seed, paint, lid }) => {
  const L = chest.length, D = chest.depth, T = chest.wall, R = 0.006, y0 = chest.body + 0.0025, top = y0 + chest.skirt + chest.roof, w = chest.ridge
  const outside = loft({
    rings: [ring(L - 2 * T, D - 2 * T, R - T, y0), ring(L, D, R, y0 + 0.0015), ring(L, D, R, y0 + chest.skirt), ring(L - 2 * w, D - 2 * w, R, top)],
    ends: ['open', 'flat'], sharpRings: [1, 2, 3], colour: tint(paint, seed), material: 'painted steel',
  })
  const inside = loft({
    rings: [ring(L - 2 * T, D - 2 * T, R - T, y0), ring(L - 2 * T, D - 2 * T, R - T, y0 + chest.skirt - 0.001), ring(L - 2 * w - 2 * T, D - 2 * w - 2 * T, R - T, top - T)],
    ends: ['open', 'flat'], inside: true, colour: tint(paint, seed), material: 'painted steel',
  })
  // the hasp: a knuckle set into the lid's front skirt, and its flap hanging from it down to the staple, standing
  // clear of the body's wall
  const hasp = join(
    box({ size: [0.024, 0.008, 0.003], at: [0, y0 + 0.016, D / 2 + 0.001], bevel: 0.001, colour: colour('#7a7a74'), material: 'steel' }),
    box({ size: [0.020, 0.021, 0.0028], at: [0, y0 + 0.002, D / 2 + 0.0022], bevel: 0.001, colour: colour('#7a7a74'), material: 'steel' }),
  )
  const hinge = rod({ path: [[-(L / 2 - 0.012), y0, -(D / 2 + 0.0022)], [L / 2 - 0.012, y0, -(D / 2 + 0.0022)]], radius: 0.0025, sides: 6, colour: tint(paint, seed), material: 'painted steel' })
  // open: turned about the hinge line, back edge to front edge
  const a = [L / 2, y0, -(D / 2 + 0.0022)], b = [-L / 2, y0, -(D / 2 + 0.0022)]
  return { lid: join(outside, inside, hasp).turnAbout(a, b, lid), hinge: hinge.turnAbout(a, b, lid) }
})
