// The checks themselves: each one must pass a sound shape and catch the fault it is for. No browser.
const { loadLab } = require('../core/cli/scope')

module.exports = async t => {
  const K = loadLab(), { box, rod, lathe, join, checkShape, pieces, colour, EVERYDAY, SIZE_SOURCES } = K
  const result = (shape, def, check) => checkShape(shape, def, K.BUDGETS).find(r => r.check === check)
  const keys = r => r.findings.filter(f => !f.allowed).map(f => f.key).join('; ')
  const table = () => box({ size: [1, 0.05, 0.6], at: [0, 0.725, 0] }).named('top')
  const legs = (h = 0.7) => join([[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]].map(([x, z]) => box({ size: [0.05, h, 0.05], base: [x, 0, z] }))).named('legs')

  // ---- pieces ----
  t.ok('a table is five pieces', pieces(join(table(), legs())).length === 5)
  t.ok('marks are not pieces', pieces(table().marks({ count: 6, size: 0.02, seed: 1 })).length === 1)

  // ---- attached ----
  t.ok('a table whose legs reach the top is attached', result(join(table(), legs()), {}, 'attached').pass)
  const short = result(join(table(), legs(0.69)), {}, 'attached')
  t.ok('legs 10 mm short of the top are caught', !short.pass && /floating: (top|legs)/.test(keys(short)), short.summary + ' ' + keys(short))
  t.ok('  and the gap is reported', /10 mm/.test(short.findings[0].text), short.findings[0].text)
  t.ok('a gap under 1 mm counts as attached', result(join(table(), legs(0.6995)), {}, 'attached').pass)
  const crossed = join(box({ size: [0.6, 0.02, 0.1], at: [0, 0.01, 0] }).named('a'), box({ size: [0.1, 0.02, 0.6], at: [0.2, 0.03, 0] }).named('b'))
  t.ok('two boards lying across each other are attached', result(crossed, {}, 'attached').pass)
  const allowed = result(join(table(), legs(0.69)), { reference: { deviations: [{ what: 'the top hangs from the ceiling', allows: ['floating: legs', 'floating: top'] }] } }, 'attached')
  t.ok('a deviation in the reference can allow it', allowed.pass && allowed.findings.length === 1)
  const stale = checkShape(join(table(), legs()), { reference: { deviations: [{ what: 'old', allows: ['floating: legs'] }] } }, K.BUDGETS).find(r => r.check === 'deviations')
  t.ok('a deviation that allows what is no longer there is itself a failure', stale && !stale.pass)

  // ---- floor ----
  t.ok('a table stands', result(join(table(), legs()), {}, 'floor').pass)
  t.ok('lifted off the floor is caught', keys(result(join(table(), legs()).move([0, 0.02, 0]), {}, 'floor')) === 'floor: off')
  const lean = join(box({ size: [0.1, 0.1, 0.1], base: [0, 0, 0] }), box({ size: [1.2, 0.05, 0.1], base: [0.55, 0.1, 0] }))
  t.ok('a shape whose middle is outside its footing is caught', keys(result(lean, {}, 'floor')) === 'floor: balance', result(lean, {}, 'floor').summary)
  t.ok('standing on a point is caught', keys(result(lathe({ profile: [[0, 0], [0.1, 0.3], [0, 0.31]], sides: 12 }), {}, 'floor')) === 'floor: balance')
  t.ok('an asset that does not stand on the floor is not held to it', result(table(), { rests: false }, 'floor').pass)

  // ---- poke-through ----
  const post = box({ size: [0.1, 0.5, 0.1], base: [0, 0, 0] }).named('post')
  const rail = (x0, x1) => rod({ path: [[x0, 0.3, 0], [x1, 0.3, 0]], radius: 0.01 }).named('rail')
  t.ok('a rail that ends inside a post is a joint, not a fault', result(join(post, rail(0, 0.5)), {}, 'poke-through').pass)
  const through = result(join(post, rail(-0.2, 0.5)), {}, 'poke-through')
  t.ok('a rail that comes out the far side of the post is caught', keys(through) === 'poke: rail > post', through.summary + ' ' + keys(through))
  t.ok('a rail that comes out by 1 mm is not', result(join(post, rail(-0.051, 0.5)), {}, 'poke-through').pass)
  const mug = lathe({ profile: [[0.04, 0], [0.04, 0.09], [0.038, 0.09], [0.038, 0.004], [0, 0.004]], sides: 16 }).named('cup')
  t.ok('a handle that comes through the wall of a cup is caught', keys(result(join(mug, rod({ path: [[0.03, 0.05, 0], [0.07, 0.05, 0]], radius: 0.004 }).named('handle')), {}, 'poke-through')) === 'poke: handle > cup')
  t.ok('a handle that stops in the wall is not', result(join(mug, rod({ path: [[0.039, 0.05, 0], [0.07, 0.05, 0]], radius: 0.004 }).named('handle')), {}, 'poke-through').pass)
  const twin = join(box({ size: [0.3, 0.1, 0.3], base: [0, 0, 0] }).named('a'), box({ size: [0.2, 0.1, 0.2], base: [0.02, 0, 0.02] }).named('b'))
  t.ok('two faces in one plane, one over the other, are caught', keys(result(twin, {}, 'poke-through')) === 'flicker: a + b', keys(result(twin, {}, 'poke-through')))
  t.ok('a box standing on a box is not', result(join(box({ size: [0.3, 0.1, 0.3], base: [0, 0, 0] }), box({ size: [0.2, 0.1, 0.2], base: [0, 0.1, 0] })), {}, 'poke-through').pass)

  // ---- dimensions ----
  const drum = lathe({ profile: [[0.29, 0], [0.29, 0.88]], sides: 24 }).named('body')
  const ref = dims => ({ reference: { dimensions: dims } })
  const good = result(drum, ref([{ name: 'height', measure: 'height', like: 'drum-height', source: 1 }, { name: 'diameter', measure: { what: 'diameter', part: 'body' }, value: 0.584, source: 1 }]), 'dimensions')
  t.ok('a drum of the right size passes', good.pass && good.rows.length === 2 && good.rows.every(r => r.pass), good.summary)
  t.near('  and the table says how far off it is', good.rows[0].off, 0.88 / 0.876 - 1, 1e-6)
  const bad = result(drum.scale([1, 1.2, 1]), ref([{ name: 'height', measure: 'height', like: 'drum-height', source: 1 }]), 'dimensions')
  t.ok('a drum 20% too tall is caught', keys(bad) === 'size: height' && /\+21%/.test(bad.findings[0].text), bad.findings[0] && bad.findings[0].text)
  t.ok('a tighter tolerance can be asked for', !result(drum.scale([1, 1.05, 1]), ref([{ name: 'height', measure: 'height', value: 0.876, tolerance: 0.02, source: 1 }]), 'dimensions').pass)
  t.ok('a dimension can be set against the scale figure', result(box({ size: [0.4, 0.43, 0.4], base: [0, 0, 0] }), ref([{ name: 'seat', measure: 'height', landmark: 'seat', source: 1 }]), 'dimensions').pass)
  t.ok('no measured dimension at all is a failure', !result(drum, ref([{ name: 'wall', value: 0.001, source: 1 }]), 'dimensions').pass)
  t.throws('an unknown everyday size is refused', () => result(drum, ref([{ name: 'h', measure: 'height', like: 'unicorn' }]), 'dimensions'))

  // ---- triangles ----
  t.ok('a small plain shape is within budget', result(drum, {}, 'triangles').pass)
  const heavy = result(box({ size: [0.1, 0.1, 0.1] }).refine(0.004), {}, 'triangles')
  t.ok('a mug-sized shape of ' + K.measure(box({ size: [0.1, 0.1, 0.1] }).refine(0.004), 'triangles') + ' triangles is over budget', !heavy.pass, heavy.summary)

  // ---- the everyday table ----
  const names = Object.keys(EVERYDAY)
  t.ok('every everyday size has a value, a note and a known source', names.every(k => EVERYDAY[k].value > 0 && EVERYDAY[k].note && EVERYDAY[k].source.length && EVERYDAY[k].source.every(s => SIZE_SOURCES[s]) && ['good', 'weak'].includes(EVERYDAY[k].trust)),
    names.filter(k => !(EVERYDAY[k].value > 0 && EVERYDAY[k].note && EVERYDAY[k].source.every(s => SIZE_SOURCES[s]))).join(', '))
  t.ok('every range holds its value', names.every(k => !EVERYDAY[k].range || (EVERYDAY[k].range[0] <= EVERYDAY[k].value && EVERYDAY[k].value <= EVERYDAY[k].range[1])))
  t.ok('a seat of everyday height fits the figure within 10%', Math.abs(EVERYDAY['chair-seat-height'].value / K.landmark('seat') - 1) < 0.1)
  t.ok('a drum comes up to about the figure\'s elbow less a hand', EVERYDAY['drum-height'].value < K.landmark('elbow') && EVERYDAY['drum-height'].value > K.landmark('knee'))
}
