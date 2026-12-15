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
const CLIP = 0.010           // a moving part may go this much (10 mm) deeper into another than it is as built
const DEEP = 0.25            // how deep one piece is inside another is measured up to this
const REST = 0.003           // points within this of the floor carry the asset
const TOLERANCE = 0.10       // a real dimension may be this far off (as a share) unless the reference says otherwise
const TOLERANCE_HERO = 0.05  // the same for a hero asset (tier: 'hero'): one the player sees close all the time
const FAR_FIT = 0.03         // a far version's box may differ from the full one's by this share of its largest side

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
function _boxesMeet(a, b) { return a[0] <= b[3] && b[0] <= a[3] && a[1] <= b[4] && b[1] <= a[4] && a[2] <= b[5] && b[2] <= a[5] }

// The pieces of a shape: [{ part, tris: [[p0, p1, p2]], edges: [[a, b, uses]], closed, box, triangles }]. Marks are left out.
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
      const c = t.p.map(at)
      if (c[0] === c[1] || c[1] === c[2] || c[2] === c[0]) continue          // two corners in one place: it has no area, and no edges of its own
      for (let k = 0; k < 3; k++) { const a = c[k], b = c[(k + 1) % 3], key = a < b ? a + '|' + b : b + '|' + a, e = edges.get(key); if (e) e[2]++; else edges.set(key, [a, b, 1]) }
    }
    const ts = g.map(t => t.p), list = [...edges.values()]
    // closed: its edges each join two triangles, so the piece has an inside. One edge in fifty may not: a skin
    // lofted through two rings at one station has slivers there, and is no less closed for them.
    return { part: Object.keys(count).sort((a, b) => count[b] - count[a])[0], tris: ts, boxes: ts.map(t => _box(t)), verts, edges: list, closed: list.filter(e => e[2] !== 2).length * 50 <= list.length, box: _box(verts), triangles: g.length }
  })
}

// A piece's triangles kept by where they are, so that a point or an edge meets only the few near it. A hero asset
// has tens of thousands of triangles; without this every corner would be tried against every triangle.
// -> a grid whose boxes hold the numbers of the triangles within POKE of them. Made when first asked for.
function _nearby(Y) {
  if (Y.nearby) return Y.nearby
  const s = [0, 1, 2].map(k => Math.max(Y.box[k + 3] - Y.box[k], 0.001)), reach = Math.max(...Y.box.map(Math.abs))
  const g = _grid(Math.max(0.004, reach / 400, Math.cbrt(s[0] * s[1] * s[2] / Y.tris.length)))
  Y.boxes.forEach((b, k) => g.add([b[0] - POKE, b[1] - POKE, b[2] - POKE], [b[3] + POKE, b[4] + POKE, b[5] + POKE], k))
  return (Y.nearby = g)
}
// The same, looking along each of the three rays that decide "inside": the triangles a ray from a point can hit
// are those that cover the point when seen along the ray.
const _RAYS = [[0.5377, 0.7071, 0.4592], [-0.6124, 0.3536, 0.7071], [0.2706, -0.6533, 0.7071]]
function _along(Y) {
  if (Y.along) return Y.along
  const cell = Math.max(0.004, v3dist([Y.box[0], Y.box[1], Y.box[2]], [Y.box[3], Y.box[4], Y.box[5]]) / Math.sqrt(Y.tris.length))
  return (Y.along = _RAYS.map(dir => {
    const u = v3norm(v3cross(dir, [0, 1, 0])), v = v3norm(v3cross(dir, u)), cells = new Map(), at = x => Math.floor(x / cell) + 32768
    Y.tris.forEach((t, k) => {
      const a = t.map(p => v3dot(p, u)), b = t.map(p => v3dot(p, v))
      for (let i = at(Math.min(...a) - 1e-6); i <= at(Math.max(...a) + 1e-6); i++) for (let j = at(Math.min(...b) - 1e-6); j <= at(Math.max(...b) + 1e-6); j++) {
        const list = cells.get(i * 65536 + j)
        if (list) list.push(k); else cells.set(i * 65536 + j, [k])
      }
    })
    return { dir, list: p => cells.get(at(v3dot(p, u)) * 65536 + at(v3dot(p, v))) }
  }))
}
// is point p inside the closed piece Y? Three rays, two must agree: a ray that grazes an edge can miscount.
function _buried(p, Y) {
  let votes = 0
  for (const ray of _along(Y)) {
    const far = v3mad(p, ray.dir, 100), list = ray.list(p)
    let n = 0
    if (list) for (const k of list) if (_segHitsTri(p, far, Y.tris[k]) >= 0) n++
    votes += n & 1
  }
  return votes >= 2
}

