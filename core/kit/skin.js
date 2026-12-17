// The skin: one painted sheet per asset, the way the game paints its aircraft. The shape is unwrapped onto the
// sheet, then every point of the sheet is painted from where it lies on the model: its material first, then wear.
// Wear is driven by the shape, read here once for every point:
//   edge    how far to the nearest outward edge or corner that is out in the open (where paint chips and hands polish)
//   crease  how far to the nearest inward corner, or to another piece (where dirt and rust gather)
//   gap     how far to another piece (a joint is dark: no light gets in)
//   above   how far below the nearest edge or seam straight above it (where drips and streaks run down)
//   up      how much the surface faces up (where dust settles), and its height above the floor
//   shade   how shut in the point is: in a crevice, under or behind another part (where little light gets in). Only
//           worked out when a layer asks for it (`needs: 'shade'`): see _shadeField().
//   dot     how many metres of the model one point of the sheet covers there. A line thinner than that cannot be
//           painted as itself: a layer paints it by how much of the point it covers, or it comes out in dashes.
// A point is more than a colour. A material and a layer also say how it takes the light, and paintSkin() keeps
// that on a second sheet in the same layout (skin.surface):
//   rough   0 a mirror .. 1 chalk
//   metal   0 paint, wood, rubber, dirt .. 1 bare metal
//   high    how far it stands out of the surface, in millimetres (a rivet head +0.6, a joint between sheets -0.3).
//           Kept as slopes: only the way the surface leans shows in the light, not how high it is.
// The materials and the kinds of wear themselves are in materials.js.

const SKIN_SIZE = 1024       // the sheet is this many points square
const EDGE_REACH = 0.03      // edges further off than this (m) do not matter to a point
const CREASE_REACH = 0.03
const STREAK_REACH = 0.35    // a streak runs at most this far down
const CONTACT = 0.005        // this close (m) to another piece a point is in that piece's shadow
const CONTACT_SHADE = 0.25   // how dark the shadow is right at the joint (1 is none)
const SHELTER = 0.0065       // an outward edge this close (m) to another piece is a seam: nothing can knock it, dirt can reach it

// a grid of boxes in space: things are put in every box they reach, so asking for a point is one look-up
function _grid(cell) {
  const boxes = new Map(), k = v => Math.floor(v / cell) + 512
  return {
    add(lo, hi, item) {
      for (let x = k(lo[0]); x <= k(hi[0]); x++) for (let y = k(lo[1]); y <= k(hi[1]); y++) for (let z = k(lo[2]); z <= k(hi[2]); z++) {
        const key = (x * 1024 + y) * 1024 + z, list = boxes.get(key)
        if (list) list.push(item); else boxes.set(key, [item])
      }
    },
    at(x, y, z) { return boxes.get((k(x) * 1024 + k(y)) * 1024 + k(z)) },
    // everything put in any box that the box lo..hi touches, each once
    around(lo, hi) {
      const found = new Set()
      for (let x = k(lo[0]); x <= k(hi[0]); x++) for (let y = k(lo[1]); y <= k(hi[1]); y++) for (let z = k(lo[2]); z <= k(hi[2]); z++) { const list = boxes.get((x * 1024 + y) * 1024 + z); if (list) for (const item of list) found.add(item) }
      return [...found]
    },
  }
}

// The edges that matter to wear: sharp ones, and gentle ones that turn tightly (a bevel, a thin rod).
// -> { convex: [[a, b, triangle]], concave: [[a, b, triangle]] }
function _features(tris) {
  const edges = new Map()
  tris.forEach((t, i) => { for (let k = 0; k < 3; k++) { const a = _key(t.p[k]), b = _key(t.p[(k + 1) % 3]), key = a < b ? a + '|' + b : b + '|' + a, e = edges.get(key); if (e) e.push(i, k); else edges.set(key, [i, k]) } })
  const convex = [], concave = []
  for (const e of edges.values()) {
    const A = tris[e[0]], a = A.p[e[1]], b = A.p[(e[1] + 1) % 3]
    if (e.length < 4) { convex.push([a, b, e[0]]); continue }                  // the rim of an open sheet
    const B = tris[e[2]], n1 = _triNormal(A.p), n2 = _triNormal(B.p), turn = Math.acos(Math.max(-1, Math.min(1, v3dot(n1, n2))))
    if (turn < 15 * DEG) continue
    const len = v3dist(a, b) || 1e-9, across = Math.min(2 * _triArea(A.p) / len, 2 * _triArea(B.p) / len)
    if (turn < 60 * DEG && turn / across < 60) continue                  // a gentle turn over a broad face: a curve, not an edge
    ;(v3dot(n1, v3sub(_triCentre(B.p), _triCentre(A.p))) < 0 ? convex : concave).push([a, b, e[0]])
  }
  return { convex, concave }
}

