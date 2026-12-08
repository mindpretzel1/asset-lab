// The checks that need no picture: is every piece attached, does the asset stand, does anything poke through
// anything else, are the real dimensions right, is it within its triangle budget. They read a built Shape and the
// asset's reference, and run in Node and in the page alike.
//
// A "piece" is a set of triangles joined by shared corners: one lathe, one box, one rod. Marks (chips, stains) are
// left out: they are laid on the surface on purpose.
// Every check returns { check, pass, summary, findings: [{ key, text, allowed }] }. A finding's key is what a
// deviation in the asset's reference can allow, as  allows: ['poke: handle > cup'].

const TOUCH = 0.001          // pieces nearer than this (1 mm) are attached
const POKE = 0.0015          // a piece must stand this far clear of another on both sides to count as poking through
const SKIM = 0.0002          // nearer than this to a surface is on it, not inside it
const REST = 0.003           // points within this of the floor carry the asset
const TOLERANCE = 0.10       // a real dimension may be this far off (as a share) unless the reference says otherwise

function _d2(a, b) { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z }
// the nearest point of triangle t to point p (Ericson, Real-Time Collision Detection)
function _nearOnTri(p, t) {
  const a = t[0], b = t[1], c = t[2], ab = v3sub(b, a), ac = v3sub(c, a), ap = v3sub(p, a)
  const d1 = v3dot(ab, ap), d2 = v3dot(ac, ap)
  if (d1 <= 0 && d2 <= 0) return a
  const bp = v3sub(p, b), d3 = v3dot(ab, bp), d4 = v3dot(ac, bp)
  if (d3 >= 0 && d4 <= d3) return b
  const vc = d1 * d4 - d3 * d2
  if (vc <= 0 && d1 >= 0 && d3 <= 0) return v3mad(a, ab, d1 / (d1 - d3))
  const cp = v3sub(p, c), d5 = v3dot(ab, cp), d6 = v3dot(ac, cp)
  if (d6 >= 0 && d5 <= d6) return c
  const vb = d5 * d2 - d1 * d6
  if (vb <= 0 && d2 >= 0 && d6 <= 0) return v3mad(a, ac, d2 / (d2 - d6))
  const va = d3 * d6 - d5 * d4
  if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return v3mad(b, v3sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6)))
  const den = 1 / (va + vb + vc)
  return v3add(a, v3add(v3scale(ab, vb * den), v3scale(ac, vc * den)))
}
// the squared distance between two segments
function _segSeg2(p1, q1, p2, q2) {
  const d1 = v3sub(q1, p1), d2 = v3sub(q2, p2), r = v3sub(p1, p2), a = v3dot(d1, d1), e = v3dot(d2, d2), f = v3dot(d2, r)
  let s = 0, t = 0
  if (a > 1e-18 && e > 1e-18) {
    const b = v3dot(d1, d2), c = v3dot(d1, r), den = a * e - b * b
    s = den > 1e-18 ? clamp01((b * f - c * e) / den) : 0
    t = (b * s + f) / e
    if (t < 0) { t = 0; s = clamp01(-c / a) } else if (t > 1) { t = 1; s = clamp01((b - c) / a) }
  } else if (a > 1e-18) s = clamp01(-v3dot(d1, r) / a)
  else if (e > 1e-18) t = clamp01(f / e)
  return _d2(v3mad(p1, d1, s), v3mad(p2, d2, t))
}
// where along the segment a-b (0..1) it passes through triangle t, or -1
function _segHitsTri(a, b, t) {
  const dir = v3sub(b, a), e1 = v3sub(t[1], t[0]), e2 = v3sub(t[2], t[0]), h = v3cross(dir, e2), det = v3dot(e1, h)
  if (Math.abs(det) < 1e-16) return -1
  const s = v3sub(a, t[0]), u = v3dot(s, h) / det
  if (u < -1e-7 || u > 1 + 1e-7) return -1             // a hair generous: an edge through the join of two triangles must not slip between them
  const q = v3cross(s, e1), v = v3dot(dir, q) / det
  if (v < -1e-7 || u + v > 1 + 1e-7) return -1
  const k = v3dot(e2, q) / det
  return k > 0 && k < 1 ? k : -1
}
function _segTri2(a, b, t) {
  if (_segHitsTri(a, b, t) >= 0) return 0
  return Math.min(_d2(a, _nearOnTri(a, t)), _d2(b, _nearOnTri(b, t)), _segSeg2(a, b, t[0], t[1]), _segSeg2(a, b, t[1], t[2]), _segSeg2(a, b, t[2], t[0]))
}
// where p (in the plane of triangle t) lies in it: three weights, all positive when it is inside
function _inside(p, t) {
  const e1 = v3sub(t[1], t[0]), e2 = v3sub(t[2], t[0]), q = v3sub(p, t[0])
  const a = v3dot(e1, e1), b = v3dot(e1, e2), c = v3dot(e2, e2), d = v3dot(q, e1), e = v3dot(q, e2), den = a * c - b * b
  const v = (c * d - b * e) / den, w = (a * e - b * d) / den
  return [1 - v - w, v, w]
}
function _box(points, grow = 0) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (const p of points) for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k] }
  return [lo[0] - grow, lo[1] - grow, lo[2] - grow, hi[0] + grow, hi[1] + grow, hi[2] + grow]
}
function _boxesMeet(a, b) { return a[0] <= b[3] && b[0] <= a[3] && a[1] <= b[4] && b[1] <= a[4] && a[2] <= b[5] && b[2] <= a[5] }

