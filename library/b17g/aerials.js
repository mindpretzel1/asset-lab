// What stands off the skin: aerials and their wires, above her and under her belly, and the pitot heads.
part('b17g/aerials', ({ hull, fin, detail }) => {
  if (detail < 2) return join()
  const steel = colour('#8e9194'), mast = (from, to, radius = 0.012) => rod({ path: [from, to], radius, sides: 6, colour: steel, material: 'steel' })
  const foot = [0, fin.dorsal(11.9) - 0.04, -11.9], head = [0, 2.0, -11.95]
  return join(
    mast(foot, head, 0.018),                                                              // the tall mast on the dorsal fin
    mast(v3add(head, [0, -0.02, 0]), [0, 4.05, -17.8], 0.004),                            // its wire, to the fin's leading edge
    mast([0, hull.top(8.9) - 0.03, -8.9], [0, hull.top(8.9) + 0.4, -9.0]), mast([0, hull.top(9.45) - 0.03, -9.45], [0, hull.top(9.45) + 0.4, -9.55]),
    // the direction finder's loop in its streamlined housing, under the nose
    mast([0, hull.belly(4.3) + 0.03, -4.3], [0, hull.belly(4.3) - 0.1, -4.3], 0.03),
    ball({ at: [0, hull.belly(4.3) - 0.17, -4.3], radii: [0.09, 0.1, 0.3], sides: 10, rings: 6, colour: colour('#2a2b2c') }),
    // the pitot heads, one each side of the nose
    [-1, 1].map(side => mast(hull.skin(1.0, side * 110, -0.02), v3add(hull.skin(1.0, side * 110, 0.14), [0, 0, 0.2]), 0.01)),
    // Under the belly, where the ball turret's gunner sees them. The marker beacon's aerial: a rod along the keel
    // on two short posts, aft of the ball.
    [12.3, 13.2].map(s => mast([0, hull.belly(s) + 0.03, -s], [0, hull.belly(s) - 0.11, -s], 0.008)),
    mast([0, hull.belly(12.3) - 0.11, -12.3], [0, hull.belly(13.2) - 0.11, -13.2], 0.006),
    // the trailing aerial's fairlead under the radio room, left of the keel, with the wire's lead weight at its mouth
    mast(hull.skin(9.6, 192, -0.03), v3add(hull.skin(9.6, 192, 0.1), [0, 0, -0.08]), 0.016),
    ball({ at: v3add(hull.skin(9.6, 192, 0.1), [0, 0, -0.1]), radii: [0.022, 0.022, 0.06], sides: 8, rings: 4, colour: colour('#3b3c3d'), material: 'steel' }),
    // and a whip aft of the tail wheel's doors, raked back
    mast([0, hull.belly(17.6) + 0.03, -17.6], [0, hull.belly(17.6) - 0.5, -17.85], 0.005),
  )
})
