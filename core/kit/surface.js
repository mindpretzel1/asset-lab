// Wear on the surface: what people notice. Two kinds.
// Washes (grime, rust) shift the colour at every point, so they are soft and only as fine as the triangles.
// Marks (chips, patches) are small crisp shapes laid on the surface like transfers; they follow whatever is under
// them, cost a few triangles each, and belong last, after the shape has been bent.

const _DIRT = colour('#2a2520')
const _RUST = colour('#5c3219')
const _RUST_DARK = colour('#2e1a10')

// Dirt. from: 'below' (splashed up from the floor, fading out by `height`), 'above' (dust settled on top faces)
// or 'all'. amount 0..1.
Shape.prototype.grime = function ({ amount = 0.5, colour = _DIRT, from = 'below', height, scale = 0.12, seed = 1 }) {
  const b = this.bounds(), h = height || b.size[1] * 0.4
  return this.recolour((c, p, t) => {
    const where = from === 'below' ? 1 - smooth01(0, h, p[1] - b.min[1]) : from === 'above' ? Math.max(0, _triNormal(t.p)[1]) : 1
    return blend(c, colour, clamp01(amount * where * (0.3 + 0.9 * cloud3(v3scale(p, 1 / scale), seed))))
  })
}

// Rust in soft patches about `scale` across. low: how much more of it gathers near the floor (0..1), below `height`.
Shape.prototype.rust = function ({ amount = 0.3, scale = 0.15, low = 0.5, height, seed = 1, colour = _RUST }) {
  const b = this.bounds(), h = height || b.size[1] * 0.3, edge = 1 - amount * 0.75
  return this.recolour((c, p) => {
    const q = v3scale(p, 1 / scale), field = cloud3(q, seed) + low * 0.4 * (1 - smooth01(0, h, p[1] - b.min[1]))
    const k = smooth01(edge, edge + 0.12, field)
    return k > 0 ? blend(c, blend(colour, _RUST_DARK, noise3(v3scale(q, 5), seed + 9)), k * 0.92) : c
  })
}

// each point's colour a little lighter or darker in slow patches: paint that has faded unevenly, wood that is not one tone
Shape.prototype.mottle = function ({ amount = 0.15, scale = 0.2, seed = 1 }) {
  return this.recolour((c, p) => tone(c, 1 + amount * (cloud3(v3scale(p, 1 / scale), seed) * 2 - 1)))
}

// the outline of a mark: a rough convex shape of radius r, as [u, v] points going round
function _markOutline(r, rng) {
  const n = 7, pts = []
  for (let k = 0; k < n; k++) { const a = (k + rng.between(-0.3, 0.3)) / n * TAU, d = r * rng.between(0.55, 1); pts.push([Math.cos(a) * d, Math.sin(a) * d]) }
  // keep only the corners that bulge outward, so the outline is convex and can be used to cut with
  const hull = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n]
    if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 0) hull.push(b)
  }
  return hull.length >= 3 ? hull : pts
}

// the part of a polygon on the inner side of a plane (point o, normal n pointing out)
function _clip(poly, o, n) {
  const out = []
  for (let i = 0; i < poly.length; i++) {
    const A = poly[i], B = poly[(i + 1) % poly.length], da = v3dot(v3sub(A.p, o), n), db = v3dot(v3sub(B.p, o), n)
    if (da <= 0) out.push(A)
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push({ p: v3lerp(A.p, B.p, t), n: v3lerp(A.n, B.n, t) }) }
  }
  return out
}

// edges where the surface turns sharply (or stops): where paint chips first
function _sharpEdges(shape) {
  const edges = new Map()
  shape.tris.forEach(t => {
    if (t.mark) return
    const n = _triNormal(t.p)
    for (let k = 0; k < 3; k++) {
      const a = t.p[k], b = t.p[(k + 1) % 3], ka = _key(a), kb = _key(b), key = ka < kb ? ka + '|' + kb : kb + '|' + ka
      const e = edges.get(key)
      if (e) e.n.push(n); else edges.set(key, { a, b, n: [n], tri: t })
    }
  })
  return [...edges.values()].filter(e => e.n.length === 1 || v3dot(e.n[0], e.n[1]) < Math.cos(28 * DEG))
}

// Marks: `count` small crisp patches of `colour`, each about `size` across (a number, or [smallest, largest]).
// on: 'edges' (chipped paint: they sit on sharp edges) or 'faces' (stains, rust blooms, scuffs).
// part, from and to (heights) say where. core: a darker middle, as { colour, share }. Put marks last.
Shape.prototype.marks = function ({ count = 6, size = 0.006, colour = _RUST_DARK, on = 'faces', part, from = -Infinity, to = Infinity, core, material, seed = 1 }) {
  const rng = seeded(seed), lo = Array.isArray(size) ? size[0] : size * 0.6, hi = Array.isArray(size) ? size[1] : size * 1.4
  const base = this.tris.filter(t => !t.mark), normals = shapeNormals(new Shape(base))
  let sites
  if (on === 'edges') {
    const pool = _sharpEdges(this).filter(e => { const y = (e.a[1] + e.b[1]) / 2; return y >= from && y <= to && (!part || e.tri.part === part) })
    const lens = pool.map(e => v3dist(e.a, e.b)), total = lens.reduce((a, b) => a + b, 0)
    sites = []
    for (let k = 0; k < count && total > 0; k++) {
      let x = rng() * total, i = 0
      while (i < pool.length - 1 && x > lens[i]) x -= lens[i++]
      const e = pool[i]
      sites.push({ at: v3lerp(e.a, e.b, rng()), normal: v3norm(e.n.reduce(v3add)) })
    }
  } else sites = _sites(this, count, rng, { part, from, to })
  const out = this.tris.slice()
  const lay = (site, r, col, lift) => {
    const U = v3perp(site.normal), V = v3cross(site.normal, U), outline = _markOutline(r, rng)
    base.forEach((t, i) => {
      const fn = _triNormal(t.p), m = _triCentre(t.p)
      if (v3dot(fn, site.normal) < 0.25 || v3dist(m, site.at) > r + v3dist(m, t.p[0]) + 1e-6 || Math.abs(v3dot(v3sub(m, site.at), site.normal)) > r * 1.5) return
      let poly = t.p.map((p, k) => ({ p, n: normals[i][k] }))
      for (let k = 0; k < outline.length && poly.length; k++) {
        const a = outline[k], b = outline[(k + 1) % outline.length]
        const o = v3mad(v3mad(site.at, U, a[0]), V, a[1]), along = v3sub(v3mad(v3mad(site.at, U, b[0]), V, b[1]), o)
        poly = _clip(poly, o, v3cross(along, site.normal))
      }
      for (let k = 1; k < poly.length - 1; k++) {
        const q = [poly[0], poly[k], poly[k + 1]]
        if (_triArea(q.map(v => v.p)) < 1e-10) continue
        out.push({ p: q.map(v => v3mad(v.p, fn, lift)), c: [col, col, col], n: q.map(v => v3norm(v.n)), mat: material || t.mat, part: t.part, smooth: 0, mark: true })
      }
    })
  }
  for (const site of sites) {
    const r = rng.between(lo, hi) / 2, col = tone(colour, rng.between(0.8, 1.2))
    lay(site, r, col, 0.0004)
    if (core) lay(site, r * (core.share || 0.5), core.colour, 0.0008)
  }
  return new Shape(out)
}