// The pieces of a shape: [{ part, tris: [[p0, p1, p2]], edges: [[a, b]], box, triangles }]. Marks are left out.
function pieces(shape) {
  const tris = shape.tris.filter(t => !t.mark), parent = tris.map((t, i) => i), seen = new Map()
  const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i] } return i }
  tris.forEach((t, i) => { for (const p of t.p) { const k = _key(p), j = seen.get(k); if (j === undefined) seen.set(k, i); else parent[find(i)] = find(j) } })
  const groups = new Map()
  tris.forEach((t, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(t) })
  return [...groups.values()].map(g => {
    const index = new Map(), verts = [], edges = new Map(), count = {}
    const at = p => { const k = _key(p); let i = index.get(k); if (i === undefined) { i = verts.length; index.set(k, i); verts.push(p) } return i }
    for (const t of g) {
      count[t.part] = (count[t.part] || 0) + 1
      for (let k = 0; k < 3; k++) { const a = at(t.p[k]), b = at(t.p[(k + 1) % 3]); edges.set(a < b ? a + '|' + b : b + '|' + a, [a, b]) }
    }
    const ts = g.map(t => t.p)
    return { part: Object.keys(count).sort((a, b) => count[b] - count[a])[0], tris: ts, boxes: ts.map(t => _box(t)), verts, edges: [...edges.values()], box: _box(verts), triangles: g.length }
  })
}

// is point p inside the closed piece Y? Three rays, two must agree: a ray that grazes an edge can miscount.
function _buried(p, Y) {
  let votes = 0
  for (const dir of [[0.5377, 0.7071, 0.4592], [-0.6124, 0.3536, 0.7071], [0.2706, -0.6533, 0.7071]]) {
    const far = v3mad(p, dir, 100)
    let n = 0
    for (const t of Y.tris) if (_segHitsTri(p, far, t) >= 0) n++
    votes += n & 1
  }
  return votes >= 2
}

/* How each pair of pieces meets.
   touch: they are nearer than TOUCH somewhere.
   through[0]: A goes right through B; through[1]: B through A. X goes through Y when what shows of X outside Y is
   in two or more separate places, each standing clear of Y by more than POKE: a rail out of both sides of a post,
   a handle through the wall of a cup. X ending inside Y is a joint and is fine. */
