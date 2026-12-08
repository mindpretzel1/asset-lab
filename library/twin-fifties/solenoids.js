// The firing solenoids, type G-11: a small box clamped to each buffer tube, its plunger reaching down into the
// slot in the top of the back plate to lift the trigger bar. Its size is the AAF's (3 1/4 by 3 3/4 by 1 7/8 in);
// which way round it sits is not in any source read.
part('twin-fifties/solenoids', ({ spacing, forward, top, back, steel }) => {
  const black = { colour: colour('#17181a'), material: 'paint' }, dark = { colour: colour(steel), material: 'parkerized' }
  const one = s => {
    const x = s * spacing / 2, z = d => forward + back + d
    const body = box({ size: [0.083, 0.048, 0.095], at: [x, top + 0.024, z(-0.0315)], bevel: 0.004, ...black })
    // two clamps round the buffer tube
    const clamps = [-0.055, -0.02].map(d => lathe({ profile: [[0.0195, 0], [0.0235, 0], [0.0235, 0.01], [0.0195, 0.01], [0.0195, 0]], sides: 14, open: true, ...dark }).turn({ x: 90 }).move([x, 0.028, z(d)]))
    // its lead, laid forward along the top plate
    const lead = rod({ path: [[x, top + 0.03, z(0.012)], [x - s * 0.018, top + 0.012, z(0.05)], [x - s * 0.018, top - 0.004, z(0.12)]], radius: 0.004, sides: 6, bends: 1, colour: colour('#1b1c1a'), material: 'rubber' })
    return join(body, clamps, lead)
  }
  return join(one(-1), one(1))
})
