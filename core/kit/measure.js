// Measuring a shape, in metres. Used by assets while building and by the checks afterwards.
// what: 'height', 'width' (along x), 'depth' (along z), 'diameter' (the larger of width and depth),
// 'top' and 'bottom' (heights above the floor), 'triangles'. part: measure only that part.
function measure(shape, what, part) {
  const s = part ? shape.only(part) : shape
  if (what === 'triangles') return s.triangles
  const b = s.bounds()
  if (!b) throw new Error('measure: nothing to measure' + (part ? ' in part "' + part + '"' : ''))
  const answers = { height: b.size[1], width: b.size[0], depth: b.size[2], diameter: Math.max(b.size[0], b.size[2]), top: b.max[1], bottom: b.min[1] }
  if (!(what in answers)) throw new Error('measure: unknown measurement "' + what + '" (use ' + Object.keys(answers).join(', ') + ', triangles)')
  return answers[what]
}

// ---- small geometry shared by the skin painter and the checks ----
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
function _box(points, grow = 0) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (const p of points) for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k] }
  return [lo[0] - grow, lo[1] - grow, lo[2] - grow, hi[0] + grow, hi[1] + grow, hi[2] + grow]
}
// which piece each triangle belongs to. -> [piece number]
// By default triangles joined by shared corners are one piece (what the checks mean by a piece). `byEdges` asks
// for more: only triangles that share a whole edge. Two boards that touch at a corner are then two pieces.
function _pieceIds(tris, byEdges) {
  const parent = tris.map((t, i) => i), seen = new Map(), find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i] } return i }
  const meet = (k, i) => { const j = seen.get(k); if (j === undefined) seen.set(k, i); else parent[find(i)] = find(j) }
  tris.forEach((t, i) => {
    const keys = t.p.map(_key)
    if (byEdges) for (let k = 0; k < 3; k++) { const a = keys[k], b = keys[(k + 1) % 3]; meet(a < b ? a + '|' + b : b + '|' + a, i) }
    else for (const k of keys) meet(k, i)
  })
  const number = new Map()
  return tris.map((t, i) => { const r = find(i); if (!number.has(r)) number.set(r, number.size); return number.get(r) })
}

/* What is seen from a point: a small picture that says, for each line of sight, which triangle is nearest.
   from: { at, ahead }. lens: { tanY (half the picture's height at a distance of 1), aspect (width over height),
   near (nothing nearer than this is drawn) }. skip: t => true leaves a triangle out (glass, to see what is behind).
   -> { width, height, tri: the index into shape.tris for every point of the picture (-1: nothing there),
        depth: how far ahead it is, in metres } */
function seenFrom(shape, from, lens, { width = 480, skip } = {}) {
  const W = width, H = Math.round(W / lens.aspect), tri = new Int32Array(W * H).fill(-1), depth = new Float32Array(W * H).fill(Infinity)
  const ahead = v3norm(from.ahead), right = v3norm(v3cross(Math.abs(ahead[1]) > 0.99 ? [0, 0, -1] : [0, 1, 0], ahead)), up = v3cross(ahead, right)
  const near = lens.near, kx = W / 2 / (lens.tanY * lens.aspect), ky = H / 2 / lens.tanY
  const edge = (a, b, x, y) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])
  // one flat triangle of the picture; each corner is [x, y, 1 / depth]
  const fill = (a, b, c, i) => {
    const area = edge(a, b, c[0], c[1])
    if (Math.abs(area) < 1e-12) return
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])))
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const wa = edge(b, c, x + 0.5, y + 0.5) / area, wb = edge(c, a, x + 0.5, y + 0.5) / area, wc = 1 - wa - wb
      if (wa < -1e-7 || wb < -1e-7 || wc < -1e-7) continue          // a hair generous: no cracks where two triangles meet
      const d = 1 / (wa * a[2] + wb * b[2] + wc * c[2]), k = y * W + x
      if (d < depth[k]) { depth[k] = d; tri[k] = i }
    }
  }
  shape.tris.forEach((t, i) => {
    if (t.mark || (skip && skip(t))) return
    // the corners as the eye has them: to its right, above it, ahead of it
    let poly = t.p.map(p => { const d = v3sub(p, from.at); return [v3dot(d, right), v3dot(d, up), v3dot(d, ahead)] })
    if (poly.every(p => p[2] < near)) return
    if (poly.some(p => p[2] < near)) {
      // the near plane cuts it: keep what is beyond
      const kept = []
      poly.forEach((a, k) => {
        const b = poly[(k + 1) % poly.length]
        if (a[2] >= near) kept.push(a)
        if ((a[2] >= near) !== (b[2] >= near)) { const s = (near - a[2]) / (b[2] - a[2]); kept.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, near]) }
      })
      poly = kept
    }
    const pts = poly.map(p => [W / 2 + p[0] / p[2] * kx, H / 2 - p[1] / p[2] * ky, 1 / p[2]])
    for (let k = 1; k + 1 < pts.length; k++) fill(pts[0], pts[k], pts[k + 1], i)
  })
  return { width: W, height: H, tri, depth }
}
