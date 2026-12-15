// Materials and wear: what paintSkin() paints with. A material is chosen where a shape is built
// (box({ material: 'wood', colour })) and gives every point its base look, using the colour as its tint.
// Wear is a list of layers an asset declares once, laid over the materials in order:
//   wear: s => [chips({ amount: s.wear }), rust({ amount: 0.6 }), streaks({}), dust({}), grime({})]
// Every layer is driven by the shape: see the top of skin.js for what a point knows about where it is.
//
// How a point takes the light goes with its colour: a material has a roughness and says whether it is metal
// (rough, metal below), and a layer that bares, dulls, wets or dirties a point changes them as it changes the
// colour. Bare metal is still painted grey: a renderer that knows nothing of the second sheet takes grey for metal.

// smooth noise 0..1 from plain numbers (no lists made: this runs for every point of a sheet)
function _n(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  let fx = x - xi, fy = y - yi, fz = z - zi
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz)
  const a = _hash3(xi, yi, zi, seed), b = _hash3(xi + 1, yi, zi, seed), c = _hash3(xi, yi + 1, zi, seed), d = _hash3(xi + 1, yi + 1, zi, seed)
  const e = _hash3(xi, yi, zi + 1, seed), f = _hash3(xi + 1, yi, zi + 1, seed), g = _hash3(xi, yi + 1, zi + 1, seed), h = _hash3(xi + 1, yi + 1, zi + 1, seed)
  const x0 = a + (b - a) * fx, x1 = c + (d - c) * fx, x2 = e + (f - e) * fx, x3 = g + (h - g) * fx, y0 = x0 + (x1 - x0) * fy, y1 = x2 + (x3 - x2) * fy
  return y0 + (y1 - y0) * fz
}
// cloudy noise 0..1 with features about `size` metres across
function _cloud(p, size, seed) {
  const k = 1 / size
  return (_n(p[0] * k, p[1] * k, p[2] * k, seed) * 4 + _n(p[0] * k * 2.03, p[1] * k * 2.03, p[2] * k * 2.03, seed + 17) * 2 + _n(p[0] * k * 4.1, p[1] * k * 4.1, p[2] * k * 4.1, seed + 31)) / 7
}
const _step = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const _lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
function _set(c, r, g, b) { c.col[0] = r; c.col[1] = g; c.col[2] = b }
function _toward(c, to, k) { c.col[0] += (to[0] - c.col[0]) * k; c.col[1] += (to[1] - c.col[1]) * k; c.col[2] += (to[2] - c.col[2]) * k }
function _tinted(c, k) { _set(c, c.tint[0] * k, c.tint[1] * k, c.tint[2] * k) }
const _STEEL = 0.3, _SKIN_RUST = [0.2, 0.075, 0.026], _SKIN_RUST_DARK = [0.055, 0.024, 0.012], _SKIN_DIRT = [0.03, 0.025, 0.02], _SKIN_DUST = [0.33, 0.3, 0.25], _RAW_WOOD = [0.42, 0.29, 0.16]

// how a point takes the light, moved a share k toward: bared (the metal under it, smooth), dulled (dirt, rust, dust:
// rough and no metal), wet (oil: smooth and dark)
function _bared(c, k) { if (c.look.bare) c.metal += (1 - c.metal) * k; c.rough += (0.34 - c.rough) * k }
function _dulled(c, k, rough = 0.95) { c.metal *= 1 - k; c.rough += (rough - c.rough) * k }
// rubbing: the material's own polish, and what that does to the light
function _polished(c, k) { c.look.polish(c, k); _bared(c, k * 0.7) }
// bare steel at a point: grey, brushed, a little cloudy. Grey on purpose: it is what shines.
function _steelAt(c, level) {
  const v = level * (0.78 + 0.3 * _cloud(c.p, 0.03, c.seed + 3) + 0.12 * _n(c.p[0] * 900, c.p[1] * 60, c.p[2] * 900, c.seed))
  return [v, v, v]
}
// wood at a point: each board has its own tone, grain runs along its length, growth rings show as bands
function _woodAt(c, tint) {
  const q = c.piece, along = q.long, a = (along + 1) % 3, b = (along + 2) % 3, u = c.p[along], s = c.seed + q.id * 13
  const tone = 0.8 + 0.36 * _hash3(q.id, 3, 7, c.seed), warm = 0.94 + 0.12 * _hash3(q.id, 5, 1, c.seed)
  // the heart of the tree lies somewhere beside the board; rings are distances from it, wandering along the length
  const ha = q.lo[a] + q.size[a] * (_hash3(q.id, 1, 2, c.seed) * 3 - 1), hb = q.lo[b] - 0.03 - 0.1 * _hash3(q.id, 2, 9, c.seed)
  const r = Math.hypot(c.p[a] - ha, c.p[b] - hb) + 0.05 * _n(u * 1.6, c.p[a] * 5, c.p[b] * 5, s) + 0.006 * _n(u * 11, c.p[a] * 30, c.p[b] * 30, s + 1)
  // rings come closer together in lean years: the spacing itself wanders
  const ring = 0.5 + 0.5 * Math.sin(r * 520 + 9 * _n(r * 14, u * 0.7, q.id, s + 4)), late = Math.pow(ring, 5)      // thin dark late wood, broad pale early wood
  const fibre = _n(u * 9, c.p[a] * 420, c.p[b] * 420, s + 2), saw = _n(u * 520, c.p[a] * 6, c.p[b] * 6, s + 3), patch = _cloud(c.p, 0.09, s + 5)
  const end = Math.abs(c.n[along]) > 0.7 ? 0.72 : 1                                             // end grain drinks the dirt
  const k = tone * end * (0.8 + 0.18 * fibre + 0.16 * patch - 0.24 * late - 0.06 * _step(0.62, 0.8, saw))
  // weather greys wood unevenly
  const grey = 0.35 * _step(0.35, 0.8, patch), g = _lum(tint) * k
  return [mix(tint[0] * k * warm, g, grey), mix(tint[1] * k, g, grey), mix(tint[2] * k / warm, g, grey)]
}

