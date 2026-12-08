// A lab Shape as the game's own kind of mesh data, and a painted skin as one of its textures. Runs in the game's
// scope: in the lab's page (adapter.js) and in the game's own page (in-play.js).

// sheet: the asset's painted skin as a texture (from labSheet). A corner with a place on it is drawn in the sheet's
// colours; one without (a mark) keeps its own colour and points at the sheet's white corner, as the game's do.
function labPack(shape, sheet) {
  const b = new MB(1), N = LAB.shapeNormals(shape), white = [1, 1, 1]
  shape.tris.forEach((t, i) => {
    const look = LAB.MATERIALS[t.mat]
    if (!look) throw new Error('the game plugin has no material "' + t.mat + '" (has: ' + Object.keys(LAB.MATERIALS).join(', ') + ')')
    for (let k = 0; k < 3; k++) t.uv && sheet ? b.vtx(t.p[k], N[i][k], white, look.code, 1, .5, .5, t.uv[k][0], t.uv[k][1]) : b.vtx(t.p[k], N[i][k], t.c[k], look.code)
  })
  return b.d
}
// a painted skin as a texture, set up as the game sets up an aircraft's sheet (src/models/skin.js): colours as a
// screen shows them, shrunk copies for distance
function labSheet(skin) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, skin.size, skin.size, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(skin.pixels.buffer, skin.pixels.byteOffset, skin.pixels.length))
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ANISO.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
  return t
}