// Unwrap: every piece is cut into patches that face much the same way (one of six), each laid flat on the sheet.
// -> { charts: [{ tris: [index], u, v (which axes run across and down), x, y (place on the sheet, points) }], scale (points per metre) }
// fine: for each triangle, how finely it is to be painted (1 in full; less where nobody will see it)
function _unwrap(tris, piece, size, fine) {
  const facing = tris.map(t => { const n = _triNormal(t.p), a = [Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])], k = a[0] >= a[1] && a[0] >= a[2] ? 0 : a[1] >= a[2] ? 1 : 2; return k * 2 + (n[k] < 0 ? 1 : 0) })
  const parent = tris.map((t, i) => i), find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i] } return i }
  const edges = new Map()
  tris.forEach((t, i) => { for (let k = 0; k < 3; k++) { const a = _key(t.p[k]), b = _key(t.p[(k + 1) % 3]), key = piece[i] + ':' + facing[i] + ':' + (a < b ? a + '|' + b : b + '|' + a), j = edges.get(key); if (j === undefined) edges.set(key, i); else parent[find(i)] = find(j) } })
  const groups = new Map()
  tris.forEach((t, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i) })
  const charts = [...groups.values()].map(list => {
    const axis = facing[list[0]] >> 1, u = axis === 0 ? 2 : 0, v = axis === 1 ? 2 : 1
    let u0 = Infinity, v0 = Infinity, u1 = -Infinity, v1 = -Infinity
    for (const i of list) for (const p of tris[i].p) { u0 = Math.min(u0, p[u]); u1 = Math.max(u1, p[u]); v0 = Math.min(v0, p[v]); v1 = Math.max(v1, p[v]) }
    return { tris: list, u, v, u0, v0, w: u1 - u0, h: v1 - v0, fine: fine ? Math.max(...list.map(i => fine[i])) : 1 }
  }).sort((a, b) => b.h * b.fine - a.h * a.fine || b.w * b.fine - a.w * a.fine)
  // The largest scale at which every patch fits, each with a margin of 3 points. Patches go on tallest first, each
  // as high up the sheet as it can go and then as far left: `line` is how far down the sheet is taken, left to
  // right, as [x, y] steps. The top left corner stays plain white, as on the game's sheets.
  const PAD = 3, keep = size / 64
  const lay = scale => {
    let line = [[0, keep], [keep + PAD, 0]]
    for (const c of charts) {
      const w = Math.ceil(c.w * scale * c.fine) + 2 * PAD, h = Math.ceil(c.h * scale * c.fine) + 2 * PAD
      let bx = -1, by = Infinity
      for (let i = 0; i < line.length; i++) {
        const x = line[i][0]
        if (x + w > size) break
        let y = 0
        for (let j = i; j < line.length && line[j][0] < x + w; j++) if (line[j][1] > y) y = line[j][1]
        if (y < by) { by = y; bx = x }
      }
      if (bx < 0 || by + h > size) return false
      c.x = bx + PAD; c.y = by + PAD
      // the line now runs along the bottom of this patch, then drops back to what was there
      let after = 0
      for (const s of line) if (s[0] <= bx + w) after = s[1]
      line = line.filter(s => s[0] < bx || s[0] > bx + w)
      line.push([bx, by + h]); if (bx + w < size) line.push([bx + w, after])
      line.sort((a, b) => a[0] - b[0])
      line = line.filter((s, i) => i === line.length - 1 || s[0] !== line[i + 1][0])     // two steps at one x: the later one is the true one
    }
    return true
  }
  let lo = 1, hi = 20000
  for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (lay(mid)) lo = mid; else hi = mid }
  lay(lo)
  return { charts, scale: lo }
}

/* How shut in a point of a shape is, for baked soft shadow. The shape's surfaces are marked in a grid of small boxes
   (glass is left out: light goes through it), and the grid is summed so that "how much surface is in this block of
   space" is a few look-ups. A point is shut in if there is surface in the space its face looks into: close by (a
   crevice, a joint, the gap under a part) or further off (under or behind something bigger).
   No direction of light is in it: it says only where light of any kind has trouble getting to.
   -> (p, n) => 0 (open) .. 1 (shut in) */
