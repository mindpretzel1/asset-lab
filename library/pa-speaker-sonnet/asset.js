// A public address loudspeaker of the horn kind, as hung in hangars and on airfield buildings to carry announcements and
// music: a spun aluminium reflex horn about 0.4 m long with a dark driver unit clamped on its back, held in a steel
// yoke on a swivel post, on a flat steel arm braced to a plate bolted to the wall. It can be turned (`swing`) and
// tilted down (`tilt`). The wall is not part of it: the plate's lower edge is at y = 0 and the game hangs it where it
// wants it (see the decision of this date).
const PA = {
  plate: [0.22, 0.32, 0.006],                   // the wall plate: width, height, thickness; its back face is z = 0
  arm: 0.22,                                    // height of the arm's middle
  post: 0.27,                                   // z of the swivel post and of the horn's pivot
  axis: 0.394,                                  // height of the horn's pivot
  length: 0.392,                                // the horn, rear to the rim of the mouth
  pivot: 0.16,                                  // how far along the horn, from its rear, its pivot is
}
// where a point of the horn goes when it is tilted and swung (degrees)
function paPose(p, tilt, swing) {
  return v3turn(v3turn(p, { x: tilt }, [0, PA.axis, PA.post]), { y: swing }, [0, 0, PA.post])
}
asset('pa-speaker-sonnet', {
  about: 'horn loudspeaker: spun aluminium reflex horn and driver in a swivel yoke on a wall bracket',
  status: 'draft',
  rests: false,                                // it hangs on a wall: the floor check is not run
  settings: {
    finish: { default: 'bare aluminium', options: { 'bare aluminium': '#a9adae', 'grey paint': '#6a6e6c', 'olive drab': '#4d5338' }, note: 'the horn left bare (spun aluminium), or painted grey or drab' },
    tilt: { default: 12, min: 0, max: 30, unit: 'degrees', note: 'how far its mouth is tipped down: it is hung above the floor and aimed down at it' },
    swing: { default: 0, min: -40, max: 40, unit: 'degrees', note: 'how far it is turned on its post, positive to the left seen from the front' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life: dull metal, chips, rust on the bracket, grime' },
  },
  layout: { pa: PA, pose: paPose },
  assemble: (parts, { tilt, swing }) => join(
    parts.plate, parts.arm,
    join(parts.yoke, join(parts.horn, parts.driver).turn({ x: tilt }, [0, PA.axis, PA.post])).turn({ y: swing }, [0, 0, PA.post])),
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.5 * wear, size: 0.004 }),
    rust({ amount: 0.15 + 0.6 * wear, part: 'arm' }),
    rust({ amount: 0.1 + 0.3 * wear, part: 'plate' }),
    rust({ amount: 0.1 + 0.3 * wear, part: 'yoke' }),
    streaks({ amount: 0.2 + 0.4 * wear, length: 0.15 }),
    scuffs({ amount: 0.2 + 0.4 * wear }),
    stains({ amount: 0.2 + 0.4 * wear, size: 0.06, part: 'arm' }),
    stains({ amount: 0.2 + 0.3 * wear, size: 0.06, part: 'plate' }),
    dust({ amount: 0.4 }),
    grime({ amount: 0.15 + 0.3 * wear, floor: 0.35 }),                 // hung high, it is dirty from the hangar's air and not from the floor
  ],
})
