// The turret hand control and limit unit: a frame across the centre line with a grip standing at each end. Twist
// the grips and the ball turns; tilt them and the guns rise or fall. A firing button under each thumb.
// What each does is from the Kingman manual; where they sit is read from its photographs.
const GRIP_X = 0.215                              // each grip, either side of the centre line
const GRIP_Z = 0.22
const BASE_Z = GRIP_Z + 0.08                       // the base hangs behind the grips, clear of the thumbs

part('turret-interior/hand control', ({ castings }) => {
  const cast = { colour: colour(castings), material: 'painted aluminium' }, black = { colour: colour('#141517'), material: 'painted aluminium' }
  // the base that carries the drive shafts, tucked under the ammunition boxes
  const base = box({ size: [0.5, 0.036, 0.1], at: [0, 0.292, BASE_Z], bevel: 0.006, ...cast })
  const hangers = [-0.2, 0.2].map(x => box({ size: [0.03, 0.04, 0.06], at: [x, 0.32, BASE_Z], bevel: 0.003, ...cast }))
  const drives = [-0.1, 0.1].map(x => lathe({ profile: [[0, 0], [0.028, 0], [0.028, 0.008], [0.02, 0.012], [0, 0.012]], sides: 14, bevel: 0.002, ...cast }).turn({ x: 180 }).move([x, 0.276, BASE_Z]))
  const side = x => join(
    // the bracket down from the base, and the switch housing the grip stands on
    box({ size: [0.012, 0.11, 0.05], at: [x + Math.sign(x) * 0.034, 0.225, GRIP_Z + 0.04], bevel: 0.002, ...cast }),
    box({ size: [0.076, 0.052, 0.088], at: [x, 0.15, GRIP_Z], bevel: 0.008, ...black }),
  )
  return join(base, hangers, drives, side(-GRIP_X), side(GRIP_X))
})

// the grips: turned handles, a collar at the top and the firing button in it
part('turret-interior/grips', () => {
  const grip = lathe({ profile: [[0, 0], [0.015, 0], [0.0175, 0.012], [0.0185, 0.05], [0.017, 0.085], [0.0195, 0.092], [0.0195, 0.1], [0, 0.1]], sides: 16, bevel: 0.0015, colour: colour('#1b1a19'), material: 'rubber' })
  const collar = lathe({ profile: [[0, 0.1], [0.0205, 0.1], [0.0205, 0.108], [0.012, 0.11], [0, 0.11]], sides: 16, colour: colour('#55585a'), material: 'steel' })
  const button = lathe({ profile: [[0, 0.11], [0.0085, 0.11], [0.0085, 0.116], [0.006, 0.118], [0, 0.118]], sides: 12, colour: colour('#6e1c14'), material: 'paint' })
  const one = join(grip, collar, button).move([0, 0.176, GRIP_Z])
  return join(one.move([-GRIP_X, 0, 0]), one.move([GRIP_X, 0, 0]))
})