const SHADE_GRID = 180       // the grid has at most this many boxes along the shape's longest side
const SHADE_BOX = 0.004      // and its boxes are no smaller than this (m)
const SHADE_NEAR = 0.02      // the reach of the close look, m
const SHADE_FAR = 0.07       // the reach of the wide look, m
function _shadeField(tris) {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
  for (const t of tris) for (const p of t.p) for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k] }
  const v = Math.max(SHADE_BOX, Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / SHADE_GRID)
  const n = [0, 1, 2].map(k => Math.max(1, Math.ceil((hi[k] - lo[k]) / v) + 1)), [nx, ny, nz] = n, full = new Uint8Array(nx * ny * nz)
  // mark every box a surface passes through: points on each triangle, half a box apart
  for (const t of tris) {
    if (t.mat === 'glass') continue
    const [a, b, c] = t.p, steps = Math.max(1, Math.ceil(2 * Math.sqrt(Math.max(_d2(a, b), _d2(b, c), _d2(c, a))) / v))
    for (let i = 0; i <= steps; i++) for (let j = 0; j <= steps - i; j++) {
      const u = i / steps, w = j / steps, q = 1 - u - w
      const x = Math.floor((a[0] * q + b[0] * u + c[0] * w - lo[0]) / v), y = Math.floor((a[1] * q + b[1] * u + c[1] * w - lo[1]) / v), z = Math.floor((a[2] * q + b[2] * u + c[2] * w - lo[2]) / v)
      // (kept inside the grid: a point on the shape's lowest face can come out a hair below it)
      full[(Math.max(0, Math.min(z, nz - 1)) * ny + Math.max(0, Math.min(y, ny - 1))) * nx + Math.max(0, Math.min(x, nx - 1))] = 1
    }
  }
  // sums: S at a corner is how many marked boxes lie below, behind and to the left of it
  const sx = nx + 1, sy = ny + 1, S = new Uint32Array(sx * sy * (nz + 1))
  for (let z = 1; z <= nz; z++) for (let y = 1; y <= ny; y++) { let row = 0; for (let x = 1; x <= nx; x++) { row += full[((z - 1) * ny + (y - 1)) * nx + (x - 1)]; S[(z * sy + y) * sx + x] = row + S[(z * sy + y - 1) * sx + x] + S[((z - 1) * sy + y) * sx + x] - S[((z - 1) * sy + y - 1) * sx + x] } }
  // the sum at any place between corners, so that a block may lie anywhere and shade has no steps in it
  const at = (x, y, z) => {
    x = x < 0 ? 0 : x > nx ? nx : x; y = y < 0 ? 0 : y > ny ? ny : y; z = z < 0 ? 0 : z > nz ? nz : z
    const x0 = Math.min(nx - 1, Math.floor(x)), y0 = Math.min(ny - 1, Math.floor(y)), z0 = Math.min(nz - 1, Math.floor(z)), fx = x - x0, fy = y - y0, fz = z - z0, o = (z0 * sy + y0) * sx + x0, o1 = o + sx * sy
    const low = (S[o] * (1 - fx) + S[o + 1] * fx) * (1 - fy) + (S[o + sx] * (1 - fx) + S[o + sx + 1] * fx) * fy
    const high = (S[o1] * (1 - fx) + S[o1 + 1] * fx) * (1 - fy) + (S[o1 + sx] * (1 - fx) + S[o1 + sx + 1] * fx) * fy
    return low * (1 - fz) + high * fz
  }
  // how much surface is in a block of half-width r boxes about a place, as a share of one whole wall across it
  const within = (cx, cy, cz, r) => {
    const x0 = cx - r, x1 = cx + r, y0 = cy - r, y1 = cy + r, z0 = cz - r, z1 = cz + r
    const sum = at(x1, y1, z1) - at(x0, y1, z1) - at(x1, y0, z1) - at(x1, y1, z0) + at(x0, y0, z1) + at(x0, y1, z0) + at(x1, y0, z0) - at(x0, y0, z0)
    return sum / (4 * r * r)
  }
  const near = Math.max(1.5, SHADE_NEAR / v / 2), far = Math.max(3, SHADE_FAR / v / 2)
  return (p, nrm) => {
    const x = (p[0] - lo[0]) / v, y = (p[1] - lo[1]) / v, z = (p[2] - lo[2]) / v
    // each block stands off the point's own face by a box and a half, so that a flat wall does not shade itself
    const a = near + 1.5, b = far + 1.5
    const close = within(x + nrm[0] * a, y + nrm[1] * a, z + nrm[2] * a, near), wide = within(x + nrm[0] * b, y + nrm[1] * b, z + nrm[2] * b, far)
    return Math.min(1, 0.7 * Math.min(1, close) + 0.6 * Math.min(1, wide))
  }
}