// how far a point inside piece Y is from Y's surface, squared: every triangle is tried, but only those whose box is
// nearer than the best so far are measured. No farther than DEEP: past that, deeper is no different.
function _depth2(p, Y) {
  let best = DEEP * DEEP, r = DEEP
  for (let k = 0; k < Y.tris.length; k++) {
    const b = Y.boxes[k]
    if (p[0] < b[0] - r || p[0] > b[3] + r || p[1] < b[1] - r || p[1] > b[4] + r || p[2] < b[2] - r || p[2] > b[5] + r) continue
    const d = _d2(p, _nearOnTri(p, Y.tris[k]))
    if (d < best) { best = d; r = Math.sqrt(d) }
  }
  return best
}

/* How each pair of pieces meets.
   touch: they are nearer than TOUCH somewhere.
   through[0]: A goes right through B; through[1]: B through A. X goes through Y when what shows of X outside Y is
   in two or more separate places, each standing clear of Y by more than POKE: a rail out of both sides of a post,
   a handle through the wall of a cup. X ending inside Y is a joint and is fine.
   cut: how deep one is in the other, in metres: of the corners of each that are inside the other, the one farthest
   from the other's surface (DEEP at most). at: that corner. Only a closed piece is gone into: a sheet has no
   inside.
   cross: how many edges of one pass through a face of the other and stand more than CLIP clear of it on both
   sides. crossAt: where the first does. */
