// The viewer: everything that turns "this asset, seen like this" into a picture. It runs in the page and is used
// the same way by the command line (through headless Chromium) and by the browser page, so both see one result.
// A view is described by a plain `state` object; the same state always gives the identical picture.
//
// state: { asset, version: 'current' | 'previous', part, show: 'alone' | 'ghost', set: { setting: value },
//          light, film, mode: 'lit' | 'flat' | 'wire' | 'silhouette', man: 'none' | a mannequin | 'in-place' (seated where the asset's `sits` says), game: bool,
//          view: a named view, or cam: { yaw, pitch, zoom, pan: [x, y, z] }, hide: [parts left out],
//          fit: true: a named view of the whole stands as near as holds every corner of the subject, so that it
//               fills the picture whatever its shape (without it the camera clears the subject's bounding sphere,
//               which leaves a wide aircraft small in a wide picture),
//          copies: [[x, y, z]] the subject drawn again at these offsets, metres in its own frame (a formation),
//          pin: [x, y, z] a spot on the asset, metres in its own frame, that a picture of the state rings (a note
//               from a review points at it) }
// Two views are not turned round the asset but seen from inside it, for an asset that says where its user's eye
// is: 'eye' is the game's own camera in play, at that eye (the authentic view); 'eye-<name>' stands at one of the
// asset's named `eyes`, built with that eye's settings, through its lens and near
// plane; 'eye-close' looks from the true eye at the selected part.
// One more thing is not part of what is seen, only of how finely: quick: true paints a small skin, for a picture
// that must come at once (a slider being dragged). It is never written into a link.
// Nor is live: true, a window's word for "do not wait for paint": if the state's painted subject is not there yet,
// a stand-in is drawn (see standIn() below). The command line never says it.
const LABVIEW = (() => {
  const host = LAB_HOST, K = LAB
  const DATA = JSON.parse(document.getElementById('lab-data').textContent)
  for (const a of DATA.assets) for (const f of a.files) K.runSource(K, DATA.sources[f], f)

  const DEFAULTS = { version: 'current', part: null, show: 'ghost', set: {}, light: 'hangar-lamp', film: true, mode: 'lit', man: 'none', game: false, view: 'three-quarter', fit: false, cam: null, hide: null, far: false, copies: null }
  // named views. yaw: degrees round from the front (toward the asset's +x side); pitch: degrees above level;
  // zoom: 1 fits the whole subject; rise: how far up the subject the camera aims (0 foot, 1 top);
  // dist (an asset's own close-up, or a `cam`): metres from what it looks at, in place of zoom
  const VIEWS = {
    'three-quarter': { yaw: 35, pitch: 20, zoom: 1 },
    front: { yaw: 0, pitch: 3, zoom: 1 },
    side: { yaw: 90, pitch: 3, zoom: 1 },
    back: { yaw: 180, pitch: 3, zoom: 1 },
    top: { yaw: 0, pitch: 88, zoom: 1 },
    'close-up': { yaw: 30, pitch: 28, zoom: 2.2, rise: 0.78 },
    // for judging surfaces: very near, on an upper edge and down by the floor
    'material-high': { yaw: 38, pitch: 22, zoom: 4, rise: 0.86 },
    'material-low': { yaw: 22, pitch: 8, zoom: 3.5, rise: 0.14 },
  }
  const QUICK_SKIN = 256                               // points square: painted in a fraction of a second
  // a sheet a quarter the size each way, and no smaller than that: a big asset's patches must still be whole points
  // (an asset gives its sheet's size as  skin: 2048  or as  skin: { size: 2048, ... })
  const quickSkin = def => Math.max(QUICK_SKIN, ((typeof def.skin === 'number' ? def.skin : def.skin && def.skin.size) || 0) / 4)
  // the named eye a state looks from (its declaration in the asset), or null
  const eyeName = state => !state.cam && /^eye-/.test(state.view || '') && state.view !== 'eye-close' ? state.view.slice(4) : null
  const eyeNamed = state => { const n = eyeName(state), def = n && K.REGISTRY.assets[state.asset]; return (def && def.eyes && def.eyes[n]) || null }
  // a state with every default in: a view from a named eye brings that eye's settings
  const fill = state => {
    const st = Object.assign({}, DEFAULTS, state, { set: Object.assign({}, state.set) }), E = eyeNamed(st)
    if (E) Object.assign(st.set, E.set)
    return st
  }

  // ---- subjects: built shapes, uploaded part by part, kept while they are in use ----
  const previous = {}                                  // asset id -> a registry holding its previous version
  function registryFor(id, version) {
    if (version !== 'previous') return K.REGISTRY
    const old = DATA.previous[id]
    if (!old) throw new Error(id + ' has no previous version yet (one appears when a commit changes it)')
    if (!previous[id]) { const r = previous[id] = K.makeRegistry(); for (const [f, text] of Object.entries(old.files)) K.runSource(K, text, f, { asset: r.asset, part: r.part, reference: r.reference, far: r.far, finish: r.finish }) }
    return previous[id]
  }
  const legacy = id => host.legacy.find(l => l.id === id)
  const kept = new Map()
  function keep(key, make) {
    let s = kept.get(key)
    if (s) { kept.delete(key); kept.set(key, s); return s }
    s = make(); kept.set(key, s)
    // the last 14, or fewer if their sheets are large: a 4096 point sheet weighs as much as sixteen of 1024
    const weight = () => [...kept.values()].reduce((n, x) => n + (x.skin ? (x.skin.size / 1024) ** 2 : 0), 0)
    while (kept.size > 1 && (kept.size > 14 || weight() > 36)) { const [k0, old] = kept.entries().next().value; kept.delete(k0); drop(old) }
    return s
  }
  function withMeshes(shape, extra = {}) {
    const meshes = {}, sheet = extra.skin ? host.sheet(extra.skin) : null
    for (const p of shape.parts()) meshes[p] = host.upload(shape.raw ? shape : shape.only(p), sheet)
    return Object.assign({ shape, meshes, sheet, bounds: shape.bounds(), parts: shape.parts() }, extra)
  }
  function drop(s) { for (const h of Object.values(s.meshes)) host.free(h); if (s.sheet) host.freeSheet(s.sheet) }
  // forget everything built so far (the tests use it after changing what a material means)
  function forget() { for (const s of stood.values()) freeStandIn(s); stood.clear(); for (const s of kept.values()) drop(s); kept.clear() }
  // what a state's subject is kept under, and what it is made from
  function wanted(state) {
    const reg = registryFor(state.asset, state.version), values = reg.resolve(state.asset, state.set).plain
    // a composition of its own (a named eye with settings) has its sheet spent for that eye, not for the true one
    const E = eyeNamed(state), own = E && E.set ? eyeName(state) : null
    return { reg, values, own, def: reg.assets[state.asset], far: !!state.far, key: JSON.stringify([state.asset, state.version, values, !!state.quick, !!state.far, own]), family: JSON.stringify([state.asset, state.version, !!state.far, own]) }
  }
  // the painted skin: materials and wear. skin: false in the asset leaves it in its plain colours
  const skinFor = (state, w, b) => { const from = w.own && b.eye && b.eye.eyes[w.own]; return { lens: from ? lensOf(from) : host.eye, from, size: state.far ? QUICK_SKIN : state.quick ? quickSkin(w.def) : undefined } }
  // what is built, with what goes with a subject. One that does not stand on the floor is hung so that its lowest
  // point just clears it
  const about = (w, b, shape) => ({ values: w.values, light: b.light, glow: b.light ? b.light.glow : undefined, def: w.def, eye: b.eye, sits: b.sits, hooks: b.hooks, turns: b.moves, lift: w.def.rests === false ? -shape.bounds().min[1] : 0, from: b.from, family: w.family })
  const latest = {}                                    // family -> the key of the painted subject of it that was last used
  function subject(state) {
    const old = legacy(state.asset)
    if (old) return keep('legacy ' + old.id, () => withMeshes(host.shapeOf(old.build(), 'whole'), { values: {}, glow: old.glow, legacy: old }))
    const w = wanted(state)
    // a window that will not wait for paint (live: true) takes a stand-in until the painted one is there
    if (state.live && !kept.has(w.key) && state.view !== 'skin') return standIn(w)
    const s = keep(w.key, () => {
      const b = w.reg.build(state.asset, w.values, { far: w.far }), painted = K.paintAsset(w.def, b, skinFor(state, w, b))
      return withMeshes(painted.shape, Object.assign(about(w, b, painted.shape), { skin: painted.skin }))
    })
    latest[w.family] = w.key
    return s
  }
  // ---- for a window: nothing waits for paint ----
  // Painting a skin takes seconds; building the shape takes a twentieth of one. So a window draws a stand-in at
  // once and has the skin painted on the side (prepare(), below). The stand-in is the shape as newly built, drawn
  // with what is already painted: every part that has only moved as a whole since the last painted subject (a gun
  // raised, a wheel swung up, the whole turned) is that subject's own painted mesh, moved to where the part now
  // is; a part whose shape has changed carries its paint along if it can, and is drawn in its plain colours if not. Nothing is declared for this: the two shapes
  // are compared, part by part. It is never what a link or the command line gets: those wait for the paint.
  const cornersOf = shape => { const by = {}; for (const t of shape.tris) (by[t.part] || (by[t.part] = [])).push(t.p[0], t.p[1], t.p[2]); return by }
  // The move that takes every point of `a` onto the same point of `b` (lists of [x, y, z], in the same order), as
  // sixteen numbers, a 4 by 4 matrix by columns; 'same' if they have not moved; null if no turn and shift does it.
  function moveOf(a, b) {
    if (a.length !== b.length || !a.length) return null
    const size = K.v3dist(a[0], a.reduce((far, p) => K.v3dist(a[0], p) > K.v3dist(a[0], far) ? p : far, a[0])), tol = 2e-5 + 1e-6 * size
    if (a.every((p, i) => K.v3dist(p, b[i]) < tol)) return 'same'
    // three corners well apart make a frame on each: the first, the one furthest from it, the one furthest off their line
    let i1 = 0, i2 = 0, best = 0
    a.forEach((p, i) => { const d = K.v3dist(a[0], p); if (d > best) { best = d; i1 = i } })
    if (best < 1e-6) return null
    const along = K.v3norm(K.v3sub(a[i1], a[0])); best = 0
    a.forEach((p, i) => { const d = K.v3len(K.v3cross(along, K.v3sub(p, a[0]))); if (d > best) { best = d; i2 = i } })
    if (best < 1e-6) return null
    const frame = q => { const x = K.v3norm(K.v3sub(q[i1], q[0])), z = K.v3norm(K.v3cross(x, K.v3sub(q[i2], q[0]))); return [x, K.v3cross(z, x), z] }
    const A = frame(a), B = frame(b)
    // a point p of a goes to  b0 + B * (A-transposed * (p - a0)): the turn's columns are what it does to x, y and z
    const col = k => [0, 1, 2].map(r => B[0][r] * A[0][k] + B[1][r] * A[1][k] + B[2][r] * A[2][k]), X = col(0), Y = col(1), Z = col(2)
    const to = p => [X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2], X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2], X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]]
    const shift = K.v3sub(b[0], to(a[0]))
    if (!a.every((p, i) => K.v3dist(K.v3add(to(p), shift), b[i]) < tol)) return null
    return [X[0], X[1], X[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, shift[0], shift[1], shift[2], 1]
  }
  const stood = new Map()                              // the last few stand-ins, by the key of what they stand in for
  const freeStandIn = s => { for (const h of s.own) host.free(h) }
  function standIn(w) {
    const baseKey = latest[w.family], base = (baseKey && kept.get(baseKey)) || [...kept.values()].reverse().find(k => k.family === w.family) || null
    let s = stood.get(w.key)
    if (s && s.base === base) { stood.delete(w.key); stood.set(w.key, s); return s }
    if (s) { stood.delete(w.key); freeStandIn(s) }
    const b = w.reg.build(w.def.id, w.values, { far: w.far }), shape = b.shape, now = cornersOf(shape)
    if (base && !base.corners) base.corners = cornersOf(base.shape)
    const meshes = {}, moves = {}, own = [], counts = { moved: 0, reshaped: 0, plain: 0 }
    for (const p of shape.parts()) {
      const move = base && base.corners[p] ? moveOf(base.corners[p], now[p]) : null
      if (move) { meshes[p] = base.meshes[p]; if (move !== 'same') { moves[p] = move; counts.moved++ }; continue }
      // Not one move: the part has changed its shape. If it is still the same triangles in the same order (two guns
      // set wider apart, a blade twisted), each keeps its place on the painted sheet: the paint is carried along.
      // If not (a belt with fewer rounds), there is no paint to carry, and it is shown in its plain colours.
      const fresh = shape.only(p), was = base && base.corners[p] && base.corners[p].length === now[p].length ? base.shape.only(p).tris : null
      const carried = was && base.sheet && fresh.tris.every((tr, i) => tr.mat === was[i].mat && !tr.mark === !was[i].mark)
      own.push(meshes[p] = carried ? host.upload(new K.Shape(fresh.tris.map((tr, i) => was[i].uv ? Object.assign({}, tr, { uv: was[i].uv }) : tr)), base.sheet) : host.upload(fresh, null))
      counts[carried ? 'reshaped' : 'plain']++
    }
    s = Object.assign({ shape, meshes, moves, sheet: null, bounds: shape.bounds(), parts: shape.parts(), skin: null, standIn: counts, base, own }, about(w, b, shape))
    stood.set(w.key, s)
    while (stood.size > 3) { const [k0, gone] = stood.entries().next().value; stood.delete(k0); freeStandIn(gone) }
    return s
  }
  // is a state's painted subject there already? (a window asks before it decides to wait)
  const has = state => { const st = fill(state); return !!legacy(st.asset) || kept.has(wanted(st).key) }
  /* Have a state's skin painted on the side (LABPOOL), and its subject kept as subject() would have made it.
     -> a promise of true when it is newly there, of false when it was there already or a newer request took this
     one's place. Rejects if the page cannot paint on the side: the caller then paints as before. */
  const coming = new Map()                             // what is being painted now, by its key: asked for twice, painted once
  function prepare(state) {
    const st = fill(state)
    if (has(st)) return Promise.resolve(false)
    const w = wanted(st)
    if (!coming.has(w.key)) { const p = painting(st, w); coming.set(w.key, p); const over = () => coming.delete(w.key); p.then(over, over) }
    return coming.get(w.key)
  }
  function painting(st, w) {
    const b = w.reg.build(st.asset, w.values, { far: w.far }), o = skinFor(st, w, b), ask = K.skinAsk(w.def, b, o)
    if (!ask) { subject(Object.assign({}, st, { live: false })); return Promise.resolve(true) }
    return LABPOOL.paint({ asset: st.asset, version: st.version, values: w.values, far: w.far, own: w.own, lens: o.lens, size: o.size, sheet: ask.o.size }, DATA).then(r => {
      if (!r) return false
      if (!kept.has(w.key)) {
        // the shape as the painter returns it: every triangle that is not a mark with its place on the sheet
        const tris = b.shape.tris.map((t, i) => t.mark ? t : Object.assign({}, t, { uv: [0, 1, 2].map(k => [r.uv[i * 6 + k * 2], r.uv[i * 6 + k * 2 + 1]]) })), shape = new K.Shape(tris)
        keep(w.key, () => withMeshes(shape, Object.assign(about(w, b, shape), { skin: r.skin })))
      }
      latest[w.family] = w.key
      return true
    })
  }
  function figure(kind, x) {
    return keep('man ' + kind + ' ' + x.toFixed(2), () => withMeshes(K.mannequin(kind).move([x, 0, 0]), {}))
  }

  // ---- what is in the picture, and what the camera frames ----
  // A part is named in a state by its own name, or by the name of the declared part it was made from: 'flaps' is
  // the left flap and the right one. -> is this built part (a piece) one of those a name means?
  const meant = (s, name) => { const of = s.from || {}; return p => p === name || of[p] === name }
  // what is selected in a subject, kept with it: its box, and every corner of it as x, y, z in one row (for fit)
  function chosen(s, part) {
    const all = s.chosen || (s.chosen = {}), key = part || ''
    if (all[key]) return all[key]
    const mine = part ? meant(s, part) : () => true, tris = part ? s.shape.tris.filter(t => mine(t.part)) : s.shape.tris, points = new Float32Array(tris.length * 9)
    tris.forEach((t, i) => { for (let k = 0; k < 3; k++) points.set(t.p[k], i * 9 + k * 3) })
    return (all[key] = { bounds: part ? new K.Shape(tris).bounds() : s.bounds, points })
  }
  const corners = b => new Float32Array([0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [i & 1 ? b.max[0] : b.min[0], i & 2 ? b.max[1] : b.min[1], i & 4 ? b.max[2] : b.min[2]]))
  function scene(state) {
    const s = subject(state), mine = meant(s, state.part), part = state.part && s.parts.some(mine) ? state.part : null
    const out = (state.hide || []).map(h => meant(s, h)), hidden = p => out.some(h => h(p))
    const items = s.parts.filter(p => (!part || mine(p) || state.show === 'ghost') && !(hidden(p) && !(part && mine(p)))).map(p => ({ mesh: s.meshes[p], ghost: !!part && !mine(p), move: (s.moves && s.moves[p]) || null }))
    const sel = chosen(s, part), points = [sel.points]
    let focus = sel.bounds
    if (state.man === 'in-place') {
      // the figure sits where the asset says a man sits; an asset that says nothing gets no figure
      if (s.sits) { const fig = keep('sits ' + JSON.stringify(s.sits), () => withMeshes(K.sitter(s.sits), {})); for (const p of fig.parts) items.push({ mesh: fig.meshes[p], ghost: false }) }
    } else if (state.man !== 'none') {
      // the figure stands beside the asset, a hand's breadth clear of it
      const fig = figure(state.man, s.bounds.max[0] + 0.42)
      for (const p of fig.parts) items.push({ mesh: fig.meshes[p], ghost: false })
      if (!part) { focus = { min: focus.min.map((v, k) => Math.min(v, fig.bounds.min[k])), max: focus.max.map((v, k) => Math.max(v, fig.bounds.max[k])) }; points.push(corners(fig.bounds)) }
    }
    return { s, part, hidden, items, points, focus: Object.assign({}, focus, { size: K.v3sub(focus.max, focus.min), centre: K.v3mid(focus.min, focus.max) }) }
  }
  // ---- a view that fills the picture ----
  const LENS = 0.2, FILL = 0.9                       // the lab's lens (half its height at 1 m), and how much of the picture a fitted subject may take
  // how far back the camera stands to clear a ball of radius R, whichever way the ball is turned
  const clear = (R, aspect) => R * 1.06 / Math.sin(Math.atan(LENS * Math.min(1, aspect)))
  // Where a camera looking from `yaw` and `pitch` (as in VIEWS) has to look, and from how far, so that every one
  // of the points is just inside a picture `aspect` times as wide as high. points: rows of x, y, z.
  // Each edge of the picture is a plane through the camera; the nearest camera has the outermost point of each
  // side on its plane, so it is found in one pass, with nothing tried twice.
  function fitTo(points, yaw, pitch, aspect, centre) {
    const y = yaw * K.DEG, p = Math.min(89.9, pitch) * K.DEG
    const f = [-Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)]   // the way it looks
    const r = K.v3norm(K.v3cross([0, 1, 0], f)), u = K.v3cross(f, r), tx = LENS * aspect * FILL, ty = LENS * FILL
    let right = -Infinity, left = -Infinity, top = -Infinity, bottom = -Infinity
    for (const row of points) for (let i = 0; i < row.length; i += 3) {
      const a = row[i], b = row[i + 1], c = row[i + 2], x = a * r[0] + b * r[1] + c * r[2], h = a * u[0] + b * u[1] + c * u[2], z = a * f[0] + b * f[1] + c * f[2]
      right = Math.max(right, x - z * tx); left = Math.max(left, -x - z * tx); top = Math.max(top, h - z * ty); bottom = Math.max(bottom, -h - z * ty)
    }
    // the camera, in those three directions: back far enough for the wider of the two fits, and in the middle of both
    const cz = Math.min(-(right + left) / (2 * tx), -(top + bottom) / (2 * ty)), cx = (right - left) / 2, cy = (top - bottom) / 2
    const pos = [0, 1, 2].map(k => r[k] * cx + u[k] * cy + f[k] * cz), dist = K.v3dot(centre, f) - cz
    return { at: K.v3mad(pos, f, dist), dist }
  }
  // From where a camera already stands (a host's walls may have put it there): the way it must look and the lens
  // it needs to just hold the points. No wider than `widest`; past that, `cropped` says not all of it is in the picture.
  function heldFrom(cam, points, aspect, widest = Infinity) {
    let f = K.v3norm(K.v3sub(cam.at, cam.pos)), need = cam.tanY
    for (let pass = 0; pass < 4; pass++) {
      const r = K.v3norm(K.v3cross([0, 1, 0], f)), u = K.v3cross(f, r)
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
      for (const row of points) for (let i = 0; i < row.length; i += 3) {
        const a = row[i] - cam.pos[0], b = row[i + 1] - cam.pos[1], c = row[i + 2] - cam.pos[2], z = a * f[0] + b * f[1] + c * f[2]
        if (z < 0.5) continue                          // beside the camera or behind it: no lens holds that
        const x = (a * r[0] + b * r[1] + c * r[2]) / z, y = (a * u[0] + b * u[1] + c * u[2]) / z
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
      }
      if (x0 > x1) break
      need = Math.max((x1 - x0) / 2 / aspect, (y1 - y0) / 2) / FILL
      // look at the middle of what is seen, and measure again: the middle moves a little as the camera turns
      if (pass < 3) f = K.v3norm([0, 1, 2].map(k => f[k] + r[k] * (x0 + x1) / 2 + u[k] * (y0 + y1) / 2))
    }
    return { at: K.v3mad(cam.pos, f, K.v3dist(cam.at, cam.pos)), tanY: Math.min(widest, need), cropped: need > widest }
  }
  // is this the kind of view `fit` is for: a named view of the whole, not a close-up of a spot on it
  const fits = (state, v) => !!state.fit && !state.cam && v.zoom === 1 && v.rise === undefined && !v.dist && !v.at
  // the camera for a state: far enough back that the subject fits, never nearer than the game's near plane allows
  function camera(state, focus, aspect, points) {
    const v = Object.assign({ pan: [0, 0, 0], zoom: 1 }, state.cam || VIEWS[state.view] || VIEWS['three-quarter'])
    const def = !state.cam && state.view === 'close-up' && state.closeup ? state.closeup : null
    if (def) Object.assign(v, def)
    const R = K.v3len(focus.size) / 2
    let at = K.v3add(v.at ? v.at : [focus.centre[0], v.rise === undefined ? focus.centre[1] : focus.min[1] + focus.size[1] * v.rise, focus.centre[2]], v.pan)
    let dist = clear(R, aspect) / v.zoom, tanY = LENS
    // a view that fills the picture stands where every corner is just in it (points; or the box's own corners)
    const filled = fits(state, v)
    if (filled) ({ at, dist } = fitTo(points || [corners(focus)], v.yaw, v.pitch, aspect, focus.centre))
    const least = R + host.nearest
    // a view that gives `dist` stands that many metres from what it looks at: a part of something too big to be
    // seen whole from close (an aircraft's nose)
    if (v.dist) dist = v.dist
    else if (dist < least) { tanY = LENS * dist / least; dist = least }  // a longer lens, not a nearer camera
    const y = v.yaw * K.DEG, p = v.pitch * K.DEG
    return { pos: K.v3add(at, [dist * Math.sin(y) * Math.cos(p), dist * Math.sin(p), dist * Math.cos(y) * Math.cos(p)]), at, tanY, filled }
  }

  // the camera of the two views from the asset's eye
  const fromEye = state => !state.cam && /^eye(-.+)?$/.test(state.view)
  // the lens of a named eye: the game's, but for what the eye says of its own
  const lensOf = g => Object.assign({}, host.eye, g.fov ? { tanY: Math.tan(g.fov / 2 * K.DEG) } : {}, g.near ? { near: g.near } : {})
  // where a view from the eye looks from, and through what lens: the true eye and the game's lens, or a named eye and its own
  function eyeOf(state, e) {
    if (!e) throw new Error(state.asset + ' has no eye: the view from the eye needs  eye: { at, ahead }  in its asset.js')
    const name = eyeName(state)
    if (!name) return { from: e, lens: host.eye }
    if (!e.eyes[name]) throw new Error(state.asset + ' has no eye named ' + name + ': that view needs  eyes: { ' + name + ': { right, up, back } }  in its asset.js')
    return { from: e.eyes[name], lens: lensOf(e.eyes[name]) }
  }
  function eyeCamera(state, sc, aspect) {
    const { from: e, lens: L } = eyeOf(state, sc.s.eye)
    if (state.view !== 'eye-close') return { pos: e.at, at: K.v3add(e.at, e.ahead), tanY: L.tanY, near: L.near }
    // toward the selected part (or the middle of the whole), through a lens that just holds it
    const f = sc.focus, d = K.v3dist(f.centre, e.at), R = K.v3len(f.size) / 2
    return { pos: e.at, at: f.centre, tanY: Math.min(L.tanY, R * 1.1 / Math.max(d, 1e-3) / Math.min(1, aspect)), near: L.near }
  }
  // A host may keep the camera inside its own walls (host.indoors): an aircraft in a hangar is seen from in the
  // hangar. A view that fills the picture is then fitted again from where the camera was put, through a lens no
  // wider than the host allows (`widest`); `cropped` on the camera says the subject does not all fit from there.
  // A camera a hand has put is not fitted again, only brought in: `nearer` on it says it is not where it was put.
  const cameraFor = (state, sc, aspect, focus, points) => {
    const eye = fromEye(state), held = focus ? points || [corners(focus)] : sc.points, cam = eye ? eyeCamera(state, sc, aspect) : camera(state, focus || sc.focus, aspect, held)
    if (!host.indoors || state.game) return cam
    const put = host.indoors(state.light, spanOf(sc.s), cam, sc.s.lift || 0)
    if (put === cam) return cam
    return cam.filled ? Object.assign({}, put, heldFrom(put, held, aspect, put.widest)) : Object.assign({}, put, { nearer: !eye })
  }

  // a state's camera as numbers a hand can turn: what `cam` would have to be to give the same picture. aspect: how
  // wide the picture is for its height (a view that fills the picture depends on it)
  function camOf(state, aspect = 1) {
    const st = fill(state)
    if (st.cam) return Object.assign({ pan: [0, 0, 0] }, st.cam)
    const sc = scene(st), v = Object.assign({ zoom: 1 }, VIEWS[st.view] || VIEWS['three-quarter']), def = st.view === 'close-up' && sc.s.def && sc.s.def.closeup
    if (def) Object.assign(v, def)
    if (fits(st, v)) return aimed(sc, v.yaw, v.pitch, aspect)
    const rise = v.rise === undefined ? 0 : (v.rise - 0.5) * sc.focus.size[1]
    return Object.assign({ yaw: v.yaw, pitch: v.pitch, zoom: v.zoom, pan: [0, rise, 0] }, v.dist ? { dist: v.dist } : {})
  }
  // the `cam` that looks from yaw and pitch and fills the picture with what a scene frames
  function aimed(sc, yaw, pitch, aspect) {
    const f = fitTo(sc.points, yaw, pitch, aspect, sc.focus.centre)
    return { yaw, pitch, zoom: clear(K.v3len(sc.focus.size) / 2, aspect) / f.dist, pan: K.v3sub(f.at, sc.focus.centre) }
  }
  // The camera of a state, as the `cam` of the same state with another part selected (or none). A camera is
  // measured from what is selected, so the numbers change; the picture does not. The page uses it so that
  // selecting a part does not move the view.
  function camFor(state, part, aspect = 1) {
    const st = fill(state), was = camOf(st, aspect), f0 = scene(st).focus, f1 = scene(Object.assign({}, st, { part })).focus
    const at = K.v3add(f0.centre, was.pan), dist = was.dist || clear(K.v3len(f0.size) / 2, aspect) / was.zoom
    return { yaw: was.yaw, pitch: was.pitch, zoom: clear(K.v3len(f1.size) / 2, aspect) / dist, pan: K.v3sub(at, f1.centre) }
  }
  // the same for any direction: a camera a hand can turn that starts by filling the picture (the page uses it to
  // stand where a drawing of the real thing was drawn from)
  const aim = (state, yaw, pitch, aspect = 1) => aimed(scene(fill(state)), yaw, pitch, aspect)

  // how far an asset reaches across the floor: a host may stand a very large one somewhere of its own
  const spanOf = s => s.bounds ? Math.max(s.bounds.max[0] - s.bounds.min[0], s.bounds.max[2] - s.bounds.min[2]) : 0
  // The camera a state is seen through, as numbers in the asset's own frame: { pos, at, tanY }. The game's own
  // camera too, where the state asks for the game's view. o: as for frame().
  function seen(state, aspect = 1, o = {}) {
    const st = fill(state), sc = scene(st)
    if (st.game) return host.gameCamera(host.lights.find(l => l.gameView).id, spanOf(sc.s), sc.s.lift || 0)
    if (sc.s.def && sc.s.def.closeup) st.closeup = sc.s.def.closeup
    return cameraFor(st, sc, aspect, o.focus, o.points)
  }

  // ---- pictures ----
  // draw one state into the host's canvas. o.focus: frame this box instead (so two subjects share one camera);
  // o.points: with it, the corners a view that fills the picture has to hold (rows of x, y, z), in place of the box's own
  function frame(state, width, height, o = {}) {
    const st = fill(state), sc = scene(st)
    if (sc.s.def && sc.s.def.closeup) st.closeup = sc.s.def.closeup
    const game = st.game, light = game ? host.lights.find(l => l.gameView).id : st.light
    const cam = game ? 'game' : cameraFor(st, sc, width / height, o.focus, o.points)
    host.draw({ items: sc.items, light, film: st.film, mode: st.mode, camera: cam, width, height, inSitu: game, glow: sc.s.glow, lift: sc.s.lift, span: spanOf(sc.s), copies: st.copies, hooks: sc.s.hooks,
      lamp: sc.s.light && sc.s.light.reach ? sc.s.light : null })
    // through: the camera it was drawn through as numbers, the game's own included (for hit() and spot())
    return { subject: sc.s, focus: sc.focus, camera: cam, light, through: game ? host.gameCamera(light, spanOf(sc.s), sc.s.lift || 0) : cam }
  }
  function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
  // a state as a picture of its own (a 2D canvas)
  function tile(state, w, h, o) {
    const c = canvasOf(w, h), g = c.getContext('2d')
    if (state.view === 'skin') {
      // the painted sheet itself, laid flat
      const s = subject(fill(state))
      g.fillStyle = '#2a2c30'; g.fillRect(0, 0, w, h)
      if (s.skin) { const full = canvasOf(s.skin.size, s.skin.size); full.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.skin.pixels), s.skin.size, s.skin.size), 0, 0); g.drawImage(full, 0, 0, w, h) }
      c.info = { subject: s }
    } else if (state.game) {
      // the hangar menu's own frame at 16:9, and from it the square round the asset at one picture point per frame point
      const fw = Math.round(w * 10 / 3), fh = Math.round(fw * 9 / 16), f = frame(state, fw, fh, o)
      const spot = host.gameSpot(f.light, f.subject.bounds.centre, fw / fh, spanOf(f.subject))
      const cx = Math.round((spot.x * .5 + .5) * fw), cy = Math.round((.5 - spot.y * .5) * fh)
      const x0 = Math.max(0, Math.min(fw - w, cx - w / 2)), y0 = Math.max(0, Math.min(fh - h, cy - h / 2))
      g.drawImage(host.canvas, x0, y0, w, h, 0, 0, w, h)
      c.info = Object.assign(f, { frame: [fw, fh], distance: spot.distance })
    } else { c.info = frame(state, w, h, o); g.drawImage(host.canvas, 0, 0) }
    return c
  }
  // A state as the app's window shows it: one whole frame (the game's own whole frame, where the state asks for
  // the game's view), with a ring on the spot the state pins. A link from a review's note draws as this.
  function picture(state, w, h) {
    if (state.view === 'skin') return tile(state, w, h)
    const c = canvasOf(w, h), g = c.getContext('2d')
    c.info = frame(state, w, h); g.drawImage(host.canvas, 0, 0)
    if (state.pin) {
      const s = host.spot(c.info.through, state.pin, w / h), x = (s.x * .5 + .5) * w, y = (.5 - s.y * .5) * h, r = Math.max(9, h / 45)
      // a ring that shows on light and on dark: white inside a dark edge, with the spot itself at its middle
      if (s.ahead) for (const [ink, wide] of [['#000', 5], ['#fff', 2.5]]) {
        g.strokeStyle = g.fillStyle = ink; g.lineWidth = wide
        g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, wide * 0.7, 0, 7); g.fill()
      }
    }
    return c
  }

  const INK = '#d9d5c7', PAPER = '#15171a', FONT = '12px "DejaVu Sans Mono", "Liberation Mono", Menlo, Consolas, monospace'
  function caption(g, text, x, y, w) { g.fillStyle = PAPER; g.fillRect(x, y, w, 18); g.fillStyle = INK; g.font = FONT; g.textBaseline = 'middle'; g.fillText(text, x + 5, y + 9, w - 10) }
  function describe(state, s) {
    const b = s.bounds.size, defs = s.def && s.def.settings || {}
    const set = Object.entries(s.values).filter(([k, v]) => k === 'seed' || (defs[k] && v !== defs[k].default))
    return [state.asset + (state.part ? '/' + state.part : '') + (state.version === 'previous' ? ' (previous)' : '') + (state.far ? ' (far version)' : ''), s.shape.triangles + ' triangles',
      b.map(v => v.toFixed(3)).join(' x ') + ' m (w h d)', set.map(([k, v]) => k + ' ' + v).join(', ')].filter(Boolean).join('   ')
  }
  const lightName = id => host.lights.find(l => l.id === id).label

  /* A contact sheet: labelled tiles of one asset or part.
     o.tile: tile size in points (384 full, 192 small). o.tiles: [{ label, state changes }] to replace the usual twelve;
     an asset can name its own in asset.js (sheet: [...]). An asset with an eye gets one wide picture first: the
     game's own frame from that eye. */
  function sheet(state, o = {}) {
    const st = fill(state), T = o.tile || 384, cols = o.cols || 4
    const usual = [
      { label: 'three-quarter', view: 'three-quarter' }, { label: 'front', view: 'front' }, { label: 'side', view: 'side' }, { label: 'top', view: 'top' },
      { label: 'close-up', view: 'close-up' }, { label: 'material, an upper edge', view: 'material-high' }, { label: 'material, by the floor', view: 'material-low' }, { label: 'the painted skin, laid flat', view: 'skin' },
      { label: 'beside a 1.74 m figure (bands: eye, elbow, waist, knee)', view: 'three-quarter', man: st.man === 'none' ? 'standing' : st.man },
      { label: 'silhouette', view: 'three-quarter', mode: 'silhouette' }, { label: 'wireframe', view: 'three-quarter', mode: 'wire' }, { label: 'game distance', game: true },
    ]
    const whole = legacy(st.asset) ? null : subject(st), own = whole && !st.part && whole.def.sheet
    const tiles = o.tiles || own || usual, rows = Math.ceil(tiles.length / cols)
    const wide = !o.tiles && whole && whole.eye && !st.part, named = wide ? Object.keys(whole.eye.eyes) : [], WH = wide ? Math.round(cols * T * 9 / 16) : 0, head = 40 + (wide ? (1 + named.length) * (WH + 18) : 0)
    const c = canvasOf(cols * T, head + rows * (T + 18)), g = c.getContext('2d')
    g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height)
    let s = whole
    if (wide) { g.drawImage(tile(Object.assign({}, st, { view: 'eye', cam: null }), cols * T, WH), 0, 40); caption(g, 'authentic: from the true eye. ' + host.eye.label, 0, 40 + WH, cols * T) }
    named.forEach((n, k) => { const y = 40 + (k + 1) * (WH + 18); g.drawImage(tile(Object.assign({}, st, { view: 'eye-' + n, cam: null }), cols * T, WH), 0, y); caption(g, n + ': from the eye named so in the asset', 0, y + WH, cols * T) })
    tiles.forEach((t, i) => {
      const ts = Object.assign({}, st, t), pic = tile(ts, T, T), x = (i % cols) * T, y = head + Math.floor(i / cols) * (T + 18)
      s = s || pic.info.subject
      g.drawImage(pic, x, y)
      caption(g, t.game ? 'game distance: ' + pic.info.distance.toFixed(1) + ' m, the menu frame at ' + pic.info.frame.join('x') + ', 1:1' : t.label, x, y + T, T)
    })
    g.fillStyle = INK; g.font = 'bold ' + FONT; g.textBaseline = 'middle'
    g.fillText(describe(st, s), 6, 12, c.width - 12)
    g.font = FONT
    g.fillText(lightName(st.light) + '   film look ' + (st.film ? 'on' : 'off') + '   game ' + DATA.game.commit.slice(0, 7) + '   ' + link(st), 6, 29, c.width - 12)
    return c
  }

  /* Two subjects under one camera, side by side, with what differs between the pictures.
     rows: [{ label, state changes }] (default: three views in the state's light, then game distance). o.diff false leaves the third column out.
     The canvas it returns also has `changed`: for each row, how much of the picture differs. */
  function compare(a, b, o = {}) {
    const A = fill(a), B = fill(b), T = o.tile || 320, withDiff = o.diff !== false
    const rows = o.rows || [{ label: 'three-quarter', view: 'three-quarter' }, { label: 'front', view: 'front' }, { label: 'close-up', view: 'close-up' }, { label: 'game distance', game: true }]
    const cols = withDiff ? 3 : 2, head = 40, c = canvasOf(cols * T, head + rows.length * (T + 18)), g = c.getContext('2d')
    g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height)
    const sa = scene(A), sb = scene(B)
    c.changed = []
    // one camera for both: frame the box that holds the two of them
    const focus = { min: sa.focus.min.map((v, k) => Math.min(v, sb.focus.min[k])), max: sa.focus.max.map((v, k) => Math.max(v, sb.focus.max[k])) }
    focus.size = K.v3sub(focus.max, focus.min); focus.centre = K.v3mid(focus.min, focus.max)
    rows.forEach((r, i) => {
      const y = head + i * (T + 18), pa = tile(Object.assign({}, A, r), T, T, { focus }), pb = tile(Object.assign({}, B, r), T, T, { focus })
      g.drawImage(pa, 0, y); g.drawImage(pb, T, y)
      const what = r.game ? 'game distance, 1:1' : r.label + (r.light ? ', ' + lightName(r.light) : '')
      caption(g, (o.names ? o.names[0] : 'A') + ': ' + what, 0, y + T, T); caption(g, (o.names ? o.names[1] : 'B') + ': ' + what, T, y + T, T)
      if (withDiff) {
        const da = pa.getContext('2d').getImageData(0, 0, T, T), db = pb.getContext('2d').getImageData(0, 0, T, T), out = g.createImageData(T, T)
        let n = 0
        for (let k = 0; k < da.data.length; k += 4) {
          const d = Math.max(Math.abs(da.data[k] - db.data[k]), Math.abs(da.data[k + 1] - db.data[k + 1]), Math.abs(da.data[k + 2] - db.data[k + 2]))
          if (d > 12) n++
          out.data[k] = out.data[k + 1] = out.data[k + 2] = Math.min(255, 24 + d * 4); out.data[k + 3] = 255
        }
        g.putImageData(out, 2 * T, y)
        c.changed.push(r.label + ' ' + (100 * n / (T * T)).toFixed(1) + '%')
        caption(g, 'difference x4: ' + (100 * n / (T * T)).toFixed(1) + '% of the picture changed', 2 * T, y + T, T)
      }
    })
    g.fillStyle = INK; g.font = 'bold ' + FONT; g.textBaseline = 'middle'
    g.fillText((o.names ? o.names[0] + ': ' : 'A: ') + describe(A, sa.s), 6, 12, c.width - 12)
    g.fillText((o.names ? o.names[1] + ': ' : 'B: ') + describe(B, sb.s), 6, 29, c.width - 12)
    return c
  }

  // ---- numbers from pictures ----
  const lum = (d, k) => 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]
  const pixels = (state, n, o) => tile(state, n, n, o).getContext('2d').getImageData(0, 0, n, n).data
  // how bright the asset is in a picture, and the floor round it: mean of the picture's own values (0..255)
  function look(state, n = 192) {
    const st = fill(state), lit = pixels(st, n), mask = pixels(Object.assign({}, st, { mode: 'silhouette' }), n)
    let sum = 0, count = 0, clipped = 0, around = 0, na = 0
    for (let k = 0; k < lit.length; k += 4) {
      const v = lum(lit, k)
      if (mask[k] < 128) { sum += v; count++; if (Math.max(lit[k], lit[k + 1], lit[k + 2]) >= 250) clipped++ } else { around += v; na++ }
    }
    return { mean: count ? sum / count : 0, clipped: count ? clipped / count : 0, cover: count / (n * n), around: na ? around / na : 0 }
  }
  // how different two states look: the share of the subject's picture points that differ visibly, and by how much
  function differ(a, b, n = 192) {
    const A = fill(a), B = fill(b), sa = scene(A), sb = scene(B)
    const focus = { min: sa.focus.min.map((v, k) => Math.min(v, sb.focus.min[k])), max: sa.focus.max.map((v, k) => Math.max(v, sb.focus.max[k])) }
    focus.size = K.v3sub(focus.max, focus.min); focus.centre = K.v3mid(focus.min, focus.max)
    const pa = pixels(A, n, { focus }), pb = pixels(B, n, { focus })
    const ma = pixels(Object.assign({}, A, { mode: 'silhouette' }), n, { focus }), mb = pixels(Object.assign({}, B, { mode: 'silhouette' }), n, { focus })
    let inside = 0, changed = 0, total = 0
    for (let k = 0; k < pa.length; k += 4) {
      if (ma[k] >= 128 && mb[k] >= 128) continue
      inside++
      const d = Math.max(Math.abs(pa[k] - pb[k]), Math.abs(pa[k + 1] - pb[k + 1]), Math.abs(pa[k + 2] - pb[k + 2]))
      total += d; if (d > 16) changed++
    }
    return { changed: inside ? changed / inside : 0, mean: inside ? total / inside : 0 }
  }
  // What is under a point of the picture (nx, ny from -1 to 1; the picture is `aspect` times as wide as high):
  // { piece: the built part, part: the declared part it was made from, point: where on it, in the asset's own
  // metres, far: metres from the camera }, or null beside the subject. Parts left out of the picture are not hit.
  // cam: the camera the picture was drawn through, where the caller has it (frame() gives it back as `through`).
  function hit(state, nx, ny, aspect, cam) {
    const st = fill(state), sc = scene(st), r = host.ray(cam || seen(st, aspect), nx, ny, aspect), mine = meant(sc.s, sc.part)
    let best = Infinity, piece = null
    for (const t of sc.s.shape.tris) {
      if (sc.part && mine(t.part) ? false : sc.hidden(t.part) || (sc.part && st.show === 'alone')) continue   // only what is drawn can be hit
      const e1 = K.v3sub(t.p[1], t.p[0]), e2 = K.v3sub(t.p[2], t.p[0]), h = K.v3cross(r.dir, e2), a = K.v3dot(e1, h)
      if (Math.abs(a) < 1e-12) continue
      const s = K.v3sub(r.from, t.p[0]), u = K.v3dot(s, h) / a, q = K.v3cross(s, e1), v = K.v3dot(r.dir, q) / a, d = K.v3dot(e2, q) / a
      if (u >= 0 && v >= 0 && u + v <= 1 && d > 0 && d < best) { best = d; piece = t.part }
    }
    return piece === null ? null : { piece, part: (sc.s.from || {})[piece] || piece, point: K.v3mad(r.from, r.dir, best), far: best }
  }
  // The other way round: where a spot on the asset falls in the picture. -> { x, y: from -1 to 1, far: metres from
  // the camera, ahead: false behind the camera }. covered(): is something of the asset in front of the spot.
  // Finding that out is a hit(), which costs far more than spot() does.
  const spot = (state, point, aspect, cam) => host.spot(cam || seen(state, aspect), point, aspect)
  function covered(state, point, aspect, cam) {
    const c = cam || seen(state, aspect), s = host.spot(c, point, aspect)
    if (!s.ahead || Math.abs(s.x) > 1 || Math.abs(s.y) > 1) return false
    const h = hit(state, s.x, s.y, aspect, c)
    return !!h && h.far < s.far - Math.max(0.02, s.far * 0.01)
  }
  /* The hinges a hand can turn. For the part a state selects: each of the asset's moves that turns it, and after
     each the move that carries that one (a gun's rise, then its turret's swing), as the asset stands in this
     state. -> [{ name, setting, value, min, max, step, unit, per: degrees to one unit of the setting,
     at: the point of the hinge line beside the part, axis: the line's direction (a turn about it is
     K.v3about(point, at, axis, degrees)), toward: from `at` to the middle of the part, reach: how far that is,
     round: how far the part's farthest corner is from the hinge line }].
     A move whose setting has no range (a switch) is left out. Nothing here changes the state: the page's handle
     changes the setting, as its slider does. */
  function hinges(state) {
    const st = fill(state), sc = scene(st), s = sc.s, list = s.turns || []
    if (!sc.part || !list.length) return []
    const mine = meant(s, sc.part), byName = Object.fromEntries(list.map(m => [m.name, m])), chain = []
    const defs = Object.fromEntries(registryFor(st.asset, st.version).settings(st.asset).map(d => [d.name, d]))
    for (let m of list.filter(m => m.parts.some(mine))) while (m && !chain.includes(m)) { chain.push(m); m = byName[m.after] }
    // the box of the parts a move names, as far as they are built and selected; the whole selection's otherwise
    const boxOf = m => {
      const boxes = m.parts.filter(p => s.parts.includes(p)).map(p => chosen(s, p).bounds).filter(Boolean)
      return boxes.length ? { min: [0, 1, 2].map(k => Math.min(...boxes.map(b => b.min[k]))), max: [0, 1, 2].map(k => Math.max(...boxes.map(b => b.max[k]))) } : chosen(s, sc.part).bounds
    }
    return chain.filter(m => defs[m.setting] && defs[m.setting].kind === 'number').map(m => {
      const d = defs[m.setting], box = boxOf(m), mid = K.v3mid(box.min, box.max), axis = K.v3norm(m.axis), at = K.v3mad(m.pivot, axis, K.v3dot(K.v3sub(mid, m.pivot), axis))
      const off = p => { const v = K.v3sub(p, at); return K.v3len(K.v3mad(v, axis, -K.v3dot(v, axis))) }
      const corners = [0, 1, 2, 3, 4, 5, 6, 7].map(n => [0, 1, 2].map(k => (n >> k & 1 ? box.max : box.min)[k]))
      return { name: m.name, setting: m.setting, value: s.values[m.setting], min: d.min, max: d.max, step: d.step || (d.max - d.min) / 200, unit: d.unit || '', per: m.per === undefined ? 1 : m.per,
        at, axis, toward: K.v3sub(mid, at), reach: K.v3dist(mid, at), round: Math.max(...corners.map(off)) }
    })
  }
  // which built part is under a point of the picture
  const pick = (state, nx, ny, aspect) => { const h = hit(state, nx, ny, aspect); return h ? h.piece : null }

  // what the eye of an asset sees, in numbers (eyeReport() in core/checks/eye.js), through the game's lens
  function eyeReport(state) {
    const st = fill(state), s = subject(st), { from, lens } = eyeOf(st, s.eye)
    return K.eyeReport(s.shape, from, lens, { sheet: s.skin ? s.skin.size : 0 })
  }

  // ---- links: a state as text, for the address bar and the command line ----
  const SHORT = { asset: 'a', version: 'v', part: 'p', show: 'show', light: 'l', film: 'f', mode: 'm', man: 'man', game: 'g', view: 'view', fit: 'fit', far: 'far' }
  function link(state) {
    const st = fill(state), out = []
    for (const [k, short] of Object.entries(SHORT)) if (st[k] !== DEFAULTS[k] && st[k] !== null && !((k === 'view' || k === 'fit') && st.cam) && !(k === 'show' && !st.part)) out.push(short + '=' + encodeURIComponent(typeof st[k] === 'boolean' ? +st[k] : st[k]))
    if (st.hide && st.hide.length) out.push('hide=' + st.hide.map(encodeURIComponent).join(','))
    if (st.cam) out.push('cam=' + [st.cam.yaw, st.cam.pitch, st.cam.zoom, ...(st.cam.pan || [0, 0, 0])].map(v => +(+v).toFixed(3)).join(','))
    if (st.pin) out.push('pin=' + st.pin.map(v => +(+v).toFixed(4)).join(','))   // a tenth of a millimetre: on a small thing a whole one shows
    const set = Object.entries(st.set); if (set.length) out.push('s=' + set.map(([k, v]) => k + ':' + encodeURIComponent(v)).join(';'))
    return '#' + out.join('&')
  }
  function unlink(text) {
    const st = {}, long = Object.fromEntries(Object.entries(SHORT).map(([k, v]) => [v, k]))
    for (const kv of text.replace(/^.*#/, '').split('&')) {
      const i = kv.indexOf('='); if (i < 0) continue
      const k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1))
      if (k === 'cam') { const n = v.split(',').map(Number); st.cam = { yaw: n[0], pitch: n[1], zoom: n[2] || 1, pan: [n[3] || 0, n[4] || 0, n[5] || 0] } }
      else if (k === 'pin') { const n = v.split(',').map(Number); if (n.length === 3 && n.every(Number.isFinite)) st.pin = n }
      else if (k === 'hide') st.hide = kv.slice(i + 1).split(',').filter(Boolean).map(decodeURIComponent)
      else if (k === 's') { st.set = {}; for (const p of kv.slice(i + 1).split(';')) { const j = p.indexOf(':'), val = decodeURIComponent(p.slice(j + 1)); st.set[p.slice(0, j)] = val === 'true' ? true : val === 'false' ? false : isNaN(val) || val === '' ? val : +val } }
      else if (long[k]) st[long[k]] = ['film', 'game', 'far', 'fit'].includes(long[k]) ? v === '1' : v
    }
    return st
  }

  // what there is to look at: for the tree, the command line and the docs
  function catalogue() {
    return {
      assets: K.REGISTRY.list().map(id => { const a = K.REGISTRY.assets[id]; return Object.assign(K.REGISTRY.layoutFor(id), { id, status: a.status, about: a.about, parts: Object.keys(a.parts), eye: !!a.eye, eyes: a.eye ? Object.keys(a.eyes || {}) : [], settings: K.REGISTRY.settings(id).map(s => ({ name: s.name, kind: s.kind, default: s.default, min: s.min, max: s.max, step: s.step, unit: s.unit, note: s.note, choices: s.choices })), previous: DATA.previous[id] ? { commit: DATA.previous[id].commit, date: DATA.previous[id].date } : null }) }),
      legacy: host.legacy.map(l => ({ id: l.id, like: l.like, call: l.call })),
      lights: host.lights.map(l => ({ id: l.id, label: l.label, short: l.short || l.label, note: l.note, opens: !!l.opens, floor: !!l.floor })),
      views: Object.keys(VIEWS).concat('skin', 'eye', 'eye-close'), eye: host.eye, mannequins: Object.keys(K.MANNEQUINS).concat('in-place'), game: DATA.game, facts: host.facts(),
    }
  }

  /* The asset's outline over a drawing of the real thing: one picture for each view of each of the reference's
     `drawings`. A drawing: { file, set: settings to build the asset with (flying attitude), views: [...] }.
     A view: { name, right, up: the asset's directions that run right and up in the drawing,
               origin: where the asset's own origin falls in the drawing, in its points,
               scale: [across, up] points to the metre, crop: [x, y, width, height] of the drawing to show }.
     Nothing is projected with perspective: a drawing has none. o.width: how wide each picture is, in points. */
  async function overlay(state, o = {}) {
    const st = fill(state), ref = K.REGISTRY.assets[st.asset].reference, dir = DATA.assets.find(a => a.id === st.asset).dir + '/reference/'
    if (!ref || !(ref.drawings || []).length) throw new Error(st.asset + ' has no drawing in its reference')
    const tiles = []
    for (const d of ref.drawings) {
      const img = new Image()
      img.src = DATA.images[dir + d.file]
      await img.decode()
      const tris = K.buildAsset(st.asset, Object.assign({}, st.set, d.set)).shape.tris
      for (const v of d.views) {
        const [cx, cy, cw, ch] = v.crop, k = (o.width || 1400) / cw, c = canvasOf(Math.round(cw * k), Math.round(ch * k) + 18), g = c.getContext('2d')
        g.fillStyle = '#fff'; g.fillRect(0, 18, c.width, c.height)
        g.drawImage(img, cx, cy, cw, ch, 0, 18, c.width, c.height - 18)
        // the asset as one flat shape, then laid over the drawing so that both show
        const flat = canvasOf(c.width, c.height), f = flat.getContext('2d'), at = p => [(v.origin[0] + K.v3dot(p, v.right) * v.scale[0] - cx) * k, (v.origin[1] - K.v3dot(p, v.up) * v.scale[1] - cy) * k + 18]
        f.fillStyle = '#d8281e'; f.beginPath()
        for (const t of tris) {
          // every triangle wound the same way round, or a face and the one behind it would cancel
          const a = at(t.p[0]), b = at(t.p[1]), e = at(t.p[2]), turn = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0])
          f.moveTo(a[0], a[1]); f.lineTo(...(turn > 0 ? b : e)); f.lineTo(...(turn > 0 ? e : b)); f.closePath()
        }
        f.fill('nonzero')
        g.globalAlpha = 0.38; g.drawImage(flat, 0, 0); g.globalAlpha = 1
        caption(g, st.asset + ' over ' + d.file + ', ' + v.name + '   red: the model; black: the drawing', 0, 0, c.width)
        tiles.push(c)
      }
    }
    const sheet = canvasOf(Math.max(...tiles.map(t => t.width)), tiles.reduce((h, t) => h + t.height, 0)), g = sheet.getContext('2d')
    let y = 0
    for (const t of tiles) { g.drawImage(t, 0, y); y += t.height }
    return sheet
  }

  return { DATA, DEFAULTS, VIEWS, fill, subject, has, prepare, moveOf, forget, scene, camera, camOf, camFor, aim, seen, frame, tile, picture, sheet, compare, overlay, look, differ, pick, hit, spot, hinges, covered, eyeReport, link, unlink, catalogue, legacy,
    // how finely the host draws, for a window on a slower graphics card (the command line never asks: it draws at the host's best)
    quality: level => host.quality ? host.quality(level) : { level: 'high', sharpness: 2, share: 1, most: Infinity }, qualities: host.qualities || ['high'], qualityNotes: host.qualityNotes || {},
    // a picture that is kept (saved, or shown as a sheet) is drawn as the command line draws it, whatever the window is set to
    kept: make => { if (!host.quality || !host.saves) return make(); const was = host.quality().level; host.quality(host.saves); try { return make() } finally { host.quality(was) } },
    // for the command line: pictures as PNG data
    png: canvas => canvas.toDataURL('image/png'), canvas: host.canvas }
})()