/* Paint a shape's skin. layers: the wear, in order (materials.js makes them). seed: which wear.
   seen: { from: { at, ahead }, lens, unseen: 0.4 } spends the sheet where an eye can see: a patch of surface no
   part of which that eye sees is painted at `unseen` of the fineness of the rest.
   fine: { part: share } spends it by part: a part named here is painted that many times as finely as one that is
   not (2: twice as fine each way; 0.5: half). For an asset too big to be seen whole and close at once.
   -> { shape: the shape with a place on the sheet for every corner, skin: { size, pixels (RGBA, 0..255), surface, scale } }
   pixels are colours as a screen shows them (sRGB). Marks keep their own colour: they point at the white corner.
   surface is the second sheet, four numbers 0..255 a point: how the surface leans across the sheet and down it (128
   is flat, 127 to a slope of one; a face that rises to the right or downward on the sheet is below 128), how rough
   it is, how much of it is metal. */
function paintSkin(shape, layers = [], o = {}) {
  const plan = skinPlan(shape, layers, o)
  return plan.finish([plan.rows(layers, 0, plan.size)])
}
/* The same painting in three steps, for a window that paints on several cores at once (core/viewer/pool.js): each
   core makes the plan and paints some rows of the sheet, and one of them puts the rows together. paintSkin() above
   is the three in a row, so there is one painter.
     skinPlan(shape, layers, o)   everything the shape says, worked out once: where each point of the sheet lies on
                                  the model, its edges, its pieces. Nothing in it depends on what the layers paint
                                  (only on whether one of them asks for baked shade).
     plan.rows(layers, y0, y1, fields)   rows y0 up to y1 of the sheet, painted -> { y0, y1, pixels, surface, high,
                                  sum, count }. fields: an object the caller keeps for these rows of this plan. What
                                  the shape alone says of each point (how near an edge, a crease, another piece, a
                                  drip's start, how shaded) is kept in it the first time and read from it after, so
                                  that painting the same shape again with other layers (more wear) only paints.
     plan.finish(parts)           the painted rows, in order, covering the sheet -> what paintSkin() returns */