// The base materials. paint(c) sets c.col. under(c): what shows where the surface is chipped away (none: it does
// not chip). rusts: the metal under it rusts. polish(c, k): what rubbing does to it. rough: 0 a mirror .. 1 chalk.
// metal: 1 if its surface is bare metal. bare: 1 if there is metal under whatever covers it.
const MATERIAL_LOOKS = {
  paint: { note: 'plain matt colour: the default', rough: 0.7,
    paint(c) { _tinted(c, 0.92 + 0.16 * _cloud(c.p, 0.05, c.seed)) } },
  wood: { note: 'bare sawn wood: grain along each board, every board its own tone', rough: 0.85,
    paint(c) { const w = _woodAt(c, c.tint); _set(c, w[0], w[1], w[2]) },
    under(c) { const w = _woodAt(c, c.tint); return [w[0] * 1.2, w[1] * 1.17, w[2] * 1.1] },       // a fresh bruise is paler
    polish(c, k) { const m = _lum(c.col) * 1.15; _toward(c, [m * 1.1, m, m * 0.82], k * 0.4) } },    // rubbed smooth and pale
  'painted wood': { note: 'paint over wood: the grain ghosts through, chips show the wood', rough: 0.7,
    paint(c) { const w = _woodAt(c, [1, 1, 1]), k = 0.72 + 0.3 * w[1]; _tinted(c, k * (0.94 + 0.12 * _cloud(c.p, 0.04, c.seed))) },
    under(c) { return _woodAt(c, _RAW_WOOD) },
    polish(c, k) { _toward(c, _woodAt(c, _RAW_WOOD), k * 0.5) } },
  'painted steel': { note: 'paint over sheet steel: chips show bright metal, which then rusts', rusts: true, rough: 0.55, bare: 1,
    paint(c) {
      // paint is never one colour: faded in broad patches, chalky in small ones, faintly run where rain has dried
      const broad = _cloud(c.p, 0.3, c.seed + 5), mid = _cloud(c.p, 0.06, c.seed), fine = _n(c.p[0] * 350, c.p[1] * 350, c.p[2] * 350, c.seed)
      const run = _n(c.p[0] * 90, c.p[1] * 4, c.p[2] * 90, c.seed + 9), k = 0.74 + 0.34 * broad + 0.16 * mid - 0.06 * fine - 0.08 * _step(0.55, 0.8, run)
      const chalk = 0.1 * _step(0.5, 0.85, broad), g = _lum(c.tint) * k          // faded paint goes greyer as well as paler
      _set(c, mix(c.tint[0] * k, g * 1.15, chalk), mix(c.tint[1] * k, g * 1.15, chalk), mix(c.tint[2] * k, g * 1.15, chalk))
    },
    under(c) { return _steelAt(c, _STEEL) },
    polish(c, k) { _toward(c, _steelAt(c, _STEEL * 1.2), k * 0.6) } },
  'painted aluminium': { note: 'paint over cast or sheet aluminium: chips show pale metal, which does not rust', rough: 0.55, bare: 1,
    paint(c) { MATERIAL_LOOKS['painted steel'].paint(c) },
    under(c) { return _steelAt(c, 0.42) },
    polish(c, k) { _toward(c, _steelAt(c, 0.46), k * 0.6) } },
  aluminium: { note: 'bare aluminium sheet: pale grey, a little cloudy where it has been handled; it does not rust', rough: 0.4, metal: 1, bare: 1,
    paint(c) { const s = _steelAt(c, Math.min(0.62, Math.max(0.3, _lum(c.tint)))), dull = 1 - 0.18 * _step(0.4, 0.8, _cloud(c.p, 0.08, c.seed + 7)); _set(c, s[0] * dull, s[1] * dull, s[2] * dull) },
    polish(c, k) { _toward(c, _steelAt(c, 0.6), k * 0.4) } },
  parkerized: { note: 'steel with a phosphate finish, as on a gun: dull dark grey, wearing to brighter steel where it is handled', rusts: true, rough: 0.62, metal: 0.25, bare: 1,
    paint(c) { const v = Math.min(0.12, Math.max(0.035, _lum(c.tint))) * (0.85 + 0.3 * _cloud(c.p, 0.04, c.seed + 11) + 0.1 * _n(c.p[0] * 600, c.p[1] * 600, c.p[2] * 600, c.seed)); _set(c, v, v, v * 1.03) },
    under(c) { return _steelAt(c, 0.3) },                                           // the finish is thin: knocked or rubbed, it is steel
    polish(c, k) { _toward(c, _steelAt(c, 0.3), k * 0.7) } },
  steel: { note: 'bare or tinned steel. Its colour only sets how dark it is: it stays grey so that it shines', rusts: true, rough: 0.38, metal: 1, bare: 1,
    paint(c) { const s = _steelAt(c, Math.min(0.6, Math.max(0.17, _lum(c.tint)))); _set(c, s[0], s[1], s[2]) },
    polish(c, k) { const s = _steelAt(c, 0.5); _toward(c, s, k * 0.5) } },
  enamel: { note: 'vitreous enamel on steel: glassy; chips are dark craters down to the iron. Pale enamel shines, coloured enamel is matt (the game\'s shader)', rusts: true, sealed: true, rough: 0.14,
    paint(c) {
      const t = c.tint, chroma = Math.max(t[0], t[1], t[2]) - Math.min(t[0], t[1], t[2]), pool = 0.97 + 0.05 * _cloud(c.p, 0.025, c.seed)
      if (chroma > 0.06) _tinted(c, pool); else { const v = Math.min(0.7, _lum(t)) * pool; _set(c, v, v, v * 0.985) }
    },
    under(c) { const v = 0.022 + 0.02 * _n(c.p[0] * 500, c.p[1] * 500, c.p[2] * 500, c.seed); return [v, v * 0.95, v] } },
  brass: { note: 'brass: yellow metal, a little dull',  rough: 0.42, metal: 1, bare: 1,
    paint(c) { _tinted(c, 0.85 + 0.3 * _cloud(c.p, 0.02, c.seed)) } },
  rubber: { note: 'black rubber: dull, never quite black', rough: 0.9,
    paint(c) { const v = 0.02 + 0.012 * _cloud(c.p, 0.02, c.seed); _set(c, v, v, v * 1.05) } },
  glass: { note: 'glass. The sheet marks it see-through (clear). What is done with that is the game plugin\'s business: Forty Below draws a part that is all glass with its transparent things', clear: true, rough: 0.06,
    paint(c) { const v = Math.min(0.3, Math.max(0.1, _lum(c.tint))) * (0.96 + 0.08 * _cloud(c.p, 0.04, c.seed)); _set(c, v, v, v) } },
  cloth: { note: 'canvas, webbing, rope: a fine weave', rough: 0.95,
    paint(c) { _tinted(c, 0.8 + 0.25 * _n(c.p[0] * 700, c.p[1] * 700, c.p[2] * 700, c.seed) + 0.1 * _cloud(c.p, 0.05, c.seed)) } },
  flame: { note: 'gives off its own light', rough: 1,
    paint(c) { _tinted(c, 1) } },
}