function _meetings(ps) {
  const out = []
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const A = ps[i], B = ps[j], grown = A.box.map((v, k) => v + (k < 3 ? -TOUCH : TOUCH))
    if (!_boxesMeet(grown, B.box)) continue
    const m = { i, j, touch: false, through: [0, 0], cut: 0, at: null, cross: 0, crossAt: null }
    for (const [X, Y, side] of [[A, B, 0], [B, A, 1]]) {
      const near = _nearby(Y)
      // each corner of X: 0 inside Y or on its surface, 1 outside but close, 2 standing clear of it
      const state = X.verts.map(p => {
        if (!_boxesMeet([p[0] - POKE, p[1] - POKE, p[2] - POKE, p[0] + POKE, p[1] + POKE, p[2] + POKE], Y.box)) return 2
        let d = Infinity
        const close = near.at(p[0], p[1], p[2])
        if (close) for (const k of close) d = Math.min(d, _d2(p, _nearOnTri(p, Y.tris[k])))
        if (d <= TOUCH * TOUCH) m.touch = true
        if (d <= SKIM * SKIM) return 0
        if (!_buried(p, Y)) return d > POKE * POKE ? 2 : 1
        // how deep: only a closed piece has an inside to be deep in
        const deep = Y.closed ? Math.sqrt(d <= POKE * POKE ? d : _depth2(p, Y)) : 0
        if (deep > m.cut) { m.cut = deep; m.at = p }
        return 0
      })
      // join the outside corners along edges that do not cross Y
      const group = X.verts.map((p, k) => k), find = k => { while (group[k] !== k) { group[k] = group[group[k]]; k = group[k] } return k }
      let cut = 0
      for (const [ia, ib] of X.edges) {
        const a = X.verts[ia], b = X.verts[ib], eb = _box([a, b], TOUCH)
        let crosses = false
        if (_boxesMeet(eb, Y.box)) for (const k of near.around(eb, [eb[3], eb[4], eb[5]]).sort((x, y) => x - y)) {
          if (!_boxesMeet(eb, Y.boxes[k])) continue
          const hit = _segHitsTri(a, b, Y.tris[k])
          if (hit >= 0) {
            crosses = true; m.touch = true
            // does it stand clear of that face on both sides? Then the two pass through each other there.
            const t = Y.tris[k], n = v3norm(v3cross(v3sub(t[1], t[0]), v3sub(t[2], t[0])))
            if (Math.min(Math.abs(v3dot(v3sub(a, t[0]), n)), Math.abs(v3dot(v3sub(b, t[0]), n))) > CLIP) { m.cross++; m.crossAt = m.crossAt || v3mad(a, v3sub(b, a), hit) }
            break
          }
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
    if (!_boxesMeet(A.boxes[i], B.box)) continue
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

// where two pieces are, for a finding in an asset of many pieces: the middle of each one's box, in metres
function _where(X, Y) {
  const mid = P => '[' + [0, 1, 2].map(k => ((P.box[k] + P.box[k + 3]) / 2).toFixed(2)).join(', ') + ']'
  return ' (the piece at ' + mid(X) + ' through the one at ' + mid(Y) + ')'
}
// Nothing goes in one side of another piece and out the other, and no two pieces share a face.
function checkPoke(ps, meet, allows, floor = 0) {
  const findings = [], seen = new Set(), add = (key, text) => { if (!seen.has(key)) { seen.add(key); findings.push({ key, text }) } }
  for (const m of meet) {
    const A = ps[m.i], B = ps[m.j]
    if (m.through[0]) add('poke: ' + A.part + ' > ' + B.part, A.part + ' goes right through ' + B.part + ': it shows on ' + m.through[0] + ' sides of it' + _where(A, B))
    if (m.through[1]) add('poke: ' + B.part + ' > ' + A.part, B.part + ' goes right through ' + A.part + ': it shows on ' + m.through[1] + ' sides of it' + _where(B, A))
    if (!m.touch) continue
    const shared = _sharedFaces(A, B, floor) + _sharedFaces(B, A, floor)
    if (shared) { const pair = [A.part, B.part].sort(); add('flicker: ' + pair[0] + ' + ' + pair[1], pair[0] + ' and ' + pair[1] + ' have faces in the same plane, one over the other (' + shared + ' triangles): they would flicker') }
  }
  return _result('poke-through', findings, 'nothing pokes through', allows)
}

/* Real dimensions against the reference. A row of reference.dimensions is
     { name, measure: 'height' | { what, part }, value (m), tolerance (share, default 0.10), source: n }
   with, instead of value: like: a key of EVERYDAY, or landmark: a height on the scale figure.
   set: { setting: value }: the row is measured on the asset built with these settings (build: settings => { shape }).
   rows: [{ name, measured, expected, tolerance, off, pass, source }] is kept for the reference tab. */
function checkDimensions(shape, ref, def, build) {
  const rows = [], findings = [], usual = def && def.tier === 'hero' ? TOLERANCE_HERO : TOLERANCE
  for (const d of (ref && ref.dimensions) || []) {
    const spec = typeof d.measure === 'string' ? { what: d.measure } : d.measure
    let expected = d.value, basis = ''
    if (d.like) { if (!EVERYDAY[d.like]) throw new Error('dimension "' + d.name + '": no everyday size "' + d.like + '"'); if (expected === undefined) expected = EVERYDAY[d.like].value; basis = 'everyday: ' + d.like }
    if (d.landmark) { expected = landmark(d.landmark, d.stature); basis = 'figure: ' + d.landmark }
    if (!spec || expected === undefined) { rows.push({ name: d.name, expected, note: 'not measured on the model', pass: true, source: d.source, basis }); continue }
    // a row may be measured with settings of its own (set: { parked: false }): the asset is built again for it
    if (d.set && !build) { rows.push({ name: d.name, expected, note: 'measured with settings of its own: see the checks', pass: true, source: d.source, basis }); continue }
    const measured = measure(d.set ? build(d.set).shape : shape, spec.what, spec.part), tolerance = d.tolerance === undefined ? usual : d.tolerance, off = measured / expected - 1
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

// Triangles against the budget for an asset of this size (the budgets are the game plugin's). A hero asset has a
// budget of its own, by name: hero: { <asset>: { triangles, far, sheet } }, and `mid` if it has a middle version.
function checkTriangles(shape, budgets, def, hero) {
  const b = shape.bounds(), largest = Math.max(...b.size), n = shape.triangles
  if (def && def.tier === 'hero') {
    const mine = hero && hero[def.id], sheet = typeof def.skin === 'object' ? def.skin.size : def.skin || SKIN_SIZE, findings = []
    if (!mine) return _result('triangles', [{ key: 'triangles', text: 'a hero asset needs a budget of its own, and none is recorded for ' + def.id }], '', [])
    if (n > mine.triangles) findings.push({ key: 'triangles', text: n + ' triangles, over the ' + mine.triangles + ' recorded for it' })
    if (def.skin !== false && sheet > mine.sheet) findings.push({ key: 'sheet', text: 'its painted sheet is ' + sheet + ' points square, over the ' + mine.sheet + ' recorded for it' })
    return _result('triangles', findings, n + ' triangles of ' + mine.triangles + ' (hero)', [])
  }
  if (!budgets) return { check: 'triangles', pass: true, summary: n + ' triangles (no budgets to hold it to)', findings: [] }
  const cls = budgets.find(c => largest < c.under)
  const findings = n > cls.triangles ? [{ key: 'triangles', text: n + ' triangles, over the ' + cls.triangles + ' allowed for a ' + cls.name + ' asset (largest side ' + largest.toFixed(2) + ' m)' }] : []
  return _result('triangles', findings, n + ' triangles of ' + cls.triangles + ' (' + cls.name + ')', [])
}

/* All of the above for one built shape. def: the asset as declared (its reference inside).
   A deviation in the reference that allows something no check found is itself a problem: it has gone stale.
   (What the eye check finds is allowed there, and judged stale there: EYE_KEYS in eye.js. What is allowed in one
   pose only, '<pose>: <key>', likewise by checkPoses. What the picture checks find, PICTURE_KEYS, by allowPictures.) */
const PICTURE_KEYS = /^(seeds|dark|bright|clipped): /
const CLIP_KEYS = /^clip: /                   // what a moving part cuts into, in any pose: found, and judged stale, by checkPoses
// findings of a picture check, with those the asset's reference allows marked, and stale allowances added
function allowPictures(findings, def, keys) {
  const allows = ((def && def.reference && def.reference.deviations) || []).flatMap(d => d.allows || []).filter(a => keys.test(a))
  for (const f of findings) f.allowed = allows.includes(f.key)
  for (const a of allows) if (!findings.some(f => f.key === a)) findings.push({ key: 'stale: ' + a, text: 'allowed but not found: ' + a })
  return findings.filter(f => !f.allowed)
}
function checkShape(shape, def, budgets, hero, build) {
  const ref = (def && def.reference) || {}, allows = (ref.deviations || []).flatMap(d => d.allows || [])
  const ps = pieces(shape), meet = _meetings(ps)
  const results = [checkAttached(ps, meet, allows), checkFloor(shape, def, allows), checkPoke(ps, meet, allows, shape.bounds().min[1]), checkDimensions(shape, ref, def, build), checkTriangles(shape, budgets, def, hero)]
  const used = new Set(results.flatMap(r => r.findings.filter(f => f.allowed).map(f => f.key))), inPose = a => (def.poses || []).some(p => a.startsWith(p.name + ': ')), stale = allows.filter(a => !used.has(a) && !EYE_KEYS.test(a) && !PICTURE_KEYS.test(a) && !CLIP_KEYS.test(a) && !inPose(a))
  if (stale.length) results.push({ check: 'deviations', pass: false, summary: 'the reference allows what no check finds: ' + stale.join('; '), findings: stale.map(a => ({ key: a, text: 'allowed but not found: ' + a })) })
  return results
}

/* The far version: what is drawn when the asset is too far off for its detail to show. It must be small, and fill
   the same space as the full one, so that swapping one for the other moves nothing.
   A hero asset must have one. full, far: the two shapes (far: null if the asset has none). */
function checkFar(full, far, def, hero, name = 'far') {
  const isHero = !!def && def.tier === 'hero', mine = isHero && hero && hero[def.id], findings = [], check = name + ' version'
  if (!far) return _result(check, isHero ? [{ key: 'far: none', text: 'a hero asset needs a far version: far(\'' + def.id + '\', settings => Shape)' }] : [], 'none (not needed)', [])
  const a = full.bounds(), b = far.bounds(), side = Math.max(...a.size)
  let off = 0
  for (let k = 0; k < 3; k++) off = Math.max(off, Math.abs(a.min[k] - b.min[k]), Math.abs(a.max[k] - b.max[k]))
  if (off > FAR_FIT * side) findings.push({ key: name + ': fit', text: 'its box is ' + _mm(off) + ' off the full version\'s; ' + _mm(FAR_FIT * side) + ' is allowed' })
  if (mine && mine[name] === undefined) findings.push({ key: name + ': triangles', text: 'no budget is recorded for its ' + name + ' version' })
  if (mine && far.triangles > mine[name]) findings.push({ key: name + ': triangles', text: far.triangles + ' triangles, over the ' + mine[name] + ' recorded for it' })
  if (far.triangles >= full.triangles) findings.push({ key: name + ': triangles', text: far.triangles + ' triangles: no fewer than the full version' })
  return _result(check, findings, far.triangles + ' triangles' + (mine ? ' of ' + mine[name] : '') + ', its box within ' + _mm(off) + ' of the full version\'s', [])
}

/* Poses: an asset with moving parts names the positions it must be sound in, as
     poses: [{ name: 'guns full down', set: { elevation: -90 } }]
   Each is built, and must hold together and poke through nothing. shapes: [{ name, shape }].
   rest: the asset as built. With it, each pose is also held to how the asset is built, in two ways.
   No part may be more than CLIP deeper inside another than it is there (a wheel folded into a wall). A joint is
   as deep moved as it is built; a part that clips is deeper. Depth is that of the deepest corner inside a
   closed piece: an open sheet has no inside.
   And two parts that do not pass through each other as built may not do so moved (a door swung through the
   skin beside it, a gun barrel through the frame of its window). That one holds for sheets too.
   Both are between parts that are there as built: one that only a pose has is held to nothing.
   A deviation may allow a finding in one pose, '<pose>: <key>', or a clip in every pose, 'clip: <part> + <part>'. */
function _cuts(ps, meet) {
  const cuts = new Map()
  for (const m of meet) {
    if ((!m.cut && !m.cross) || ps[m.i].part === ps[m.j].part) continue
    const key = [ps[m.i].part, ps[m.j].part].sort().join(' + '), c = cuts.get(key) || { cut: 0, at: null, cross: 0, crossAt: null }
    if (m.cut > c.cut) { c.cut = m.cut; c.at = m.at }
    if (m.cross && !c.cross) c.crossAt = m.crossAt
    c.cross += m.cross
    cuts.set(key, c)
  }
  return cuts
}
function checkPoses(shapes, def, rest) {
  const allows = ((def && def.reference && def.reference.deviations) || []).flatMap(d => d.allows || []), findings = [], everywhere = new Set()
  const restPieces = rest ? pieces(rest) : [], built = rest ? _cuts(restPieces, _meetings(restPieces)) : null, there = new Set(restPieces.map(p => p.part))
  for (const { name, shape } of shapes) {
    // a deviation may allow something in one pose only: '<pose>: <key>'
    const own = allows.filter(a => a.startsWith(name + ': ')).map(a => a.slice(name.length + 2)), here = allows.concat(own), found = new Set()
    const ps = pieces(shape), meet = _meetings(ps), clips = [], poked = checkPoke(ps, meet, here, shape.bounds().min[1])
    // what goes right through another is said once, as that
    const through = new Set(poked.findings.filter(f => f.key.startsWith('poke: ')).map(f => f.key.slice(6).split(' > ').sort().join(' + ')))
    if (built) for (const [pair, m] of _cuts(ps, meet)) {
      const was = built.get(pair) || { cut: 0, cross: 0 }, parts = pair.split(' + '), spot = p => 'at [' + p.map(v => v.toFixed(2)).join(', ') + ']'
      // a part that is only there in the pose (a lamp's beam, lit) has nothing as built to be held to
      if (through.has(pair) || !parts.every(p => there.has(p))) continue
      if (m.cut > was.cut + CLIP) clips.push({ key: 'clip: ' + pair, text: parts[0] + ' and ' + parts[1] + ' are ' + _mm(m.cut) + (m.cut >= DEEP ? ' or more' : '') + ' into each other, ' + spot(m.at) + ' (' + _mm(was.cut) + ' as built)' })
      else if (m.cross && !was.cross) clips.push({ key: 'clip: ' + pair, text: parts[0] + ' and ' + parts[1] + ' pass through each other, ' + spot(m.crossAt) + ': as built they do not' })
    }
    for (const r of [checkAttached(ps, meet, here), poked, _result('clip', clips, '', here)])
      for (const f of r.findings) { found.add(f.key); if (!f.allowed) findings.push({ key: name + ': ' + f.key, text: name + ': ' + f.text }); else if (allows.includes(f.key)) everywhere.add(f.key) }
    for (const a of own) if (!found.has(a)) findings.push({ key: 'stale: ' + name + ': ' + a, text: name + ': allowed but not found: ' + a })
  }
  for (const a of allows) if (CLIP_KEYS.test(a) && !everywhere.has(a)) findings.push({ key: 'stale: ' + a, text: 'allowed but not found in any pose: ' + a })
  return _result('poses', findings, shapes.length + ' poses (' + shapes.map(s => s.name).join(', ') + '): all hold together, nothing pokes through' + (built ? ' or clips' : ''), [])
}

/* Does a man fit? An asset that is sat in gives a pose (`sits`: see `sitter()`); this holds the pose to the figure's
   own proportions and looks for room round every limb. A limb may press SQUEEZE into what it is not meant to
   touch (clothes and flesh give); the trunk may be shorter than standing, because a curled back is. */
const SITS_FIT = 0.06         // a limb's length in the pose may be this far from the figure's
const SITS_CURL = 0.15        // and the trunk this much shorter
const SITS_SQUEEZE = 0.015
function checkSits(shape, pose, def) {
  const findings = [], rows = sitterFit(pose), mm = v => (v * 1000).toFixed(0) + ' mm', allows = ((def && def.reference && def.reference.deviations) || []).flatMap(d => d.allows || [])
  for (const r of rows) {
    const trunk = /trunk/.test(r.name), ok = r.off <= SITS_FIT && r.off >= -(trunk ? SITS_CURL : SITS_FIT)
    if (!ok) findings.push({ key: 'sits: ' + r.name, text: 'his ' + r.name + ' would have to be ' + r.length.toFixed(3) + ' m; a man of ' + pose.stature + ' m has ' + r.expected.toFixed(3) + ' m (' + (r.off > 0 ? '+' : '') + (r.off * 100).toFixed(0) + '%)' })
  }
  // room: points every 3 cm along each limb, and the nearest surface he is not meant to touch
  const touches = new Set(pose.touches || []), tris = shape.tris.filter(t => !touches.has(t.part) && !t.mark)
  const boxes = tris.map(t => _box(t.p, 0))
  let tightest = { room: Infinity }
  for (const l of sitterLimbs(pose)) {
    const n = Math.max(1, Math.ceil(v3dist(l.a, l.b) / 0.03))
    let worst = { room: Infinity }
    for (let i = 0; i <= n; i++) {
      const p = v3lerp(l.a, l.b, i / n), reach = l.radius + 0.05
      let d = reach * reach, part = null
      tris.forEach((t, k) => {
        const b = boxes[k]
        if (p[0] < b[0] - reach || p[0] > b[3] + reach || p[1] < b[1] - reach || p[1] > b[4] + reach || p[2] < b[2] - reach || p[2] > b[5] + reach) return
        const e = _d2(p, _nearOnTri(p, t.p)); if (e < d) { d = e; part = t.part }
      })
      if (part && Math.sqrt(d) - l.radius < worst.room) worst = { room: Math.sqrt(d) - l.radius, part, limb: l.name }
    }
    if (worst.room < tightest.room) tightest = worst
    if (worst.room < -SITS_SQUEEZE) findings.push({ key: 'sits: ' + l.name + ' > ' + worst.part, text: 'his ' + l.name + ' is ' + mm(-worst.room) + ' into the ' + worst.part })
  }
  const worstLimb = rows.reduce((a, r) => Math.abs(r.off) > Math.abs(a.off) ? r : a)
  return _result('sits', findings, 'a ' + pose.stature + ' m man fits: every limb within ' + (Math.max(...rows.map(r => Math.abs(r.off))) * 100).toFixed(0) + '% of his own (' + worstLimb.name + ' ' + (worstLimb.off > 0 ? '+' : '') + (worstLimb.off * 100).toFixed(0) + '%)'
    + (tightest.room < 0.05 ? ', tightest at the ' + tightest.part + ' (' + (tightest.room < 0 ? mm(-tightest.room) + ' into it' : mm(tightest.room) + ' clear') + ', ' + tightest.limb + ')' : ', 50 mm clear everywhere'), allows)
}

/* Hooks: the places an asset names for a game to hang things from. Each must be where it says: `on` a part, within
   HOOK of its surface, or `in` a part, within its box. builds: [{ name, shape, hooks }]: the asset as built and
   in every pose, since a muzzle moves with its gun. */
const HOOK = 0.03            // a hook `on` a part is within this (30 mm) of its surface
function checkHooks(builds, def) {
  const findings = [], seen = new Set(), add = (key, text) => { if (!seen.has(key)) { seen.add(key); findings.push({ key, text }) } }
  let count = 0
  for (const { name, shape, hooks } of builds) {
    const names = new Set(), by = {}
    for (const t of shape.tris) if (!t.mark) (by[t.part] = by[t.part] || []).push(t.p)
    count = Math.max(count, (hooks || []).length)
    for (const h of hooks || []) {
      const key = 'hook: ' + h.name, where = name + ': ' + h.name + ' (' + h.kind + ') '
      if (names.has(h.name)) add(key, where + 'is named twice')
      names.add(h.name)
      const part = h.on || h.in, tris = by[part]
      if (!part) { add(key, where + 'says neither what part it is on nor what part it is in'); continue }
      if (!tris) { add(key, where + 'is ' + (h.on ? 'on' : 'in') + ' "' + part + '", which is not there'); continue }
      if (h.in) {
        const b = _box(tris.flat(), HOOK)
        if (!_boxesMeet([...h.at, ...h.at], b)) add(key, where + 'is outside ' + part)
        continue
      }
      let d = Infinity
      for (const t of tris) { if (d <= HOOK * HOOK) break; d = Math.min(d, _d2(h.at, _nearOnTri(h.at, t))) }
      if (d > HOOK * HOOK) add(key, where + 'is ' + _mm(Math.sqrt(d)) + ' off ' + part)
    }
  }
  return _result('hooks', findings, count + ' hooks, each on its part' + (builds.length > 1 ? ' in every pose' : ''), [])
}

/* Moves: how each moving part moves, as a game that turns the parts itself is told (see `moves` in registry.js).
   The asset is built at both ends of each setting (and a quarter of the way, if the ends are a full turn apart); every corner
   of the parts a move names, and of the parts of every move it carries, must then be where turning it from its
   place as built puts it (within MOVE), and no other part may have moved at all. A move that is carried by
   another is tried with both at the end of their travel too: its own turn first, then the one that carries it.
   Every setting but the seed must be accounted for: a move, one of `rebuilt`, or given in `set`.
   build: settings => { shape, moves, drop }. settings: the asset's settings as the registry lists them.
   coarser: the asset is tried from settings that build it of fewer parts (a version baked for a game, by `set`):
   a part a move names that is not built there is passed over. */
const MOVE = 0.001           // a turned part's corners are within this (1 mm) of the same part built in place
function checkMoves(build, def, settings, coarser = false) {
  const spec = def.moves, set = spec.set || {}, findings = [], add = (key, text) => { if (!findings.some(f => f.key === key)) findings.push({ key, text }) }
  const first = build(set), moves = first.moves || [], byName = Object.fromEntries(moves.map(m => [m.name, m]))
  // every build is compared where the first one stands: an asset that rests on the floor is stood on it anew each time
  const partsOf = b => { const by = {}, rise = (first.drop || 0) - (b.drop || 0); for (const t of b.shape.tris) if (!t.mark) (by[t.part] = by[t.part] || []).push(rise ? t.p.map(p => [p[0], p[1] + rise, p[2]]) : t.p); return by }
  const rest = partsOf(first), info = name => settings.find(x => x.name === name), from = name => name in set ? set[name] : info(name).default
  const degrees = (m, value) => (m.per === undefined ? 1 : m.per) * (value - from(m.setting))
  // the move that carries a move, and the one that carries that
  const chain = m => { const list = [m]; while (list[list.length - 1].after && byName[list[list.length - 1].after] && list.length < 8) list.push(byName[list[list.length - 1].after]); return list }
  // a move turns its own parts and the parts of everything it carries
  const carried = m => [...new Set(moves.filter(o => chain(o).includes(m)).flatMap(o => o.parts))]
  const off = (a, b, turn) => {
    if (!a && coarser) return null
    if (!a || !b) return 'is not there'
    if (a.length !== b.length) return 'is built of other triangles'
    let worst = 0
    for (let i = 0; i < a.length; i++) for (let k = 0; k < 3; k++) worst = Math.max(worst, _d2(turn(a[i][k]), b[i][k]))
    return worst > MOVE * MOVE ? 'is ' + _mm(Math.sqrt(worst)) + ' from where the asset builds it' : null
  }
  const bySetting = {}
  for (const m of moves) {
    if (m.after && !byName[m.after]) add('move: ' + m.name, m.name + ' is carried by "' + m.after + '", which is no move')
    if (!info(m.setting) || info(m.setting).kind !== 'number') { add('move: ' + m.name, m.name + ': "' + m.setting + '" is not a number setting of the asset'); continue }
    (bySetting[m.setting] = bySetting[m.setting] || []).push(m)
  }
  for (const [setting, list] of Object.entries(bySetting)) {
    const s = info(setting), values = [s.min, s.max, ...(s.max - s.min >= 360 ? [s.min + (s.max - s.min) / 4] : [])].filter(v => v !== from(setting))
    for (const value of values) {
      const now = partsOf(build(Object.assign({}, set, { [setting]: value }))), moved = new Set()
      for (const m of list) for (const part of carried(m)) {
        moved.add(part)
        const wrong = off(rest[part], now[part], p => v3about(p, m.pivot, m.axis, degrees(m, value)))
        if (wrong) add('move: ' + m.name, m.name + ': with ' + setting + ' at ' + value + ', ' + part + ' turned ' + degrees(m, value).toFixed(1) + ' degrees about its pivot ' + wrong)
      }
      // everything else stays where it was
      for (const part of Object.keys(rest)) if (!moved.has(part) && off(rest[part], now[part], p => p)) add('move: ' + setting + ' > ' + part, setting + ' at ' + value + ' also changes ' + part + ', which no move of it names')
    }
  }
  // a move with the ones that carry it, all at the far end of their travel
  for (const m of moves) {
    const links = chain(m)
    if (links.length < 2 || links.some(l => !bySetting[l.setting]) || new Set(links.map(l => l.setting)).size < links.length) continue
    const far = l => { const s = info(l.setting); return s.max !== from(l.setting) ? s.max : s.min }
    const now = partsOf(build(Object.assign({}, set, Object.fromEntries(links.map(l => [l.setting, far(l)])))))
    for (const part of m.parts) {
      const wrong = off(rest[part], now[part], p => links.reduce((q, l) => v3about(q, l.pivot, l.axis, degrees(l, far(l))), p))
      if (wrong) add('move: ' + m.name + ' + ' + m.after, m.name + ', carried by ' + links.slice(1).map(l => l.name).join(' and ') + ': with all at the end of their travel, ' + part + ' ' + wrong)
    }
  }
  // every setting is a move, or is said to be rebuilt, or is given
  const rebuilt = spec.rebuilt || []
  for (const s of settings) {
    if (s.name === 'seed' || s.name in set) continue
    if (!bySetting[s.name] && !rebuilt.includes(s.name)) add('move: ' + s.name, 'the setting "' + s.name + '" is neither a move nor named as rebuilt')
    if (bySetting[s.name] && rebuilt.includes(s.name)) add('move: ' + s.name, 'the setting "' + s.name + '" is a move and is named as rebuilt too')
  }
  return _result('moves', findings, moves.length + ' moves: each turns its parts to where the asset builds them', [])
}

// The two checks above for an asset, if they apply to it. build: (settings, { far }) => { shape }.
function checkVersions(build, def, hero, settings) {
  const out = []
  if (def.far || def.tier === 'hero') out.push(checkFar(build({}).shape, def.far ? build({}, { far: true }).shape : null, def, hero))
  // a version between the two, for an asset seen at every distance: the `mid` choice of a setting named `detail`
  const detail = def.settings && def.settings.detail
  if (detail && detail.options && 'mid' in detail.options) out.push(checkFar(build({}).shape, build({ detail: 'mid' }).shape, def, hero, 'mid'))
  const rest = def.poses || def.hooks ? build({}) : null, posed = (def.poses || []).map(p => Object.assign({ name: p.name }, build(p.set)))
  if (def.poses) out.push(checkPoses(posed, def, rest.shape))
  if (def.hooks) out.push(checkHooks([Object.assign({ name: 'as built' }, rest), ...posed], def))
  if (def.moves) out.push(checkMoves(build, def, settings || []))
  return out
}
