// The firing solenoids, type G-11: a small box at the rear of each receiver, its plunger reaching down into the
// slot in the top of the back plate to lift the trigger bar. Its size is the AAF's (3 1/4 by 3 3/4 by 1 7/8 in);
// which way round it sits is not in any source read. It lies flat on the top plate here, because out over the
// buffer tube its corner would stand outside the ball: the guns reach to within 20 mm of the shell behind.
part('twin-fifties/solenoids', ({ spacing, forward, top, back, steel }) => {
  const black = { colour: colour('#17181a'), material: 'paint' }, dark = { colour: colour(steel), material: 'parkerized' }
  const one = s => {
    const x = s * spacing / 2, z = d => forward + back + d
    const body = box({ size: [0.083, 0.048, 0.095], at: [x, top + 0.0265, z(0.03)], bevel: 0.004, ...black })     // it rests on the back plate's rim
    // the plunger's housing, down the back of the back plate to its slot
    const plunger = box({ size: [0.02, 0.03, 0.012], at: [x, top + 0.012, z(-0.0065)], bevel: 0.002, ...dark })
    // its lead, laid forward along the top plate
    const lead = rod({ path: [[x, top + 0.03, z(0.074)], [x - s * 0.018, top + 0.012, z(0.1)], [x - s * 0.018, top - 0.004, z(0.16)]], radius: 0.004, sides: 6, bends: 1, colour: colour('#1b1c1a'), material: 'rubber' })
    return join(body, plunger, lead)
  }
  return join(one(-1), one(1))
})
