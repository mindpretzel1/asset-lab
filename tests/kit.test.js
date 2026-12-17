// The kit: primitives are closed and face outward, bevels and wear do what they say, the same seed gives the same
// shape, and the registry checks settings. Plain Node, no browser.
const { loadLab } = require('../core/cli/scope')

// every edge of a closed surface is shared by exactly two triangles
function openEdges(K, shape) {
  const count = new Map(), key = p => p.map(v => Math.round(v * 1e5)).join(',')
  for (const t of shape.tris) { if (t.mark) continue; for (let k = 0; k < 3; k++) { const a = key(t.p[k]), b = key(t.p[(k + 1) % 3]), e = a < b ? a + '|' + b : b + '|' + a; count.set(e, (count.get(e) || 0) + 1) } }
  return [...count.values()].filter(n => n !== 2).length
}
// how many soft normals point into the shape (away from `centre`)
function inward(K, shape, centre) {
  const N = K.shapeNormals(shape); let n = 0
  shape.tris.forEach((t, i) => t.p.forEach((p, k) => { if (K.v3dot(N[i][k], K.v3sub(p, centre)) <= 0) n++ }))
  return n
}
const same = (a, b) => JSON.stringify(a.tris.map(t => t.p)) === JSON.stringify(b.tris.map(t => t.p))

