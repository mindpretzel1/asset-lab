// A lab Shape as the game's own kind of mesh, and a painted skin as its textures. Runs in the game's scope: in
// the lab's page (adapter.js), in the game's own page (in-play.js) and under plain Node for the bake (bake.js).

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
// A painted skin's colours as the game wants them. The kit marks glass see-through; the game knows glass by its
// colour as well (GLASSC), so every see-through point is painted that. Changes the skin's own pixels, and returns
// them as plain bytes. The bake (bake.js) writes these same bytes.
function labSheetBytes(skin) {
  const px = skin.pixels, glass = GLASSC.map(v => Math.round(255 * Math.pow(v, 1 / 2.2)))      // the bytes the game's srgb() was given
  for (let k = 0; k < px.length; k += 4) if (px[k + 3] === 0) { px[k] = glass[0]; px[k + 1] = glass[1]; px[k + 2] = glass[2] }
  return new Uint8Array(px.buffer, px.byteOffset, px.length)
}
// A painted skin as the game's two textures. tex: the colours, set up as the game sets up an aircraft's sheet
// (the game's own bakedSkin(), game:src/models/baked-model.js, which a baked asset goes through too). srf: the kit's second sheet (paintSkin() in
// core/kit/skin.js), whose four numbers a point are laid out as the game's surface sheets are, so the game's own
// srfSheet() takes it as it is. If either side changes its layout, this is where to convert.
function labSheet(skin) {
  return { tex: bakedSkin(labSheetBytes(skin), skin.size), srf: skin.surface ? srfSheet(skin.surface, skin.size) : null }
}
function labFreeSheet(sheet) { gl.deleteTexture(sheet.tex); if (sheet.srf) gl.deleteTexture(sheet.srf) }