// how much of the paint is gone at a point: 1 on a hard edge, fading inward, broken up by noise; a few on open faces
function _chipMask(c, amount, size, widen) {
  const reach = (0.002 + 0.014 * amount) * widen, e = 1 - clamp01(c.edge / reach)
  const f = 0.55 * _cloud(c.p, size * 3, c.seed + 41) + 0.45 * _n(c.p[0] / size, c.p[1] / size, c.p[2] / size, c.seed + 43)
  const onEdge = _step(0, 0.06, e * (0.24 + 0.55 * amount) + (widen - 1) * 0.035 - f)
  const spot = _n(c.p[0] / (size * 7), c.p[1] / (size * 7), c.p[2] / (size * 7), c.seed + 47)
  const onFace = _step(0, 0.03, spot - (1 - 0.09 * amount) + (widen - 1) * 0.02) * _step(0.5, 0.42, f)
  return Math.max(e > 0 ? onEdge : 0, onFace)
}
/* Paint knocked off edges and corners, and here and there off a face. What shows is the material's own underside:
   bright steel under paint, dark iron under enamel, pale wood under painted wood.
   amount 0..1: how hard a life. size: how big a chip is, in metres. part: only on that part. */
function chips({ amount = 0.5, size = 0.004, part } = {}) {
  return { kind: 'chips', part, amount, size, paint(c) {
    c.chipAmount = amount; c.chipSize = size
    if (!c.look.under) return
    const m = _chipMask(c, amount, size, 1)
    if (m <= 0) return
    _toward(c, c.look.under(c), m); c.chipped = m; _bared(c, m); c.high -= 0.08 * m
  } }
}
/* Rust: in and round the chips, and creeping out of seams and inward corners. Only where there is steel underneath.
   amount 0..1. */
