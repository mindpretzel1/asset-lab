// The building blocks. Each takes one object of named settings and returns a Shape.
// Common settings: colour (from colour('#...'); a plain grey without one), material (a name the game plugin knows; default 'paint').

// the colour of a block that was given none: a plain mid grey
const _PLAIN = [0.22, 0.22, 0.22]
function _tri(a, b, c, col, mat, smooth, out, outward) {
  // wind the triangle so that it faces `outward` (a direction, or a function of its middle)
  const p = [a, b, c], n = v3cross(v3sub(b, a), v3sub(c, a))
  if (v3len(n) < 1e-14) return
  const want = typeof outward === 'function' ? outward(_triCentre(p)) : outward
  if (want && v3dot(n, want) < 0) { p[1] = c; p[2] = b }
  out.push({ p, c: [col, col, col], mat, part: null, smooth, mark: false })
}
function _quad(a, b, c, d, col, mat, smooth, out, outward) {
  _tri(a, b, c, col, mat, smooth, out, outward); _tri(a, c, d, col, mat, smooth, out, outward)
}

// corners of a line of points cut back by `size` and replaced by `steps` points: the 2D heart of every bevel.
// A point may carry its own size as a third number: [r, y, 0.004]; 0 keeps that corner sharp.
function _bevelLine(pts, size, steps) {
  const out = [{ p: pts[0].slice(0, 2), soft: false }]
  for (let i = 1; i < pts.length - 1; i++) {
    const A = pts[i - 1], V = pts[i], B = pts[i + 1], want = V[2] === undefined ? size : V[2]
    const d1 = [A[0] - V[0], A[1] - V[1]], d2 = [B[0] - V[0], B[1] - V[1]], l1 = Math.hypot(d1[0], d1[1]), l2 = Math.hypot(d2[0], d2[1])
    const turn = l1 && l2 ? Math.acos(Math.max(-1, Math.min(1, -(d1[0] * d2[0] + d1[1] * d2[1]) / (l1 * l2)))) : 0
    const s = Math.min(want, l1 * 0.45, l2 * 0.45)
    if (!(s > 1e-6) || turn < 20 * DEG) { out.push({ p: V.slice(0, 2), soft: turn < 50 * DEG }); continue }
    const P0 = [V[0] + d1[0] / l1 * s, V[1] + d1[1] / l1 * s], P1 = [V[0] + d2[0] / l2 * s, V[1] + d2[1] / l2 * s]
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1), u = 1 - t      // a quadratic curve from P0 to P1 that leans toward the old corner
      out.push({ p: [u * u * P0[0] + 2 * u * t * V[0] + t * t * P1[0], u * u * P0[1] + 2 * u * t * V[1] + t * t * P1[1]], soft: true })
    }
  }
  out.push({ p: pts[pts.length - 1].slice(0, 2), soft: false })
  return out
}

// A turned shape: `profile` is a line of [radius, height] points spun about the y axis (mugs, drums, lamps, bottles).
// A profile that does not start or end on the axis is closed with a flat end unless open is set.
// bevel rounds every sharp corner of the profile by that many metres. sides: how many faces round.
function lathe({ profile, sides = 16, bevel = 0, bevelSteps = 2, open = false, at = [0, 0, 0], colour = _PLAIN, material = 'paint' }) {
  let pts = profile.map(p => p.slice())
  if (!open) {
    if (pts[0][0] > 1e-9) pts.unshift([0, pts[0][1]])
    if (pts[pts.length - 1][0] > 1e-9) pts.push([0, pts[pts.length - 1][1]])
  }
  let area = 0
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; area += a[0] * b[1] - b[0] * a[1] }
  if (area < 0) pts.reverse()                       // now the solid is on the left of the line, so outward is to its right
  const line = _bevelLine(pts, bevel, Math.max(2, bevelSteps)), out = []
  let smooth = _smoothGroup()
  const ring = (q, j) => { const a = j / sides * TAU; return [at[0] + q[0] * Math.cos(a), at[1] + q[1], at[2] + q[0] * Math.sin(a)] }
  for (let i = 0; i < line.length - 1; i++) {
    const A = line[i].p, B = line[i + 1].p
    if (i > 0 && !line[i].soft) smooth = _smoothGroup()
    const nr = B[1] - A[1], ny = -(B[0] - A[0])        // outward, in the profile's own plane
    for (let j = 0; j < sides; j++) {
      const am = (j + 0.5) / sides * TAU, outward = [nr * Math.cos(am), ny, nr * Math.sin(am)]
      const a0 = ring(A, j), a1 = ring(A, j + 1), b0 = ring(B, j), b1 = ring(B, j + 1)
      if (A[0] < 1e-9) _tri(a0, b0, b1, colour, material, smooth, out, outward)
      else if (B[0] < 1e-9) _tri(a0, a1, b0, colour, material, smooth, out, outward)
      else _quad(a0, a1, b1, b0, colour, material, smooth, out, outward)
    }
  }
  return new Shape(out)
}

