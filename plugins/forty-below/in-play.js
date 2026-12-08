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
  function clear() { if (now) { for (const m of now.meshes) gl.deleteVertexArray(m.mesh.vao); if (now.tex) gl.deleteTexture(now.tex) } now = null; window.__noint = 0; FX.ring = RING }
  /* Put an asset in the turret. o: { set: settings, skin: sheet size, painting: keep the game's painted interior over
     it, guns: keep the game's own gun mesh }. -> what was built */
  function put(id, o = {}) {
    clear()
    const b = LAB.buildAsset(id, o.set || {}), def = LAB.REGISTRY.assets[id]
    if (!b.eye) throw new Error(id + ' has no eye: it cannot be put in the turret')
    const painted = def.skin === false ? { shape: b.shape, skin: null } : LAB.paintSkin(b.shape, b.wear, { seed: b.values.seed, size: o.skin || def.skin })
    const tex = painted.skin ? labSheet(painted.skin) : null, meshes = []
    for (const p of painted.shape.parts()) {
      const part = painted.shape.only(p)
      meshes.push({ mesh: mkMesh({ d: labPack(part, tex) }, tex), glass: part.tris.every(t => t.mat === 'glass') })
    }
    now = { meshes, tex, eye: b.eye.at, keepGuns: !!o.guns }
    // without the painting, its round window goes too: the last pass treats everything inside FX.ring as that glass
    window.__noint = o.painting ? 0 : 1; FX.ring = o.painting ? RING : 3
    return { triangles: painted.shape.triangles, parts: painted.shape.parts(), sheet: painted.skin ? painted.skin.size : 0 }
  }
  return { put, clear }
})()
