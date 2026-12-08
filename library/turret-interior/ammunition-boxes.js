// Ammunition. In the B-17's turret it rides inside the ball: two curved boxes across the upper front, loaded from
// outside through a cover (675 rounds for the left gun, 500 for the right: the Kingman manual). The gunner sees
// only their sheet-metal underside above his hands, and the chutes that lead the belts down the outboard side
// of each gun. No source gives the boxes' sizes: their underside (`boxFloor` in the asset's layout) is put just
// above the hand control.
const BOX_BACK = 0.02                             // their wall toward the gunner (z)

part('turret-interior/ammunition boxes', ({ radius, boxFloor }) => {
  const sheet = { colour: colour('#8e9192'), material: 'aluminium' }, reach = radius - 0.01
  // the two boxes together fill the top of the ball ahead of the gunner: a ball, cut off flat below and behind
  const boxes = ball({ radius: reach, sides: 40, rings: 20, ...sheet }).trim({ below: boxFloor }).turn({ x: -90 }).trim({ below: BOX_BACK }).turn({ x: 90 })
  // pressed stiffeners across the floor (each ends in the seam), the seam between the two boxes, and the quick fasteners of the plate
  const beads = [0.08, 0.14, 0.24, 0.35].flatMap(z => { const half = Math.min(0.27, Math.sqrt(reach ** 2 - boxFloor ** 2 - z ** 2) - 0.03); return [-half, half].map(x => rod({ path: [[x, boxFloor - 0.001, z], [0.03 + Math.sign(x) * 0.002, boxFloor - 0.001, z]], radius: 0.005, sides: 6, ...sheet })) })
  const seam = box({ size: [0.012, 0.006, 0.36], at: [0.03, boxFloor - 0.002, 0.2], bevel: 0.001, ...sheet })
  const fasteners = [[-0.2, 0.05], [0.2, 0.05], [-0.16, 0.3], [0.16, 0.3], [-0.345, 0.17], [0.345, 0.17]].map(([x, z]) =>
    lathe({ profile: [[0, 0], [0.008, 0], [0.007, 0.003], [0, 0.003]], sides: 10, colour: colour('#5d6062'), material: 'steel' }).turn({ x: 180 }).move([x, boxFloor, z]))
  return join(boxes, beads, seam, fasteners)
})

// The chutes. Feed: a flat duct from the boxes down round the shell to the outboard side of each gun, the belt
// hanging in it bullets down. Links leave inboard and cases drop from under the gun; both go out through the shell.
part('turret-interior/chutes', ({ radius, wall, boxFloor }) => {
  const sheet = { colour: colour('#84878a'), material: 'aluminium' }, inside = radius - wall
  const one = s => {
    const out = v3norm([s * 0.385, -0.372, 0.12])                       // where the cases leave the ball
    return join(
      rod({ path: [[s * 0.31, boxFloor + 0.006, 0.19], [s * 0.31, 0.3, 0.19], [s * 0.385, 0.24, 0.19], [s * 0.42, 0.12, 0.19], [s * 0.4175, 0.068, 0.19]], section: [0.15, 0.028], across: [0, 0, 1], bends: 2, ...sheet }),
      // cases: straight down from under the gun and out through the shell
      rod({ path: [[s * 0.356, -0.08, 0.15], [s * 0.365, -0.2, 0.14], v3scale(out, inside - 0.047), v3scale(out, inside + 0.004)], section: [0.09, 0.04], across: [0, 0, 1], bends: 1, ...sheet }),
      // links: out of the inboard side of the feedway, down beside the gun and under it into the case chute
      rod({ path: [[s * 0.325, 0.02, 0.165], [s * 0.288, 0.012, 0.165], [s * 0.285, -0.07, 0.165], [s * 0.31, -0.105, 0.16], [s * 0.352, -0.12, 0.15]], section: [0.05, 0.018], across: [0, 0, 1], bends: 1, ...sheet }),
    )
  }
  return join(one(-1), one(1))
})
