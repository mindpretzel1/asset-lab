// Bending shapes out of true: nothing real is perfectly straight. These run over a whole joined shape at once,
// so a dent or a warp crosses from one part to the next as it would on the real thing.
// Each moves points only as a function of where they are, so faces that met before still meet afterwards.

// Cut triangles until no edge is longer than maxEdge, so that dents, warps and grime have points to work on.
Shape.prototype.refine = function (maxEdge) {
  let tris = this.tris
  for (let pass = 0; pass < 8; pass++) {
    const next = []
    let changed = false
    for (const t of tris) {
      const long = [0, 1, 2].map(k => !t.mark && v3dist(t.p[k], t.p[(k + 1) % 3]) > maxEdge), n = long.filter(Boolean).length
      if (!n) { next.push(t); continue }
      changed = true
      // turn the corners round so that the pattern below fits: edge 0-1 is long; with two long edges, 0-1 and 1-2
      const r = n === 3 ? 0 : n === 1 ? long.indexOf(true) : long.indexOf(false) === 2 ? 0 : long.indexOf(false) === 0 ? 1 : 2
      const P = [0, 1, 2].map(k => t.p[(k + r) % 3]), C = [0, 1, 2].map(k => t.c[(k + r) % 3])
      const mp = (a, b) => v3mid(P[a], P[b]), mc = (a, b) => v3mid(C[a], C[b])
      const add = (p, c) => next.push(Object.assign({}, t, { p, c, n: undefined }))
      if (n === 1) { add([P[0], mp(0, 1), P[2]], [C[0], mc(0, 1), C[2]]); add([mp(0, 1), P[1], P[2]], [mc(0, 1), C[1], C[2]]) }
      else if (n === 2) {
        add([mp(0, 1), P[1], mp(1, 2)], [mc(0, 1), C[1], mc(1, 2)])
        add([P[0], mp(0, 1), mp(1, 2)], [C[0], mc(0, 1), mc(1, 2)]); add([P[0], mp(1, 2), P[2]], [C[0], mc(1, 2), C[2]])
      } else {
        add([P[0], mp(0, 1), mp(2, 0)], [C[0], mc(0, 1), mc(2, 0)]); add([mp(0, 1), P[1], mp(1, 2)], [mc(0, 1), C[1], mc(1, 2)])
        add([mp(2, 0), mp(1, 2), P[2]], [mc(2, 0), mc(1, 2), C[2]]); add([mp(0, 1), mp(1, 2), mp(2, 0)], [mc(0, 1), mc(1, 2), mc(2, 0)])
      }
    }
    tris = next
    if (!changed) break
  }
  return new Shape(tris)
}

// places on the surface, chosen by area: [{ at, normal, tri }]. part, from and to (heights) narrow the choice.
function _sites(shape, count, rng, { part, from = -Infinity, to = Infinity } = {}) {
  const pool = shape.tris.filter(t => { if (t.mark || (part && t.part !== part)) return false; const y = _triCentre(t.p)[1]; return y >= from && y <= to })
  const areas = pool.map(t => _triArea(t.p)), total = areas.reduce((a, b) => a + b, 0), out = []
  for (let k = 0; k < count && total > 0; k++) {
    let x = rng() * total, i = 0
    while (i < pool.length - 1 && x > areas[i]) x -= areas[i++]
    let u = rng(), v = rng()
    if (u + v > 1) { u = 1 - u; v = 1 - v }
    const t = pool[i]
    out.push({ at: v3add(v3add(v3scale(t.p[0], 1 - u - v), v3scale(t.p[1], u)), v3scale(t.p[2], v)), normal: _triNormal(t.p), tri: t })
  }
  return out
}

// Knocks: `count` dents pushed in, each about `size` across and up to `depth` deep.
// part, from and to (heights) say where they may fall. Refine first if the faces are big.
Shape.prototype.dent = function ({ count = 1, depth = 0.01, size = 0.08, seed = 1, part, from, to }) {
  const rng = seeded(seed)
  const dents = _sites(this, count, rng, { part, from, to }).map(s => ({ at: s.at, push: v3scale(s.normal, -depth * rng.between(0.5, 1)), size: size * rng.between(0.7, 1.3) }))
  return this._moved(p => {
    let q = p
    for (const d of dents) {
      const t = v3dist(p, d.at) / d.size
      if (t < 1) q = v3mad(q, d.push, (1 - t * t) * (1 - t * t))
    }
    return q
  })
}

// A slow wander of every point by up to `amount` metres, with features about `scale` metres across:
// boards that are not quite flat, a drum that is not quite round.
Shape.prototype.warp = function ({ amount = 0.002, scale = 0.2, seed = 1 }) {
  return this._moved(p => {
    const q = v3scale(p, 1 / scale)
    return [p[0] + amount * (noise3(q, seed) * 2 - 1), p[1] + amount * (noise3(q, seed + 101) * 2 - 1), p[2] + amount * (noise3(q, seed + 202) * 2 - 1)]
  })
}

// Cut off everything below a height and close the cut with a flat face: a leg's foot cut level with the floor.
// The cut must be through one simple outline (one leg, one post), so trim each before joining them.
Shape.prototype.trim = function ({ below }) {
  const keep = [], rim = []
  let like = null
  for (const t of this.tris) {
    const up = t.p.map(p => p[1] >= below), n = up.filter(Boolean).length
    if (n === 3) { keep.push(t); continue }
    if (n === 0) continue
    // turn the corners round so that the odd one out comes first; the order round the triangle stays the same
    const lone = n === 1 ? up.indexOf(true) : up.indexOf(false), P = k => t.p[(lone + k) % 3], C = k => t.c[(lone + k) % 3]
    const f1 = (below - P(0)[1]) / (P(1)[1] - P(0)[1]), f2 = (below - P(0)[1]) / (P(2)[1] - P(0)[1])
    const p1 = v3lerp(P(0), P(1), f1), c1 = v3lerp(C(0), C(1), f1), p2 = v3lerp(P(0), P(2), f2), c2 = v3lerp(C(0), C(2), f2)
    const add = (p, c) => keep.push(Object.assign({}, t, { p, c, n: undefined }))
    if (n === 1) add([P(0), p1, p2], [C(0), c1, c2])
    else { add([p1, P(1), P(2)], [c1, C(1), C(2)]); add([p1, P(2), p2], [c1, C(2), c2]) }
    rim.push([p1, p2, c1]); like = like || t
  }
  if (rim.length) {
    // the new face: a fan about the middle of the cut, looking down
    const mid = v3scale(rim.reduce((s, e) => v3add(s, v3add(e[0], e[1])), [0, 0, 0]), 1 / (2 * rim.length)), smooth = _smoothGroup()
    for (const [a, b, c] of rim) {
      const down = v3cross(v3sub(a, mid), v3sub(b, mid))[1] < 0
      keep.push(Object.assign({}, like, { p: down ? [mid, a, b] : [mid, b, a], c: [c, c, c], smooth, n: undefined, mark: false }))
    }
  }
  return new Shape(keep)
}