// A box. Give `at` (its centre) or `base` (the middle of its underside). bevel cuts every edge back by that many
// metres; the faces then share soft normals, so the edges catch the light as real edges do.
function box({ size, at, base, bevel = 0, colour = _PLAIN, material = 'paint' }) {
  const h = [size[0] / 2, size[1] / 2, size[2] / 2], c = at || (base ? [base[0], base[1] + h[1], base[2]] : [0, h[1], 0])
  const b = Math.min(bevel, 0.45 * Math.min(size[0], size[1], size[2])), out = []
  const outward = m => v3sub(m, c)
  if (!(b > 1e-6)) {
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) {
      const u = (ax + 1) % 3, v = (ax + 2) % 3, q = (su, sv) => { const p = c.slice(); p[ax] += s * h[ax]; p[u] += su * h[u]; p[v] += sv * h[v]; return p }
      _quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), colour, material, _smoothGroup(), out, outward)
    }
    return new Shape(out)
  }
  const smooth = _smoothGroup()
  // each corner gives one point to each of the three faces that meet there
  const pt = (sx, sy, sz, face) => [0, 1, 2].map(k => c[k] + [sx, sy, sz][k] * (h[k] - (k === face ? 0 : b)))
  for (let ax = 0; ax < 3; ax++) {
    const u = (ax + 1) % 3, v = (ax + 2) % 3
    const sg = (s, su, sv) => { const r = [0, 0, 0]; r[ax] = s; r[u] = su; r[v] = sv; return r }
    for (const s of [-1, 1]) {
      const q = (su, sv) => pt(...sg(s, su, sv), ax)
      _quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), colour, material, smooth, out, outward)       // the face itself
    }
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {                                         // the four edges along this axis
      const e = (s, face) => pt(...sg(s, su, sv), face)
      _quad(e(-1, u), e(1, u), e(1, v), e(-1, v), colour, material, smooth, out, outward)
    }
  }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1])                    // and the eight corners
    _tri(pt(sx, sy, sz, 0), pt(sx, sy, sz, 1), pt(sx, sy, sz, 2), colour, material, smooth, out, outward)
  return new Shape(out)
}

// corners of a path rounded off: each pass cuts every corner once (the ends stay where they are)
function rounded(path, passes = 2) {
  let P = path
  for (let n = 0; n < passes; n++) {
    const Q = [P[0]]
    for (let i = 0; i < P.length - 1; i++) {
      if (i > 0) Q.push(v3lerp(P[i], P[i + 1], 0.25))
      if (i < P.length - 2) Q.push(v3lerp(P[i], P[i + 1], 0.75))
    }
    Q.push(P[P.length - 1]); P = Q
  }
  return P
}