function skinPlan(shape, layers = [], { seed = 1, size = SKIN_SIZE, seen = null, fine: byPart = null } = {}) {
  const index = [], tris = []
  shape.tris.forEach((t, i) => { if (!t.mark) { index.push(i); tris.push(t) } })
  let fine = null
  if (seen) {
    // what the eye sees, with the glass in place and with it taken away
    fine = new Float32Array(tris.length).fill(seen.unseen)
    for (const skip of [null, t => t.mat === 'glass']) for (const i of seenFrom({ tris }, seen.from, seen.lens, { width: 640, skip }).tri) if (i >= 0) fine[i] = 1
  }
  if (byPart) { if (!fine) fine = new Float32Array(tris.length).fill(1); tris.forEach((t, i) => { if (byPart[t.part] !== undefined) fine[i] *= byPart[t.part] }) }
  const piece = _pieceIds(tris, true), { charts, scale } = _unwrap(tris, piece, size, fine)
  // ---- every point of the sheet that lies on the model: which triangle, and where on it ----
  const N = size * size, tri = new Int32Array(N).fill(-1), PX = new Float32Array(tris.length * 6)
  for (const c of charts) for (const i of c.tris) for (let k = 0; k < 3; k++) { PX[i * 6 + k * 2] = c.x + (tris[i].p[k][c.u] - c.u0) * scale * c.fine; PX[i * 6 + k * 2 + 1] = c.y + (tris[i].p[k][c.v] - c.v0) * scale * c.fine }
  // how many metres a point of the sheet covers on each triangle: its patch's own fineness
  const dot = new Float32Array(tris.length)
  for (const c of charts) for (const i of c.tris) dot[i] = 1 / (scale * c.fine)
  const weights = (i, x, y, out) => {
    const ax = PX[i * 6], ay = PX[i * 6 + 1], bx = PX[i * 6 + 2], by = PX[i * 6 + 3], cx = PX[i * 6 + 4], cy = PX[i * 6 + 5], den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
    if (Math.abs(den) < 1e-12) { out[0] = out[1] = out[2] = 1 / 3; return }
    out[0] = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den; out[1] = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den; out[2] = 1 - out[0] - out[1]
  }
  const w = [0, 0, 0]
  for (let i = 0; i < tris.length; i++) {
    const x0 = Math.max(0, Math.floor(Math.min(PX[i * 6], PX[i * 6 + 2], PX[i * 6 + 4]))), x1 = Math.min(size - 1, Math.ceil(Math.max(PX[i * 6], PX[i * 6 + 2], PX[i * 6 + 4])))
    const y0 = Math.max(0, Math.floor(Math.min(PX[i * 6 + 1], PX[i * 6 + 3], PX[i * 6 + 5]))), y1 = Math.min(size - 1, Math.ceil(Math.max(PX[i * 6 + 1], PX[i * 6 + 3], PX[i * 6 + 5])))
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { weights(i, x + 0.5, y + 0.5, w); if (w[0] >= -1e-4 && w[1] >= -1e-4 && w[2] >= -1e-4) tri[y * size + x] = i }
  }
  // a margin of two points round every patch, painted as if the surface went on: no seams when the sheet is shrunk
  for (let pass = 0; pass < 2; pass++) {
    const grown = tri.slice()
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const k = y * size + x
      if (tri[k] >= 0) continue
      grown[k] = x > 0 && tri[k - 1] >= 0 ? tri[k - 1] : x < size - 1 && tri[k + 1] >= 0 ? tri[k + 1] : y > 0 && tri[k - size] >= 0 ? tri[k - size] : y < size - 1 && tri[k + size] >= 0 ? tri[k + size] : -1
    }
    tri.set(grown)
  }
  // ---- what the shape says about wear ----
  // the boxes things are filed in: as small as the reach for an asset a few metres long; for a bigger one (an
  // aircraft) no smaller than 1/256 of its length, or one long triangle would be filed in thousands of them
  const bounds = shape.bounds(), coarse = Math.max(bounds.size[0], bounds.size[1], bounds.size[2]) / 256
  const feat = _features(tris), convex = _grid(Math.max(EDGE_REACH, coarse)), concave = _grid(Math.max(CREASE_REACH, coarse)), near = _grid(Math.max(CREASE_REACH, coarse)), over = _grid(Math.max(0.02, coarse))
  const boxes = new Float64Array(tris.length * 6)
  tris.forEach((t, i) => { boxes.set(_box(t.p, 0), i * 6); const b = _box(t.p, CREASE_REACH); near.add([b[0], b[1], b[2]], [b[3], b[4], b[5]], i) })
  // an outward edge that lies against another piece (two boards side by side) is a seam, not an edge
  const sheltered = e => {
    const m = v3mid(e[0], e[1]), list = near.at(m[0], m[1], m[2])
    if (list) for (const j of list) if (piece[j] !== piece[e[2]] && _d2(m, _nearOnTri(m, tris[j].p)) < SHELTER * SHELTER) return true
    return false
  }
  // every edge as twelve numbers (its two ends, then its box), so that the search below makes no rubbish
  const all = feat.convex.concat(feat.concave), E = new Float64Array(all.length * 12)
  all.forEach((e, n) => {
    const a = e[0], b = e[1], seam = n >= feat.convex.length || sheltered(e), r = seam ? CREASE_REACH : EDGE_REACH
    E.set([a[0], a[1], a[2], b[0], b[1], b[2], Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])], n * 12)
    ;(seam ? concave : convex).add([E[n * 12 + 6] - r, E[n * 12 + 7] - r, E[n * 12 + 8] - r], [E[n * 12 + 9] + r, E[n * 12 + 10] + r, E[n * 12 + 11] + r], n)
  })
  // What can matter to a triangle's points: the edges and the other pieces' triangles whose boxes come within reach
  // of its own box. Worked out once for each triangle, so that most points have almost nothing to search.
  const apart = (A, a, B, b) => { let d = 0; for (let k = 0; k < 3; k++) { const g = Math.max(A[a + k] - B[b + 3 + k], B[b + k] - A[a + 3 + k], 0); d += g * g } return d }
  const cand = new Array(tris.length), BIG = {}, NONE = []
  // a grid box's triangles without those of one piece: asked for again and again, so kept
  const kept = new Map()
  const others = (list, mine) => {
    if (!list) return NONE
    let by = kept.get(list); if (!by) kept.set(list, by = new Map())
    let out = by.get(mine); if (!out) by.set(mine, out = list.filter(j => piece[j] !== mine))
    return out
  }
  const candidates = i => {
    const lo = [boxes[i * 6], boxes[i * 6 + 1], boxes[i * 6 + 2]], hi = [boxes[i * 6 + 3], boxes[i * 6 + 4], boxes[i * 6 + 5]]
    if (hi[0] - lo[0] > CREASE_REACH || hi[1] - lo[1] > CREASE_REACH || hi[2] - lo[2] > CREASE_REACH) return (cand[i] = BIG)       // a big triangle: its points look round themselves
    return (cand[i] = {
      convex: convex.around(lo, hi).filter(n => apart(boxes, i * 6, E, n * 12 + 6) < EDGE_REACH * EDGE_REACH),
      concave: concave.around(lo, hi).filter(n => apart(boxes, i * 6, E, n * 12 + 6) < CREASE_REACH * CREASE_REACH),
      near: near.around(lo, hi).filter(j => piece[j] !== piece[i] && apart(boxes, i * 6, boxes, j * 6) < CREASE_REACH * CREASE_REACH),
    })
  }
  // the square of the distance from a point to the nearest edge of a list, if it is less than d
  const nearestEdge = (list, px, py, pz, d) => {
    for (let q = 0; q < list.length; q++) {
      const o = list[q] * 12
      const bx = px < E[o + 6] ? E[o + 6] - px : px > E[o + 9] ? px - E[o + 9] : 0, by = py < E[o + 7] ? E[o + 7] - py : py > E[o + 10] ? py - E[o + 10] : 0, bz = pz < E[o + 8] ? E[o + 8] - pz : pz > E[o + 11] ? pz - E[o + 11] : 0
      if (bx * bx + by * by + bz * bz >= d) continue                       // its box is already too far off
      const ax = E[o], ay = E[o + 1], az = E[o + 2], ux = E[o + 3] - ax, uy = E[o + 4] - ay, uz = E[o + 5] - az, wx = px - ax, wy = py - ay, wz = pz - az
      let t = (wx * ux + wy * uy + wz * uz) / (ux * ux + uy * uy + uz * uz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t
      const dx = wx - ux * t, dy = wy - uy * t, dz = wz - uz * t, dd = dx * dx + dy * dy + dz * dz
      if (dd < d) d = dd
    }
    return d
  }
  // edges that run more or less level: what a drip can start from. Kept by where they are in plan.
  all.forEach((e, n) => {
    const d = v3sub(e[1], e[0]), len = v3len(d)
    if (len < 1e-6 || Math.abs(d[1]) / len > 0.5) return
    over.add([Math.min(e[0][0], e[1][0]) - 0.008, 0, Math.min(e[0][2], e[1][2]) - 0.008], [Math.max(e[0][0], e[1][0]) + 0.008, 0, Math.max(e[0][2], e[1][2]) + 0.008], n)
  })
  const floor = bounds.min[1]
  // each piece: its box and its long axis (the way the grain of a plank runs)
  const pieceInfo = []
  tris.forEach((t, i) => { const q = pieceInfo[piece[i]] || (pieceInfo[piece[i]] = { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity], id: piece[i] }); for (const p of t.p) for (let k = 0; k < 3; k++) { if (p[k] < q.lo[k]) q.lo[k] = p[k]; if (p[k] > q.hi[k]) q.hi[k] = p[k] } })
  for (const q of pieceInfo) if (q) { const s = v3sub(q.hi, q.lo); q.long = s[0] >= s[1] && s[0] >= s[2] ? 0 : s[1] >= s[2] ? 1 : 2; q.size = s }
  const normals = tris.map(t => _triNormal(t.p))
  const shadeAt = layers.some(l => l.needs === 'shade') ? _shadeField(tris) : null

  // ---- paint ----
  const rows = (layers, y0, y1, fields) => {
  const M = (y1 - y0) * size, off = y0 * size
  // what the shape alone says of each point, kept from the last time these rows of this plan were painted
  const F = fields && fields.data && fields.rows === y0 + ' ' + y1 && fields.shaded === !!shadeAt ? fields.data : null, keepF = fields && !F ? [] : null
  let fn = 0
  const pixels = new Uint8ClampedArray(M * 4), c = { p: [0, 0, 0], n: null, tint: [0, 0, 0], col: [0, 0, 0], seed, part: '', mat: '', look: null, piece: null, dot: 0, edge: 0, crease: 0, gap: 0, above: 0, up: 0, height: 0, shade: 0, chipped: 0, rusted: 0, bare: 0, rough: 0, metal: 0, high: 0 }
  const surface = new Uint8Array(M * 4), high = new Float32Array(M)
  const toScreen = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)
  let sum = [0, 0, 0], count = 0, was = false, inward = 0, shadeTri = -1
  const last = [0, 0, 0], here = { convex: null, concave: null, near: null }
  for (let y = y0; y < y1; y++) for (let x = 0; x < size; x++) {
    const i = tri[y * size + x], k = y * size + x - off
    if (i < 0) continue
    const t = tris[i]; weights(i, x + 0.5, y + 0.5, w)
    for (let a = 0; a < 3; a++) { c.p[a] = t.p[0][a] * w[0] + t.p[1][a] * w[1] + t.p[2][a] * w[2]; c.tint[a] = Math.max(0, t.c[0][a] * w[0] + t.c[1][a] * w[1] + t.c[2][a] * w[2]) }
    const p = c.p
    c.n = normals[i]; c.part = t.part; c.mat = t.mat; c.dot = dot[i]; c.piece = pieceInfo[piece[i]]; c.up = c.n[1]; c.height = p[1] - floor
    if (F) { c.edge = F[fn]; inward = F[fn + 1]; c.gap = F[fn + 2]; c.above = F[fn + 3]; c.shade = F[fn + 4]; c.crease = Math.min(inward, c.gap); fn += 5 } else {
    // The point before on the sheet is a neighbour on the model too, nearly always. Whatever was nearest to it is
    // at most one step further from this point: that bound lets most edges be skipped by their boxes alone.
    const step = was ? Math.sqrt(_d2(p, last)) : Infinity
    const bound = (before, reach) => { const b = before + step; return b < reach ? b * b * 1.0001 + 1e-12 : reach * reach }
    let can = cand[i] || candidates(i)
    if (can === BIG) { here.convex = convex.at(p[0], p[1], p[2]) || NONE; here.concave = concave.at(p[0], p[1], p[2]) || NONE; here.near = others(near.at(p[0], p[1], p[2]), piece[i]); can = here }
    c.edge = Math.sqrt(nearestEdge(can.convex, p[0], p[1], p[2], bound(c.edge, EDGE_REACH)))
    inward = Math.sqrt(nearestEdge(can.concave, p[0], p[1], p[2], bound(inward, CREASE_REACH)))
    let g = bound(c.gap, CREASE_REACH), list = can.near
    for (let q = 0; q < list.length; q++) {
      const o = list[q] * 6, bx = p[0] < boxes[o] ? boxes[o] - p[0] : p[0] > boxes[o + 3] ? p[0] - boxes[o + 3] : 0, by = p[1] < boxes[o + 1] ? boxes[o + 1] - p[1] : p[1] > boxes[o + 4] ? p[1] - boxes[o + 4] : 0, bz = p[2] < boxes[o + 2] ? boxes[o + 2] - p[2] : p[2] > boxes[o + 5] ? p[2] - boxes[o + 5] : 0
      if (bx * bx + by * by + bz * bz < g) g = Math.min(g, _d2(p, _nearOnTri(p, tris[list[q]].p)))
    }
    c.gap = Math.sqrt(g); c.crease = Math.min(inward, c.gap)
    was = true; last[0] = p[0]; last[1] = p[1]; last[2] = p[2]
    c.above = STREAK_REACH
    if (Math.abs(c.n[1]) < 0.6) {
      list = over.at(p[0], 0, p[2])
      if (list) for (let q = 0; q < list.length; q++) {
        const o = list[q] * 12
        if (E[o + 10] - p[1] <= 0.002 || E[o + 7] - p[1] >= c.above) continue             // below this point, or further up than one already found
        // the point of the edge nearest in plan: is it above this point, and close to the wall it is on?
        const ex = E[o + 3] - E[o], ez = E[o + 5] - E[o + 2], tt = clamp01(((p[0] - E[o]) * ex + (p[2] - E[o + 2]) * ez) / (ex * ex + ez * ez || 1))
        const qx = E[o] + ex * tt, qy = E[o + 1] + (E[o + 4] - E[o + 1]) * tt, qz = E[o + 2] + ez * tt, dy = qy - p[1]
        if (dy > 0.002 && dy < c.above && (qx - p[0]) * (qx - p[0]) + (qz - p[2]) * (qz - p[2]) < 0.008 * 0.008) c.above = dy
      }
    }
    // shade is soft: along a row of the sheet it is worked out at every fourth point of a triangle, and kept between
    if (shadeAt && (i !== shadeTri || (x & 3) === 0)) { c.shade = shadeAt(p, c.n); shadeTri = i }
    if (keepF) keepF.push(c.edge, inward, c.gap, c.above, c.shade)
    }
    c.look = MATERIAL_LOOKS[c.mat] || MATERIAL_LOOKS.paint
    c.chipped = c.rusted = c.bare = 0
    c.rough = c.look.rough === undefined ? 0.7 : c.look.rough; c.metal = c.look.metal || 0; c.high = 0
    c.look.paint(c)
    for (const layer of layers) if (!layer.part || layer.part === c.part) layer.paint(c)
    // where two pieces meet no light gets in. The game's renderer does not know that, so the sheet says it.
    if (c.gap < CONTACT) { const dark = mix(CONTACT_SHADE, 1, _step(CONTACT * 0.3, CONTACT, c.gap)); c.col[0] *= dark; c.col[1] *= dark; c.col[2] *= dark }
    for (let a = 0; a < 3; a++) { const v = toScreen(Math.max(0, Math.min(1, c.col[a]))); pixels[k * 4 + a] = v; sum[a] += v }
    pixels[k * 4 + 3] = c.look.clear ? 0 : 255; count++            // see-through: the game's glazing pass reads it
    high[k] = c.high; surface[k * 4 + 2] = 255 * clamp01(c.rough); surface[k * 4 + 3] = 255 * clamp01(c.metal)
  }
  if (keepF) { fields.data = new Float64Array(keepF); fields.rows = y0 + ' ' + y1; fields.shaded = !!shadeAt }
  return { y0, y1, pixels, surface, high, sum, count }
  }
  const finish = parts => {
  // one part that is the whole sheet is used as it is; several are laid one under the other
  let pixels, surface, high, sum = [0, 0, 0], count = 0
  if (parts.length === 1 && parts[0].y0 === 0 && parts[0].y1 === size) ({ pixels, surface, high, sum, count } = parts[0])
  else {
    pixels = new Uint8ClampedArray(N * 4); surface = new Uint8Array(N * 4); high = new Float32Array(N)
    for (const q of parts) { pixels.set(q.pixels, q.y0 * size * 4); surface.set(q.surface, q.y0 * size * 4); high.set(q.high, q.y0 * size); for (let a = 0; a < 3; a++) sum[a] += q.sum[a]; count += q.count }
  }
  // ---- the second sheet: how each point leans, from the heights either side of it ----
  // A step of one point across the sheet is this far along the surface: a patch is the surface seen along one axis,
  // so a face that leans away from that axis is stretched on the sheet.
  const chartOf = new Int32Array(tris.length)
  charts.forEach((ch, n) => { for (const i of ch.tris) chartOf[i] = n })
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const k = y * size + x, i = tri[k]
    surface[k * 4] = surface[k * 4 + 1] = 128
    if (i < 0) { surface[k * 4 + 2] = 153; continue }
    const ch = charts[chartOf[i]], n = normals[i], axis = 3 - ch.u - ch.v, mm = 1000 / (scale * ch.fine)
    const l = x > 0 && tri[k - 1] >= 0 ? k - 1 : k, r = x < size - 1 && tri[k + 1] >= 0 ? k + 1 : k, u = y > 0 && tri[k - size] >= 0 ? k - size : k, d = y < size - 1 && tri[k + size] >= 0 ? k + size : k
    const sx = r > l ? (high[r] - high[l]) / ((r - l) * mm * Math.hypot(1, n[ch.u] / n[axis])) : 0, sy = d > u ? (high[d] - high[u]) / ((d - u) / size * mm * Math.hypot(1, n[ch.v] / n[axis])) : 0
    surface[k * 4] = Math.max(0, Math.min(255, Math.round(128 - sx * 127))); surface[k * 4 + 1] = Math.max(0, Math.min(255, Math.round(128 - sy * 127)))
  }
  // the rest of the sheet takes the average colour, so that nothing dark or bright bleeds in when it is shrunk
  const mean = sum.map(v => v / (count || 1)), keep = size / 64
  for (let k = 0; k < N; k++) if (tri[k] < 0) { pixels[k * 4] = mean[0]; pixels[k * 4 + 1] = mean[1]; pixels[k * 4 + 2] = mean[2]; pixels[k * 4 + 3] = 255 }
  for (let y = 0; y < keep; y++) for (let x = 0; x < keep; x++) { const k = (y * size + x) * 4; pixels[k] = pixels[k + 1] = pixels[k + 2] = 255; surface[k] = surface[k + 1] = 128; surface[k + 2] = 153; surface[k + 3] = 0 }
  const out = shape.tris.map(t => t.mark ? t : Object.assign({}, t))
  index.forEach((at, i) => { out[at].uv = [0, 1, 2].map(k => [PX[i * 6 + k * 2] / size, PX[i * 6 + k * 2 + 1] / size]) })
  return { shape: new Shape(out), skin: { size, pixels, surface, scale, charts: charts.length, pieces: pieceInfo.length, covered: count / N } }
  }
  return { size, rows, finish }
}

