// The lab's asset in the game itself. This runs in the game's own page, opened headless by play.js, after the game
// has started. It wraps the game's collectScene() so that a lab asset is drawn each frame at the gunner's eye, by
// the game's own drawMesh and drawGlass, turning with the turret as the game's guns do. The game's files are not
// touched: this is done to a running page and is gone when it closes.
const LAB_PLAY = (() => {
  const collect = collectScene, RING = FX.ring
  let now = null                                     // { meshes: [{ mesh, glass }], eye, keepGuns }
  collectScene = function () {
    collect()
    if (!now) return
    if (!now.keepGuns) SCN.opaque = SCN.opaque.filter(it => it.mesh !== MODELS.guns)
    // the asset's eye is the camera: everything is drawn about it, in the turret's own axes
    const B = CAM.B, e = now.eye, M = m4basis(B, [0, 1, 2].map(i => -(B[0][i] * e[0] + B[1][i] * e[1] + B[2][i] * e[2])))
    for (const m of now.meshes) m.glass ? drawGlass(m.mesh, M) : drawMesh(m.mesh, M)
  }
  // SCN.opaque is a const object's field: the filter above replaces the list the scene pass reads
  function clear() { if (now) { for (const m of now.meshes) gl.deleteVertexArray(m.mesh.vao); if (now.tex) gl.deleteTexture(now.tex) } now = null; window.__noint = 0; FX.ring = RING; CAM.near = NEAR }
  /* Put an asset in the turret. o: { set: settings, skin: sheet size, painting: keep the game's painted interior over
     it, guns: keep the game's own gun mesh, eye: the name of one of the asset's `eyes` to stand at, not the true one.
     A named eye brings its own settings and near plane; its lens must be the game's (the game has one lens).
     -> what was built, and what that eye sees of it (eyeReport() in core/checks/eye.js) */
  function put(id, o = {}) {
    clear()
    const def = LAB.REGISTRY.assets[id], E = o.eye ? (def.eyes || {})[o.eye] : null
    if (o.eye && !E) throw new Error(id + ' has no eye named ' + o.eye)
    const b = LAB.buildAsset(id, Object.assign({}, o.set, E && E.set))
    if (!b.eye) throw new Error(id + ' has no eye: it cannot be put in the turret')
    const from = o.eye ? b.eye.eyes[o.eye] : b.eye
    if (from.fov && Math.abs(from.fov * DEG - FOVY) > 0.01) throw new Error(id + ': its ' + o.eye + ' eye has a ' + from.fov + ' degree lens, and the game has only its own')
    const lens = { tanY: Math.tan(FOVY / 2), aspect: 16 / 9, near: from.near || NEAR }
    const painted = LAB.paintAsset(def, b, { lens, size: o.skin, from })
    const tex = painted.skin ? labSheet(painted.skin) : null, meshes = []
    for (const p of painted.shape.parts()) {
      const part = painted.shape.only(p)
      meshes.push({ mesh: mkMesh({ d: labPack(part, tex) }, tex), glass: part.tris.every(t => t.mat === 'glass') })
    }
    now = { meshes, tex, eye: from.at, keepGuns: !!o.guns }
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