function _meetings(ps) {
  const out = []
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const A = ps[i], B = ps[j], grown = A.box.map((v, k) => v + (k < 3 ? -TOUCH : TOUCH))
    if (!_boxesMeet(grown, B.box)) continue
    const m = { i, j, touch: false, through: [0, 0] }
    for (const [X, Y, side] of [[A, B, 0], [B, A, 1]]) {
      // each corner of X: 0 inside Y or on its surface, 1 outside but close, 2 standing clear of it
      const state = X.verts.map(p => {
        if (!_boxesMeet([p[0] - POKE, p[1] - POKE, p[2] - POKE, p[0] + POKE, p[1] + POKE, p[2] + POKE], Y.box)) return 2
        let d = Infinity
        for (const t of Y.tris) d = Math.min(d, _d2(p, _nearOnTri(p, t)))
        if (d <= TOUCH * TOUCH) m.touch = true
        return d <= SKIM * SKIM || _buried(p, Y) ? 0 : d > POKE * POKE ? 2 : 1
      })
      // join the outside corners along edges that do not cross Y
      const group = X.verts.map((p, k) => k), find = k => { while (group[k] !== k) { group[k] = group[group[k]]; k = group[k] } return k }
      let cut = 0
      for (const [ia, ib] of X.edges) {
        const a = X.verts[ia], b = X.verts[ib], eb = _box([a, b], TOUCH)
        let crosses = false
        if (_boxesMeet(eb, Y.box)) for (let k = 0; k < Y.tris.length; k++) {
          if (!_boxesMeet(eb, Y.boxes[k])) continue
          if (_segHitsTri(a, b, Y.tris[k]) >= 0) { crosses = true; m.touch = true; break }
          if (!m.touch && _segTri2(a, b, Y.tris[k]) <= TOUCH * TOUCH) m.touch = true
        }
        if (crosses) cut++; else if (state[ia] && state[ib]) group[find(ia)] = find(ib)
      }
      if (!cut) continue
      const clear = new Set()
      state.forEach((st, k) => { if (st === 2) clear.add(find(k)) })
      if (clear.size >= 2) m.through[side] = clear.size
    }
    out.push(m)
  }
  return out
}
// faces of two pieces that lie in one plane, face the same way and overlap: they would flicker.
// floor: the height of the floor, whose face-down faces nobody sees
function _sharedFaces(A, B, floor) {
  let n = 0
  for (let i = 0; i < A.tris.length; i++) {
    const a = A.tris[i], na = _triNormal(a)
    if (_triArea(a) < 1e-8 || (na[1] < -0.99 && a[0][1] - floor < REST)) continue      // too small to see, or face down on the floor
    for (let j = 0; j < B.tris.length; j++) {
      if (!_boxesMeet(A.boxes[i], B.boxes[j])) continue
      const b = B.tris[j], nb = _triNormal(b)
      if (v3dot(na, nb) < 0.9995 || _triArea(b) < 1e-8) continue
      // sample points well inside a: do they lie on b?
      for (const w of [[1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6]]) {
        const p = [0, 1, 2].map(k => a[0][k] * w[0] + a[1][k] * w[1] + a[2][k] * w[2])
        if (Math.abs(v3dot(v3sub(p, b[0]), nb)) > 0.0003) continue
        const k = _inside(p, b)
        if (k[0] > 0.02 && k[1] > 0.02 && k[2] > 0.02) { n++; break }
      }
    }
  }
  return n
}

function _result(check, findings, okText, allows) {
  for (const f of findings) f.allowed = allows.includes(f.key)
  const bad = findings.filter(f => !f.allowed)
  return { check, pass: bad.length === 0, summary: bad.length ? bad.length + (bad.length === 1 ? ' problem' : ' problems') : okText + (findings.length ? ' (' + findings.length + ' allowed as deviations)' : ''), findings }
}
const _mm = v => (v * 1000).toFixed(v < 0.01 ? 1 : 0) + ' mm'