// A rod or strap along a path of points (handles, wire, pipes, rope, hoops).
// radius: a number, or [start, end]. section: [width, thickness] makes a flat strap instead of a round rod, lying
// with its width along `across`. bends: how many times to round the path's corners. closed: the path is a loop.
function rod({ path, radius = 0.005, sides = 8, section, across, bends = 0, closed = false, colour = _PLAIN, material = 'paint' }) {
  const P = bends ? rounded(path, bends) : path, n = P.length, out = [], rings = []
  const r0 = Array.isArray(radius) ? radius[0] : radius, r1 = Array.isArray(radius) ? radius[1] : radius
  let N = null
  for (let i = 0; i < n; i++) {
    const prev = P[closed ? (i + n - 1) % n : Math.max(0, i - 1)], next = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]
    const T = v3norm(v3sub(next, prev))
    const hint = across || N || v3perp(T)
    N = v3norm(v3sub(hint, v3scale(T, v3dot(hint, T))))        // carried along the path so the rod does not twist
    const B = v3cross(T, N), r = mix(r0, r1, n > 1 ? i / (n - 1) : 0), ring = []
    if (section) for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ring.push(v3mad(v3mad(P[i], N, su * section[0] / 2), B, sv * section[1] / 2))
    else for (let j = 0; j < sides; j++) { const a = j / sides * TAU; ring.push(v3mad(v3mad(P[i], N, Math.cos(a) * r), B, Math.sin(a) * r)) }
    rings.push(ring)
  }
  const m = rings[0].length, round = _smoothGroup(), flat = section ? [0, 1, 2, 3].map(_smoothGroup) : null
  const last = closed ? n : n - 1
  for (let i = 0; i < last; i++) {
    const A = rings[i], B = rings[(i + 1) % n], axis = v3mid(P[i], P[(i + 1) % n])
    for (let j = 0; j < m; j++) _quad(A[j], A[(j + 1) % m], B[(j + 1) % m], B[j], colour, material, flat ? flat[j] : round, out, c => v3sub(c, axis))
  }
  if (!closed) for (const [i, o] of [[0, v3sub(P[0], P[1])], [n - 1, v3sub(P[n - 1], P[n - 2])]]) {
    const sg = _smoothGroup()
    for (let j = 1; j < m - 1; j++) _tri(rings[i][0], rings[i][j], rings[i][j + 1], colour, material, sg, out, o)
  }
  return new Shape(out)
}

