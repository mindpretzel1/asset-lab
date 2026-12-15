// A Shape is a list of triangles in metres: y is up, the floor is y = 0, the front of an asset faces +z.
// Every triangle keeps its three points, a colour at each point, a material name, the part it belongs to and a
// smoothing group (triangles of one group share soft normals where they meet). Shapes are never changed in place:
// every step returns a new Shape, so one building step is one line.

// '#d8d4c4' -> linear [r, g, b], the form all kit colours take
function colour(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(c => Math.pow(c, 2.2))
}
// a darker (factor < 1) or lighter tone of a colour
function tone(c, factor) { return [c[0] * factor, c[1] * factor, c[2] * factor] }
function blend(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)] }

let _smoothNext = 1
function _smoothGroup() { return _smoothNext++ }

function _triNormal(p) { return v3norm(v3cross(v3sub(p[1], p[0]), v3sub(p[2], p[0]))) }
function _triArea(p) { return v3len(v3cross(v3sub(p[1], p[0]), v3sub(p[2], p[0]))) / 2 }
function _triCentre(p) { return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3, (p[0][2] + p[1][2] + p[2][2]) / 3] }
// a key for a point, so that two points at one place are known to be one (0.01 mm grid)
function _key(p) { return Math.round(p[0] * 1e5) + ',' + Math.round(p[1] * 1e5) + ',' + Math.round(p[2] * 1e5) }

class Shape {
  constructor(tris) { this.tris = tris || [] }

  // ---- placing ----
  // f moves a point; g, if given, turns a normal the same way (marks carry their own normals)
  _moved(f, g, flip) {
    return new Shape(this.tris.map(t => {
      const p = t.p.map(f), n = t.n && g ? t.n.map(g) : undefined
      return Object.assign({}, t, { p, n }, flip ? { p: [p[0], p[2], p[1]], c: [t.c[0], t.c[2], t.c[1]], n: n && [n[0], n[2], n[1]] } : {})
    }))
  }
  move(by) { return this._moved(p => v3add(p, by), n => n) }
  // degrees about x, then y, then z; about a point if one is given
  turn(deg, about) { return this._moved(p => v3turn(p, deg, about || [0, 0, 0]), n => v3turn(n, deg, [0, 0, 0])) }
  // degrees about a hinge line, from one point of it to another: a rudder on a raked post, an aileron on a swept wing
  turnAbout(from, to, degrees) { const axis = v3sub(to, from); return this._moved(p => v3about(p, from, axis, degrees), n => v3about(n, [0, 0, 0], axis, degrees)) }
  scale(s, about) {
    const k = typeof s === 'number' ? [s, s, s] : s, o = about || [0, 0, 0]
    return this._moved(p => [o[0] + (p[0] - o[0]) * k[0], o[1] + (p[1] - o[1]) * k[1], o[2] + (p[2] - o[2]) * k[2]], typeof s === 'number' ? n => n : null)
  }
  // the same shape on the other side of the plane x = 0 (or y, or z)
  mirror(axis) { const i = 'xyz'.indexOf(axis), f = p => p.map((v, k) => k === i ? -v : v); return this._moved(f, f, true) }
  // set down so that the lowest point is on the floor
  settle() { const b = this.bounds(); return b ? this.move([0, -b.min[1], 0]) : this }

  // ---- naming and colour ----
  named(part) { return new Shape(this.tris.map(t => Object.assign({}, t, { part }))) }
  only(part) { return new Shape(this.tris.filter(t => t.part === part)) }
  // colour the triangles whose middle lies between `from` and `to` along an axis (default y), or that `where` picks
  paint({ colour, material, from = -Infinity, to = Infinity, axis = 'y', where }) {
    const i = 'xyz'.indexOf(axis)
    return new Shape(this.tris.map(t => {
      const m = _triCentre(t.p)
      if (t.mark || m[i] < from || m[i] > to || (where && !where(m, t))) return t
      return Object.assign({}, t, colour ? { c: [colour, colour, colour] } : {}, material ? { mat: material } : {})
    }))
  }
  // a new colour for every point: f(colour, point, triangle) -> colour
  recolour(f) { return new Shape(this.tris.map(t => t.mark && !f.marks ? t : Object.assign({}, t, { c: t.c.map((c, k) => f(c, t.p[k], t)) }))) }

  // ---- measuring (marks painted on the surface are left out) ----
  bounds() {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity]
    let n = 0
    for (const t of this.tris) {
      if (t.mark) continue
      n++
      for (const p of t.p) for (let k = 0; k < 3; k++) { if (p[k] < min[k]) min[k] = p[k]; if (p[k] > max[k]) max[k] = p[k] }
    }
    return n ? { min, max, size: v3sub(max, min), centre: v3mid(min, max) } : null
  }
  get triangles() { return this.tris.length }
  parts() { const seen = []; for (const t of this.tris) if (!seen.includes(t.part)) seen.push(t.part); return seen }
}

// several shapes as one, so that the steps after it (dents, rust, grime) run over the joins. Empty values are skipped.
function join(...shapes) {
  const tris = []
  for (const s of shapes.flat(3)) if (s) for (const t of s.tris) tris.push(t)
  return new Shape(tris)
}

// soft normals: at each point, the normals of the triangles of one smoothing group that meet there, each weighted
// by its area, so a big flat face stays flat and a narrow bevel beside it carries the turn (what makes an edge catch light)
function shapeNormals(shape) {
  const sum = new Map(), face = shape.tris.map(t => { const n = v3cross(v3sub(t.p[1], t.p[0]), v3sub(t.p[2], t.p[0])); return n })
  shape.tris.forEach((t, i) => {
    for (const p of t.p) { const k = t.smooth + ':' + _key(p), s = sum.get(k); if (s) { s[0] += face[i][0]; s[1] += face[i][1]; s[2] += face[i][2] } else sum.set(k, face[i].slice()) }
  })
  return shape.tris.map((t, i) => t.n || t.p.map(p => { const s = sum.get(t.smooth + ':' + _key(p)); return v3len(s) > 1e-12 ? v3norm(s) : v3norm(face[i]) }))
}