// Every piece is attached to the rest, through however many others.
function checkAttached(ps, meet, allows) {
  const group = ps.map((p, i) => i), find = i => { while (group[i] !== i) i = group[i]; return i }
  for (const m of meet) if (m.touch) group[find(m.i)] = find(m.j)
  const size = {}
  ps.forEach((p, i) => { const g = find(i); size[g] = (size[g] || 0) + p.triangles })
  const main = +Object.keys(size).sort((a, b) => size[b] - size[a])[0], findings = []
  const loose = {}
  ps.forEach((p, i) => { if (find(i) !== main) (loose[p.part] = loose[p.part] || []).push(p) })
  for (const [part, list] of Object.entries(loose)) {
    // how far off the nearest corner of the main body is
    let gap = Infinity
    for (const p of list) for (const a of p.verts) ps.forEach((q, i) => { if (find(i) === main) for (const t of q.tris) gap = Math.min(gap, _d2(a, _nearOnTri(a, t))) })
    findings.push({ key: 'floating: ' + part, text: part + ': ' + (list.length > 1 ? list.length + ' pieces are' : 'a piece is') + ' not attached to the rest (nearest ' + _mm(Math.sqrt(gap)) + ' away)' })
  }
  return _result('attached', findings, ps.length + (ps.length === 1 ? ' piece' : ' pieces, all attached'), allows)
}

// The asset stands on the floor and would not tip: its middle is over what it stands on.
function checkFloor(shape, def, allows) {
  if (def && def.rests === false) return { check: 'floor', pass: true, summary: 'does not stand on the floor (rests: false)', findings: [] }
  const b = shape.bounds(), findings = [], foot = new Map()
  let cx = 0, cz = 0, area = 0
  for (const t of shape.tris) {
    if (t.mark) continue
    const a = _triArea(t.p), c = _triCentre(t.p); cx += c[0] * a; cz += c[2] * a; area += a
    for (const p of t.p) if (p[1] - b.min[1] <= REST) foot.set(_key([p[0], 0, p[2]]), [p[0], p[2]])
  }
  cx /= area; cz /= area
  if (Math.abs(b.min[1]) > TOUCH) findings.push({ key: 'floor: off', text: 'its lowest point is ' + _mm(b.min[1]) + ' from the floor' })
  // the outline of what it stands on (convex hull, monotone chain), and how far inside it the middle is
  const pts = [...foot.values()].sort((p, q) => p[0] - q[0] || p[1] - q[1]), cross = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0])
  const half = list => { const h = []; for (const p of list) { while (h.length >= 2 && cross(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p) } h.pop(); return h }
  const hull = half(pts).concat(half(pts.slice().reverse()))
  let margin = Infinity
  if (hull.length < 3) margin = -Infinity
  else for (let i = 0; i < hull.length; i++) { const a = hull[i], c = hull[(i + 1) % hull.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]); if (len > 1e-9) margin = Math.min(margin, cross(a, c, [cx, cz]) / len) }
  if (margin === -Infinity) findings.push({ key: 'floor: balance', text: 'it stands on a point or a line: nothing holds it up' })
  else if (margin < 0) findings.push({ key: 'floor: balance', text: 'it would tip over: its middle is ' + _mm(-margin) + ' outside what it stands on' })
  return _result('floor', findings, 'stands on the floor, its middle ' + (margin > 0 && margin < Infinity ? _mm(margin) : '0 mm') + ' inside its footing', allows)
}

// Nothing goes in one side of another piece and out the other, and no two pieces share a face.
function checkPoke(ps, meet, allows, floor = 0) {
  const findings = [], seen = new Set(), add = (key, text) => { if (!seen.has(key)) { seen.add(key); findings.push({ key, text }) } }
  for (const m of meet) {
    const A = ps[m.i], B = ps[m.j]
    if (m.through[0]) add('poke: ' + A.part + ' > ' + B.part, A.part + ' goes right through ' + B.part + ': it shows on ' + m.through[0] + ' sides of it')
    if (m.through[1]) add('poke: ' + B.part + ' > ' + A.part, B.part + ' goes right through ' + A.part + ': it shows on ' + m.through[1] + ' sides of it')
    if (!m.touch) continue
    const shared = _sharedFaces(A, B, floor) + _sharedFaces(B, A, floor)
    if (shared) { const pair = [A.part, B.part].sort(); add('flicker: ' + pair[0] + ' + ' + pair[1], pair[0] + ' and ' + pair[1] + ' have faces in the same plane, one over the other (' + shared + ' triangles): they would flicker') }
  }
  return _result('poke-through', findings, 'nothing pokes through', allows)
}