function rust({ amount = 0.5, part } = {}) {
  return { kind: 'rust', part, amount, paint(c) {
    if (!c.look.rusts) return
    const a = c.chipAmount === undefined ? 0.4 : c.chipAmount, size = c.chipSize || 0.004
    const blotch = _cloud(c.p, 0.012, c.seed + 53), fine = _n(c.p[0] * 800, c.p[1] * 800, c.p[2] * 800, c.seed + 59)
    const halo = c.look.under ? _chipMask(c, a, size, 1.3 + 1.2 * amount) : _step(0.62 - 0.3 * amount, 0.8, blotch) * 0.8       // bare steel rusts in patches
    const inChip = c.chipped * _step(0.5 - 0.45 * amount, 0.75, blotch)
    // enamel is one sheet of glass over the seams: it rusts only where it has chipped
    const seam = c.look.sealed ? 0 : Math.pow(1 - clamp01(c.crease / (0.004 + 0.012 * amount)), 2) * _step(0.25, 0.6, blotch + 0.3 * amount)
    const k = clamp01(Math.max(halo * (0.55 + 0.45 * blotch) - c.chipped, inChip, seam) * (0.5 + amount))
    if (k <= 0) return
    const dark = _step(0.3, 0.8, fine * 0.5 + blotch * 0.6)
    _toward(c, [mix(_SKIN_RUST[0], _SKIN_RUST_DARK[0], dark), mix(_SKIN_RUST[1], _SKIN_RUST_DARK[1], dark), mix(_SKIN_RUST[2], _SKIN_RUST_DARK[2], dark)], k); c.rusted = k; _dulled(c, k); c.high += 0.12 * k * fine
  } }
}
/* Drips and streaks running down from edges, seams and hoops: rusty where there is steel, dirty elsewhere.
   amount 0..1. length: how far they run, in metres. */
function streaks({ amount = 0.5, length = 0.18, part } = {}) {
  return { kind: 'streaks', part, amount, paint(c) {
    if (c.above >= length || Math.abs(c.n[1]) > 0.6) return
    // narrow across, long down: every drip keeps its place round the shape
    const lane = _n(c.p[0] * 160, c.p[1] * 2.5, c.p[2] * 160, c.seed + 61), wide = _n(c.p[0] * 35, c.p[1] * 1.5, c.p[2] * 35, c.seed + 67), where = _n(c.p[0] * 9, c.p[1] * 0.8, c.p[2] * 9, c.seed + 69)
    // most of an edge sheds nothing: streaks come in ones and twos, each fading at its own length
    const run = Math.pow(clamp01(1 - c.above / (length * (0.35 + 0.65 * wide))), 1.4) * _step(0.5, 0.74, lane * 0.6 + wide * 0.25 + where * 0.45)
    if (run <= 0) return
    _toward(c, c.look.rusts ? [0.1, 0.045, 0.02] : _SKIN_DIRT, clamp01(run * amount * 1.3)); _dulled(c, clamp01(run * amount), 0.85)
  } }
}
/* Dust settled on whatever faces up, thicker in the open, thin where things are handled. amount 0..1. */
function dust({ amount = 0.5, part } = {}) {
  return { kind: 'dust', part, amount, paint(c) {
    if (c.up < 0.3) return
    const k = _step(0.3, 0.9, c.up) * (0.35 + 0.65 * _cloud(c.p, 0.06, c.seed + 71)) * (0.45 + 0.55 * clamp01(c.edge / 0.012)) * amount
    _toward(c, _SKIN_DUST, clamp01(k * 0.75)); _dulled(c, clamp01(k * 0.9))
  } }
}
/* Grime: packed into inward corners and where pieces meet, splashed up from the floor, and a thin film all over.
   amount 0..1. floor: how high the floor dirt reaches, in metres. */
function grime({ amount = 0.5, floor = 0.08, part } = {}) {
  return { kind: 'grime', part, amount, paint(c) {
    const cloud = _cloud(c.p, 0.035, c.seed + 73)
    const corner = Math.pow(1 - clamp01(c.crease / 0.022), 2) * (0.55 + 0.45 * cloud)
    const low = c.up < 0.6 ? Math.pow(1 - clamp01(c.height / (floor * (0.6 + 0.8 * cloud))), 1.5) : 0
    const k = clamp01((corner * 0.95 + low * 0.8 + cloud * cloud * 0.3) * amount * 1.4)
    if (k <= 0) return
    // dirt is thin: it darkens and browns what is under it, and only hides it where it lies thick
    _toward(c, _SKIN_DIRT, k * k * 0.75); const thin = 1 - 0.45 * k * (1 - k); c.col[0] *= thin; c.col[1] *= thin * 0.97; c.col[2] *= thin * 0.92; _dulled(c, k * 0.8, 0.9)
  } }
}
/* Stains: soft-edged patches where something was spilt or stood and dried, darker at the rim (a tide mark).
   On up-facing surfaces mostly. amount 0..1. size: how big a patch is, in metres. */
