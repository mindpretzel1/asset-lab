// What `node lab.js bake` wrote, as the game's own meshes and textures. Written to be taken into the game as it is:
// it uses only the game's names (bakedBytes and srfSheet in src/models/skin.js, mkMesh and VSZ in src/models/kit.js,
// gl, ANISO) and nothing of the lab's. The lab's page runs this same file, and the plugin test draws a baked asset
// through it and holds the picture to the lab's own.

// A painted sheet's colours as a texture, set up as the game sets up an aircraft's skin (skinUp in
// src/models/skin.js): colours as a screen shows them, shrunk copies for distance. bytes: S x S points of four.
function bakedSkin(bytes, S) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
  return t
}

// One baked version of an asset as meshes.
//   e      the version as baked: a constant such as B17G_HERO, B17G_MID or B17G_FAR
//   coat   which of its paints, by name (the names in e.coats)
//   apart  the names of the parts to make meshes of their own, for the game to turn, swap or leave off; a name the
//          version does not have is passed over, so one list serves every version
// -> { solid, glass, part, tex, srf, of }
//   solid, glass   everything not set apart, in two meshes; glass is glass and nothing else, and is drawn with the
//                  transparent things (glz 2). null when nothing is left for it.
//   part           { name: mesh } for each part set apart
//   tex, srf       the coat's two textures, which every mesh here shares: its colours and its surface sheet
//   of(name)       a part's vertices in the game's layout (what src/hangar/paint.js calls geo); null if not there
function bakedModel(e, coat, apart) {
  const c = e.coats[coat], S = e.size
  if (!c) throw new Error('baked: no coat "' + coat + '" (has: ' + Object.keys(e.coats).join(', ') + ')')
  const d = new Float32Array(bakedBytes(e.mesh, e.n * VSZ * 4).buffer)
  const tex = bakedSkin(bakedBytes(c.col, S * S * 4), S), srf = srfSheet(bakedBytes(c.srf, S * S * 4), S)
  // runs: [[first vertex, vertices]], joined end to end into one mesh
  const mesh = (runs, glz) => {
    const all = new Float32Array(runs.reduce((n, r) => n + r[1], 0) * VSZ)
    let o = 0
    for (const [first, count] of runs) { all.set(d.subarray(first * VSZ, (first + count) * VSZ), o); o += count * VSZ }
    return all.length ? mkMesh({ d: all }, tex, { srf, glz }) : null
  }
  const own = new Set(apart || []), part = {}, rest = [[], []]
  for (const [name, first, count, glass] of e.parts) {
    if (own.has(name)) part[name] = mesh([[first, count]], glass ? 2 : 0)
    else rest[glass].push([first, count])
  }
  const of = name => { const p = e.parts.find(p => p[0] === name); return p ? d.subarray(p[1] * VSZ, (p[1] + p[2]) * VSZ) : null }
  return { solid: mesh(rest[0], 0), glass: mesh(rest[1], 2), part, tex, srf, of }
}
