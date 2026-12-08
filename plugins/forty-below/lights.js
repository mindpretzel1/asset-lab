// Lighting presets. Three are the game's own light, found by its own code at a place the lab picks; one is the lab's.
// kind 'hangar': the hangar's frame (lamps, door light, floor, haze) with the asset stood at `place` (hangar
// coordinates: metres, floor y = 0, the doors at the -z end). kind 'play': the flying frame's sun and sky.
// yaw: which way the asset's front faces, as a compass angle from +z toward +x.

// Clear floor off her port wing, in view of the menu's camera and under the lit pendant by the stove.
// The game-distance view uses this place too, among the real clutter.
LAB_HOST.addLight({ id: 'hangar-lamp', label: 'Hangar, lamp light', kind: 'hangar', gameView: true,
  note: 'warm pendant lamps overhead, a little cold day from the doors: where most hangar props stand',
  place: () => ({ at: [5.4, 0, -13.4], yaw: 0.41 }) })

// Four metres inside the open doors, in the middle of the gap, its front turned toward the day.
LAB_HOST.addLight({ id: 'hangar-door', label: 'Hangar, overcast doorway', kind: 'hangar',
  note: 'cold flat daylight from the open doors, the dark hangar behind',
  place: () => ({ at: [(HGD.gap[0] + HGD.gap[1]) / 2, 0, HGD.z0 + 4], yaw: Math.PI + 0.6 }) })

// The play frame as the game starts it (ENV before any mission sets its weather): sun, sky and haze at altitude.
// There is no floor up there and the play shader casts no shadows: the asset hangs in the air.
LAB_HOST.addLight({ id: 'altitude-sun', label: 'High altitude sun', kind: 'play',
  note: 'hard sun and blue sky light at 7,300 m: the light inside and around the aircraft in play',
  place: () => ({ at: [0, 0, 0], yaw: ENV.sunAz - 40 * DEG }) })

// The lab's own: the play pass under white light on grey, for judging shape and colour without a mood.
LAB_HOST.addLight({ id: 'neutral', label: 'Neutral', kind: 'play',
  note: 'white key light from the front left, grey fill, grey backdrop: for judging shape',
  env: { sunAz: 40 * DEG, sunEl: 48 * DEG, sunCol: [1.7, 1.7, 1.7], amb: [.42, .42, .42], haze: [.4, .4, .4], cover: .5, vis: 1e7, expo: 1 },
  backdrop: [.16, .16, .16],
  place: () => ({ at: [0, 0, 0], yaw: 0 }) })
