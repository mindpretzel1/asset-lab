// The Sperry K-4 computing sight: a black case 13 in wide hanging on the centre line between the gunner and the
// round window, with its optical head below. He looks through the tilted glass under the head; the reticle is
// thrown onto it from above. Size from the AAF Index of Aeronautical Equipment; where it hangs is read from photos.
const SIGHT_LINE = -0.019                         // the sight line is 3/4 in left of the middle of the ball
const SIGHT_BACK = 0.15                           // the face of the case toward the gunner (z)

part('turret-interior/sight', () => {
  const black = { colour: colour('#17181a'), material: 'painted aluminium' }, metal = { colour: colour('#6b6e70'), material: 'steel' }
  // the case: 13 1/32 in wide. With the head below it the sight is 13 1/16 in high; with the knob on its face, 10 13/32 in deep.
  const body = box({ size: [0.331, 0.2, 0.246], at: [0, 0.16, SIGHT_BACK + 0.123], bevel: 0.014, ...black })
  const lid = box({ size: [0.3, 0.012, 0.23], at: [0, 0.264, SIGHT_BACK + 0.132], bevel: 0.004, ...black })
  // the optical head: a housing under the back of the case, and the lamp house behind it with its knurled cap
  const head = box({ size: [0.11, 0.07, 0.115], at: [SIGHT_LINE, 0.027, SIGHT_BACK + 0.075], bevel: 0.008, ...black })
  const lamp = lathe({ profile: [[0, 0], [0.019, 0], [0.019, 0.04], [0.023, 0.042], [0.023, 0.058], [0, 0.058]], sides: 16, bevel: 0.002, ...black }).turn({ x: -90 }).move([SIGHT_LINE + 0.07, 0.03, SIGHT_BACK + 0.03])
  // the frame that holds the glass: two arms down from the head and a rim round the plate, which leans 45 degrees
  const top = [0.023, SIGHT_BACK + 0.118], foot = [-0.055, SIGHT_BACK + 0.04]                 // [y, z] of the plate's two edges
  const arm = x => rod({ path: [[x, 0, SIGHT_BACK + 0.025], [x, foot[0], foot[1]], [x, top[0], top[1]], [x, 0, SIGHT_BACK + 0.125]], radius: 0.003, sides: 6, ...metal })
  const rim = y => rod({ path: [[SIGHT_LINE - 0.042, y[0], y[1]], [SIGHT_LINE + 0.042, y[0], y[1]]], radius: 0.003, sides: 6, ...metal })
  // on the face toward the gunner: the sight switch with the lamp rheostat below it, and the maker's plate
  const toggle = join(box({ size: [0.03, 0.022, 0.006], at: [-0.105, 0.215, SIGHT_BACK - 0.003], bevel: 0.002, ...metal }),
    rod({ path: [[-0.105, 0.215, SIGHT_BACK - 0.004], [-0.105, 0.224, SIGHT_BACK - 0.017]], radius: [0.0035, 0.0045], sides: 8, ...metal }))
  const knob = lathe({ profile: [[0, 0], [0.014, 0], [0.016, 0.004], [0.016, 0.014], [0.012, 0.018], [0, 0.018]], sides: 16, bevel: 0.001, ...black }).turn({ x: -90 }).move([-0.105, 0.165, SIGHT_BACK])
  return join(body, lid, head, lamp, arm(SIGHT_LINE - 0.042), arm(SIGHT_LINE + 0.042), rim(top), rim(foot), toggle, knob)
})

// What is fixed to the sight but is not the sight.
part('turret-interior/sight fittings', () => {
  const black = { colour: colour('#17181a'), material: 'painted aluminium' }, metal = { colour: colour('#6b6e70'), material: 'steel' }
  // on its left side, out of the gunner's sight: the target dimension and range dials, set by feel
  const dials = [0.13, 0.21].map(z => lathe({ profile: [[0, 0], [0.026, 0], [0.026, 0.01], [0.012, 0.012], [0.012, 0.024], [0, 0.024]], sides: 16, bevel: 0.001, ...black }).turn({ z: 90 }).move([-0.1655, 0.17, SIGHT_BACK + z]))
  // on its right side: the two boxes where the flexible shafts from the turret's drives come in
  const shafts = [0.12, 0.18].map(z => join(box({ size: [0.03, 0.045, 0.045], at: [0.18, 0.2, SIGHT_BACK + z], bevel: 0.004, ...black }),
    rod({ path: [[0.19, 0.2, SIGHT_BACK + z], [0.228, 0.215, SIGHT_BACK + z], [0.238, 0.29, SIGHT_BACK + z]], radius: 0.007, sides: 8, bends: 2, colour: colour('#2a2b2c'), material: 'steel' })))
  // the bracket it hangs from: two straps up to the structure above
  const straps = [-0.12, 0.12].flatMap(x => [0.05, 0.225].map(z => box({ size: [0.03, 0.075, 0.012], at: [x, 0.3, SIGHT_BACK + z], ...metal })))
  return join(dials, shafts, straps)
})

