// The scale figure: a featureless grey mannequin with dark bands at the eye, elbow, waist and knee, so that the
// size of an asset can be judged against a body. It is a lab tool and never ships: the game shows no people.
//
// Stature. 1.74 m is the brief's figure for the average US soldier. Period sources bracket it: men entering the
// Army averaged 5 ft 8 in (1.727 m; Army Times 1943), AAF cadets of 1942 had a median of 1.757 m and gunners 1.72 m
// (AAF TR 5501). 1.65 m for the ball turret is the lab's choice, about the 15th percentile of those gunners: no
// height for ball turret gunners in particular was found, only that the turret suited "the smallest gunner".
// Landmarks are mean height over mean stature of 4,000 USAF flyers measured in 1950 (WADC TR 52-321), bare and
// barefoot; boots add about 25 to 30 mm. The smaller figure is the same man scaled, which is not quite how short
// men are built. The sources are listed in core/scale/everyday.js.

const SOLDIER_HEIGHT = 1.74          // the average US soldier of the Second World War
const TURRET_GUNNER_HEIGHT = 1.65    // a smaller man, for the ball turret
const LANDMARKS = {
  // standing, as a share of stature
  eye: 0.936,              // the inner corner of the eye
  shoulder: 0.818,         // the bony tip of the shoulder
  elbow: 0.629,            // the crease of the elbow, arm hanging
  waist: 0.608,            // where the belt is worn
  knuckle: 0.435,          // the middle knuckle, arm hanging: where a handle is carried
  knee: 0.288,             // the middle of the kneecap (1988 Army survey; its top is 0.293)
  // seated, as a share of stature
  seat: 0.246,             // the underside of the thigh behind the knee, above the floor: a seat this high fits him
  sittingHeight: 0.520,    // seat to the top of the head
  sittingEye: 0.455,       // seat to the eye
  sittingKnee: 0.314,      // floor to the top of the knee: what must fit under a table
}
// proportions used only to draw the figure, not measured landmarks
const _HIP = 0.53, _ANKLE = 0.039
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
  const hipY = M.seated ? (L.seat + 0.045) * H : _HIP * H, drop = _HIP * H - hipY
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
    const knee = M.seated ? [hx, hipY, 0.245 * H] : [hx, L.knee * H, 0.004 * H], ankle = [hx, _ANKLE * H, M.seated ? knee[2] : 0]
    bits.push(limb(hip, knee, 0.047, 0.034), limb(knee, ankle, 0.034, 0.022), ball({ at: knee, radius: 0.035 * H, sides: 8, rings: 4, colour: grey }))
    bits.push(M.seated ? band(0, 0.036 * H, [0, 0, 0]).turn({ x: 90 }).move(knee) : band(L.knee * H, 0.036 * H, [hx, 0, 0.004 * H]))
    bits.push(box({ size: [0.055 * H, _ANKLE * H, 0.148 * H], base: [hx, 0, ankle[2] + 0.035 * H], bevel: 0.008, colour: grey }))
  }
  const figure = join(bits).named('figure')
  if (!M.seated) return figure
  const seat = box({ size: [0.4, L.seat * H, 0.4], base: [0, 0, 0.02], bevel: 0.004, colour: block }).named('seat block')
  return join(figure, seat)
}

/* A figure put into a seat that an asset makes: the asset says where each joint is (its `sits`), and the figure
   is drawn through them. For a cockpit or a turret, where the question is whether a man fits and what he reaches.
   pose: { stature, eye: [x, y, z], ahead: [x, y, z] (the way he looks; default +z),
           shoulders, elbows, hands, hips, knees, ankles, toes: each [left, right], points in metres,
           turn: degrees about x that the whole pose is then turned by (as shape.turn({ x })),
           touches: [part names] he is meant to be against (the seat, the grips) }
   The lengths his limbs must have are the standing figure's own: `sitterFit()` compares. */
