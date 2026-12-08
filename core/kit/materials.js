// Materials and wear: what paintSkin() paints with. A material is chosen where a shape is built
// (box({ material: 'wood', colour })) and gives every point its base look, using the colour as its tint.
// Wear is a list of layers an asset declares once, laid over the materials in order:
//   wear: s => [chips({ amount: s.wear }), rust({ amount: 0.6 }), streaks({}), dust({}), grime({})]
// Every layer is driven by the shape: see the top of skin.js for what a point knows about where it is.
//
// One rule comes from the game's shader and shapes all of this: only a neutral grey point of the sheet can shine
// (bare steel, tin, pale enamel, glass); anything coloured, very dark or very light is matt. So worn-through
// metal is painted grey and catches the light, and rust, dirt and dust are coloured and dull it.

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
// not chip). rusts: the metal under it rusts. polish(c, k): what rubbing does to it.
const MATERIAL_LOOKS = {
  paint: { note: 'plain matt colour: the default',
    paint(c) { _tinted(c, 0.92 + 0.16 * _cloud(c.p, 0.05, c.seed)) } },
  wood: { note: 'bare sawn wood: grain along each board, every board its own tone',
    paint(c) { const w = _woodAt(c, c.tint); _set(c, w[0], w[1], w[2]) },
    under(c) { const w = _woodAt(c, c.tint); return [w[0] * 1.2, w[1] * 1.17, w[2] * 1.1] },       // a fresh bruise is paler
    polish(c, k) { const m = _lum(c.col) * 1.15; _toward(c, [m * 1.1, m, m * 0.82], k * 0.4) } },    // rubbed smooth and pale
  'painted wood': { note: 'paint over wood: the grain ghosts through, chips show the wood',
    paint(c) { const w = _woodAt(c, [1, 1, 1]), k = 0.72 + 0.3 * w[1]; _tinted(c, k * (0.94 + 0.12 * _cloud(c.p, 0.04, c.seed))) },
    under(c) { return _woodAt(c, _RAW_WOOD) },
    polish(c, k) { _toward(c, _woodAt(c, _RAW_WOOD), k * 0.5) } },
  'painted steel': { note: 'paint over sheet steel: chips show bright metal, which then rusts', rusts: true,
    paint(c) {
      // paint is never one colour: faded in broad patches, chalky in small ones, faintly run where rain has dried
      const broad = _cloud(c.p, 0.3, c.seed + 5), mid = _cloud(c.p, 0.06, c.seed), fine = _n(c.p[0] * 350, c.p[1] * 350, c.p[2] * 350, c.seed)
      const run = _n(c.p[0] * 90, c.p[1] * 4, c.p[2] * 90, c.seed + 9), k = 0.74 + 0.34 * broad + 0.16 * mid - 0.06 * fine - 0.08 * _step(0.55, 0.8, run)
      const chalk = 0.1 * _step(0.5, 0.85, broad), g = _lum(c.tint) * k          // faded paint goes greyer as well as paler
      _set(c, mix(c.tint[0] * k, g * 1.15, chalk), mix(c.tint[1] * k, g * 1.15, chalk), mix(c.tint[2] * k, g * 1.15, chalk))
    },
    under(c) { return _steelAt(c, _STEEL) },
    polish(c, k) { _toward(c, _steelAt(c, _STEEL * 1.2), k * 0.6) } },
  steel: { note: 'bare or tinned steel. Its colour only sets how dark it is: it stays grey so that it shines', rusts: true,
    paint(c) { const s = _steelAt(c, Math.min(0.6, Math.max(0.17, _lum(c.tint)))); _set(c, s[0], s[1], s[2]) },
    polish(c, k) { const s = _steelAt(c, 0.5); _toward(c, s, k * 0.5) } },
  enamel: { note: 'vitreous enamel on steel: glassy; chips are dark craters down to the iron. Pale enamel shines, coloured enamel is matt (the game\'s shader)', rusts: true, sealed: true,
    paint(c) {
      const t = c.tint, chroma = Math.max(t[0], t[1], t[2]) - Math.min(t[0], t[1], t[2]), pool = 0.97 + 0.05 * _cloud(c.p, 0.025, c.seed)
      if (chroma > 0.06) _tinted(c, pool); else { const v = Math.min(0.7, _lum(t)) * pool; _set(c, v, v, v * 0.985) }
    },
    under(c) { const v = 0.022 + 0.02 * _n(c.p[0] * 500, c.p[1] * 500, c.p[2] * 500, c.seed); return [v, v * 0.95, v] } },
  brass: { note: 'brass. Matt in this game: its shader lets only grey metal shine',
    paint(c) { _tinted(c, 0.85 + 0.3 * _cloud(c.p, 0.02, c.seed)) } },
  rubber: { note: 'black rubber: dull, never quite black',
    paint(c) { const v = 0.02 + 0.012 * _cloud(c.p, 0.02, c.seed); _set(c, v, v, v * 1.05) } },
  glass: { note: 'glass. The sheet marks it see-through (clear), and a part that is all glass is given to the game\'s glazing pass: in the play frame that is a mirror for the sky you can partly see through; the hangar pass has no clear glass, so there it is a dark mirror: grey, to catch the light', clear: true,
    paint(c) { const v = Math.min(0.3, Math.max(0.1, _lum(c.tint))) * (0.96 + 0.08 * _cloud(c.p, 0.04, c.seed)); _set(c, v, v, v) } },
  cloth: { note: 'canvas, webbing, rope: a fine weave',
    paint(c) { _tinted(c, 0.8 + 0.25 * _n(c.p[0] * 700, c.p[1] * 700, c.p[2] * 700, c.seed) + 0.1 * _cloud(c.p, 0.05, c.seed)) } },
  flame: { note: 'gives off its own light',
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
    _toward(c, c.look.under(c), m); c.chipped = m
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
    _toward(c, [mix(_SKIN_RUST[0], _SKIN_RUST_DARK[0], dark), mix(_SKIN_RUST[1], _SKIN_RUST_DARK[1], dark), mix(_SKIN_RUST[2], _SKIN_RUST_DARK[2], dark)], k); c.rusted = k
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
    _toward(c, c.look.rusts ? [0.1, 0.045, 0.02] : _SKIN_DIRT, clamp01(run * amount * 1.3))
  } }
}
/* Dust settled on whatever faces up, thicker in the open, thin where things are handled. amount 0..1. */
function dust({ amount = 0.5, part } = {}) {
  return { kind: 'dust', part, amount, paint(c) {
    if (c.up < 0.3) return
    const k = _step(0.3, 0.9, c.up) * (0.35 + 0.65 * _cloud(c.p, 0.06, c.seed + 71)) * (0.45 + 0.55 * clamp01(c.edge / 0.012)) * amount
    _toward(c, _SKIN_DUST, clamp01(k * 0.75))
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
    _toward(c, _SKIN_DIRT, k * k * 0.75); const thin = 1 - 0.45 * k * (1 - k); c.col[0] *= thin; c.col[1] *= thin * 0.97; c.col[2] *= thin * 0.92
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
    c.col[0] *= dark; c.col[1] *= dark * 0.97; c.col[2] *= dark * 0.93
  } }
}
/* Rubbing: edges and corners handled for years. Wood goes pale and smooth, paint wears thin to bright metal.
   amount 0..1. reach: how far in from an edge, in metres. */
function polish({ amount = 0.5, reach = 0.02, part } = {}) {
  return { kind: 'polish', part, amount, paint(c) {
    if (!c.look.polish || c.chipped > 0.5) return
    const k = Math.pow(1 - clamp01(c.edge / reach), 1.5) * (0.4 + 0.6 * _cloud(c.p, 0.03, c.seed + 79)) * amount
    if (k > 0) c.look.polish(c, clamp01(k))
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
    if (c.look.under) _toward(c, c.look.under(c), line * 0.75); else _toward(c, [c.col[0] * 1.4, c.col[1] * 1.4, c.col[2] * 1.4], line * 0.5)
  } }
}
/* Soot from a flame: darkens everything between two heights, thickest at the top. amount 0..1. */
function soot({ from = 0, to = 1, amount = 0.5, part } = {}) {
  return { kind: 'soot', part, amount, paint(c) {
    const k = _step(from, to, c.p[1]) * (0.5 + 0.5 * _cloud(c.p, 0.03, c.seed + 83)) * amount
    if (k > 0) _toward(c, [0.012, 0.011, 0.01], clamp01(k))
  } }
}
