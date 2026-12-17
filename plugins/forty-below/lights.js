// Lighting presets. Three are the game's own light, found by its own code at a place the lab picks; one is the lab's.
// label: what a light is called in full (on a sheet); short: on a button in the app; opens: true on the one a
// window opens an asset under (the plainest: all of it seen, nothing coloured by a mood). floor: true where the
// asset stands on a floor: a hand cannot then turn the camera under it.
// kind 'hangar': the hangar's frame (lamps, door light, floor, haze) with the asset stood at `place` (hangar
// coordinates: metres, floor y = 0, the doors at the -z end). kind 'play': the flying frame's sun and sky.
// yaw: which way the asset's front faces, as a compass angle from +z toward +x.

// An aircraft stands where the game's own bomber stands (game:src/hangar/state.js, HG_SHIP): on the centre line,
// nose to the doors, its nose 23.7 m into the hangar. Anything wider than a truck counts as one.
const LAB_SHIP_STAND = { at: [0, 0, -23.7], yaw: Math.PI }
const LAB_SHIP_SPAN = 12
const LAB_WALL_ROOM = 0.6                 // metres a camera keeps from the hangar's walls and roof when it looks at her
// The hangar's frames (game:src/hangar/models.js, "frames: a lattice column each side and a lattice rafter over"):
// a rafter's lower chord runs `drop` under the roof line, from the inner face of the columns, which stand `inset`
// in from the wall, up to the ridge. A camera that keeps under that chord has no ironwork between it and her.
const LAB_RAFTER = { drop: 0.95, inset: 0.66 }

// Clear floor off her port wing, in view of the menu's camera and under the lit pendant by the stove.
// The game-distance view uses this place too, among the real clutter.
LAB_HOST.addLight({ id: 'hangar-lamp', label: 'Hangar, lamp light', short: 'Hangar lamp', kind: 'hangar', gameView: true, floor: true,
  note: 'warm pendant lamps overhead, a little cold day from the doors: where most hangar props stand',
  place: span => span > LAB_SHIP_SPAN ? LAB_SHIP_STAND : { at: [5.4, 0, -13.4], yaw: 0.41 } })

// Four metres inside the open doors, in the middle of the gap, its front turned toward the day.
LAB_HOST.addLight({ id: 'hangar-door', label: 'Hangar, overcast doorway', short: 'Hangar door', kind: 'hangar', floor: true,
  note: 'cold flat daylight from the open doors, the dark hangar behind',
  place: span => span > LAB_SHIP_SPAN ? LAB_SHIP_STAND : { at: [(HGD.gap[0] + HGD.gap[1]) / 2, 0, HGD.z0 + 4], yaw: Math.PI + 0.6 } })

// The play frame as the game starts it (ENV before any mission sets its weather): sun, sky and haze at altitude.
// There is no floor up there and the play shader casts no shadows: the asset hangs in the air.
LAB_HOST.addLight({ id: 'altitude-sun', label: 'High altitude sun', short: 'High sun', kind: 'play',
  note: 'hard sun and blue sky light at 7,300 m: the light inside and around the aircraft in play',
  place: () => ({ at: [0, 0, 0], yaw: ENV.sunAz - 40 * DEG }) })

// The lab's own: the play pass under white light on grey, for judging shape and colour without a mood.
LAB_HOST.addLight({ id: 'neutral', label: 'Neutral', short: 'Studio', kind: 'play', opens: true,
  note: 'white key light from the front left, grey fill, grey backdrop: for judging shape',
  env: { sunAz: 40 * DEG, sunEl: 48 * DEG, sunCol: [1.7, 1.7, 1.7], amb: [.42, .42, .42], haze: [.4, .4, .4], cover: .5, vis: 1e7, expo: 1 },
  backdrop: [.16, .16, .16],
  place: () => ({ at: [0, 0, 0], yaw: 0 }) })