const SITTER_LIMBS = {
  'upper arm': { from: 'shoulders', to: 'elbows', share: LANDMARKS.shoulder - LANDMARKS.elbow },
  'elbow to grip': { from: 'elbows', to: 'hands', share: LANDMARKS.elbow - LANDMARKS.knuckle },
  thigh: { from: 'hips', to: 'knees', share: _HIP - LANDMARKS.knee },
  shank: { from: 'knees', to: 'ankles', share: LANDMARKS.knee - _ANKLE },
  trunk: { from: 'shoulders', to: 'hips', share: LANDMARKS.shoulder - _HIP },
}
// the pose's points after its turn: { eye, ahead, shoulders: [l, r], ... }
function _sitterPoints(pose) {
  const a = (pose.turn || 0) * DEG, c = Math.cos(a), s = Math.sin(a), t = p => [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c], out = { eye: t(pose.eye), ahead: t(pose.ahead || [0, 0, 1]) }
  for (const k of ['shoulders', 'elbows', 'hands', 'hips', 'knees', 'ankles', 'toes']) out[k] = pose[k].map(t)
  return out
}
// the limbs as rounded sticks: [{ name, a, b, radius }], which is what is drawn and what is checked for room
function sitterLimbs(pose) {
  const H = pose.stature, P = _sitterPoints(pose), mid = k => v3mid(P[k][0], P[k][1]), limbs = []
  limbs.push({ name: 'head', a: v3mad(P.eye, P.ahead, -0.05 * H), b: v3mad(P.eye, P.ahead, -0.055 * H), radius: 0.054 * H })
  limbs.push({ name: 'trunk', a: mid('shoulders'), b: mid('hips'), radius: 0.065 * H })
  for (const i of [0, 1]) {
    const side = i ? 'right ' : 'left '
    limbs.push({ name: side + 'upper arm', a: P.shoulders[i], b: P.elbows[i], radius: 0.028 * H }, { name: side + 'forearm', a: P.elbows[i], b: P.hands[i], radius: 0.022 * H },
      { name: side + 'thigh', a: P.hips[i], b: P.knees[i], radius: 0.04 * H }, { name: side + 'shank', a: P.knees[i], b: P.ankles[i], radius: 0.028 * H }, { name: side + 'foot', a: P.ankles[i], b: P.toes[i], radius: 0.022 * H })
  }
  return limbs
}
// how long each limb is in the pose against how long the figure's is: [{ name, length, expected, off }]
function sitterFit(pose) {
  const P = _sitterPoints(pose), rows = []
  for (const [name, L] of Object.entries(SITTER_LIMBS)) for (const i of [0, 1]) {
    const length = v3dist(P[L.from][i], P[L.to][i]), expected = L.share * pose.stature
    rows.push({ name: (i ? 'right ' : 'left ') + name, length, expected, off: length / expected - 1 })
  }
  return rows
}
function sitter(pose) {
  // built as the pose is given, then turned whole: his head is not a ball, and must turn with him
  const level = Object.assign({}, pose, { turn: 0 }), H = pose.stature, P = _sitterPoints(level), grey = colour('#8d8d88'), dark = colour('#26282a'), bits = []
  const centre = v3mad(P.eye, P.ahead, -0.05 * H), neck = v3mid(P.shoulders[0], P.shoulders[1]), seat = v3mid(P.hips[0], P.hips[1])
  bits.push(ball({ at: centre, radii: [0.043 * H, 0.062 * H, 0.054 * H], sides: 14, rings: 8, colour: grey }))
  bits.push(ball({ at: v3mad(P.eye, P.ahead, -0.012 * H), radius: 0.02 * H, sides: 8, rings: 4, colour: dark }))            // where he looks from
  bits.push(rod({ path: [centre, neck], radius: 0.03 * H, sides: 8, colour: grey }))
  bits.push(rod({ path: [neck, seat], section: [0.2 * H, 0.12 * H], across: v3norm(v3sub(P.shoulders[1], P.shoulders[0])), colour: grey }))
  for (const l of sitterLimbs(level).slice(2)) bits.push(rod({ path: [l.a, l.b], radius: l.radius, sides: 8, colour: /foot/.test(l.name) ? dark : grey }), ball({ at: l.a, radius: l.radius * 1.1, sides: 8, rings: 4, colour: grey }))
  for (const p of P.hands) bits.push(ball({ at: p, radius: 0.026 * H, sides: 8, rings: 4, colour: dark }))
  return join(bits).turn({ x: pose.turn || 0 }).named('figure')
}
