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
}
