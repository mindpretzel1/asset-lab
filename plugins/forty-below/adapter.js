// The adapter: draws the lab's meshes with the game's own frame. It runs in the page after the game's files, in
// the game's scope, and is the only code that touches the game's names. The rest of the lab talks to LAB_HOST.
//
// A hangar picture is the game's hangarDraw() itself: its camera hook (HG.view), its lamps, door light, floor and
// film pass. The adapter wraps hangarCollect (what is in the frame) and hangarPass (to add ghosted parts), takes
// out the bomber and, on the bare stage, the clutter, and puts the lab's meshes in. A sun or neutral picture is the
// game's renderFrame() with its play pass. Nothing of the game is restated here: if the game changes, so do these.
const LAB_HOST = (() => {
  // start from the game's defaults, whatever this browser has saved for the game itself
  Object.assign(OPT, OPT_DEF); applyOpt()
  HG.rec = null; HG.mood = hangarMood(null); HG.dirty = false; HGM.paint = { n: 0 }

  const lights = [], NEAR_LAB = 0.25                 // the hangar's own near plane: cameras keep further off than this
  let CUR = null                                     // the request being drawn, read by the wrapped game functions

  // ---- meshes: a lab Shape packed by the game's own builder, or a game builder as it is (shape.raw) ----
  // sheet: the asset's painted skin as a texture (from sheet() below). A corner with a place on it is drawn in the
  // sheet's colours; one without (a mark) keeps its own colour and points at the sheet's white corner, as the game's do.
  function upload(shape, sheet) {
    let d = shape.raw
    if (!d) {
      const b = new MB(1), N = LAB.shapeNormals(shape), white = [1, 1, 1]
      shape.tris.forEach((t, i) => {
        const look = LAB.MATERIALS[t.mat]
        if (!look) throw new Error('the game plugin has no material "' + t.mat + '" (has: ' + Object.keys(LAB.MATERIALS).join(', ') + ')')
        for (let k = 0; k < 3; k++) t.uv && sheet ? b.vtx(t.p[k], N[i][k], white, look.code, 1, .5, .5, t.uv[k][0], t.uv[k][1]) : b.vtx(t.p[k], N[i][k], t.c[k], look.code)
      })
      d = b.d
    }
    const mesh = mkMesh({ d }, sheet || null), buffers = [null, null]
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
  // a painted skin as a texture, set up as the game sets up an aircraft's sheet (src/models/skin.js): colours as a
  // screen shows them, shrunk copies for distance
  function sheet(skin) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, skin.size, skin.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(skin.pixels.buffer, skin.pixels.byteOffset, skin.pixels.length))
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    return t
  }
  const freeSheet = t => gl.deleteTexture(t)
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
  function flat(items, M, col, shade, lines) {
    gl.useProgram(P_FLAT.p); gl.uniformMatrix4fv(P_FLAT.u.uVP, false, CAM.vp); gl.uniformMatrix4fv(P_FLAT.u.uM, false, camM(M))
    gl.uniform4fv(P_FLAT.u.uCol, col); gl.uniform1f(P_FLAT.u.uShade, shade ? 1 : 0)
    for (const it of items) {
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
    gl.clearColor(bg, bg, bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND)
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
    if (c.req.mode === 'lit') for (const it of c.req.items) if (!it.ghost) hgPut(it.mesh.mesh, c.M, 0, { glow: c.req.glow === undefined ? 1 : c.req.glow })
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
  function drawPlay(c) {
    const env = Object.assign({}, ENV), sd = sceneDraw, L = c.light
    if (L.env) Object.assign(ENV, L.env)
    cineLens(1); FX.time = 0; CAM.tanY = c.cam.tanY; CAM.near = NEAR_LAB; setCamPos(c.cam.p); setCamera(lookB(c.cam.p, c.cam.at, 0))
    if (c.req.mode === 'lit') {
      for (const it of c.req.items) if (!it.ghost) drawMesh(it.mesh.mesh, c.M, null, null, c.req.glow)
      sceneDraw = function (sun) { sd(sun); ghosts(c) }
      if (L.backdrop) backDrop = () => { gl.clearColor(L.backdrop[0], L.backdrop[1], L.backdrop[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT) }
      lastPass = c.req.film ? null : plainPass
    } else { sceneDraw = () => debugPass(c); backDrop = () => {}; lastPass = copyPass }
    try { renderFrame() } finally { sceneDraw = sd; backDrop = null; cineLensOff(); Object.assign(ENV, env) }
  }

  /* Draw one picture into the canvas.
     req: { items: [{ mesh, ghost }], light, film, mode: 'lit' | 'flat' | 'wire' | 'silhouette', width, height,
            camera: { pos, at, tanY } in the asset's coordinates, or 'game' for the hangar menu's own camera,
            inSitu: among the hangar's clutter, glow: how bright self-lit parts are, lamp: { at, colour, reach } } */
  function draw(req) {
    const light = lights.find(l => l.id === req.light)
    if (!light) throw new Error('no light "' + req.light + '" (have: ' + lights.map(l => l.id).join(', ') + ')')
    if (req.camera === 'game' && light.kind !== 'hangar') throw new Error('the game camera is the hangar menu\'s: use a hangar light')
    size(req.width, req.height)
    const place = light.place(), cam = req.camera === 'game' ? null : { p: world(place, req.camera.pos), at: world(place, req.camera.at), tanY: req.camera.tanY }
    CUR = { req, light, place, cam, M: m4basis(hgYaw(place.yaw), place.at) }
    try { light.kind === 'hangar' ? drawHangar(CUR) : drawPlay(CUR) } finally { CUR = null }
    gl.finish()
  }

  // where a point of the asset falls in the hangar menu's own picture: x, y from -1 to 1, and how far off it is (m)
  function gameSpot(lightId, p, aspect) {
    const k = hangarCamera(0), B = lookB(k.p, k.at, 0), v = vsub(world(lights.find(l => l.id === lightId).place(), p), k.p), z = vdot(v, B[2])
    return { x: vdot(v, B[0]) / (z * k.tanY * aspect), y: vdot(v, B[1]) / (z * k.tanY), distance: vlen(v) }
  }

  return { id: 'forty-below', canvas: glc, lights, legacy: [], upload, free, sheet, freeSheet, shapeOf, draw, ray, gameSpot, nearest: NEAR_LAB + 0.05,
    addLight(l) { lights.push(l) },
    facts: () => ({ clutterTriangles: LAB_CLUTTER.length / VSZ / 3, lamps: HG_LMAX }) }
})()
