// A lab Shape as the game's own kind of mesh, and a painted skin as its textures. Runs in the game's scope: in
// the lab's page (adapter.js) and in the game's own page (in-play.js).

// sheet: the asset's painted skin as textures (from labSheet). A corner with a place on it is drawn in the sheet's
// colours; one without (a mark) keeps its own colour and points at the sheet's white corner, as the game's do.
function labPack(shape, sheet) {
  const b = new MB(1), N = LAB.shapeNormals(shape), white = [1, 1, 1]
  shape.tris.forEach((t, i) => {
    const look = LAB.MATERIALS[t.mat]
    if (!look) throw new Error('the game plugin has no material "' + t.mat + '" (has: ' + Object.keys(LAB.MATERIALS).join(', ') + ')')
    // glass with no place on a sheet takes the game's one glass colour itself: dark glass, as a lamp's lens is
    for (let k = 0; k < 3; k++) t.uv && sheet ? b.vtx(t.p[k], N[i][k], white, look.code, 1, .5, .5, t.uv[k][0], t.uv[k][1]) : b.vtx(t.p[k], N[i][k], t.mat === 'glass' ? GLASSC : t.c[k], look.code)
  })
  return b.d
}
// The game's mesh for a lab shape (mkMesh in the game's src/models/kit.js). Above the low effects level the game
// reads two more things from a mesh, and the lab hands it both:
//   srf  the surface sheet: how each point of the skin leans, how rough it is and how much of it is metal
//   glz  2 for a mesh that is glass and nothing else: it is drawn with the transparent things. The game knows
//        glass by its colour (GLASSC, one colour wherever glass is painted): a pane painted that colour on a
//        sheet is clear close to, with what is built behind it showing, and darkens with distance.
const labGlass = shape => shape.tris.length > 0 && shape.tris.every(t => t.mat === 'glass')
function labMesh(shape, sheet, d) {
  return mkMesh({ d: d || labPack(shape, sheet) }, sheet ? sheet.tex : null, { srf: sheet ? sheet.srf : null, glz: labGlass(shape) ? 2 : 0 })
}
// A painted skin as the game's two textures. tex: the colours, set up as the game sets up an aircraft's sheet
// (src/models/skin.js): colours as a screen shows them, shrunk copies for distance. srf: the kit's second sheet
// (paintSkin() in core/kit/skin.js), whose four numbers a point are laid out as the game's surface sheets are, so
// the game's own srfSheet() takes it as it is. If either side changes its layout, this is where to convert.
function labSheet(skin) {
  // the kit marks glass see-through; the game wants it in its glass colour as well
  const px = skin.pixels, glass = GLASSC.map(v => Math.round(255 * Math.pow(v, 1 / 2.2)))      // the bytes the game's srgb() was given
  for (let k = 0; k < px.length; k += 4) if (px[k + 3] === 0) { px[k] = glass[0]; px[k + 1] = glass[1]; px[k + 2] = glass[2] }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, skin.size, skin.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(skin.pixels.buffer, skin.pixels.byteOffset, skin.pixels.length))
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
  return { tex: t, srf: skin.surface ? srfSheet(skin.surface, skin.size) : null }
}
function labFreeSheet(sheet) { gl.deleteTexture(sheet.tex); if (sheet.srf) gl.deleteTexture(sheet.srf) }
