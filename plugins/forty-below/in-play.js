// The lab's asset in the game itself. This runs in the game's own page, opened headless by play.js, after the game
// has started. It wraps the game's collectScene() so that a lab asset is drawn each frame by the game's own drawMesh
// and drawGlass: one with an eye at the gunner's eye, turning with the turret as the game's guns do; an aircraft
// with a ball turret as the gunner's own ship, in place of the game's. The game's files are not touched: this is
// done to a running page and is gone when it closes.
const LAB_PLAY = (() => {
  const collect = collectScene, RING = FX.ring
  let now = null                                     // { meshes: [{ mesh }], sheet, eye, keepGuns }
  collectScene = function () {
    collect()
    if (!now) return
    if (now.ship) return fly(now)
    if (!now.keepGuns) SCN.opaque = SCN.opaque.filter(it => it.mesh !== MODELS.guns)
    // the asset's eye is the camera: everything is drawn about it, in the turret's own axes
    const B = CAM.B, e = now.eye, M = m4basis(B, [0, 1, 2].map(i => -(B[0][i] * e[0] + B[1][i] * e[1] + B[2][i] * e[2])))
    for (const m of now.meshes) m.mesh.glz === 2 ? drawGlass(m.mesh, M) : drawMesh(m.mesh, M)
  }
  // The asset as the gunner's own ship. The game hangs its own ship above the turret with her ball at B17.EYE; the
  // asset is hung the same way, its own ball turret's pivot there, and the game's ship, her bay, doors and whirling
  // propellers are taken out of the frame. A propeller of the asset's that is turning is the game's own disc.
  const discs = {}
  const disc = h => discs[[h.radius, h.blades, !!h.tipped]] || (discs[[h.radius, h.blades, !!h.tipped]] = mkMesh(new MB(1).propDisc([0, 0, 0], h.radius, h.blades, h.tipped ? 1 : 0)))
  function fly(s) {
    const own = [MODELS.b17own.body, MODELS.bay[0], MODELS.doorR[2], MODELS.doorL[2]], props = MODELS.b17own.props4
    SCN.opaque = SCN.opaque.filter(it => !own.includes(it.mesh)); SCN.alpha = SCN.alpha.filter(it => !props.includes(it.mesh))
    const M = m4mul(m4basis([attRot([1, 0, 0]), attRot([0, 1, 0]), attRot([0, 0, 1])], attRot(SHIP_OFF)), m4trs(s.shift))
    for (const m of s.meshes) m.mesh.glz === 2 ? drawGlass(m.mesh, M) : drawMesh(m.mesh, M)
    s.hooks.forEach((h, i) => {
      if (h.kind !== 'propeller' || !h.turning) return
      const f = vnorm(h.aim), across = vcross([0, 1, 0], f), r = vlen(across) > 1e-6 ? vnorm(across) : [1, 0, 0]
      drawProps(disc(h), m4mul(M, m4basis([r, vcross(f, r), f], h.at)), 1, FX.time * 29 + i * 1.7)
    })
  }
  /* o: { set, skin, bare: without the game's painted interior } -> what was built. The ball itself is left out, as
     the game leaves out her own: the eye is in it. */
  function ship(id, def, o) {
    const ball = ((def.layout || {}).guns || []).find(g => g.name === 'ball turret')
    if (!ball) throw new Error(id + ' has no eye and no ball turret: it can be put neither in the turret nor over it')
    const b = LAB.buildAsset(id, Object.assign({ parked: false, gear: 0, running: true }, o.set))
    const painted = LAB.paintAsset(def, b, { size: o.skin }), sheet = painted.skin ? labSheet(painted.skin) : null, meshes = []
    for (const p of painted.shape.parts()) if (p !== 'ball turret') meshes.push({ mesh: labMesh(painted.shape.only(p), sheet) })
    if (o.bare) { window.__noint = 1; FX.ring = 3 }
    now = { ship: true, meshes, sheet, hooks: b.hooks || [], shift: [0, 1, 2].map(i => B17.EYE[i] - ball.pivot[i] - (i === 1 ? b.drop : 0)) }
    return { triangles: painted.shape.triangles, parts: painted.shape.parts(), sheet: painted.skin ? painted.skin.size : 0, as: 'the gunner\'s own ship, in place of the game\'s' }
  }
  // SCN.opaque is a const object's field: the filters above replace the list the scene pass reads
  function clear() { if (now) { for (const m of now.meshes) gl.deleteVertexArray(m.mesh.vao); if (now.sheet) labFreeSheet(now.sheet) } now = null; window.__noint = 0; FX.ring = RING; CAM.near = NEAR }
  /* Put an asset in the turret. o: { set: settings, skin: sheet size, painting: keep the game's painted interior over
     it, guns: keep the game's own gun mesh, eye: the name of one of the asset's `eyes` to stand at, not the true one.
     A named eye brings its own settings and near plane; its lens must be the game's (the game has one lens).
     -> what was built, and what that eye sees of it (eyeReport() in core/checks/eye.js) */
  function put(id, o = {}) {
    clear()
    const def = LAB.REGISTRY.assets[id], E = o.eye ? (def.eyes || {})[o.eye] : null
    if (o.eye && !E) throw new Error(id + ' has no eye named ' + o.eye)
    // an aircraft with no eye of its own is flown as the gunner's ship instead
    if (!def.eye && !o.eye) return ship(id, def, o)
    const b = LAB.buildAsset(id, Object.assign({}, o.set, E && E.set))
    if (!b.eye) throw new Error(id + ' has no eye: it cannot be put in the turret')
    const from = o.eye ? b.eye.eyes[o.eye] : b.eye
    if (from.fov && Math.abs(from.fov * DEG - FOVY) > 0.01) throw new Error(id + ': its ' + o.eye + ' eye has a ' + from.fov + ' degree lens, and the game has only its own')
    const lens = { tanY: Math.tan(FOVY / 2), aspect: 16 / 9, near: from.near || NEAR }
    const painted = LAB.paintAsset(def, b, { lens, size: o.skin, from })
    const sheet = painted.skin ? labSheet(painted.skin) : null, meshes = []
    for (const p of painted.shape.parts()) meshes.push({ mesh: labMesh(painted.shape.only(p), sheet) })
    now = { meshes, sheet, eye: from.at, keepGuns: !!o.guns }
    // without the painting, its round window goes too: the last pass treats everything inside FX.ring as that glass
    window.__noint = o.painting ? 0 : 1; FX.ring = o.painting ? RING : 3
    // the game reads its near plane each frame: a named eye may bring a nearer one. Put back by clear().
    CAM.near = lens.near
    const r = LAB.eyeReport(painted.shape, from, lens, { sheet: painted.skin ? painted.skin.size : 0 })
    return { triangles: painted.shape.triangles, parts: painted.shape.parts(), sheet: painted.skin ? painted.skin.size : 0,
      sees: { solid: r.solid, middle: r.middle, parts: r.parts.map(p => ({ part: p.part, share: p.share, middle: p.middle })) } }
  }
  return { put, clear }
})()
