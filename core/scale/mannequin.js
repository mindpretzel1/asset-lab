// The scale figure: a featureless grey mannequin with dark bands at the eye, elbow, waist and knee, so that the
// size of an asset can be judged against a body. It is a lab tool and never ships: the game shows no people.
// Landmark heights are shares of stature.

const SOLDIER_HEIGHT = 1.74          // the average US soldier of the Second World War
const TURRET_GUNNER_HEIGHT = 1.65    // a smaller man, for the ball turret
const LANDMARKS = {
  // standing, as a share of stature
  eye: 0.936, shoulder: 0.818, elbow: 0.630, waist: 0.600, hip: 0.530, knee: 0.285, ankle: 0.039,
  // seated, as a share of stature
  seat: 0.249,             // underside of the thigh above the floor (popliteal height): a seat this high fits him
  sittingHeight: 0.520,    // seat to the top of the head
  sittingEye: 0.455,       // seat to the eye
}
// the height of a standing landmark above the floor, in metres
function landmark(name, stature = SOLDIER_HEIGHT) {
  if (!(name in LANDMARKS)) throw new Error('no landmark "' + name + '" (have: ' + Object.keys(LANDMARKS).join(', ') + ')')
  return LANDMARKS[name] * stature
}
const MANNEQUINS = {
  standing: { label: 'standing, 1.74 m', stature: SOLDIER_HEIGHT, seated: false },
  seated: { label: 'seated, 1.74 m', stature: SOLDIER_HEIGHT, seated: true },
  'seated-small': { label: 'seated, 1.65 m (ball turret)', stature: TURRET_GUNNER_HEIGHT, seated: true },
}

// kind: 'standing', 'seated' or 'seated-small'. He stands at the origin facing +z; seated, he sits on a plain block.
function mannequin(kind) {
  const M = MANNEQUINS[kind]
  if (!M) throw new Error('no mannequin "' + kind + '" (have: ' + Object.keys(MANNEQUINS).join(', ') + ')')
  const H = M.stature, L = LANDMARKS, grey = colour('#8d8d88'), dark = colour('#26282a'), block = colour('#5b5c58')
  const limb = (a, b, r0, r1) => rod({ path: [a, b], radius: [r0 * H, r1 * H], sides: 10, colour: grey })
  const band = (y, r, at = [0, 0, 0], squash = 1) => lathe({ profile: [[r, y - 0.008], [r, y + 0.008]], sides: 14, open: true, colour: dark }).scale([1, 1, squash]).move(at)
  // how far the trunk comes down when he sits: his hips go from standing height to just above the seat
  const hipY = M.seated ? (L.seat + 0.045) * H : L.hip * H, drop = L.hip * H - hipY
  const up = y => y * H - drop
  const trunk = lathe({ profile: [[0.02, 0.49], [0.085, 0.5], [0.097, 0.54], [0.084, 0.6], [0.108, 0.72], [0.128, 0.795], [0.07, 0.835], [0.03, 0.845]].map(p => [p[0] * H, up(p[1])]), sides: 14, colour: grey }).scale([1, 1, 0.6])
  const neck = limb([0, up(0.83), 0], [0, up(0.875), 0], 0.03, 0.03)
  const head = ball({ at: [0, up(0.935), 0.005 * H], radii: [0.043 * H, 0.065 * H, 0.054 * H], sides: 14, rings: 8, colour: grey })
  const bits = [trunk, neck, head, band(up(L.eye), 0.045 * H, [0, 0, 0.005 * H], 1.2), band(up(L.waist), 0.087 * H, [0, 0, 0], 0.6)]
  for (const side of [-1, 1]) {
    const sx = side * 0.13 * H, shoulder = [sx, up(0.8), 0], elbow = [side * 0.142 * H, up(L.elbow), -0.005 * H]
    const wrist = M.seated ? [elbow[0], elbow[1] + 0.01 * H, 0.146 * H] : [side * 0.146 * H, up(0.485), 0.02 * H]
    const tip = M.seated ? [wrist[0], wrist[1], wrist[2] + 0.1 * H] : [wrist[0], up(0.39), wrist[2] + 0.02 * H]
    bits.push(limb(shoulder, elbow, 0.03, 0.025), limb(elbow, wrist, 0.025, 0.019), limb(wrist, tip, 0.021, 0.014), ball({ at: shoulder, radius: 0.032 * H, sides: 8, rings: 4, colour: grey }))
    bits.push(band(0, 0.029 * H, elbow))
    const hx = side * 0.052 * H, hip = [hx, hipY, 0]
    const knee = M.seated ? [hx, hipY, 0.245 * H] : [hx, L.knee * H, 0.004 * H], ankle = [hx, L.ankle * H, M.seated ? knee[2] : 0]
    bits.push(limb(hip, knee, 0.047, 0.034), limb(knee, ankle, 0.034, 0.022), ball({ at: knee, radius: 0.035 * H, sides: 8, rings: 4, colour: grey }))
    bits.push(M.seated ? band(0, 0.036 * H, [0, 0, 0]).turn({ x: 90 }).move(knee) : band(L.knee * H, 0.036 * H, [hx, 0, 0.004 * H]))
    bits.push(box({ size: [0.055 * H, L.ankle * H, 0.148 * H], base: [hx, 0, ankle[2] + 0.035 * H], bevel: 0.008, colour: grey }))
  }
  const figure = join(bits).named('figure')
  if (!M.seated) return figure
  const seat = box({ size: [0.4, L.seat * H, 0.4], base: [0, 0, 0.02], bevel: 0.004, colour: block }).named('seat block')
  return join(figure, seat)
}