function stains({ amount = 0.5, size = 0.07, part } = {}) {
  return { kind: 'stains', part, amount, paint(c) {
    // a slow noise picks the places; a second one frays the edge so that no two stains have the same outline
    const f = _cloud(c.p, size, c.seed + 101) + 0.05 * _n(c.p[0] / (size * 0.12), c.p[1] / (size * 0.12), c.p[2] / (size * 0.12), c.seed + 103)
    const level = 0.72 - 0.2 * amount * (0.6 + 0.4 * Math.max(0, c.up))
    if (f < level) return
    const inside = _step(level, level + 0.07, f), rim = inside * _step(level + 0.1, level + 0.03, f)
    const k = clamp01((0.19 * inside + 0.08 * rim) * (0.5 + amount)), dark = 1 - k
    c.col[0] *= dark; c.col[1] *= dark * 0.97; c.col[2] *= dark * 0.93; _dulled(c, k * 2, 0.8)
  } }
}
/* Rubbing: edges and corners handled for years. Wood goes pale and smooth, paint wears thin to bright metal.
   amount 0..1. reach: how far in from an edge, in metres. */
function polish({ amount = 0.5, reach = 0.02, part } = {}) {
  return { kind: 'polish', part, amount, paint(c) {
    if (!c.look.polish || c.chipped > 0.5) return
    const k = Math.pow(1 - clamp01(c.edge / reach), 1.5) * (0.4 + 0.6 * _cloud(c.p, 0.03, c.seed + 79)) * amount
    if (k > 0) _polished(c, clamp01(k))
  } }
}
/* Scuffs and scrapes: long thin lines where the thing was rolled or dragged, in patches. They run round the shape
   more than down it. Through paint they show the metal or wood beneath; on bare material they are pale.
   amount 0..1. */
function scuffs({ amount = 0.5, part } = {}) {
  return { kind: 'scuffs', part, amount, paint(c) {
    const where = _cloud(c.p, 0.12, c.seed + 89), from = 0.62 - 0.3 * amount
    if (where < from) return
    // the contour lines of a noise that changes fast with height and slowly sideways are long, nearly level lines;
    // a second, steeper set crosses them here and there
    const a = Math.abs(_n(c.p[0] * 5, c.p[1] * 85, c.p[2] * 5, c.seed + 91) - 0.5), b = Math.abs(_n(c.p[0] * 30, c.p[1] * 22, c.p[2] * 30, c.seed + 97) - 0.5)
    const broken = _step(0.35, 0.6, _n(c.p[0] * 40, c.p[1] * 40, c.p[2] * 40, c.seed + 99))          // a scrape skips
    const line = Math.max(_step(0.022, 0.006, a), 0.6 * _step(0.008, 0.002, b)) * broken * _step(from, from + 0.18, where)
    if (line <= 0) return
    c.high -= 0.05 * line
    if (c.look.under) { _toward(c, c.look.under(c), line * 0.75); _bared(c, line * 0.75) } else _toward(c, [c.col[0] * 1.4, c.col[1] * 1.4, c.col[2] * 1.4], line * 0.5)
  } }
}
/* Soot from a flame: darkens everything between two heights, thickest at the top. amount 0..1. */
function soot({ from = 0, to = 1, amount = 0.5, part } = {}) {
  return { kind: 'soot', part, amount, paint(c) {
    const k = _step(from, to, c.p[1]) * (0.5 + 0.5 * _cloud(c.p, 0.03, c.seed + 83)) * amount
    if (k > 0) { _toward(c, [0.012, 0.011, 0.01], clamp01(k)); _dulled(c, clamp01(k), 1) }
  } }
}

// ---- markings: what is written and drawn on things ----
// Capitals, figures and a few signs, five points wide and seven high, one number per row (16 is the left point).
/* Block capitals as painted on aircraft and vehicles: straight strokes a sixth of the letter's height wide, corners
   cut at 45 degrees. For writing on a surface that is not flat (a hull's side, a fin), where the asset itself
   finds the point's place in the line: x across from the line's left end and y up from its foot, both in letter
   heights. A letter is two thirds of its height wide, and the next starts a sixth further on.
   -> whether that point is paint. */