// A skin through rings of points: a hull through its frames, a wing through its ribs, a cowling, a fairing.
// rings: [[p, p, ...], ...], every ring the same number of points in the same order round. Each ring is joined to
// the next by faces. closed: a ring is a loop (default); false for a strip (a door, a flat panel), which then
// faces the way `facing` says.
// ends: 'flat' closes the first and the last ring with a flat face (default), 'open' leaves them; or one for each
// end: ['open', 'flat'].
// faces: (i, j, middle) => what the face from ring i to ring i + 1, between points j and j + 1, is to be:
// false leaves it out (a window opening, a wheel well), { colour, material } makes it of something else (a pane).
// sharp: points round the ring where the skin has a crease (a wing's trailing edge, the corner of a flat-sided
// cabin); sharpRings: rings at which it has one. Elsewhere it is smooth. inside: true turns the faces inward (a lining).
function loft({ rings, closed = true, ends = 'flat', faces, sharp = [], sharpRings = [], inside = false, facing, colour = _PLAIN, material = 'paint' }) {
  const n = rings.length, m = rings[0].length, out = []
  for (const r of rings) if (r.length !== m) throw new Error('loft: every ring needs the same number of points (' + m + ' and ' + r.length + ')')
  const mids = rings.map(r => v3scale(r.reduce((a, p) => v3add(a, p), [0, 0, 0]), 1 / m))
  // a smoothing group for every patch between creases
  const jOf = [], iOf = []
  for (let j = 0, g = 0; j < m; j++) { if (sharp.includes(j)) g++; jOf.push(g) }
  for (let i = 0, g = 0; i < n; i++) { if (sharpRings.includes(i)) g++; iOf.push(g) }
  const patches = new Map(), group = (i, j) => { const k = iOf[i] + ':' + (closed && jOf[j] === jOf[m - 1] && !sharp.includes(0) ? jOf[0] : jOf[j]); if (!patches.has(k)) patches.set(k, _smoothGroup()); return patches.get(k) }
  const last = closed ? m : m - 1
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < last; j++) {
    const a = rings[i][j], b = rings[i][(j + 1) % m], c = rings[i + 1][(j + 1) % m], d = rings[i + 1][j], middle = v3scale(v3add(v3add(a, b), v3add(c, d)), 0.25)
    const is = faces ? faces(i, j, middle) : true
    if (is === false) continue
    const axis = v3mid(mids[i], mids[i + 1]), want = closed ? q => v3scale(v3sub(q, axis), inside ? -1 : 1) : facing ? v3scale(facing, inside ? -1 : 1) : null
    _quad(a, b, c, d, (is && is.colour) || colour, (is && is.material) || material, group(i, j), out, want)
  }
  const end = k => Array.isArray(ends) ? ends[k] : ends
  if (closed) for (const [k, i, o] of [[0, 0, v3sub(mids[0], mids[1])], [1, n - 1, v3sub(mids[n - 1], mids[n - 2])]]) {
    if (end(k) !== 'flat') continue
    const sg = _smoothGroup(), want = v3scale(o, inside ? -1 : 1)
    for (let j = 0; j < m; j++) _tri(mids[i], rings[i][j], rings[i][(j + 1) % m], colour, material, sg, out, want)
  }
  return new Shape(out)
}
// A ring for loft(): an oval in the plane square to z (a hull's frame), standing at `at`.
// width: side to side. up, down: how far it reaches above and below `at` (an egg if they differ).
// power: 2 is an ellipse; more makes it squarer (a slab-sided cabin is about 5).
// angles: where its points are, in degrees from the top, going round toward +x; or sides: that many, evenly.
function ovalRing({ at = [0, 0, 0], width, up, down = up, power = 2, sides = 24, angles }) {
  const list = angles || Array.from({ length: sides }, (v, j) => j / sides * 360), e = 2 / power
  return list.map(deg => {
    const s = Math.sin(deg * DEG), c = Math.cos(deg * DEG)
    return [at[0] + width / 2 * Math.sign(s) * Math.pow(Math.abs(s), e), at[1] + (c >= 0 ? up : down) * Math.sign(c) * Math.pow(Math.abs(c), e), at[2]]
  })
}
// Half the thickness of a symmetric aerofoil (the NACA four-figure family: 0018 is thick 0.18) at a place along
// its chord, both as shares of the chord. x: 0 at the leading edge, 1 at the trailing edge, where it closes.
function aerofoil(thick, x) {
  return 5 * thick * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x)
}
// The outline of a slice of such an aerofoil, for a wing's rib or for a control surface cut out of it:
// [[back, up], ...] in metres, `back` measured from the leading edge. It runs from the back of the slice forward
// over the top, round the front and back underneath: 2 * points + 1 of them if it starts at the leading edge.
// chord: of the whole aerofoil. from, to: the slice, as shares of the chord. A slice that does not start at the
// leading edge (an aileron, a rudder) gets a round nose there, about its hinge line.
function aerofoilRing({ chord, thick, from = 0, to = 1, points = 12 }) {
  const top = [], nose = []
  // closer together toward the leading edge, where it turns fastest
  for (let k = 0; k <= points; k++) { const x = k === points ? to : from + (to - from) * (from > 0 ? k / points : 1 - Math.cos(k / points * Math.PI / 2)); top.push([x * chord, aerofoil(thick, x) * chord]) }
  if (from > 0) { const r = top[0][1]; for (const a of [60, 90, 120]) nose.push([from * chord - r * Math.sin(a * DEG) * 0.999, r * Math.cos(a * DEG)]) }
  const upper = top.slice(from > 0 ? 0 : 1).reverse(), lower = top.slice(from > 0 ? 0 : 1).map(p => [p[0], -p[1]])
  return upper.concat(from > 0 ? nose : [[0, 0]], lower)
}
// A smooth line through points: [[x, y], ...] with x rising -> a function of x. It passes through every point,
// never overshoots between two of them, and is level beyond the ends. For a hull's width along its length.
function curveThrough(points) {
  const n = points.length, h = [], d = [], m = new Array(n).fill(0)
  for (let k = 0; k < n - 1; k++) { h.push(points[k + 1][0] - points[k][0]); d.push((points[k + 1][1] - points[k][1]) / h[k]) }
  for (let k = 1; k < n - 1; k++) if (d[k - 1] * d[k] > 0) { const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1]; m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]) }
  if (n > 1) { m[0] = d[0]; m[n - 1] = d[n - 2] }
  return x => {
    if (x <= points[0][0]) return points[0][1]
    if (x >= points[n - 1][0]) return points[n - 1][1]
    let k = 0; while (x > points[k + 1][0]) k++
    const t = (x - points[k][0]) / h[k], t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * points[k][1] + (t3 - 2 * t2 + t) * h[k] * m[k] + (-2 * t3 + 3 * t2) * points[k + 1][1] + (t3 - t2) * h[k] * m[k + 1]
  }
}

