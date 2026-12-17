// The adapter: draws the lab's meshes with the game's own frame. It runs in the page after the game's files, in
// the game's scope, and is the only code that touches the game's names. The rest of the lab talks to LAB_HOST.
//
// A hangar picture is the game's hangarDraw() itself: its camera hook (HG.view), its lamps, door light, floor and
// film pass. The adapter wraps hangarCollect (what is in the frame) and hangarPass (to add ghosted parts), takes
// out the bomber and, on the bare stage, the clutter, and puts the lab's meshes in. A sun or neutral picture is the
// game's renderFrame() with its play pass. Nothing of the game is restated here: if the game changes, so do these.
const LAB_HOST = (() => {
  // start from the game's defaults, whatever this browser has saved for the game itself, at its high effects level:
  // an asset is judged as the game shows it at its best (relief, roughness and metal from the surface sheet, clear
  // glass, shade where things meet). facts() names the level.
  Object.assign(OPT, OPT_DEF); OPT.quality = 'high'; applyOpt(); TIER = VIS.tier
  // How finely a window draws: the lab's three levels. They are not the game's own three, which trade effects for
  // frames a second in play: a window of the lab draws a still, so what a level changes is how sharp the still is.
  //   effects: the game's effects level (1: the surface sheet, no shade where things meet; 2: all of it)
  //   smooth: samples to a picture point at an edge
  //   sharpness: the most picture points to one screen point, each way, that the screen itself may ask for
  //   share: how many of those are drawn (2: twice as many each way as the screen shows, scaled down to it)
  //   most: the most picture points in all; a large window on a fine screen is drawn with fewer to the screen point
  // Medium is what the command line draws: the game's best effects, one picture point to a screen point. A material
  // looks the same at every level: none goes below the effects level that reads the surface sheet.
  const LAB_QUALITY = {
    low: { effects: 1, smooth: 2, sharpness: 1, share: 0.5, most: 5e6, note: 'half as many points each way as the screen has, and no shade where parts meet: for a slow graphics card' },
    medium: { effects: 2, smooth: 4, sharpness: 2, share: 1, most: 5e6, note: 'one point of the picture to each point of the screen, with all of the game\'s effects: what a saved picture has' },
    high: { effects: 2, smooth: 4, sharpness: 2, share: 2, most: 5e6, note: 'twice as many points each way as the screen has, scaled down to it: the sharpest thin lines, lettering and edges, and slower to turn' },
  }
  let LAB_LEVEL = 'medium'
  function quality(level) {
    if (level && level !== LAB_LEVEL) {
      const q = LAB_QUALITY[level]
      if (!q) throw new Error('no quality "' + level + '" (have: ' + Object.keys(LAB_QUALITY).join(', ') + ')')
      LAB_LEVEL = level; VIS.msaa = q.smooth; VIS.tier = TIER = q.effects
      W = H = 0                                        // the next picture builds its targets again, for the new level
    }
    const q = LAB_QUALITY[LAB_LEVEL]
    return { level: LAB_LEVEL, sharpness: q.sharpness, share: q.share, most: q.most }
  }
  HG.rec = null; HG.mood = hangarMood(null); HG.dirty = false; HGM.paint = { n: 0 }

  const lights = [], NEAR_LAB = 0.25                 // the hangar's own near plane: cameras keep further off than this
  let CUR = null                                     // the request being drawn, read by the wrapped game functions

  // ---- meshes: a lab Shape packed by the game's own builder, or a game builder as it is (shape.raw) ----
  // sheet: the asset's painted skin as textures (from sheet() below). A corner with a place on it is drawn in the
  // sheet's colours; one without (a mark) keeps its own colour and points at the sheet's white corner, as the game's do.
  function upload(shape, sheet) {
    const d = shape.raw || labPack(shape, sheet)
    const mesh = shape.raw ? mkMesh({ d }, sheet ? sheet.tex : null) : labMesh(shape, sheet, d), buffers = [null, null]
    gl.bindVertexArray(mesh.vao); buffers[0] = gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)
    // every triangle's three edges, for the wireframe
    const L = new Float32Array(d.length / VSZ * 6)
    for (let i = 0, o = 0; i < d.length; i += 3 * VSZ) for (let k = 0; k < 3; k++) for (const j of [k, (k + 1) % 3]) { L[o++] = d[i + j * VSZ]; L[o++] = d[i + j * VSZ + 1]; L[o++] = d[i + j * VSZ + 2] }
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao)
    buffers[1] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffers[1]); gl.bufferData(gl.ARRAY_BUFFER, L, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null)
    return { mesh, d, lines: { vao, n: L.length / 3 }, buffers, id: ++upload.count }
  }
  upload.count = 0
  const sheet = labSheet, freeSheet = labFreeSheet
  function free(h) { gl.deleteVertexArray(h.mesh.vao); gl.deleteVertexArray(h.lines.vao); for (const b of h.buffers) gl.deleteBuffer(b) }
  // a game builder's triangles as the lab's own kind of shape, so that the same checks and views work on both
  function shapeOf(mb, part) {
    const d = mb.d, tris = []
    for (let i = 0; i < d.length; i += 3 * VSZ) tris.push({ p: [0, 1, 2].map(k => [d[i + k * VSZ], d[i + k * VSZ + 1], d[i + k * VSZ + 2]]),
      c: [0, 1, 2].map(k => [d[i + k * VSZ + 6], d[i + k * VSZ + 7], d[i + k * VSZ + 8]]), mat: 'code ' + d[i + 9], part, smooth: 0, mark: false })
    const s = new LAB.Shape(tris); s.raw = d; return s
  }

  // ---- where things stand: an asset's own coordinates -> the game's ----
  const world = (place, p) => { const B = hgYaw(place.yaw); return [0, 1, 2].map(i => place.at[i] + p[0] * B[0][i] + p[1] * B[1][i] + p[2] * B[2][i]) }
  function size(w, h) { if (W === w && H === h) return; W = w; H = h; glc.width = w; glc.height = h; buildTargets() }
  // the ray through a point of the picture (nx, ny from -1 to 1), in the asset's coordinates: for picking a part
  function ray(camera, nx, ny, aspect) {
    const B = lookB(camera.pos, camera.at, 0)
    return { from: camera.pos, dir: vnorm(vadd(B[2], vadd(vmul(B[0], nx * camera.tanY * aspect), vmul(B[1], ny * camera.tanY)))) }
  }

  // the other way round: where a point of the asset falls in the picture a camera takes (x, y from -1 to 1), how
  // far from the camera it is (m), and whether it is in front of the camera at all
  function spot(camera, p, aspect) {
    const B = lookB(camera.pos, camera.at, 0), v = vsub(p, camera.pos), z = vdot(v, B[2]), d = Math.max(Math.abs(z), 1e-9) * camera.tanY
    return { x: vdot(v, B[0]) / (d * aspect), y: vdot(v, B[1]) / d, far: vlen(v), ahead: z > 1e-6 }
  }
  // the game's coordinates -> an asset's own: world() the other way round
  const local = (place, w) => { const B = hgYaw(place.yaw), d = vsub(w, place.at); return [vdot(d, B[0]), vdot(d, B[1]), vdot(d, B[2])] }
  // the hangar menu's own camera, in the coordinates of an asset that stands under a light: with it a click and a
  // pinned note work in the game's own view as in any other
  function gameCamera(lightId, span, lift) {
    const stood = lights.find(l => l.id === lightId).place(span || 0), place = { at: [stood.at[0], stood.at[1] + (lift || 0), stood.at[2]], yaw: stood.yaw }, k = hangarCamera(0)
    return { pos: local(place, k.p), at: local(place, k.at), tanY: k.tanY }
  }

  // ---- the lab's own small shaders: the plain last pass, and flat colour for silhouettes, wireframes and ghosts ----
  const P_PLAIN = program(VS_FS, `#version 300 es
precision highp float; in vec2 vP; out vec4 o; uniform sampler2D uScene; uniform float uExpo;
void main(){vec3 c=1.-exp(-texture(uScene,vP*.5+.5).rgb*uExpo);o=vec4(pow(max(c,0.),vec3(.4545)),1.);}`)
  const P_FLAT = program(`#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uVP,uM; out vec3 vW;
void main(){vec4 w=uM*vec4(aPos,1.);vW=w.xyz;gl_Position=uVP*w;}`, `#version 300 es
precision highp float; in vec3 vW; out vec4 o; uniform vec4 uCol; uniform float uShade;
void main(){vec3 c=uCol.rgb;if(uShade>.5){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));c*=.3+.7*abs(dot(n,normalize(vec3(.35,.8,.5))));}o=vec4(c*uCol.a,uCol.a);}`)
  // film look off: exposure and the screen's gamma only. No bloom, film curve, colour grade, vignette or grain.
  const plainPass = () => { gl.useProgram(P_PLAIN.p); bindTex(0, RT.scene.tex, P_PLAIN.u.uScene); gl.uniform1f(P_PLAIN.u.uExpo, ENV.expo * VIS.bright); fsDraw() }
  const copyPass = () => { gl.useProgram(P_BLIT.p); bindTex(0, RT.scene.tex, P_BLIT.u.uT); fsDraw() }
  // where an item is drawn: where the subject stands, and first by the item's own move if it has one (a window's
  // stand-in draws a part that has only moved as its painted mesh, moved: see standIn() in core/viewer/view.js)
  const placed = (M, it) => it.move ? m4mul(M, new Float32Array(it.move)) : M
  function flat(items, M, col, shade, lines) {
    gl.useProgram(P_FLAT.p); gl.uniformMatrix4fv(P_FLAT.u.uVP, false, CAM.vp)
    gl.uniform4fv(P_FLAT.u.uCol, col); gl.uniform1f(P_FLAT.u.uShade, shade ? 1 : 0)
    for (const it of items) {
      gl.uniformMatrix4fv(P_FLAT.u.uM, false, camM(placed(M, it)))
      if (lines) { gl.bindVertexArray(it.mesh.lines.vao); gl.drawArrays(gl.LINES, 0, it.mesh.lines.n) }
      else { gl.bindVertexArray(it.mesh.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, it.mesh.mesh.n) }
    }
    gl.bindVertexArray(null)
  }
  // parts shown ghosted: a faint veil over whatever has been drawn
  function ghosts(c) {
    const g = c.req.items.filter(it => it.ghost); if (!g.length) return
    gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    flat(g, c.M, c.req.mode === 'lit' ? [.5, .55, .6, .16] : [.45, .45, .45, .3], true)
    gl.disable(gl.BLEND); gl.depthMask(true)
  }
  // silhouette: black on white. flat: every face its own even shade. wire: the flat picture with every edge drawn.
  function debugPass(c) {
    const mode = c.req.mode, solid = c.req.items.filter(it => !it.ghost), bg = mode === 'silhouette' ? 1 : .32
    // Depth must be open for writing before it is cleared: a clear obeys the mask. The game's own passes end with
    // it shut, and the depth of the last lit picture then stayed in the target: from the same camera everything
    // still passed, and as soon as the view was turned most of the model was thrown away as hidden.
    gl.depthMask(true); gl.clearDepth(1)
    gl.clearColor(bg, bg, bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND)
    if (mode === 'wire') { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1) }
    flat(solid, c.M, mode === 'silhouette' ? [0, 0, 0, 1] : [.78, .78, .76, 1], mode !== 'silhouette')
    gl.disable(gl.POLYGON_OFFSET_FILL)
    if (mode === 'wire') flat(solid, c.M, [.05, .07, .1, 1], false, true)
    ghosts(c)
  }

  // ---- the hangar: the game's own frame with other things in it ----
  const collect = hangarCollect, pass = hangarPass, clutterPlan = HGM.plan
  let plan = { key: '', tex: null }
  // the floor's shade (the game's hgPlan) with the lab's meshes standing on it, among the clutter or alone
  function floorShade(c) {
    const solid = c.req.items.filter(it => !it.ghost), key = [c.req.inSitu, c.place.at, c.place.yaw, solid.map(it => it.mesh.id)].join()
    if (key !== plan.key) {
      if (plan.tex) gl.deleteTexture(plan.tex)
      const b = new MB(1); if (c.req.inSitu) b.d = LAB_CLUTTER.slice()
      for (const it of solid) b.put({ d: it.mesh.d }, c.place.at, hgYaw(c.place.yaw))
      plan = { key, tex: hgPlan(b) }
    }
    return plan.tex
  }
  hangarCollect = function (t) {
    collect(t)
    if (!CUR) return
    const c = CUR, stage = new Set([HGM.shed, HGM.field, HGM.sky, HGM.pendant.shade, HGM.pendant.glow])
    // never the bomber or what hangs on her; on the bare stage only the building, the field beyond and the lamps
    HG.list = HG.list.filter(it => it.mesh && (c.req.inSitu ? it.kind !== 1 && it.mesh !== HGM.gear : stage.has(it.mesh)))
    if (!c.req.inSitu) { HG.air = HG.air.filter(a => a.sheet === 1); HG.L.nb = 0 }       // no steam off a mug that is not there, no shade under her wheels
    if (c.req.mode === 'lit') for (const it of c.req.items) if (!it.ghost) hgPut(it.mesh.mesh, placed(c.M, it), 0, { glow: c.req.glow === undefined ? 1 : c.req.glow })
    if (c.req.lamp) hgLamp(world(c.place, c.req.lamp.at), c.req.lamp.colour, c.req.lamp.reach)
    HGM.plan = floorShade(c)
  }
  hangarPass = function () {
    if (CUR && CUR.req.mode !== 'lit') { HG.list.length = 0; HG.air.length = 0; debugPass(CUR); return }
    pass(); if (CUR) ghosts(CUR)
  }
  function drawHangar(c) {
    HG.view = c.cam; HG.t = 0
    lastPass = c.req.mode !== 'lit' ? copyPass : c.req.film ? null : plainPass
    try { hangarDraw() } finally { HG.view = null; lastPass = null; HGM.plan = clutterPlan }
  }

  // ---- the sky: the game's play frame (sun, sky light, haze), or the same pass under the lab's neutral light ----
  // A running propeller is the game's own: one flat square to a propeller, on which its shader draws the whirling
  // blades. The lab draws it wherever an asset has a hook of kind 'propeller' that is turning: { at, aim, radius,
  // blades, tipped (yellow warning tips) }. One mesh for each size of propeller, kept.
  const discs = {}
  const disc = h => discs[[h.radius, h.blades, !!h.tipped]] || (discs[[h.radius, h.blades, !!h.tipped]] = mkMesh(new MB(1).propDisc([0, 0, 0], h.radius, h.blades, h.tipped ? 1 : 0)))
  function whirl(h, M, k) {
    const f = vnorm(h.aim), across = vcross([0, 1, 0], f), r = vlen(across) > 1e-6 ? vnorm(across) : [1, 0, 0]
    drawProps(disc(h), m4mul(M, m4basis([r, vcross(f, r), f], h.at)), 1, k * 1.7)
  }
  function drawPlay(c) {
    const env = Object.assign({}, ENV), sd = sceneDraw, L = c.light
    if (L.env) Object.assign(ENV, L.env)
    cineLens(1); FX.time = 0; CAM.tanY = c.cam.tanY; CAM.near = c.cam.near || NEAR_LAB; setCamPos(c.cam.p); setCamera(lookB(c.cam.p, c.cam.at, 0))
    if (c.req.mode === 'lit') {
      // a part that is all glass (labMesh marks it) goes to the game's own glazing pass, as an aircraft's canopy does
      // the subject where it stands, and again at each of its copies (a formation)
      for (const [k, M] of [c.M, ...(c.req.copies || []).map(by => m4basis(hgYaw(c.place.yaw), world(c.place, by)))].entries()) {
        for (const it of c.req.items) if (!it.ghost) it.mesh.mesh.glz === 2 ? drawGlass(it.mesh.mesh, placed(M, it)) : drawMesh(it.mesh.mesh, placed(M, it), null, null, c.req.glow)
        ;(c.req.hooks || []).forEach((h, i) => { if (h.kind === 'propeller' && h.turning) whirl(h, M, k * 7 + i) })
      }
      sceneDraw = function (sun) { sd(sun); ghosts(c) }
      if (L.backdrop) backDrop = () => { gl.clearColor(L.backdrop[0], L.backdrop[1], L.backdrop[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT) }
      lastPass = c.req.film ? null : plainPass
    } else { sceneDraw = () => debugPass(c); backDrop = () => {}; lastPass = copyPass }
    try { renderFrame() } finally { sceneDraw = sd; backDrop = null; cineLensOff(); Object.assign(ENV, env) }
  }

  /* Draw one picture into the canvas.
     req: { items: [{ mesh, ghost, move: sixteen numbers, a 4 by 4 matrix by columns, or null }], light, film, mode: 'lit' | 'flat' | 'wire' | 'silhouette', width, height,
            camera: { pos, at, tanY, near } in the asset's coordinates (near: the near plane, for a camera inside
            the asset; the play frame only), or 'game' for the hangar menu's own camera,
            lift: metres to raise the asset by (one that does not stand on the floor is hung clear of it),
            span: how far the asset reaches across the floor, metres (a light may stand an aircraft elsewhere),
            copies: [[x, y, z]] the items drawn again at these offsets (the play frame only),
            hooks: the asset's places for a game; a turning propeller's gets the game's disc (the play frame only),
            inSitu: among the hangar's clutter, glow: how bright self-lit parts are, lamp: { at, colour, reach } } */
  function draw(req) {
    const light = lights.find(l => l.id === req.light)
    if (!light) throw new Error('no light "' + req.light + '" (have: ' + lights.map(l => l.id).join(', ') + ')')
    if (req.camera === 'game' && light.kind !== 'hangar') throw new Error('the game camera is the hangar menu\'s: use a hangar light')
    size(req.width, req.height)
    const stood = light.place(req.span || 0), place = { at: [stood.at[0], stood.at[1] + (req.lift || 0), stood.at[2]], yaw: stood.yaw }
    const cam = req.camera === 'game' ? null : { p: world(place, req.camera.pos), at: world(place, req.camera.at), tanY: req.camera.tanY, near: req.camera.near }
    CUR = { req, light, place, cam, M: m4basis(hgYaw(place.yaw), place.at) }
    try { light.kind === 'hangar' ? drawHangar(CUR) : drawPlay(CUR) } finally { CUR = null }
    gl.finish()
  }

  // Keep a camera inside the hangar when an aircraft stands in it. It stays on its bearing and is brought in across
  // the floor to within the columns; it stands no higher than the rafters' lower chord lets it, so that no
  // ironwork hangs between it and her; and its lens is widened to hold what it held, but never past the game's own
  // lens in play (`widest` on what it returns). Past that the picture stops being one a person in the hangar could
  // take: she is seen as large as the hangar allows, and what does not fit is cut off.
  // cam: { pos, at, tanY } in the asset's coordinates.
  function indoors(lightId, span, cam, lift) {
    const light = lights.find(l => l.id === lightId)
    if (!light || light.kind !== 'hangar' || !(span > LAB_SHIP_SPAN)) return cam
    const stood = light.place(span), place = { at: [stood.at[0], stood.at[1] + lift, stood.at[2]], yaw: stood.yaw }
    const P = world(place, cam.pos), A = world(place, cam.at), room = LAB_WALL_ROOM
    const wall = HGD.hw - LAB_RAFTER.inset - room, doors = HGD.z0 + room, back = HGD.z1 - room
    // the highest a camera may stand at x: under the rafters' lower chord, which rises from the columns to the ridge
    const ceiling = x => HGD.apex - LAB_RAFTER.drop - (HGD.apex - HGD.eave) * Math.min(1, Math.abs(x) / (HGD.hw - LAB_RAFTER.inset)) - room
    if (Math.abs(A[0]) >= wall || A[2] <= doors || A[2] >= back) return cam          // it looks at something outside: not ours to place
    // how much of the way from what it looks at to where it stands is inside, across the floor
    let t = 1
    if (Math.abs(P[0]) > wall) t = Math.min(t, (Math.sign(P[0]) * wall - A[0]) / (P[0] - A[0]))
    if (P[2] < doors) t = Math.min(t, (doors - A[2]) / (P[2] - A[2]))
    if (P[2] > back) t = Math.min(t, (back - A[2]) / (P[2] - A[2]))
    const x = A[0] + (P[0] - A[0]) * t, y = Math.max(0.3, Math.min(ceiling(x), A[1] + (P[1] - A[1]) * t))
    if (t === 1 && y === P[1]) return cam
    // the same in the asset's own coordinates: the floor's two directions scale alike wherever it faces
    const pos = [cam.at[0] + (cam.pos[0] - cam.at[0]) * t, cam.pos[1] + y - P[1], cam.at[2] + (cam.pos[2] - cam.at[2]) * t]
    return Object.assign({}, cam, { pos, widest: Math.max(cam.tanY, TANY), tanY: Math.min(Math.max(cam.tanY, TANY), cam.tanY * vlen(vsub(cam.pos, cam.at)) / vlen(vsub(pos, cam.at))) })
  }

  // where a point of the asset falls in the hangar menu's own picture: x, y from -1 to 1, and how far off it is (m)
  function gameSpot(lightId, p, aspect, span) {
    const k = hangarCamera(0), B = lookB(k.p, k.at, 0), v = vsub(world(lights.find(l => l.id === lightId).place(span || 0), p), k.p), z = vdot(v, B[2])
    return { x: vdot(v, B[0]) / (z * k.tanY * aspect), y: vdot(v, B[1]) / (z * k.tanY), distance: vlen(v) }
  }

  return { id: 'forty-below', canvas: glc, lights, legacy: [], upload, free, sheet, freeSheet, shapeOf, draw, ray, spot, gameCamera, gameSpot, indoors, quality, saves: 'medium', qualities: Object.keys(LAB_QUALITY), qualityNotes: Object.fromEntries(Object.entries(LAB_QUALITY).map(([k, q]) => [k, q.note])), nearest: NEAR_LAB + 0.05,
    // the lens of the game's camera in play: it sits at the gunner's eye and is never anywhere else
    eye: { tanY: TANY, near: NEAR, aspect: 16 / 9, label: 'the game\'s lens in play: ' + Math.round(FOVY / DEG) + ' degrees high, nothing nearer than ' + NEAR + ' m is drawn' },
    addLight(l) { lights.push(l) },
    facts: () => ({ clutterTriangles: LAB_CLUTTER.length / VSZ / 3, lamps: HG_LMAX, level: ['low', 'medium', 'high'][TIER] }) }
})()