function blockInk(text, x, y) {
  if (y < 0 || y > 1 || x < 0) return false
  const n = Math.floor(x * 6 / 5), glyph = _BLOCK[String(text)[n]]
  if (!glyph) return false
  const px = x * 6 - n * 5, py = y * 6
  if (px > 4) return false
  for (const line of glyph) for (let k = 0; k + 1 < line.length; k++) {
    const a = line[k], b = line[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy)
    const along = ((px - a[0]) * dx + (py - a[1]) * dy) / len, off = Math.abs((px - a[0]) * dy - (py - a[1]) * dx) / len
    if (off <= 0.5 && along >= -0.5 && along <= len + 0.5) return true            // a stroke with square ends
  }
  return false
}
// each letter as the middle lines of its strokes, in a box 4 wide and 6 high
const _BLOCK = (() => {
  const L = 0.5, R = 3.5, B = 0.5, T = 5.5, M = 3, C = 2, k = 1
  const round = [[L + k, B], [R - k, B], [R, B + k], [R, T - k], [R - k, T], [L + k, T], [L, T - k], [L, B + k], [L + k, B]]
  const open = [[R, T - k], [R - k, T], [L + k, T], [L, T - k], [L, B + k], [L + k, B], [R - k, B], [R, B + k]]              // a C
  const bowl = [[L, T], [R - k, T], [R, T - k], [R, M + k], [R - k, M], [L, M]]                                              // the top of a P
  return {
    0: [round], O: [round], Q: [round, [[C, B + 1.5], [R, B]]],
    1: [[[C, B], [C, T], [C - 1, T - 1]]],
    2: [[[L, T - k], [L + k, T], [R - k, T], [R, T - k], [R, M + k], [R - k, M], [L + k, M], [L, M - k], [L, B], [R, B]]],
    3: [[[L, T - k], [L + k, T], [R - k, T], [R, T - k], [R, M + k], [R - k, M], [C, M]], [[R - k, M], [R, M - k], [R, B + k], [R - k, B], [L + k, B], [L, B + k]]],
    4: [[[R - 0.75, B], [R - 0.75, T], [L, 2], [R, 2]]],
    5: [[[R, T], [L, T], [L, M], [R - k, M], [R, M - k], [R, B + k], [R - k, B], [L + k, B], [L, B + k]]],
    6: [[[R, T - k], [R - k, T], [L + k, T], [L, T - k], [L, B + k], [L + k, B], [R - k, B], [R, B + k], [R, M - k], [R - k, M], [L, M]]],
    7: [[[L, T], [R, T], [C - 0.5, B]]],
    8: [[[L + k, M], [L, M + k], [L, T - k], [L + k, T], [R - k, T], [R, T - k], [R, M + k], [R - k, M], [L + k, M], [L, M - k], [L, B + k], [L + k, B], [R - k, B], [R, B + k], [R, M - k], [R - k, M]]],
    9: [[[L, B + k], [L + k, B], [R - k, B], [R, B + k], [R, T - k], [R - k, T], [L + k, T], [L, T - k], [L, M + k], [L + k, M], [R, M]]],
    A: [[[L, B], [L, T - k], [L + k, T], [R - k, T], [R, T - k], [R, B]], [[L, M - 0.5], [R, M - 0.5]]],
    B: [[[L, B], ...bowl], [[R - k, M], [R, M - k], [R, B + k], [R - k, B], [L, B]]],
    C: [open], G: [open, [[R, B + k], [R, M], [C, M]]],
    D: [[[L, B], [L, T], [R - k, T], [R, T - k], [R, B + k], [R - k, B], [L, B]]],
    E: [[[R, T], [L, T], [L, B], [R, B]], [[L, M], [R - 1, M]]],
    F: [[[R, T], [L, T], [L, B]], [[L, M], [R - 1, M]]],
    H: [[[L, B], [L, T]], [[R, B], [R, T]], [[L, M], [R, M]]],
    I: [[[C, B], [C, T]]],
    J: [[[R, T], [R, B + k], [R - k, B], [L + k, B], [L, B + k]]],
    K: [[[L, B], [L, T]], [[R, T], [L, M], [R, B]]],
    L: [[[L, T], [L, B], [R, B]]],
    M: [[[L, B], [L, T], [C, M], [R, T], [R, B]]],
    N: [[[L, B], [L, T], [R, B], [R, T]]],
    P: [[[L, B], ...bowl]], R: [[[L, B], ...bowl], [[C, M], [R, B]]],
    S: [[[R, T - k], [R - k, T], [L + k, T], [L, T - k], [L, M + k], [L + k, M], [R - k, M], [R, M - k], [R, B + k], [R - k, B], [L + k, B], [L, B + k]]],
    T: [[[L, T], [R, T]], [[C, T], [C, B]]],
    U: [[[L, T], [L, B + k], [L + k, B], [R - k, B], [R, B + k], [R, T]]],
    V: [[[L, T], [C, B], [R, T]]],
    W: [[[L, T], [L + 0.75, B], [C, M], [R - 0.75, B], [R, T]]],
    X: [[[L, T], [R, B]], [[L, B], [R, T]]],
    Y: [[[L, T], [C, M], [R, T]], [[C, M], [C, B]]],
    Z: [[[L, T], [R, T], [L, B], [R, B]]],
    '-': [[[L + 0.5, M], [R - 0.5, M]]],
  }
})()

/* Baked light: soft shadow where little light of any kind gets in. In crevices and inward corners, at joints, in
   the gap under a part, and under or behind anything bigger. The game's play pass casts no shadows; this is the
   part of them that does not depend on where the light is, so it holds under any of the game's lights.
   amount 0..1: how dark the most shut-in places are. */
