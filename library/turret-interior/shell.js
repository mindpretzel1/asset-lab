// The ball: a shell of cast aluminium alloy with a round window of safety glass at its front and Plexiglas panels
// round it. Three parts are built here because they share one list of openings: the shell, the panes that fill its
// openings, and the ribs that frame them.
//
// Angles: `out` is degrees from the gun axis (0 is the middle of the round window, 90 is level with the gunner's
// ears, 180 is the door behind him). `round` is degrees round that axis: 0 is the gunner's right, 90 down,
// 180 his left, 270 up.
const WALL = 0.012                                // the shell's thickness: not published; a guess for a casting
const WINDOW_GLASS = 0.2                          // radius of the clear glass: read from drawings, 16 in across (range 16 to 20)
const WINDOW_RING = 0.245                         // radius of the cast ring that holds it
const PLEXIGLAS = 0.0095                          // 3/8 in: the Kingman manual
const PANELS = [
  { name: 'upper right', out: [30, 54], round: [296, 338] },
  { name: 'upper left', out: [30, 54], round: [202, 244] },
  { name: 'lower right', out: [30, 56], round: [22, 66] },
  { name: 'lower left', out: [30, 56], round: [114, 158] },
  { name: 'between the feet', out: [30, 50], round: [74, 106] },
  { name: 'right of the door', out: [122, 140], round: [-16, 16] },
  { name: 'left of the door', out: [122, 140], round: [164, 196] },
]
const DOOR_FROM = 150                             // the door is the cap behind the gunner, from this angle out
// the angle at which a circle of a given radius across the gun axis meets the inside of the shell
const outAt = (across, inside) => Math.asin(across / inside) / DEG

part('turret-interior/shell', ({ radius, castings }) => dome({
  radius, thick: WALL, step: 6,
  from: outAt(WINDOW_RING - 0.004, radius - WALL), to: DOOR_FROM,
  openings: PANELS.map(p => ({ from: p.out[0], to: p.out[1], round: p.round })),
  colour: colour(castings), material: 'painted aluminium',
}).turn({ x: 90 }))

// each pane sits in its opening, flush with the outside
part('turret-interior/panes', ({ radius }) => join(
  PANELS.map(p => dome({ radius: radius - 0.001, thick: PLEXIGLAS, step: 6, from: p.out[0], to: p.out[1], round: p.round, colour: colour('#9aa6a4'), material: 'glass' }).turn({ x: 90 })),
  // the round window: two thicknesses of safety glass, flat, set in its ring
  lathe({ profile: [[0, 0], [WINDOW_GLASS + 0.006, 0], [WINDOW_GLASS + 0.006, 0.028], [0, 0.028]], sides: 40, colour: colour('#a7b3ae'), material: 'glass' }).turn({ x: 90 }).move([0, 0, Math.sqrt((radius - WALL) ** 2 - WINDOW_RING ** 2) - 0.006]),
))

// A raised rib round every panel, and the cast ring of the round window. The ribs stand 10 mm proud of the shell.
part('turret-interior/ribs', ({ radius, castings }) => {
  const inside = radius - WALL, paint = { colour: colour(castings), material: 'painted aluminium' }
  const strip = (out, round) => dome({ radius: inside + 0.002, thick: 0.012, step: 6, from: out[0], to: out[1], round, ...paint }).turn({ x: 90 })
  const frames = PANELS.flatMap(p => {
    const o = p.out, r = p.round, w = 1.6, side = w * 1.5                 // a rib 1.6 degrees wide is about 15 mm
    return [strip([o[0] - w, o[0]], [r[0] - side, r[1] + side]), strip([o[1], o[1] + w], [r[0] - side, r[1] + side]), strip(o, [r[0] - side, r[0]]), strip(o, [r[1], r[1] + side])]
  })
  const z = Math.sqrt(inside ** 2 - WINDOW_RING ** 2)
  // the window ring in section, [radius, depth]: a flange against the shell, a seat for the glass, a lip over its edge
  // (the section is a closed loop that does not touch the axis: it ends where it began, and `open` keeps lathe from capping it)
  const section = [[WINDOW_RING + 0.012, 0.012], [WINDOW_RING + 0.012, 0.03], [WINDOW_GLASS - 0.004, 0.03], [WINDOW_GLASS - 0.004, 0.022], [WINDOW_GLASS + 0.008, 0.022], [WINDOW_GLASS + 0.008, -0.012], [WINDOW_RING - 0.01, -0.012], [WINDOW_RING + 0.012, 0.012]]
  const ring = lathe({ profile: section, sides: 40, open: true, ...paint }).turn({ x: -90 }).move([0, 0, z])
  return join(frames, ring)
})