/* Real dimensions against the reference. A row of reference.dimensions is
     { name, measure: 'height' | { what, part }, value (m), tolerance (share, default 0.10), source: n }
   with, instead of value: like: a key of EVERYDAY, or landmark: a height on the scale figure.
   rows: [{ name, measured, expected, tolerance, off, pass, source }] is kept for the reference tab. */
function checkDimensions(shape, ref) {
  const rows = [], findings = []
  for (const d of (ref && ref.dimensions) || []) {
    const spec = typeof d.measure === 'string' ? { what: d.measure } : d.measure
    let expected = d.value, basis = ''
    if (d.like) { if (!EVERYDAY[d.like]) throw new Error('dimension "' + d.name + '": no everyday size "' + d.like + '"'); if (expected === undefined) expected = EVERYDAY[d.like].value; basis = 'everyday: ' + d.like }
    if (d.landmark) { expected = landmark(d.landmark, d.stature); basis = 'figure: ' + d.landmark }
    if (!spec || expected === undefined) { rows.push({ name: d.name, expected, note: 'not measured on the model', pass: true, source: d.source, basis }); continue }
    const measured = measure(shape, spec.what, spec.part), tolerance = d.tolerance === undefined ? TOLERANCE : d.tolerance, off = measured / expected - 1
    const pass = Math.abs(off) <= tolerance + 1e-9
    rows.push({ name: d.name, measured, expected, tolerance, off, pass, source: d.source, basis })
    if (!pass) findings.push({ key: 'size: ' + d.name, text: d.name + ' is ' + measured.toFixed(3) + ' m, the reference says ' + expected.toFixed(3) + ' m (' + (off > 0 ? '+' : '') + (off * 100).toFixed(0) + '%, allowed ' + (tolerance * 100).toFixed(0) + '%)' })
  }
  const measuredRows = rows.filter(r => r.measured !== undefined).length
  const r = _result('dimensions', findings, measuredRows + ' of ' + rows.length + ' reference dimensions measured, all within tolerance', [])
  if (!measuredRows) { r.pass = false; r.summary = 'no reference dimension is measured on the model' }
  r.rows = rows
  return r
}

// Triangles against the budget for an asset of this size (the budgets are the game plugin's).
function checkTriangles(shape, budgets) {
  const b = shape.bounds(), largest = Math.max(...b.size), n = shape.triangles
  if (!budgets) return { check: 'triangles', pass: true, summary: n + ' triangles (no budgets to hold it to)', findings: [] }
  const cls = budgets.find(c => largest < c.under)
  const findings = n > cls.triangles ? [{ key: 'triangles', text: n + ' triangles, over the ' + cls.triangles + ' allowed for a ' + cls.name + ' asset (largest side ' + largest.toFixed(2) + ' m)' }] : []
  return _result('triangles', findings, n + ' triangles of ' + cls.triangles + ' (' + cls.name + ')', [])
}

/* All of the above for one built shape. def: the asset as declared (its reference inside).
   A deviation in the reference that allows something no check found is itself a problem: it has gone stale. */
function checkShape(shape, def, budgets) {
  const ref = (def && def.reference) || {}, allows = (ref.deviations || []).flatMap(d => d.allows || [])
  const ps = pieces(shape), meet = _meetings(ps)
  const results = [checkAttached(ps, meet, allows), checkFloor(shape, def, allows), checkPoke(ps, meet, allows, shape.bounds().min[1]), checkDimensions(shape, ref), checkTriangles(shape, budgets)]
  const used = new Set(results.flatMap(r => r.findings.filter(f => f.allowed).map(f => f.key))), stale = allows.filter(a => !used.has(a))
  if (stale.length) results.push({ check: 'deviations', pass: false, summary: 'the reference allows what no check finds: ' + stale.join('; '), findings: stale.map(a => ({ key: a, text: 'allowed but not found: ' + a })) })
  return results
}