function shadowed({ amount = 0.5, part } = {}) {
  return { kind: 'shadowed', needs: 'shade', part, amount, paint(c) {
    // the grid's two looks, and closer than the grid can see: how near the next piece is
    const tight = 1 - _step(0.004, 0.02, c.gap), k = 1 - amount * Math.min(1, c.shade + 0.35 * tight)
    c.col[0] *= k; c.col[1] *= k; c.col[2] *= k
  } }
}
/* Quiet away from a line of sight, for something composed for one eye: a point is darkened and flattened by how far
   off the line from `from` along `ahead` it lies. Within `clear` degrees nothing changes; beyond `full` it is at its
   darkest. amount 0..1: how dark that is. except: parts left as they are. */
function dimmed({ from, ahead = [0, 0, 1], clear = 10, full = 40, amount = 0.6, except = [], part } = {}) {
  const a = v3norm(ahead)
  return { kind: 'dimmed', part, amount, paint(c) {
    if (except.includes(c.part)) return
    const d = v3sub(c.p, from), len = v3len(d) || 1, off = Math.acos(Math.max(-1, Math.min(1, v3dot(d, a) / len))) / DEG
    const k = _step(clear, full, off) * amount
    if (k <= 0) return
    // flatter: toward its own grey, then darker
    const grey = 0.3 * c.col[0] + 0.59 * c.col[1] + 0.11 * c.col[2]
    _toward(c, [grey * 0.6, grey * 0.62, grey * 0.6], k * 0.6)
    c.col[0] *= 1 - k; c.col[1] *= 1 - k; c.col[2] *= 1 - k
  } }
}
const _LETTERS = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 27, 17], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [30, 1, 1, 14, 1, 1, 30], 4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  '.': [0, 0, 0, 0, 0, 12, 12], ',': [0, 0, 0, 0, 12, 4, 8], '-': [0, 0, 0, 31, 0, 0, 0], '/': [1, 1, 2, 4, 8, 16, 16], ':': [0, 12, 12, 0, 12, 12, 0], ' ': [0, 0, 0, 0, 0, 0, 0],
}
// where a point lies on a flat plate set in space: [along `across`, along `up`] from `at`, or null if it is not
// on the plate's face (further than 4 mm from its plane, or on a surface that faces another way)
function _onPlate(c, at, across, up) {
  const n = v3cross(across, up), d = [c.p[0] - at[0], c.p[1] - at[1], c.p[2] - at[2]]
  if (Math.abs(v3dot(d, n)) > 0.004 || Math.abs(v3dot(c.n, n)) < 0.6) return null
  return [v3dot(d, across), v3dot(d, up)]
}
/* Lettering: a stencil, a placard, the name over a switch. Lines of capitals, painted on the surface that lies
   where the writing is put.
   text: one line, or several divided by '\n'. at: the middle of the writing. across: the way it runs. up: the way
   the tops of the letters point (both unit vectors, square to each other). height: of a capital, in metres.
   colour: of the letters. plate: { colour, margin } paints a plate behind them (a placard, a name plate). */
function lettering({ text, at, across = [1, 0, 0], up = [0, 1, 0], height = 0.006, colour = [0.75, 0.74, 0.68], plate, part }) {
  const lines = String(text).toUpperCase().split('\n'), unit = height / 7, pitch = 10 * unit                // a line every ten points
  const widest = Math.max(...lines.map(l => l.length)) * 6 - 1, halfW = widest * unit / 2, halfH = ((lines.length - 1) * pitch + height) / 2
  const m = plate ? (plate.margin === undefined ? height * 0.8 : plate.margin) : 0
  return { kind: 'lettering', part, paint(c) {
    const q = _onPlate(c, at, across, up)
    if (!q || Math.abs(q[0]) > halfW + m || Math.abs(q[1]) > halfH + m) return
    if (plate) { _set(c, plate.colour[0], plate.colour[1], plate.colour[2]); c.metal = 0; c.rough = 0.6 }
    const row = Math.floor((halfH - q[1]) / pitch), y = Math.floor((halfH - q[1] - row * pitch) / unit)
    if (row < 0 || row >= lines.length || y < 0 || y > 6) return
    const line = lines[row], x = Math.floor((q[0] + (line.length * 6 - 1) * unit / 2) / unit), glyph = _LETTERS[line[Math.floor(x / 6)]]
    if (x >= 0 && glyph && x % 6 < 5 && (glyph[y] >> (4 - x % 6)) & 1) { _set(c, colour[0], colour[1], colour[2]); c.metal = 0; c.rough = 0.6 }
  } }
}
/* The face of a dial or a gauge: a ring of ticks, every fifth one longer, and a hand.
   at: its middle. across, up: as for lettering. radius: of the face. face, ink: its two colours.
   ticks: how many. sweep: how many degrees of the ring they cover, centred on the top. hand: where the hand
   points, 0..1 along the sweep (none without it). */