// A ball, or with radii [x, y, z] an egg.
function ball({ at = [0, 0, 0], radius = 0.05, radii, sides = 12, rings = 6, colour = _PLAIN, material = 'paint' }) {
  const r = radii || [radius, radius, radius], out = [], smooth = _smoothGroup()
  const pt = (i, j) => { const t = -Math.PI / 2 + Math.PI * i / rings, a = j / sides * TAU; return [at[0] + r[0] * Math.cos(t) * Math.cos(a), at[1] + r[1] * Math.sin(t), at[2] + r[2] * Math.cos(t) * Math.sin(a)] }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
    if (i === 0) _tri(pt(0, j), pt(1, j), pt(1, j + 1), colour, material, smooth, out, c => v3sub(c, at))
    else if (i === rings - 1) _tri(pt(i, j), pt(i, j + 1), pt(rings, j), colour, material, smooth, out, c => v3sub(c, at))
    else _quad(pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), colour, material, smooth, out, c => v3sub(c, at))
  }
  return new Shape(out)
}

// Part of a hollow ball: the band between two angles from its axis, a whole turn round or only part of one, with
// a wall thickness and with openings cut in it (a turret's shell and its window frames, a tank end, a lamp shade).
// A thin one of glass fills an opening as a curved pane.
// radius: of the outside. thick: the wall, inward. from, to: degrees from the axis (+y; 0 is its pole, 180 the
// other). round: [from, to] degrees round the axis (the whole turn unless given; 0 is toward +x, 90 toward +z).
// openings: [{ from, to, round: [a, b] }] in the same angles: what is cut out. step: degrees to a face.
// faces: 'both', or 'inside' / 'outside' to build only that skin (the other is never seen).
function dome({ radius, thick = 0.004, from = 0, to = 180, round = [0, 360], openings = [], step = 10, faces = 'both', at = [0, 0, 0], colour = _PLAIN, material = 'paint' }) {
  const whole = round[1] - round[0] >= 360 - 1e-9
  // grid lines: the ends, every edge of an opening, and enough between that no face is wider than `step`
  const lines = (lo, hi, marks) => {
    const set = [...new Set([lo, hi, ...marks.filter(v => v > lo + 1e-9 && v < hi - 1e-9)].map(v => +v.toFixed(6)))].sort((a, b) => a - b), out = []
    for (let i = 0; i < set.length - 1; i++) { const n = Math.max(1, Math.ceil((set[i + 1] - set[i]) / step - 1e-9)); for (let k = 0; k < n; k++) out.push(set[i] + (set[i + 1] - set[i]) * k / n) }
    out.push(hi); return out
  }
  // an opening may be given across the place where the turn begins and ends (round: [-30, 30]): its edges are grid lines all the same
  const turn = v => whole ? round[0] + ((v - round[0]) % 360 + 360) % 360 : v
  const T = lines(from, to, openings.flatMap(o => [o.from, o.to])), P = lines(round[0], whole ? round[0] + 360 : round[1], openings.flatMap(o => o.round ? o.round.map(turn) : []))
  const nt = T.length - 1, np = P.length - 1
  const between = (v, r) => { const w = ((v - r[0]) % 360 + 360) % 360; return w > 1e-9 && w < r[1] - r[0] - 1e-9 }
  const cut = (i, j) => { const t = (T[i] + T[i + 1]) / 2, p = (P[j] + P[j + 1]) / 2; return openings.some(o => t > o.from && t < o.to && (!o.round || between(p, o.round))) }
  const has = (i, j) => { if (whole) j = (j + np) % np; return i >= 0 && i < nt && j >= 0 && j < np && !cut(i, j) }
  const pt = (r, t, p) => [at[0] + r * Math.sin(t * DEG) * Math.cos(p * DEG), at[1] + r * Math.cos(t * DEG), at[2] + r * Math.sin(t * DEG) * Math.sin(p * DEG)]
  const out = [], sOut = _smoothGroup(), sIn = _smoothGroup(), ri = radius - thick
  const away = m => v3sub(m, at), toward = m => v3sub(at, m)
  for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) {
    if (!has(i, j)) continue
    const [t0, t1, p0, p1] = [T[i], T[i + 1], P[j], P[j + 1]]
    if (faces !== 'inside') _quad(pt(radius, t0, p0), pt(radius, t0, p1), pt(radius, t1, p1), pt(radius, t1, p0), colour, material, sOut, out, away)
    if (faces !== 'outside') _quad(pt(ri, t0, p0), pt(ri, t0, p1), pt(ri, t1, p1), pt(ri, t1, p0), colour, material, sIn, out, toward)
    // a wall through the thickness wherever the face beside this one is missing
    const mid = pt(radius - thick / 2, (t0 + t1) / 2, (p0 + p1) / 2)
    const wall = (a, b) => { const c = v3mid(pt(radius, ...a), pt(ri, ...b)), n = v3sub(c, mid); _quad(pt(radius, ...a), pt(radius, ...b), pt(ri, ...b), pt(ri, ...a), colour, material, _smoothGroup(), out, n) }
    if (!has(i - 1, j) && t0 > 1e-9) wall([t0, p0], [t0, p1])
    if (!has(i + 1, j) && t1 < 180 - 1e-9) wall([t1, p0], [t1, p1])
    if (!has(i, j - 1)) wall([t0, p0], [t1, p0])
    if (!has(i, j + 1)) wall([t0, p1], [t1, p1])
  }
  return new Shape(out)
}