// The glass itself: a plate leaning back at 45 degrees, its top away from the gunner. A part of its own, so that
// the game can draw it as glazing. A combat view stands it elsewhere and nearly upright (`glass` of the composition:
// how far ahead of its true place, to the right of it and above it, its lean, its length).
const GLASS_WIDE = 0.078, GLASS_AT = [SIGHT_LINE, -0.016, SIGHT_BACK + 0.079]          // its width, and its middle as built
part('turret-interior/sight glass', ({ composition: { glass } }) => box({ size: [GLASS_WIDE, glass.long, 0.004], at: [0, 0, 0], colour: colour('#b4beb8'), material: 'glass' })
  .turn({ x: glass.lean }).move(v3add(GLASS_AT, [glass.right, glass.up, glass.ahead])))

// The sight of a combat view, where the K-4's case and head are not drawn: a small reflector sight on an arm from
// the foot of the round window's ring. From the top down: the glass in a frame, a rail under it, a ring, the arm.
// The ring is invented: the game draws its azimuth card there and gives it a ring to live in; the real K-4 has none.
// The glass and the ring stand where the game's own painted sight has them in the frame (game:src/ui/interior.js),
// so that its reticle and its card need not move.
part('turret-interior/combat sight', ({ radius, wall, composition: { windowRing, windowGlass, glass } }) => {
  const dark = { colour: colour('#1b1d1c'), material: 'painted aluminium' }, x = GLASS_AT[0] + glass.right, y = GLASS_AT[1] + glass.up, z = GLASS_AT[2] + glass.ahead
  // the plate's edges: beside the sight line, and how far above and behind its middle its top edge is
  const half = GLASS_WIDE / 2 + 0.002, up = glass.long / 2 * Math.cos(glass.lean * DEG), back = glass.long / 2 * Math.sin(glass.lean * DEG)
  const side = s => rod({ path: [[x + s * half, y - up - 0.003, z - back], [x + s * half, y + up, z + back]], radius: 0.0011, sides: 6, ...dark })
  const top = rod({ path: [[x - half, y + up, z + back], [x + half, y + up, z + back]], radius: 0.0011, sides: 6, ...dark })
  const rail = box({ size: [GLASS_WIDE + 0.008, 0.0035, 0.009], at: [x, y - up - 0.004, z - back], bevel: 0.001, ...dark })
  // the ring for the azimuth card: its middle 0.58 of the frame's half height below the sight line, 0.2 of it in radius, as the game has it
  const cardY = y - 0.0925, ringZ = z - back
  const card = lathe({ profile: [[0.032, -0.005], [0.036, -0.005], [0.036, 0.005], [0.032, 0.005], [0.032, -0.005]], sides: 32, open: true, ...dark }).turn({ x: 90 }).move([x, cardY, ringZ])
  // the rail stands on the ring by a short block
  const railFoot = y - up - 0.0057, ringTop = cardY + 0.034
  const neck = box({ size: [0.022, railFoot - ringTop + 0.004, 0.007], at: [x, (railFoot + ringTop) / 2, ringZ], ...dark })
  // the arm: a flat bar from under the ring, forward to the foot of the window's ring
  const foot = [x, -(windowGlass + 0.002), Math.sqrt((radius - wall) ** 2 - windowRing ** 2) - 0.006]
  const arm = rod({ path: [[x, cardY - 0.034, ringZ], [x, cardY - 0.05, ringZ + 0.03], foot], section: [0.012, 0.018], across: [1, 0, 0], bends: 1, ...dark })
  return join(side(-1), side(1), top, rail, card, neck, arm)
})
