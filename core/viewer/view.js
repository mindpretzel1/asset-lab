// The viewer: everything that turns "this asset, seen like this" into a picture. It runs in the page and is used
// the same way by the command line (through headless Chromium) and by the browser page, so both see one result.
// A view is described by a plain `state` object; the same state always gives the identical picture.
//
// state: { asset, version: 'current' | 'previous', part, show: 'alone' | 'ghost', set: { setting: value },
//          light, film, mode: 'lit' | 'flat' | 'wire' | 'silhouette', man: 'none' | a mannequin | 'in-place' (seated where the asset's `sits` says), game: bool,
//          view: a named view, or cam: { yaw, pitch, zoom, pan: [x, y, z] }, hide: [parts left out],
//          copies: [[x, y, z]] the subject drawn again at these offsets, metres in its own frame (a formation) }
// Two views are not turned round the asset but seen from inside it, for an asset that says where its user's eye
// is: 'eye' is the game's own camera in play, at that eye (the authentic view); 'eye-<name>' stands at one of the
// asset's named `eyes`, built with that eye's settings, through its lens and near
// plane; 'eye-close' looks from the true eye at the selected part.
// One more thing is not part of what is seen, only of how finely: quick: true paints a small skin, for a picture
// that must come at once (a slider being dragged). It is never written into a link.
const LABVIEW = (() => {
  const host = LAB_HOST, K = LAB
  const DATA = JSON.parse(document.getElementById('lab-data').textContent)
  for (const a of DATA.assets) for (const f of a.files) K.runSource(K, DATA.sources[f], f)

  const DEFAULTS = { version: 'current', part: null, show: 'ghost', set: {}, light: 'hangar-lamp', film: true, mode: 'lit', man: 'none', game: false, view: 'three-quarter', cam: null, hide: null, far: false, copies: null }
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
  const quickSkin = def => Math.max(QUICK_SKIN, ((def.skin && def.skin.size) || 0) / 4)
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
  function forget() { for (const s of kept.values()) drop(s); kept.clear() }
  function subject(state) {
    const old = legacy(state.asset)
    if (old) return keep('legacy ' + old.id, () => withMeshes(host.shapeOf(old.build(), 'whole'), { values: {}, glow: old.glow, legacy: old }))
    const reg = registryFor(state.asset, state.version)
    const values = reg.resolve(state.asset, state.set).plain
    // a composition of its own (a named eye with settings) has its sheet spent for that eye, not for the true one
    const E = eyeNamed(state), own = E && E.set ? eyeName(state) : null
    return keep(JSON.stringify([state.asset, state.version, values, !!state.quick, !!state.far, own]), () => {
      const b = reg.build(state.asset, values, { far: !!state.far }), def = reg.assets[state.asset], from = own && b.eye && b.eye.eyes[own]
      // the painted skin: materials and wear. skin: false in the asset leaves it in its plain colours
      const painted = K.paintAsset(def, b, { lens: from ? lensOf(from) : host.eye, from, size: state.far ? QUICK_SKIN : state.quick ? quickSkin(def) : undefined })
      // one that does not stand on the floor is hung so that its lowest point just clears it
      const lift = def.rests === false ? -painted.shape.bounds().min[1] : 0
      return withMeshes(painted.shape, { values, skin: painted.skin, light: b.light, glow: b.light ? b.light.glow : undefined, def, eye: b.eye, sits: b.sits, hooks: b.hooks, lift })
    })
  }
  function figure(kind, x) {
    return keep('man ' + kind + ' ' + x.toFixed(2), () => withMeshes(K.mannequin(kind).move([x, 0, 0]), {}))
  }

  // ---- what is in the picture, and what the camera frames ----
  function scene(state) {
    const s = subject(state), part = state.part && s.parts.includes(state.part) ? state.part : null
    const hidden = state.hide || []
    const items = s.parts.filter(p => (!part || p === part || state.show === 'ghost') && !(hidden.includes(p) && p !== part)).map(p => ({ mesh: s.meshes[p], ghost: !!part && p !== part }))
    let focus = part ? s.shape.only(part).bounds() : s.bounds
    if (state.man === 'in-place') {
      // the figure sits where the asset says a man sits; an asset that says nothing gets no figure
      if (s.sits) { const fig = keep('sits ' + JSON.stringify(s.sits), () => withMeshes(K.sitter(s.sits), {})); for (const p of fig.parts) items.push({ mesh: fig.meshes[p], ghost: false }) }
    } else if (state.man !== 'none') {
      // the figure stands beside the asset, a hand's breadth clear of it
      const fig = figure(state.man, s.bounds.max[0] + 0.42)
      for (const p of fig.parts) items.push({ mesh: fig.meshes[p], ghost: false })
      if (!part) focus = { min: focus.min.map((v, k) => Math.min(v, fig.bounds.min[k])), max: focus.max.map((v, k) => Math.max(v, fig.bounds.max[k])) }
    }
    return { s, items, focus: Object.assign({}, focus, { size: K.v3sub(focus.max, focus.min), centre: K.v3mid(focus.min, focus.max) }) }
  }
  // the camera for a state: far enough back that the subject fits, never nearer than the game's near plane allows
  function camera(state, focus, aspect) {
    const v = Object.assign({ pan: [0, 0, 0], zoom: 1 }, state.cam || VIEWS[state.view] || VIEWS['three-quarter'])
    const def = !state.cam && state.view === 'close-up' && state.closeup ? state.closeup : null
    if (def) Object.assign(v, def)
    const R = K.v3len(focus.size) / 2, lens = 0.2
    const at = K.v3add(v.at ? v.at : [focus.centre[0], v.rise === undefined ? focus.centre[1] : focus.min[1] + focus.size[1] * v.rise, focus.centre[2]], v.pan)
    let dist = R * 1.06 / Math.sin(Math.atan(lens * Math.min(1, aspect))) / v.zoom, tanY = lens
    const least = R + host.nearest
    // a view that gives `dist` stands that many metres from what it looks at: a part of something too big to be
    // seen whole from close (an aircraft's nose)
    if (v.dist) dist = v.dist
    else if (dist < least) { tanY = lens * dist / least; dist = least }  // a longer lens, not a nearer camera
    const y = v.yaw * K.DEG, p = v.pitch * K.DEG
    return { pos: K.v3add(at, [dist * Math.sin(y) * Math.cos(p), dist * Math.sin(p), dist * Math.cos(y) * Math.cos(p)]), at, tanY }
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
  // a host may keep the camera inside its own walls (host.indoors): an aircraft in a hangar is seen from in the hangar
  const cameraFor = (state, sc, aspect, focus) => {
    const cam = fromEye(state) ? eyeCamera(state, sc, aspect) : camera(state, focus || sc.focus, aspect)
    return host.indoors && !state.game ? host.indoors(state.light, spanOf(sc.s), cam, sc.s.lift || 0) : cam
  }

  // a state's camera as numbers a hand can turn: what `cam` would have to be to give the same picture
  function camOf(state) {
    const st = fill(state)
    if (st.cam) return Object.assign({ pan: [0, 0, 0] }, st.cam)
    const sc = scene(st), v = Object.assign({}, VIEWS[st.view] || VIEWS['three-quarter']), def = st.view === 'close-up' && sc.s.def && sc.s.def.closeup
    if (def) Object.assign(v, def)
    const rise = v.rise === undefined ? 0 : (v.rise - 0.5) * sc.focus.size[1]
    return Object.assign({ yaw: v.yaw, pitch: v.pitch, zoom: v.zoom, pan: [0, rise, 0] }, v.dist ? { dist: v.dist } : {})
  }

  // how far an asset reaches across the floor: a host may stand a very large one somewhere of its own
  const spanOf = s => s.bounds ? Math.max(s.bounds.max[0] - s.bounds.min[0], s.bounds.max[2] - s.bounds.min[2]) : 0

  // ---- pictures ----
  // draw one state into the host's canvas. o.focus: frame this box instead (so two subjects share one camera)
  function frame(state, width, height, o = {}) {
    const st = fill(state), sc = scene(st)
    if (sc.s.def && sc.s.def.closeup) st.closeup = sc.s.def.closeup
    const game = st.game, light = game ? host.lights.find(l => l.gameView).id : st.light
    const cam = game ? 'game' : cameraFor(st, sc, width / height, o.focus)
    host.draw({ items: sc.items, light, film: st.film, mode: st.mode, camera: cam, width, height, inSitu: game, glow: sc.s.glow, lift: sc.s.lift, span: spanOf(sc.s), copies: st.copies, hooks: sc.s.hooks,
      lamp: sc.s.light && sc.s.light.reach ? sc.s.light : null })
    return { subject: sc.s, focus: sc.focus, camera: cam, light }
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
  // which part is under a point of the picture (nx, ny from -1 to 1; the picture is `aspect` times as wide as high)
  function pick(state, nx, ny, aspect) {
    const st = fill(state), sc = scene(st), r = host.ray(cameraFor(st, sc, aspect), nx, ny, aspect)
    let best = Infinity, hit = null
    for (const t of sc.s.shape.tris) {
      if (st.hide && st.hide.includes(t.part) && t.part !== st.part) continue
      const e1 = K.v3sub(t.p[1], t.p[0]), e2 = K.v3sub(t.p[2], t.p[0]), h = K.v3cross(r.dir, e2), a = K.v3dot(e1, h)
      if (Math.abs(a) < 1e-12) continue
      const s = K.v3sub(r.from, t.p[0]), u = K.v3dot(s, h) / a, q = K.v3cross(s, e1), v = K.v3dot(r.dir, q) / a, d = K.v3dot(e2, q) / a
      if (u >= 0 && v >= 0 && u + v <= 1 && d > 0 && d < best) { best = d; hit = t.part }
    }
    return hit
  }

  // what the eye of an asset sees, in numbers (eyeReport() in core/checks/eye.js), through the game's lens
  function eyeReport(state) {
    const st = fill(state), s = subject(st), { from, lens } = eyeOf(st, s.eye)
    return K.eyeReport(s.shape, from, lens, { sheet: s.skin ? s.skin.size : 0 })
  }

  // ---- links: a state as text, for the address bar and the command line ----
  const SHORT = { asset: 'a', version: 'v', part: 'p', show: 'show', light: 'l', film: 'f', mode: 'm', man: 'man', game: 'g', view: 'view', far: 'far' }
  function link(state) {
    const st = fill(state), out = []
    for (const [k, short] of Object.entries(SHORT)) if (st[k] !== DEFAULTS[k] && st[k] !== null && !(k === 'view' && st.cam) && !(k === 'show' && !st.part)) out.push(short + '=' + encodeURIComponent(typeof st[k] === 'boolean' ? +st[k] : st[k]))
    if (st.hide && st.hide.length) out.push('hide=' + st.hide.map(encodeURIComponent).join(','))
    if (st.cam) out.push('cam=' + [st.cam.yaw, st.cam.pitch, st.cam.zoom, ...(st.cam.pan || [0, 0, 0])].map(v => +(+v).toFixed(3)).join(','))
    const set = Object.entries(st.set); if (set.length) out.push('s=' + set.map(([k, v]) => k + ':' + encodeURIComponent(v)).join(';'))
    return '#' + out.join('&')
  }
  function unlink(text) {
    const st = {}, long = Object.fromEntries(Object.entries(SHORT).map(([k, v]) => [v, k]))
    for (const kv of text.replace(/^.*#/, '').split('&')) {
      const i = kv.indexOf('='); if (i < 0) continue
      const k = kv.slice(0, i), v = decodeURIComponent(kv.slice(i + 1))
      if (k === 'cam') { const n = v.split(',').map(Number); st.cam = { yaw: n[0], pitch: n[1], zoom: n[2] || 1, pan: [n[3] || 0, n[4] || 0, n[5] || 0] } }
      else if (k === 'hide') st.hide = kv.slice(i + 1).split(',').filter(Boolean).map(decodeURIComponent)
      else if (k === 's') { st.set = {}; for (const p of kv.slice(i + 1).split(';')) { const j = p.indexOf(':'), val = decodeURIComponent(p.slice(j + 1)); st.set[p.slice(0, j)] = val === 'true' ? true : val === 'false' ? false : isNaN(val) || val === '' ? val : +val } }
      else if (long[k]) st[long[k]] = long[k] === 'film' || long[k] === 'game' || long[k] === 'far' ? v === '1' : v
    }
    return st
  }

  // what there is to look at: for the tree, the command line and the docs
  function catalogue() {
    return {
      assets: K.REGISTRY.list().map(id => { const a = K.REGISTRY.assets[id]; return { id, status: a.status, about: a.about, parts: Object.keys(a.parts), eye: !!a.eye, eyes: a.eye ? Object.keys(a.eyes || {}) : [], settings: K.REGISTRY.settings(id).map(s => ({ name: s.name, kind: s.kind, default: s.default, min: s.min, max: s.max, step: s.step, unit: s.unit, note: s.note, choices: s.choices })), previous: DATA.previous[id] ? { commit: DATA.previous[id].commit, date: DATA.previous[id].date } : null } }),
      legacy: host.legacy.map(l => ({ id: l.id, like: l.like, call: l.call })),
      lights: host.lights.map(l => ({ id: l.id, label: l.label, note: l.note })),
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

  return { DATA, DEFAULTS, VIEWS, fill, subject, forget, scene, camera, camOf, frame, tile, sheet, compare, overlay, look, differ, pick, eyeReport, link, unlink, catalogue, legacy,
    // how finely the host draws, for a window on a slower graphics card (the command line never asks: it draws at the host's best)
    quality: level => host.quality ? host.quality(level) : { level: 'high', sharpness: 2, share: 1 }, qualities: host.qualities || ['high'],
    // for the command line: pictures as PNG data
    png: canvas => canvas.toDataURL('image/png'), canvas: host.canvas }
})()