// A tube with rings of round holes through its wall: a gun's cooling jacket, a heat shield, a strainer.
// It stands along +y from y = 0. radius: of the outside. thick: the wall, inward. length.
// holes: { across: a hole's diameter, round: how many to a ring, rings: how many rings, from: y of the first
// ring's middle, pitch: ring to ring }. Alternate rings are turned half a step, as punched tube is. A hole has
// eight sides, and the tube twice as many faces round as a ring has holes.
function pierced({ radius, thick = 0.002, length, holes, colour = _PLAIN, material = 'paint' }) {
  const N = holes.round, step = Math.PI / N, ri = radius - thick, h = holes.across / 2, half = holes.pitch / 2, out = [], sOut = _smoothGroup(), sIn = _smoothGroup()
  if (h >= half || h >= radius * step) throw new Error('pierced: the holes are wider than the room between them')
  const lo = holes.from - half, hi = holes.from + (holes.rings - 1) * holes.pitch + half
  if (lo < -1e-9 || hi > length + 1e-9) throw new Error('pierced: the rings of holes run off the end of the tube')
  const at = (r, angle, y) => [r * Math.cos(angle), y, r * Math.sin(angle)], away = m => [m[0], 0, m[2]], toward = m => [-m[0], 0, -m[2]]
  // a plain length of tube, both skins
  const plain = (y0, y1) => { if (y1 - y0 < 1e-9) return; for (let j = 0; j < 2 * N; j++) { const a = j * step, b = a + step
    _quad(at(radius, a, y0), at(radius, b, y0), at(radius, b, y1), at(radius, a, y1), colour, material, sOut, out, away)
    _quad(at(ri, a, y0), at(ri, b, y0), at(ri, b, y1), at(ri, a, y1), colour, material, sIn, out, toward) } }
  const end = (y, facing) => { for (let j = 0; j < 2 * N; j++) { const a = j * step, b = a + step; _quad(at(radius, a, y), at(radius, b, y), at(ri, b, y), at(ri, a, y), colour, material, null, out, facing) } }
  plain(0, lo); plain(hi, length); end(0, [0, -1, 0]); end(length, [0, 1, 0])
  // one hole in its patch of wall. The patch is laid flat as [along the turn, along the tube] from the hole's
  // middle: its outline has six corners (the neighbours above and below are half a step round), the hole eight.
  const w = radius * step, outline = [[-w, -half], [0, -half], [w, -half], [w, half], [0, half], [-w, half]], rim = []
  for (let k = 0; k < 8; k++) rim.push([h * Math.cos((k * 45 - 157.5) * DEG), h * Math.sin((k * 45 - 157.5) * DEG)])
  const turn = p => (Math.atan2(p[1], p[0]) + 2 * Math.PI + 1e-9) % (2 * Math.PI)
  const O = outline.slice().sort((p, q) => turn(p) - turn(q)), I = rim.slice().sort((p, q) => turn(p) - turn(q))
  // the wall between the two outlines, as triangles: walk round both at once, always stepping the one that is behind
  const between = []
  for (let i = 0, j = 0; i < O.length || j < I.length;) {
    const nextO = i < O.length ? turn(O[(i + 1) % O.length]) + (i + 1 === O.length ? 2 * Math.PI : 0) : Infinity, nextI = j < I.length ? turn(I[(j + 1) % I.length]) + (j + 1 === I.length ? 2 * Math.PI : 0) : Infinity
    if (nextO <= nextI) { between.push([O[i % O.length], O[(i + 1) % O.length], I[j % I.length]]); i++ } else { between.push([O[i % O.length], I[(j + 1) % I.length], I[j % I.length]]); j++ }
  }
  for (let k = 0; k < holes.rings; k++) for (let i = 0; i < N; i++) {
    const mid = (2 * i + (k % 2)) * step, y = holes.from + k * holes.pitch, on = (r, p) => at(r, mid + p[0] / radius, y + p[1])
    for (const t of between) { _tri(on(radius, t[0]), on(radius, t[1]), on(radius, t[2]), colour, material, sOut, out, away); _tri(on(ri, t[0]), on(ri, t[1]), on(ri, t[2]), colour, material, sIn, out, toward) }
    const bore = _smoothGroup(), centre = at(radius - thick / 2, mid, y)
    for (let e = 0; e < 8; e++) { const p = I[e], q = I[(e + 1) % 8]; _quad(on(radius, p), on(radius, q), on(ri, q), on(ri, p), colour, material, bore, out, m => v3sub(centre, m)) }
  }
  return new Shape(out)
}

// A flat round face (the surface of a drink, a lid seen from above). facing: the way it looks, default up.
function disc({ at = [0, 0, 0], radius = 0.05, sides = 16, facing = [0, 1, 0], colour = _PLAIN, material = 'paint' }) {
  const n = v3norm(facing), u = v3perp(n), w = v3cross(n, u), out = [], smooth = _smoothGroup()
  const pt = j => { const a = j / sides * TAU; return v3mad(v3mad(at, u, Math.cos(a) * radius), w, Math.sin(a) * radius) }
  for (let j = 0; j < sides; j++) _tri(at, pt(j), pt(j + 1), colour, material, smooth, out, n)
  return new Shape(out)
}