function dial({ at, across = [1, 0, 0], up = [0, 1, 0], radius = 0.02, face = [0.012, 0.012, 0.014], ink = [0.72, 0.72, 0.66], ticks = 20, sweep = 270, hand, part }) {
  return { kind: 'dial', part, paint(c) {
    const q = _onPlate(c, at, across, up)
    if (!q) return
    const r = Math.hypot(q[0], q[1]) / radius
    if (r > 1) return
    _set(c, face[0], face[1], face[2]); c.metal = 0; c.rough = 0.5
    const turn = Math.atan2(q[0], q[1]) / DEG, along = (turn + sweep / 2) / sweep            // 0..1 along the sweep, clockwise
    let on = false
    if (along >= -0.01 && along <= 1.01) {
      const t = along * ticks, near = Math.abs(t - Math.round(t)) * sweep / ticks * DEG * r * radius          // metres to the nearest tick
      on = near < radius * 0.025 && r < 0.92 && r > (Math.round(t) % 5 === 0 ? 0.66 : 0.78)
    }
    if (hand !== undefined) {
      const a = (hand * sweep - sweep / 2) * DEG, alongHand = q[0] * Math.sin(a) + q[1] * Math.cos(a), off = Math.abs(q[0] * Math.cos(a) - q[1] * Math.sin(a))
      on = on || (alongHand > -0.15 * radius && alongHand < 0.72 * radius && off < radius * 0.04) || r < 0.09
    }
    if (on) _set(c, ink[0], ink[1], ink[2])
  } }
}
/* Wear where hands, boots and belts rub: the paint goes thin and then bright round the places named.
   at: a point, or a list of points. reach: how far the wear spreads from each, in metres. amount 0..1. */
function rubbed({ at, reach = 0.04, amount = 0.6, part }) {
  const places = typeof at[0] === 'number' ? [at] : at
  return { kind: 'rubbed', part, amount, paint(c) {
    if (!c.look.polish) return
    let near = Infinity
    for (const p of places) near = Math.min(near, _d2(c.p, p))
    if (near > reach * reach) return
    const k = Math.pow(1 - Math.sqrt(near) / reach, 0.8) * (0.35 + 0.65 * _cloud(c.p, 0.012, c.seed + 107)) * amount * 1.3
    _polished(c, clamp01(k))
  } }
}
/* Oil: dark where it has crept out of a mechanism and run down. at: a point or a list of points it comes from.
   reach: how far it spreads, in metres; it runs three times as far down as it spreads. amount 0..1. */
function oil({ at, reach = 0.05, amount = 0.6, part }) {
  const places = typeof at[0] === 'number' ? [at] : at
  return { kind: 'oil', part, amount, paint(c) {
    let near = Infinity
    for (const p of places) { const x = c.p[0] - p[0], y = c.p[1] - p[1], z = c.p[2] - p[2], down = y < 0 ? y / 3 : y * 1.5; near = Math.min(near, x * x + down * down + z * z) }
    if (near > reach * reach) return
    const run = _n(c.p[0] * 160, c.p[1] * 9, c.p[2] * 160, c.seed + 109), k = _step(0.25, 0.8, (1 - Math.sqrt(near) / reach) * (0.5 + 0.9 * run)) * amount
    if (k > 0) { _toward(c, [0.012, 0.01, 0.007], clamp01(k) * 0.85); _dulled(c, clamp01(k) * 0.85, 0.22) }      // wet: dark and smooth
  } }
}
/* Rivets and screw heads: small round heads painted on, each a dark ring round a paler middle. Paint, not shape:
   at arm's length a 7 mm head is a dot, and a few hundred of them would cost a few thousand triangles.
   at: a list of points on the surface. radius: of a head, in metres. */
function rivets({ at, radius = 0.0035, part }) {
  const cell = radius * 2, grid = new Map(), key = (i, j, k) => i + ',' + j + ',' + k, of = v => Math.floor(v / cell)
  // each head is filed under its own box and the 26 round it, so that a point looks in one box only
  for (const p of at) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    const id = key(of(p[0]) + i, of(p[1]) + j, of(p[2]) + k), list = grid.get(id)
    if (list) list.push(p); else grid.set(id, [p])
  }
  return { kind: 'rivets', part, paint(c) {
    const list = grid.get(key(of(c.p[0]), of(c.p[1]), of(c.p[2])))
    if (!list) return
    let near = Infinity
    for (const p of list) near = Math.min(near, (c.p[0] - p[0]) ** 2 + (c.p[1] - p[1]) ** 2 + (c.p[2] - p[2]) ** 2)
    if (near > radius * radius) return
    c.high += 1000 * radius * 0.35 * (1 - near / (radius * radius))                         // a low dome
    if (near > radius * radius * 0.5) { _toward(c, [0.015, 0.014, 0.012], 0.6); _dulled(c, 0.6, 0.9) }     // the shadowed edge of the head, and the dirt round it
    else if (c.look.polish) _polished(c, 0.75)                                             // its crown, where paint wears through first
    else _set(c, Math.min(1, c.col[0] * 1.3 + 0.02), Math.min(1, c.col[1] * 1.3 + 0.02), Math.min(1, c.col[2] * 1.3 + 0.02))
  } }
}