/* An asset's skin, as the asset asks for it: skin: 2048 (points square), skin: { size, unseen, fine } (see
   paintSkin), or skin: false for none. built: what buildAsset() gave. lens: the lens of the eye that will look (the game
   plugin has it); without one, or without an eye, the whole sheet is painted alike. size: paint this size instead.
   from: the eye the sheet is spent for, if not the asset's true eye ({ at, ahead }).
   -> { shape, skin } (skin: null if the asset has none) */
function paintAsset(def, built, o = {}) {
  const ask = skinAsk(def, built, o)
  return ask ? paintSkin(built.shape, ask.layers, ask.o) : { shape: built.shape, skin: null }
}
// What paintAsset() hands to the painter: { layers, o } for paintSkin(shape, layers, o), or null for an asset with
// no skin. Apart, so that a window can hand the same to skinPlan() on several cores.
function skinAsk(def, built, { lens = null, size, from = null } = {}) {
  if (def.skin === false) return null
  const ask = typeof def.skin === 'object' ? def.skin : { size: def.skin }
  const seen = ask.unseen && built.eye && lens ? { from: from || built.eye, lens, unseen: ask.unseen } : null
  // a coarser choice of `detail` may have a smaller sheet of its own
  const level = built.values.detail && ask[built.values.detail]
  return { layers: built.wear, o: { seed: built.values.seed, size: size || level || ask.size || SKIN_SIZE, seen, fine: ask.fine || null } }
}