module.exports = async t => {
  const K = loadLab(), grey = K.colour('#808080')

  // ---- primitives ----
  const plain = K.box({ size: [0.4, 0.2, 0.1], colour: grey }), bev = K.box({ size: [0.4, 0.2, 0.1], bevel: 0.01, colour: grey })
  t.ok('box: 12 triangles', plain.triangles === 12, plain.triangles)
  t.ok('bevelled box: 44 triangles', bev.triangles === 44, bev.triangles)
  for (const [name, s] of [['box', plain], ['bevelled box', bev]]) {
    t.ok(name + ' is closed', openEdges(K, s) === 0)
    t.ok(name + ' faces outward', inward(K, s, [0, 0.1, 0]) === 0)
    t.near(name + ' is the size asked for', s.bounds().size[0], 0.4, 1e-9)
    t.near(name + ' stands on the floor', s.bounds().min[1], 0, 1e-9)
  }
  // a bevelled edge turns the normal gradually: at a corner of the top face the normal leans but still looks mostly up
  { const N = K.shapeNormals(bev); let lean = 0
    bev.tris.forEach((tr, i) => tr.p.forEach((p, k) => { if (Math.abs(p[1] - 0.2) < 1e-9) lean = Math.max(lean, 1 - N[i][k][1]) }))
    t.ok('a bevel softens the edge without rounding the face away', lean > 0.001 && lean < 0.3, lean) }

  const can = K.lathe({ profile: [[0.1, 0], [0.1, 0.3]], sides: 12, colour: grey })
  t.ok('lathe closes its ends', openEdges(K, can) === 0)
  t.ok('lathe: 12 sides, 2 ends', can.triangles === 12 * 2 + 12 * 2, can.triangles)
  t.ok('lathe faces outward', inward(K, can, [0, 0.15, 0]) === 0)
  // a punched tube: closed, facing outward, and with holes one can see through
  const tube = K.pierced({ radius: 0.024, thick: 0.002, length: 0.2, holes: { across: 0.016, round: 6, rings: 3, from: 0.05, pitch: 0.03 }, colour: grey })
  t.ok('a pierced tube is closed', openEdges(K, tube) === 0)
  t.ok('a pierced tube is one piece', K.pieces(tube).length === 1)
  // a ray out from the axis at a ring's height, every 30 degrees: six of the twelve go out through a hole
  const hits = (o, d) => tube.tris.some(tr => { const e1 = K.v3sub(tr.p[1], tr.p[0]), e2 = K.v3sub(tr.p[2], tr.p[0]), h = K.v3cross(d, e2), det = K.v3dot(e1, h)
    if (Math.abs(det) < 1e-12) return false
    const sv = K.v3sub(o, tr.p[0]), u = K.v3dot(sv, h) / det, q = K.v3cross(sv, e1), v = K.v3dot(d, q) / det
    return u >= 0 && v >= 0 && u + v <= 1 && K.v3dot(e2, q) / det > 0 })
  const through = Array.from({ length: 12 }, (_, k) => !hits([0, 0.05, 0], [Math.cos(k * Math.PI / 6 + 0.01), 0, Math.sin(k * Math.PI / 6 + 0.01)])).filter(Boolean).length
  t.ok('a pierced tube has six holes in a ring that one can see out through', through === 6, through)
  let threw = false; try { K.pierced({ radius: 0.024, length: 0.2, holes: { across: 0.04, round: 6, rings: 3, from: 0.05, pitch: 0.03 } }) } catch (e) { threw = true }
  t.ok('pierced refuses holes wider than the room between them', threw)
  const canB = K.lathe({ profile: [[0.1, 0], [0.1, 0.3]], sides: 12, bevel: 0.01, colour: grey })
  t.ok('a bevelled lathe has more rings', canB.triangles > can.triangles)
  t.near('a bevel keeps the height', canB.bounds().size[1], 0.3, 1e-9)
  const flipped = K.lathe({ profile: [[0.1, 0.3], [0.1, 0]], sides: 12, colour: grey })
  t.ok('a profile drawn top to bottom still faces outward', inward(K, flipped, [0, 0.15, 0]) === 0)
  const cup = K.lathe({ profile: [[0.04, 0], [0.043, 0.09], [0.041, 0.09], [0.038, 0.004]], sides: 16, colour: grey })
  t.ok('a cup with an inside is closed', openEdges(K, cup) === 0)

  const pipe = K.rod({ path: [[0, 0, 0], [0, 0.2, 0], [0.2, 0.2, 0]], radius: 0.01, bends: 2, colour: grey })
  t.ok('rod is closed', openEdges(K, pipe) === 0)
  t.near('rod reaches the end of its path', pipe.bounds().max[0], 0.2, 1e-9)
  const strap = K.rod({ path: [[0, 0, 0], [0, 0.2, 0]], section: [0.03, 0.004], across: [1, 0, 0], colour: grey })
  t.near('strap is as wide as asked', strap.bounds().size[0], 0.03, 1e-9)
  t.near('strap is as thick as asked', strap.bounds().size[2], 0.004, 1e-9)
  const hoop = K.rod({ path: [0, 1, 2, 3, 4, 5, 6, 7].map(i => [Math.cos(i / 8 * K.TAU), 0, Math.sin(i / 8 * K.TAU)]), radius: 0.05, closed: true, colour: grey })
  t.ok('a closed rod has no ends', openEdges(K, hoop) === 0)
  const egg = K.ball({ radii: [0.1, 0.2, 0.1], colour: grey })
  t.ok('ball is closed and outward', openEdges(K, egg) === 0 && inward(K, egg, [0, 0, 0]) === 0)
  t.ok('disc faces up', K.shapeNormals(K.disc({ radius: 0.1, colour: grey })).every(n => n.every(v => v[1] > 0.99)))

  // ---- placing ----
  t.near('move', bev.move([1, 0, 0]).bounds().centre[0], 1, 1e-9)
  t.near('turn a quarter about y swaps width and depth', bev.turn({ y: 90 }).bounds().size[0], 0.1, 1e-9)
  t.ok('mirror keeps faces outward', inward(K, bev.move([1, 0, 0]).mirror('x'), [-1, 0.1, 0]) === 0)
  t.near('settle puts the lowest point on the floor', bev.move([0, 0.5, 0]).turn({ z: 20 }).settle().bounds().min[1], 0, 1e-9)
  const two = K.join(plain.named('a'), null, [bev.named('b')])
  t.ok('join keeps parts and skips empty values', two.triangles === 56 && two.parts().join() === 'a,b')
  t.ok('paint colours a band', K.lathe({ profile: [[0.1, 0], [0.1, 0.2], [0.1, 0.3]], sides: 8, open: true, colour: grey }).paint({ colour: [1, 0, 0], from: 0.2 }).tris.filter(tr => tr.c[0][0] === 1).length === 16)

  // ---- bending and wear ----
  const fine = bev.refine(0.03)
  t.ok('refine leaves no long edge', fine.tris.every(tr => [0, 1, 2].every(k => K.v3dist(tr.p[k], tr.p[(k + 1) % 3]) <= 0.03 + 1e-9)))
  t.ok('refine keeps the surface closed', openEdges(K, fine) === 0)
  t.near('refine keeps the size', fine.bounds().size[0], 0.4, 1e-9)
  const dented = fine.dent({ count: 3, depth: 0.01, size: 0.06, seed: 5 })
  t.ok('a dent moves points', !same(fine, dented))
  t.ok('a dent goes inward, no further than its depth', dented.tris.every((tr, i) => tr.p.every((p, k) => K.v3dist(p, fine.tris[i].p[k]) <= 0.03 + 1e-9)) && dented.bounds().size[0] <= 0.4 + 1e-9)
  t.ok('a dented shape is still closed', openEdges(K, dented) === 0)
  t.ok('same seed, same dents', same(dented, fine.dent({ count: 3, depth: 0.01, size: 0.06, seed: 5 })))
  t.ok('another seed, other dents', !same(dented, fine.dent({ count: 3, depth: 0.01, size: 0.06, seed: 6 })))
  const warped = fine.warp({ amount: 0.004, scale: 0.2, seed: 2 })
  t.ok('warp moves every point by no more than its amount', warped.tris.every((tr, i) => tr.p.every((p, k) => Math.max(...p.map((v, a) => Math.abs(v - fine.tris[i].p[k][a]))) <= 0.004 + 1e-9)))
  t.ok('a warped shape is still closed', openEdges(K, warped) === 0)

  const rusty = fine.rust({ amount: 0.6, seed: 3 }), dirty = fine.grime({ amount: 0.8, seed: 3 })
  t.ok('rust changes colours, not points', same(fine, rusty) && JSON.stringify(rusty.tris.map(tr => tr.c)) !== JSON.stringify(fine.tris.map(tr => tr.c)))
  { const low = [], high = []
    dirty.tris.forEach(tr => tr.p.forEach((p, k) => (p[1] < 0.02 ? low : p[1] > 0.18 ? high : []).push(tr.c[k][0])))
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length
    t.ok('grime from below is darkest at the floor', mean(low) < mean(high), mean(low) + ' vs ' + mean(high)) }

  const chipped = bev.marks({ count: 10, size: 0.01, on: 'edges', seed: 4 }), marks = chipped.tris.filter(tr => tr.mark)
  t.ok('marks add triangles and are flagged', marks.length > 0 && chipped.triangles === bev.triangles + marks.length)
  t.ok('marks do not change what is measured', JSON.stringify(chipped.bounds()) === JSON.stringify(bev.bounds()))
  // each mark lies on the surface: within a millimetre of the box it was laid on
  t.ok('marks lie on the surface', marks.every(tr => tr.p.every(p => Math.abs(p[0]) <= 0.201 && p[1] >= -0.001 && p[1] <= 0.201 && Math.abs(p[2]) <= 0.051
    && (Math.abs(Math.abs(p[0]) - 0.2) < 0.012 || p[1] < 0.012 || p[1] > 0.188 || Math.abs(Math.abs(p[2]) - 0.05) < 0.012))))
  t.ok('marks keep the part of what they lie on', bev.named('lid').marks({ count: 4, seed: 1 }).tris.every(tr => tr.part === 'lid'))
  t.ok('same seed, same marks', same(chipped, bev.marks({ count: 10, size: 0.01, on: 'edges', seed: 4 })))

  // ---- measuring ----
  t.near('measure height', K.measure(two, 'height'), 0.2, 1e-9)
  t.near('measure a part', K.measure(two, 'width', 'a'), 0.4, 1e-9)
  t.near('measure diameter', K.measure(can, 'diameter'), 0.2, 1e-9)
  t.throws('measure refuses an unknown measurement', () => K.measure(two, 'girth'))

  // ---- the registry ----
  const R = K.makeRegistry()
  R.asset('thing', { about: 'a test', status: 'draft', settings: {
    height: { default: 0.2, min: 0.1, max: 0.3, unit: 'm', note: 'how tall' },
    paint: { default: 'grey', options: { grey, red: [1, 0, 0] }, note: 'which paint' },
    lid: { default: true, note: 'with its lid' } } })
  R.part('thing/body', ({ height, paint }) => K.box({ size: [0.1, height, 0.1], colour: paint }).move([0, 0.5, 0]))
  R.part('thing/lid', ({ height, lid }) => lid ? K.box({ size: [0.12, 0.01, 0.12], base: [0, height + 0.5, 0], colour: grey }) : new K.Shape())
  const built = R.build('thing', { height: 0.25, paint: 'red' })
  t.near('a setting reaches the parts', K.measure(built.shape, 'height', 'body'), 0.25, 1e-9)
  t.ok('a choice arrives as its value', built.shape.only('body').tris[0].c[0][0] === 1)
  t.near('an asset is set down on the floor', built.shape.bounds().min[1], 0, 1e-9)
  t.ok('parts are named after their files', built.shape.parts().join() === 'body,lid')
  t.ok('every asset has a seed', R.settings('thing').some(s => s.name === 'seed') && built.values.seed === 1)
  t.throws('a number outside its range is refused', () => R.build('thing', { height: 0.5 }))
  t.throws('an unknown setting is refused', () => R.build('thing', { hieght: 0.2 }))
  t.throws('an unknown choice is refused', () => R.build('thing', { paint: 'blue' }))
  t.ok('a switch can be turned off', R.build('thing', { lid: false }).shape.parts().join() === 'body')

  {
  // ---- trim: a foot cut level ----
  const leg = K.rod({ path: [[0, -0.05, -0.03], [0, 0.5, 0.25]], section: [0.045, 0.022], across: [0, 0, 1] }).trim({ below: 0 })
  t.near('a trimmed leg ends on the floor', leg.bounds().min[1], 0, 1e-9)
  t.ok('  and is closed again', openEdges(K, leg) === 0)
  t.ok('  with at least four corners on the floor', leg.tris.flatMap(t => t.p).filter(p => Math.abs(p[1]) < 1e-9).length >= 4)

  // ---- the painted skin ----
  const olive = K.colour('#4a5135'), block = K.box({ size: [0.3, 0.2, 0.2], bevel: 0.004, colour: olive, material: 'painted steel' })
  const worn = [K.chips({ amount: 0.8 }), K.rust({ amount: 0.6 }), K.dust({ amount: 0.6 }), K.grime({ amount: 0.5 })]
  const a = K.paintSkin(block, worn, { seed: 1, size: 128 }), again = K.paintSkin(block, worn, { seed: 1, size: 128 }), other = K.paintSkin(block, worn, { seed: 2, size: 128 })
  const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i])
  t.ok('every corner has a place on the sheet', a.shape.tris.every(q => q.uv && q.uv.every(u => u[0] >= 0 && u[0] <= 1 && u[1] >= 0 && u[1] <= 1)))
  t.ok('the same seed paints the identical sheet', same(a.skin.pixels, again.skin.pixels))
  t.ok('another seed paints another', !same(a.skin.pixels, other.skin.pixels))
  t.ok('most of the sheet is used', a.skin.covered > 0.4, a.skin.covered.toFixed(2))
  t.ok('the top left corner stays white, for marks', a.skin.pixels[0] === 255 && a.skin.pixels[1] === 255 && a.skin.pixels[2] === 255)
  t.ok('the shape itself is not changed', a.shape.triangles === block.triangles && !block.tris[0].uv)
  // the colour of the sheet at the middle of the largest face that looks a given way
  const at = (r, facing) => {
    let best = null, area = 0
    for (const q of r.shape.tris) { const n = K.v3norm(K.v3cross(K.v3sub(q.p[1], q.p[0]), K.v3sub(q.p[2], q.p[0]))), ar = K.v3len(K.v3cross(K.v3sub(q.p[1], q.p[0]), K.v3sub(q.p[2], q.p[0]))); if (K.v3dot(n, facing) > 0.99 && ar > area) { area = ar; best = q } }
    const u = (best.uv[0][0] + best.uv[1][0] + best.uv[2][0]) / 3, v = (best.uv[0][1] + best.uv[1][1] + best.uv[2][1]) / 3, k = (Math.floor(v * r.skin.size) * r.skin.size + Math.floor(u * r.skin.size)) * 4
    return [r.skin.pixels[k], r.skin.pixels[k + 1], r.skin.pixels[k + 2]]
  }
  const sum = c => c[0] + c[1] + c[2]
  // the same painting in steps, for a window that paints on several cores: bands of the sheet, put together
  {
    const eq = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]), o = { seed: 1, size: 128 }, cuts = [0, 40, 41, 100, 128], keptOf = cuts.slice(1).map(() => ({}))
    const bands = (layers, shape = block) => { const plan = K.skinPlan(shape, layers, o); return plan.finish(cuts.slice(1).map((y1, n) => plan.rows(layers, cuts[n], y1, keptOf[n]))) }
    const inBands = bands(worn), sameUV = inBands.shape.tris.every((tr, i) => JSON.stringify(tr.uv) === JSON.stringify(a.shape.tris[i].uv))
    t.ok('a sheet painted in bands is the sheet painted whole, byte for byte', eq(inBands.skin.pixels, a.skin.pixels) && eq(inBands.skin.surface, a.skin.surface) && sameUV && inBands.skin.covered === a.skin.covered)
    t.ok('  what the shape says of each point is kept with its band', keptOf.every(f => f.data instanceof Float64Array && f.data.length > 0))
    const fromKept = bands(worn)
    t.ok('  painted again from what was kept: the same sheet', eq(fromKept.skin.pixels, a.skin.pixels) && eq(fromKept.skin.surface, a.skin.surface))
    const more = [K.chips({ amount: 1 }), K.dust({ amount: 1 }), K.grime({ amount: 1, floor: 0.3 })], fresh = K.paintSkin(block, more, o), repainted = bands(more)
    t.ok('  other paint on the same shape from what was kept: the sheet a fresh painting gives', eq(repainted.skin.pixels, fresh.skin.pixels) && eq(repainted.skin.surface, fresh.skin.surface) && !eq(fresh.skin.pixels, a.skin.pixels))
    const was = keptOf[0].data, shady = [K.shadowed({ amount: 0.6 })]
    bands(shady)
    t.ok('  paint that asks for baked shade when the kept did not have it: worked out again, not read', keptOf[0].data !== was && eq(bands(shady).skin.pixels, K.paintSkin(block, shady, o).skin.pixels))
  }
  const bare = K.paintSkin(block, [], { size: 128 }), dusty = K.paintSkin(block, [K.dust({ amount: 1 })], { size: 128 }), dirty = K.paintSkin(block, [K.grime({ amount: 1, floor: 0.3 })], { size: 128 })
  t.ok('dust settles on what faces up', sum(at(dusty, [0, 1, 0])) > sum(at(bare, [0, 1, 0])) + 30, at(dusty, [0, 1, 0]) + ' against ' + at(bare, [0, 1, 0]))
  t.ok('  and not on a side', same(at(dusty, [1, 0, 0]), at(bare, [1, 0, 0])))
  t.ok('grime darkens a side near the floor', sum(at(dirty, [1, 0, 0])) < sum(at(bare, [1, 0, 0])) - 15)
  // chips follow edges: count the points that turned grey (bare steel) on the whole sheet, and in the middle of a face
  const chipped = K.paintSkin(block, [K.chips({ amount: 1 })], { size: 128 })
  let grey = 0; for (let k = 0; k < chipped.skin.pixels.length; k += 4) if (Math.abs(chipped.skin.pixels[k] - chipped.skin.pixels[k + 1]) < 3 && Math.abs(chipped.skin.pixels[k + 1] - chipped.skin.pixels[k + 2]) < 3 && chipped.skin.pixels[k] > 100 && chipped.skin.pixels[k] < 250) grey++
  t.ok('chips bare the steel somewhere', grey > 40, grey + ' grey points')
  t.ok('  but not in the middle of a face', same(at(chipped, [1, 0, 0]), at(bare, [1, 0, 0])) && same(at(chipped, [0, 0, 1]), at(bare, [0, 0, 1])))
  const boards = K.join(K.box({ size: [0.4, 0.02, 0.1], at: [0, 0.01, 0], material: 'wood', colour: K.colour('#a39274') }), K.box({ size: [0.4, 0.02, 0.1], at: [0, 0.01, 0.11], material: 'wood', colour: K.colour('#a39274') }))
  const wood = K.paintSkin(boards, [], { size: 128 }), topY = boards.bounds().max[1], tops = wood.shape.tris.filter(q => q.p.every(p => Math.abs(p[1] - topY) < 1e-9))
  const tone = q => { const u = (q.uv[0][0] + q.uv[1][0] + q.uv[2][0]) / 3, v = (q.uv[0][1] + q.uv[1][1] + q.uv[2][1]) / 3, k = (Math.floor(v * 128) * 128 + Math.floor(u * 128)) * 4; return wood.skin.pixels[k] }
  t.ok('two boards of the same wood are not the same tone', Math.abs(tone(tops.find(q => q.p[0][2] < 0.055)) - tone(tops.find(q => q.p[0][2] > 0.055))) > 4)
  // what the skin reads from the shape, against what a ruler says. A layer that only looks. (The sheet is painted
  // a little way past each face's outline, so the tests keep to points that are on the face.)
  const reads = (shape, expect) => { let worst = 0, n = 0; K.paintSkin(shape, [{ kind: 'look', paint(c) { const e = expect(c); if (e !== null) { worst = Math.max(worst, Math.abs(e.got - e.want)); n++ } } }], { size: 128 }); return { worst, n } }
  const far = v => Math.min(0.03, v)
  // a sharp box, on the floor: on a side face the nearest edge is the nearer of the face's four sides
  const sharp = K.box({ size: [0.3, 0.2, 0.2] })
  const onBox = reads(sharp, c => c.n[0] > 0.9 && c.p[1] > 0 && c.p[1] < 0.2 && Math.abs(c.p[2]) < 0.1 ? { got: c.edge, want: far(Math.min(c.p[1], 0.2 - c.p[1], 0.1 - Math.abs(c.p[2]))) } : null)
  t.ok('the skin knows how far each point is from an edge (big faces)', onBox.n > 500 && onBox.worst < 1e-6, JSON.stringify(onBox))
  // a finely turned cylinder: on the wall the nearest edge is the nearer rim (to half a millimetre: a point painted
  // just past the side of its facet is a hair further from the rim)
  const turned = K.lathe({ profile: [[0, 0], [0.1, 0], [0.1, 0.01], [0.1, 0.02], [0.1, 0.03], [0.1, 0.04], [0.1, 0.05], [0.1, 0.06], [0, 0.06]], sides: 48 })
  const onWall = reads(turned, c => Math.abs(c.n[1]) < 0.1 && c.p[1] > 0 && c.p[1] < 0.06 ? { got: c.edge, want: far(Math.min(c.p[1], 0.06 - c.p[1])) } : null)
  t.ok('  and from an edge (small faces)', onWall.n > 500 && onWall.worst < 5e-4, JSON.stringify(onWall))
  // two blocks 2 mm apart: the faces that look at each other know it, the far faces do not
  const twins = K.join(K.box({ size: [0.1, 0.1, 0.1], at: [-0.051, 0.05, 0] }), K.box({ size: [0.1, 0.1, 0.1], at: [0.051, 0.05, 0] }))
  const inFace = c => c.p[1] > 0 && c.p[1] < 0.1 && Math.abs(c.p[2]) < 0.05
  const facing = reads(twins, c => Math.abs(c.n[0]) > 0.9 && Math.abs(c.p[0]) < 0.0011 && inFace(c) ? { got: c.gap, want: 0.002 } : null), away = reads(twins, c => Math.abs(c.p[0]) > 0.1 && inFace(c) ? { got: c.gap, want: 0.03 } : null)
  t.ok('  and how far it is to another piece', facing.n > 100 && facing.worst < 1e-6 && away.n > 100 && away.worst < 1e-6, JSON.stringify([facing, away]))
  // the joint between them is painted dark, since the game's light does not know it is there
  const joint = at(K.paintSkin(twins, [], { size: 128 }), [1, 0, 0]), open = at(K.paintSkin(K.box({ size: [0.1, 0.1, 0.1], at: [-0.051, 0.05, 0] }), [], { size: 128 }), [1, 0, 0])
  t.ok('a face hard against another piece is in shadow', sum(joint) < sum(open) * 0.65, joint + ' against ' + open)
  // two boards side by side: the edges between them are a seam and do not chip, the outer edges do
  const pairOf = K.join(K.box({ size: [0.4, 0.02, 0.1], at: [0, 0.01, -0.0507], bevel: 0.0015, material: 'painted wood' }), K.box({ size: [0.4, 0.02, 0.1], at: [0, 0.01, 0.0507], bevel: 0.0015, material: 'painted wood' }))
  let seamChips = 0, edgeChips = 0
  K.paintSkin(pairOf, [K.chips({ amount: 1 }), { kind: 'look', paint(c) { if (c.up > 0.9 && c.chipped > 0.5) { if (Math.abs(c.p[2]) < 0.004) seamChips++; else if (Math.abs(c.p[2]) > 0.0967 && Math.abs(c.p[2]) < 0.1007) edgeChips++ } } }], { size: 256 })
  t.ok('an edge that lies against another board does not chip', seamChips === 0 && edgeChips > 20, seamChips + ' at the seam, ' + edgeChips + ' at the outer edges')
  // ---- part of a hollow ball ----
  {
    const volume = s => { let v = 0; for (const q of s.tris) v += K.v3dot(q.p[0], K.v3cross(q.p[1], q.p[2])) / 6; return v }
    const whole = K.dome({ radius: 0.5, thick: 0.02, step: 6 }), want = 4 / 3 * Math.PI * (0.5 ** 3 - 0.48 ** 3)
    t.ok('a whole hollow ball is closed', openEdges(K, whole) === 0)
    t.near('  and holds the metal it should', volume(whole) / want, 1, 0.01)
    const cut = K.dome({ radius: 0.5, thick: 0.02, from: 18, to: 150, openings: [{ from: 40, to: 80, round: [20, 70] }, { from: 40, to: 80, round: [300, 380] }], step: 8 })
    t.ok('a band of a ball with two openings is closed', openEdges(K, cut) === 0)
    const pane = K.dome({ radius: 0.5, thick: 0.02, from: 40, to: 80, round: [20, 70], step: 8 })
    t.near('an opening is as big as the pane that fills it', volume(K.dome({ radius: 0.5, thick: 0.02, from: 18, to: 150, step: 8 })) - volume(K.dome({ radius: 0.5, thick: 0.02, from: 18, to: 150, openings: [{ from: 40, to: 80, round: [20, 70] }], step: 8 })), volume(pane), volume(pane) * 0.01)
    // an opening across the place where the turn begins: its edges are where it says, not at the nearest grid line
    const band = o => volume(K.dome({ radius: 0.5, thick: 0.02, from: 18, to: 150, openings: [{ from: 40, to: 80, round: o }], step: 8 }))
    t.near('an opening across the start of the turn is as big as the same one elsewhere', band([-23, 23]), band([100, 146]), volume(pane) * 0.01)
    t.near('  however it is written', band([337, 383]), band([100, 146]), volume(pane) * 0.01)
    const inside = K.dome({ radius: 0.5, thick: 0.02, from: 18, to: 150, faces: 'inside' }), N = K.shapeNormals(inside)
    t.ok('the inside skin alone faces the middle', inside.tris.every((q, i) => K.v3dot(N[i][0], q.p[0]) < 0) && inside.triangles < cut.triangles / 2)
    t.ok('  with no face on the outside', inside.tris.every(q => q.p.some(v => K.v3len(v) < 0.4801)))
  }
  // ---- an asset that is used from inside ----
  {
    const R = K.makeRegistry()
    R.asset('room', { about: 'x', status: 'draft', rests: false, settings: { back: { default: 0.2, min: 0, max: 1, note: 'how far back the eye is' } }, eye: s => ({ at: [0, 0, -s.back], ahead: [0, 0, 2] }) })
    R.part('room/wall', () => K.box({ size: [1, 1, 0.02], at: [0, 0, 0.5] }))
    const b = R.build('room', { back: 0.3 })
    t.ok('an asset can say where its user\'s eye is', b.eye.at[2] === -0.3 && b.eye.ahead[2] === 1, JSON.stringify(b.eye))
    t.near('one that does not rest is left where it was built', b.shape.bounds().min[1], -0.5, 1e-9)
    t.ok('an asset without an eye has none', K.buildAsset('oil-drum').eye === null)
  }
  // loft: a skin through rings
  {
    const rings = [0, 1, 2].map(z => K.ovalRing({ at: [0, 1, z], width: 2, up: 1, sides: 12 })), hull = K.loft({ rings })
    const outward = shape => { const N = K.shapeNormals(shape); let wrong = 0; shape.tris.forEach((t, i) => { const c = [0, 1, 2].map(k => (t.p[0][k] + t.p[1][k] + t.p[2][k]) / 3); if (Math.abs(c[2] - 1) < 0.99 && N[i][0][0] * c[0] + N[i][0][1] * (c[1] - 1) < 0) wrong++ }); return wrong }
    t.ok('a loft through three rings of twelve is 48 faces and two flat ends', hull.triangles === 72 && hull.bounds().size.every(v => Math.abs(v - 2) < 1e-9), hull.triangles + '')
    t.ok('its faces look outward; a lining looks inward', outward(hull) === 0 && outward(K.loft({ rings, inside: true })) === 48)
    const holed = K.loft({ rings, ends: 'open', faces: (i, j) => i === 0 && j === 3 ? false : i === 1 && j === 3 ? { material: 'glass' } : true })
    t.ok('a face can be left out or made of glass', holed.triangles === 46 && holed.tris.filter(q => q.mat === 'glass').length === 2)
    t.ok('rings of different lengths are refused', (() => { try { K.loft({ rings: [rings[0], rings[1].slice(1)] }); return false } catch (e) { return /same number/.test(e.message) } })())
    const egg = K.ovalRing({ width: 2, up: 1, down: 0.5, power: 2, angles: [0, 90, 180, 270] })
    t.ok('an oval ring starts at the top and goes round toward +x', egg.map(p => p.map(v => +v.toFixed(6)).join()).join(' ') === '0,1,0 1,0,0 0,-0.5,0 -1,0,0')
    const rib = K.aerofoilRing({ chord: 2, thick: 0.18, points: 8 }), thickest = Math.max(...rib.map(p => p[1])) * 2
    t.ok('an aerofoil ring is as thick as it says, closes at the trailing edge and runs round the leading edge', Math.abs(thickest / 2 - 0.18) < 0.004 && rib.length === 17 && rib[0][0] === 2 && Math.abs(rib[0][1]) < 1e-3 && rib[8][0] === 0, thickest.toFixed(3))
    const flap = K.aerofoilRing({ chord: 2, thick: 0.18, from: 0.75, points: 3 })
    t.ok('a slice of one from 75% back has a round nose about its hinge line', flap.length === 11 && Math.min(...flap.map(p => p[0])) < 1.5 && Math.min(...flap.map(p => p[0])) > 1.4)
    const line = K.curveThrough([[0, 0], [1, 1], [2, 1], [3, 0]])
    t.ok('a curve through points passes through them, does not overshoot, and is level beyond the ends', line(1) === 1 && line(2) === 1 && line(1.5) <= 1 + 1e-12 && line(-5) === 0 && line(9) === 0 && line(0.5) > 0.4 && line(0.5) < 0.7)
  }
  // a sheet spent by part: the part named finer gets more of it
  {
    const two = K.join(K.box({ size: [0.1, 0.1, 0.1], at: [-0.2, 0.05, 0] }).named('near'), K.box({ size: [0.1, 0.1, 0.1], at: [0.2, 0.05, 0] }).named('far'))
    const share = (skin, shape, part) => shape.tris.filter(q => q.part === part).reduce((n, q) => n + Math.abs((q.uv[1][0] - q.uv[0][0]) * (q.uv[2][1] - q.uv[0][1]) - (q.uv[2][0] - q.uv[0][0]) * (q.uv[1][1] - q.uv[0][1])) / 2, 0)
    const even = K.paintSkin(two, [], { size: 128 }), spent = K.paintSkin(two, [], { size: 128, fine: { near: 2 } })
    const ratio = r => share(r.skin, r.shape, 'near') / share(r.skin, r.shape, 'far')
    t.ok('two like parts share a sheet evenly; one painted twice as finely gets four times the sheet', Math.abs(ratio(even) - 1) < 0.15 && Math.abs(ratio(spent) - 4) < 0.6, ratio(even).toFixed(2) + ' and ' + ratio(spent).toFixed(2))
  }
  // the second sheet: how each point leans, how rough it is, how much of it is metal
  {
    const plate = K.box({ size: [0.2, 0.01, 0.2], at: [0, 0.005, 0], material: 'steel' })
    const mean = (skin, ch, pick) => { let sum = 0, n = 0; for (let k = 0; k < skin.size * skin.size; k++) if (pick(k)) { sum += skin.surface[k * 4 + ch]; n++ } return sum / (n || 1) }
    const steel = K.paintSkin(plate, [], { size: 128 }).skin, paint = K.paintSkin(K.box({ size: [0.2, 0.01, 0.2], at: [0, 0.005, 0] }), [], { size: 128 }).skin
    const on = skin => k => skin.surface[k * 4 + 2] !== 153
    t.ok('the surface sheet says bare steel is metal and paint is not', mean(steel, 3, on(steel)) > 200 && mean(paint, 3, on(paint)) < 5, mean(steel, 3, on(steel)).toFixed(0) + ' and ' + mean(paint, 3, on(paint)).toFixed(0))
    t.ok('and that paint is rougher than steel', mean(paint, 2, on(paint)) > mean(steel, 2, on(steel)) + 40)
    t.ok('a plain surface is flat on it', mean(steel, 0, () => true) === 128 && mean(steel, 1, () => true) === 128)
    // one rivet head in the middle of the plate: the sheet leans one way on one side of it and the other way on the other
    const head = K.paintSkin(plate, [K.rivets({ at: [[0, 0.01, 0]], radius: 0.02 })], { size: 256 }).skin
    let lo = 255, hi = 0; for (let k = 0; k < head.size * head.size; k++) { lo = Math.min(lo, head.surface[k * 4]); hi = Math.max(hi, head.surface[k * 4]) }
    // a dome 7 mm high and 20 mm in radius is steepest at its rim: 0.7 there, which is 89 of the 127 steps
    t.ok('a rivet head leans the surface both ways, as steep as its dome', lo < 128 - 60 && hi > 128 + 60 && lo > 128 - 100 && hi < 128 + 100, lo + ' .. ' + hi)
    t.ok('dust takes the shine off steel', (() => { const d = K.paintSkin(plate, [K.dust({ amount: 1 })], { size: 128 }).skin; return mean(d, 3, on(d)) < mean(steel, 3, on(steel)) - 20 })())
  }
  t.ok('glass is marked see-through on the sheet', (() => { const g = K.paintSkin(K.box({ size: [0.1, 0.1, 0.1], material: 'glass' }), [], { size: 64 }).skin, p = K.paintSkin(K.box({ size: [0.1, 0.1, 0.1] }), [], { size: 64 }).skin; let clear = 0, solid = 0; for (let k = 3; k < g.pixels.length; k += 4) { if (g.pixels[k] === 0) clear++; if (p.pixels[k] === 0) solid++ } return clear > 500 && solid === 0 })())
  t.throws('an unknown material is named', () => K.MATERIAL_LOOKS[block.tris[0].mat + 'x'].paint)
  t.ok('every material has a note', Object.values(K.MATERIAL_LOOKS).every(l => l.note && l.paint))
  }

  {
  // ---- what is seen from a point ----
  const lens = { tanY: Math.tan(29 * K.DEG), aspect: 16 / 9, near: 0.22 }, ahead = { at: [0, 0, 0], ahead: [0, 0, 1] }
  const wall = K.box({ size: [4, 4, 0.02], at: [0, 0, 1] }).named('wall'), peg = K.box({ size: [0.1, 0.1, 0.1], at: [0.3, 0, 0.6] }).named('peg')
  const view = K.seenFrom(K.join(wall, peg), ahead, lens, { width: 160 }), both = K.join(wall, peg)
  const partAt = (v, shape, x, y) => { const i = v.tri[Math.floor(y * v.height) * v.width + Math.floor(x * v.width)]; return i < 0 ? null : shape.tris[i].part }
  t.ok('the picture is as wide as asked and 16:9', view.width === 160 && view.height === 90)
  t.ok('straight ahead is the wall, 0.99 m off', partAt(view, both, 0.5, 0.5) === 'wall' && Math.abs(view.depth[45 * 160 + 80] - 0.99) < 1e-3, view.depth[45 * 160 + 80])
  // the peg is 0.3 to the right at 0.55 ahead: tan = 0.545, of a half width of tan 29 x 16/9 = 0.985
  t.ok('a peg to the right shows right of the middle, in front of the wall', partAt(view, both, 0.5 + 0.5 * 0.3 / 0.6 / 0.985, 0.5) === 'peg' && partAt(view, both, 0.3, 0.5) === 'wall')
  t.ok('nothing nearer than the near plane is seen', K.seenFrom(K.box({ size: [1, 1, 0.02], at: [0, 0, 0.1] }), ahead, lens, { width: 64 }).tri.every(i => i < 0))
  t.ok('a face the near plane cuts is seen beyond it', (() => { const v = K.seenFrom(K.box({ size: [0.02, 4, 4], at: [0.2, 0, 0] }), ahead, lens, { width: 64 }); return v.tri[18 * 64 + 60] >= 0 && v.tri[18 * 64 + 30] < 0 && Math.min(...v.depth) >= 0.22 - 1e-6 })())
  t.ok('a skipped triangle is seen through', partAt(K.seenFrom(both, ahead, lens, { width: 160, skip: q => q.part === 'wall' }), both, 0.3, 0.5) === null)

  // ---- a sheet that spends its points where the eye can see ----
  // a wall ahead of the eye and one behind it: the one behind is painted coarser, and the one ahead finer than if both were alike
  const two = K.join(K.box({ size: [1, 1, 0.02], at: [0, 0, 1] }).named('ahead'), K.box({ size: [1, 1, 0.02], at: [0, 0, -1] }).named('behind'))
  const even = K.paintSkin(two, [], { size: 256 }), spent = K.paintSkin(two, [], { size: 256, seen: { from: ahead, lens, unseen: 0.4 } })
  const onSheet = (r, part) => r.shape.tris.filter(q => q.part === part).reduce((n, q) => n + Math.abs((q.uv[1][0] - q.uv[0][0]) * (q.uv[2][1] - q.uv[0][1]) - (q.uv[1][1] - q.uv[0][1]) * (q.uv[2][0] - q.uv[0][0])) / 2, 0)
  t.ok('painted alike, two like walls take the same room on the sheet', Math.abs(onSheet(even, 'ahead') / onSheet(even, 'behind') - 1) < 0.02)
  t.ok('the wall the eye sees is painted finer than before', spent.skin.scale > even.skin.scale * 1.15, spent.skin.scale.toFixed(0) + ' against ' + even.skin.scale.toFixed(0))
  // its side toward the eye is seen; the unseen wall has no such side, and is coarse all over
  t.ok('the wall behind the eye takes much less of the sheet', onSheet(spent, 'behind') < onSheet(spent, 'ahead') * 0.45, (onSheet(spent, 'behind') / onSheet(spent, 'ahead')).toFixed(2))
  t.ok('paintAsset paints as the asset asks', (() => {
    const def = { skin: { size: 128, unseen: 0.4 } }, built = { shape: two, wear: [], values: { seed: 1 }, eye: ahead }
    return K.paintAsset(def, built, { lens }).skin.scale > K.paintAsset(def, built).skin.scale && K.paintAsset({ skin: false }, built).skin === null && K.paintAsset({ skin: 64 }, built).skin.size === 64 && K.paintAsset(def, built, { size: 32 }).skin.size === 32
      // a sheet sized by the level of detail it was built at
      && K.paintAsset({ skin: { size: 128, far: 32 } }, Object.assign({}, built, { values: { seed: 1, detail: 'far' } })).skin.size === 32
  })())
  t.ok('an asset can have a far version', (() => {
    const r = K.makeRegistry(); r.asset('a', { settings: { w: { default: 1, min: 0, max: 2, note: '' } } }); r.part('a/b', ({ w }) => K.box({ size: [w, 1, 1] }).refine(0.3)); r.far('a', ({ w }) => K.box({ size: [w, 1, 1] }))
    return r.build('a', { w: 2 }, { far: true }).shape.triangles === 12 && r.build('a', { w: 2 }).shape.triangles > 12 && r.build('a', { w: 2 }, { far: true }).shape.bounds().size[0] === 2
  })())
  t.ok('a detail setting with a far choice is the far version, from the same parts', (() => {
    const r = K.makeRegistry(); r.asset('a', { settings: { detail: { default: 'hero', options: { hero: 2, far: 0 }, note: '' } } }); r.part('a/b', ({ detail }) => K.box({ size: [1, 1, 1] }).refine(detail ? 0.3 : 9))
    const far = r.build('a', {}, { far: true })
    return far.shape.triangles === 12 && far.values.detail === 'far' && r.build('a').shape.triangles > 12
  })())
  // block capitals: the foot of an L is paint, the space over it is not; a space and what is past the end are bare
  t.ok('block capitals are painted from their strokes', K.blockInk('L', 0.1, 0.5) && K.blockInk('L', 0.4, 0.08) && !K.blockInk('L', 0.4, 0.6) && !K.blockInk('A B', 1.0, 0.5) && K.blockInk('A B', 5 / 3 + 0.1, 0.5) && !K.blockInk('L', 0.9, 0.08) && !K.blockInk('L', 0.1, 1.2))
  t.ok('  every letter and figure has a shape', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'.split('').every(ch => { for (let x = 0.02; x < 0.66; x += 0.04) for (let y = 0.02; y < 1; y += 0.04) if (K.blockInk(ch, x, y)) return true; return false }))
  t.ok('an asset\'s finish is laid before its wear', (() => {
    const r = K.makeRegistry(); r.asset('a', { settings: { w: { default: 1, min: 0, max: 2, note: '' } }, wear: () => [{ kind: 'wear' }] }); r.part('a/b', () => K.box({ size: [1, 1, 1] })); r.finish('a', ({ w }) => [{ kind: 'paint ' + w }])
    return r.build('a', { w: 2 }).wear.map(l => l.kind).join() === 'paint 2,wear'
  })())
  t.ok('a part may return several shapes by name: each is a part of its own', (() => {
    const r = K.makeRegistry(); r.asset('a', { settings: {} }); r.part('a/doors', () => ({ 'left door': K.box({ size: [1, 1, 1], at: [-1, 0, 0] }), 'right door': K.box({ size: [1, 1, 1], at: [1, 0, 0] }) }))
    return r.build('a').shape.parts().sort().join() === 'left door,right door'
  })())
  // ---- how an asset is laid out for a person ----
  const laidOut = more => {
    const r = K.makeRegistry()
    r.asset('a-thing', Object.assign({ settings: { paint: { default: 'red', options: { red: 1, green: 2 }, note: '' }, gearDown: { default: 1, min: 0, max: 1, note: '' }, aim: { default: 0, min: -9, max: 9, note: '' } } }, more))
    r.part('a-thing/body', () => K.box({ size: [1, 1, 1] })); r.part('a-thing/doors', () => ({ 'left door': K.box({ size: [1, 1, 1], at: [-2, 0, 0] }), 'right door': K.box({ size: [1, 1, 1], at: [2, 0, 0] }) })); r.part('a-thing/gun', () => K.box({ size: [1, 1, 1], at: [0, 2, 0] }))
    return r
  }
  t.ok('what is built says which declared part each piece came from', (() => { const f = laidOut().build('a-thing').from; return f['left door'] === 'doors' && f['right door'] === 'doors' && f.body === 'body' })())
  t.ok('an asset that says nothing is one flat list of parts, with every setting under Look', (() => {
    const l = laidOut().layoutFor('a-thing')
    return l.name === 'A thing' && l.groups.length === 1 && l.groups[0].name === '' && l.groups[0].parts.join() === 'body,doors,gun' && l.panels.length === 1 && l.panels[0].name === 'Look' && l.panels[0].settings.join() === 'paint,gearDown,aim' && l.labels.gearDown === 'Gear down' && l.presets.length === 0
  })())
  t.ok('groups, panels, labels and poses are read from the asset', (() => {
    const l = laidOut({ name: 'The Thing', groups: { Outside: ['body', 'doors'] }, panels: { Pose: ['gearDown'], Guns: ['aim'] }, labels: { aim: 'Gun up' }, presets: { Flying: { gearDown: 0 }, Firing: { gearDown: 0, aim: 9 } } }).layoutFor('a-thing')
    return l.name === 'The Thing' && l.groups.map(g => g.name + ':' + g.parts.join('+')).join() === 'Outside:body+doors,Other:gun' && l.panels.map(p => p.name + ':' + p.settings.join('+')).join() === 'Look:paint,Pose:gearDown,Guns:aim'
      && l.labels.aim === 'Gun up' && l.labels.paint === 'Paint' && l.presets.map(p => p.name).join() === 'Flying,Firing' && l.presets[1].set.aim === 9
  })())
  { const plain = laidOut().layoutFor('a-thing').sides, own = laidOut({ sides: { front: 'Nose', right: 'Right wing' } }).layoutFor('a-thing').sides
    t.ok('an asset\'s six sides have plain names, or the ones it gives', Object.values(plain).join() === 'Front,Back,Right,Left,Up,Down' && Object.values(own).join() === 'Nose,Back,Right wing,Left,Up,Down', Object.values(own).join()) }
  t.throws('a side that is not one of the six is an error', () => laidOut({ sides: { top: 'Roof' } }).layoutFor('a-thing'))
  t.throws('a group that names a part the asset does not have is an error', () => laidOut({ groups: { Outside: ['body', 'wings'] } }).layoutFor('a-thing'))
  t.throws('a part in two groups is an error', () => laidOut({ groups: { Outside: ['body'], Inside: ['body'] } }).layoutFor('a-thing'))
  t.throws('a panel that names a setting the asset does not have is an error', () => laidOut({ panels: { Pose: ['flaps'] } }).layoutFor('a-thing'))
  t.throws('a pose may only set what poses the asset, not its look', () => laidOut({ panels: { Pose: ['gearDown'] }, presets: { Flying: { paint: 'green' } } }).layoutFor('a-thing'))
  t.throws('a pose with a value out of range is an error', () => laidOut({ panels: { Pose: ['gearDown'] }, presets: { Flying: { gearDown: 5 } } }).layoutFor('a-thing'))
  t.throws('a label for a setting the asset does not have is an error', () => laidOut({ labels: { flaps: 'Flaps' } }).layoutFor('a-thing'))
  t.ok('an asset\'s hooks come with what is built, and go down onto the floor with it', (() => {
    const r = K.makeRegistry(); r.asset('a', { settings: { h: { default: 1, min: 0, max: 2, note: '' } }, hooks: ({ h }) => [{ name: 'top', kind: 'lamp', at: [0, 5 + h, 0], on: 'b' }] }); r.part('a/b', ({ h }) => K.box({ size: [1, h, 1], at: [0, 5 + h / 2, 0] }))
    const b = r.build('a', { h: 2 })
    return b.hooks.length === 1 && Math.abs(b.hooks[0].at[1] - 2) < 1e-9 && r.build('a').hooks[0].at[1] === 1
  })())
  t.ok('an asset\'s moves come with what is built, where the shape is', (() => {
    const r = K.makeRegistry(); r.asset('a', { settings: { h: { default: 1, min: 0, max: 2, note: '' } }, moves: { list: ({ h }) => [{ name: 'lid', setting: 'h', parts: ['b'], pivot: [0, 5 + h, 0], axis: [1, 0, 0] }] } }); r.part('a/b', ({ h }) => K.box({ size: [1, h, 1], at: [0, 5 + h / 2, 0] }))
    const b = r.build('a', { h: 2 })
    return b.moves.length === 1 && Math.abs(b.moves[0].pivot[1] - 2) < 1e-9 && Math.abs(b.drop + 5) < 1e-9 && r.build('a').moves[0].pivot[1] === 1
  })())
  t.ok('turnAbout turns a shape about a hinge line: about the y axis it is turn({ y })', (() => {
    const a = K.box({ size: [1, 2, 3], at: [2, 0, 1] }), about = [0.5, 0, 0.25], one = a.turnAbout(about, [0.5, 3, 0.25], 40), two = a.turn({ y: 40 }, about)
    return one.tris.every((tr, i) => tr.p.every((p, k) => K.v3dist(p, two.tris[i].p[k]) < 1e-9))
  })())
  t.ok('  and points on the line stay where they are, whichever way it leans', (() => {
    const from = [1, 2, 3], to = [2, 4, 1], on = K.v3lerp(from, to, 0.3)
    return K.v3dist(K.v3about(on, from, K.v3sub(to, from), 77), on) < 1e-9 && Math.abs(K.v3dist(K.v3about([5, 5, 5], from, K.v3sub(to, from), 77), from) - K.v3dist([5, 5, 5], from)) < 1e-9
  })())
  t.throws('asking for a far version that is not there is an error', () => { const r = K.makeRegistry(); r.asset('a', { settings: {} }); r.part('a/b', () => K.box({ size: [1, 1, 1] })); r.build('a', {}, { far: true }) })
  }

  {
    // paint for things seen close: writing, a dial, hand wear, oil, rivets. A plate 200 x 100 mm, its face at z = +5 mm.
    const plate = material => K.box({ size: [0.2, 0.1, 0.01], at: [0, 0, 0], colour: K.colour('#27301f'), material })
    // the share of the face's points, among those `where` picks, that `is` holds for
    const share = (shape, layers, where, is) => { let n = 0, hit = 0; K.paintSkin(shape, layers.concat({ kind: 'look', paint(c) { if (c.p[2] > 0.0049 && c.n[2] > 0.9 && where(c.p)) { n++; if (is(c.col)) hit++ } } }), { size: 512 }); return n ? hit / n : -1 }
    const red = col => col[0] > 0.9 && col[1] < 0.1, bright = col => col[0] + col[1] + col[2]
    const letter = [K.lettering({ text: 'I', at: [0, 0, 0.005], height: 0.035, colour: [1, 0, 0] })]
    t.ok('lettering paints the strokes of a letter and nothing beside them', share(plate('paint'), letter, p => Math.abs(p[0]) < 0.0015 && Math.abs(p[1]) < 0.011, red) > 0.95 && share(plate('paint'), letter, p => Math.abs(p[0]) > 0.005 && Math.abs(p[0]) < 0.011 && Math.abs(p[1]) < 0.011, red) === 0)
    t.ok('  a plate behind the letters is painted too', share(plate('paint'), [K.lettering({ text: 'I', at: [0, 0, 0.005], height: 0.035, colour: [1, 0, 0], plate: { colour: [0, 0, 1] } })], p => Math.abs(p[0]) > 0.005 && Math.abs(p[0]) < 0.011 && Math.abs(p[1]) < 0.011, col => col[2] > 0.9) > 0.95)
    t.ok('  and writing is only on the face it is put on', share(plate('paint'), [K.lettering({ text: 'I', at: [0, 0, -0.005], height: 0.035, colour: [1, 0, 0] })], p => Math.abs(p[0]) < 0.0015 && Math.abs(p[1]) < 0.011, red) === 0)
    const gauge = [K.dial({ at: [0, 0, 0.005], radius: 0.03, face: [0, 0, 1], ink: [1, 0, 0], ticks: 12, hand: 0.5 })]
    const inked = share(plate('paint'), gauge, p => Math.hypot(p[0], p[1]) < 0.029, red), faced = share(plate('paint'), gauge, p => Math.hypot(p[0], p[1]) < 0.029, col => col[2] > 0.9 || red(col))
    t.ok('a dial is a face with ticks and a hand, and stops at its edge', inked > 0.02 && inked < 0.4 && faced > 0.99 && share(plate('paint'), gauge, p => Math.hypot(p[0], p[1]) > 0.032, col => col[2] > 0.9 || red(col)) === 0, inked.toFixed(3) + ' ' + faced.toFixed(3))
    const mean = (material, layers, where) => { let n = 0, sum = 0; K.paintSkin(plate(material), layers.concat({ kind: 'look', paint(c) { if (c.p[2] > 0.0049 && c.n[2] > 0.9 && where(c.p)) { n++; sum += bright(c.col) } } }), { size: 256 }); return sum / n }
    const near = p => Math.hypot(p[0] - 0.05, p[1]) < 0.012, far = p => p[0] < -0.03
    const hand = [K.rubbed({ at: [0.05, 0, 0.005], reach: 0.03, amount: 1 })]
    t.ok('rubbing wears painted metal bright where it is, and nowhere else', mean('painted aluminium', hand, near) > mean('painted aluminium', [], near) * 1.5 && Math.abs(mean('painted aluminium', hand, far) - mean('painted aluminium', [], far)) < 1e-9)
    const leak = [K.oil({ at: [0.05, 0.02, 0.005], reach: 0.03, amount: 1 })]
    t.ok('oil darkens bare metal below where it comes out', mean('aluminium', leak, near) < mean('aluminium', [], near) * 0.8 && Math.abs(mean('aluminium', leak, far) - mean('aluminium', [], far)) < 1e-9)
    const heads = [K.rivets({ at: [[0.05, 0, 0.005]], radius: 0.008 })]
    const crown = p => Math.hypot(p[0] - 0.05, p[1]) < 0.004, rim = p => { const d = Math.hypot(p[0] - 0.05, p[1]); return d > 0.0062 && d < 0.0076 }
    t.ok('a rivet is a bright crown in a dark ring', mean('painted aluminium', heads, crown) > mean('painted aluminium', [], crown) * 1.5 && mean('aluminium', heads, rim) < mean('aluminium', [], rim) * 0.7 && Math.abs(mean('painted aluminium', heads, far) - mean('painted aluminium', [], far)) < 1e-9)
    // baked light: a floor with a shelf 5 cm over one corner of it, and the same with a shelf of glass
    {
      const scene = material => K.join(K.box({ size: [1, 0.02, 1], at: [0, -0.01, 0] }).named('floor'), K.box({ size: [0.3, 0.02, 0.3], at: [0.35, 0.06, 0.35], material }).named('shelf'))
      const read = (material, layers) => { const got = { under: [0, 0, 0], open: [0, 0, 0] }
        K.paintSkin(scene(material), layers.concat({ kind: 'look', paint(c) { if (c.part !== 'floor' || c.n[1] < 0.9) return; const g = Math.hypot(c.p[0] - 0.35, c.p[2] - 0.35) < 0.08 ? got.under : c.p[0] < -0.3 && c.p[2] < -0.3 ? got.open : null; if (g) { g[0] += c.shade; g[1] += bright(c.col); g[2]++ } } }), { size: 256 })
        return { under: got.under[0] / got.under[2], open: got.open[0] / got.open[2], underCol: got.under[1] / got.under[2], openCol: got.open[1] / got.open[2] } }
      const lit = read('paint', [K.shadowed({ amount: 0.6 })]), plain = read('paint', []), glazed = read('glass', [K.shadowed({ amount: 0.6 })])
      t.ok('a point under a shelf is shut in, a point in the open is not', lit.under > 0.4 && lit.open < 0.01, lit.under.toFixed(3) + ' ' + lit.open.toFixed(3))
      t.ok('  baked light darkens the one and leaves the other', lit.underCol < plain.underCol * 0.8 && Math.abs(lit.openCol - plain.openCol) < 0.005, lit.underCol + ' of ' + plain.underCol)
      t.ok('  glass casts none, and shade is only worked out when a layer asks', glazed.under < 0.01 && plain.under === 0, glazed.under + ' ' + plain.under)
    }
    // quiet away from a line of sight: looking straight down at the plate from above `near`
    let partName = null; K.paintSkin(plate('paint'), [{ kind: 'look', paint(c) { partName = c.part } }], { size: 64 })
    const quiet = o => [K.dimmed(Object.assign({ from: [0.05, 0, 0.5], ahead: [0, 0, -1], clear: 3, full: 8, amount: 0.5 }, o))]
    t.ok('dimming leaves what is on the line of sight and darkens what is off it', Math.abs(mean('paint', quiet(), near) - mean('paint', [], near)) < 1e-9 && mean('paint', quiet(), far) < mean('paint', [], far) * 0.6 && mean('paint', quiet(), far) > 0, mean('paint', quiet(), far) + ' of ' + mean('paint', [], far))
    t.ok('  and leaves the parts it is told to', Math.abs(mean('paint', quiet({ except: [partName] }), far) - mean('paint', [], far)) < 1e-9)
    t.ok('the new metals have looks of their own', ['painted aluminium', 'aluminium', 'parkerized'].every(m => K.MATERIAL_LOOKS[m]))
  }
  {
    // an asset's layout: measurements its parts share
    const r = K.makeRegistry()
    r.asset('a', { settings: { w: { default: 1, min: 0, max: 3, note: 'width' } }, layout: { wall: 0.1, w: 9 }, eye: ({ wall }) => ({ at: [0, wall, 0] }) })
    r.part('a/b', ({ w, wall }) => K.box({ size: [w, wall, 1] }))
    const b = r.build('a', { w: 2 }), s = b.shape.bounds().size
    // a named eye is given from the true eye: to its right, above it, behind it; it looks the same way
    r.asset('g', { settings: {}, eye: { at: [1, 2, 3], ahead: [0, 0, 2] }, eyes: { back: { right: 0.1, up: -0.2, back: 0.3, fov: 64 }, lean: { back: -0.1, near: 0.05 } } })
    r.part('g/b', () => K.box({ size: [1, 1, 1] }))
    const g = r.build('g').eye.eyes.back, l = r.build('g').eye.eyes.lean
    t.ok('a named eye stands off from the true eye in the eye\'s own frame', g.at.map(v => v.toFixed(3)).join() === '1.100,1.800,2.700' && g.ahead.join() === '0,0,1' && g.fov === 64 && g.near === null && Object.keys(b.eye.eyes).length === 0, JSON.stringify(g))
    t.ok('  and may bring a near plane of its own', l.at.map(v => v.toFixed(3)).join() === '1.000,2.000,3.100' && l.near === 0.05 && l.fov === null, JSON.stringify(l))
    t.ok('a layout reaches every part and the eye, and a setting of the same name wins', Math.abs(s[1] - 0.1) < 1e-9 && s[0] === 2 && b.eye.at[1] === 0.1 && !('wall' in b.values), JSON.stringify(s))
  }
  {
    // a man put into a seat
    const pose = { stature: 1.74, eye: [0, 1.2, 0], shoulders: [[-0.2, 1, 0], [0.2, 1, 0]], elbows: [[-0.2, 0.7, 0], [0.2, 0.7, 0]], hands: [[-0.2, 0.7, 0.3], [0.2, 0.7, 0.3]],
      hips: [[-0.1, 0.5, 0], [0.1, 0.5, 0]], knees: [[-0.1, 0.5, 0.42], [0.1, 0.5, 0.42]], ankles: [[-0.1, 0.07, 0.42], [0.1, 0.07, 0.42]], toes: [[-0.1, 0.03, 0.6], [0.1, 0.03, 0.6]] }
    const fit = K.sitterFit(pose), thigh = fit.find(x => x.name === 'left thigh')
    t.ok('a seated figure is drawn through the joints an asset gives', K.sitter(pose).triangles > 200 && K.sitter(pose).parts().join() === 'figure')
    t.ok('  his limbs are measured against the standing figure\'s own', fit.length === 10 && Math.abs(thigh.length - 0.42) < 1e-9 && Math.abs(thigh.expected - (0.53 - K.LANDMARKS.knee) * 1.74) < 1e-9, JSON.stringify(thigh))
    const lying = K.sitter(Object.assign({}, pose, { turn: 90 })).bounds(), up = K.sitter(pose).bounds()
    t.ok('  and the whole pose turns with what he sits in', Math.abs(lying.size[2] - up.size[1]) < 1e-6 && Math.abs(lying.size[1] - up.size[2]) < 1e-6)
  }
}
