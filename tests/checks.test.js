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
  // a row measured with settings of its own: the shape is built again for it
  const tall = { reference: { dimensions: [{ name: 'height, extended', measure: 'height', value: 1.76, set: { extended: true }, source: 1 }] } }
  const built = checkShape(drum, tall, K.BUDGETS, undefined, set => ({ shape: drum.scale([1, set.extended ? 2 : 1, 1]) })).find(r => r.check === 'dimensions')
  t.ok('a dimension can be measured with settings of its own', built.pass, built.summary)
  t.ok('  and without a way to build it, it is only listed', !checkShape(drum, tall, K.BUDGETS).find(r => r.check === 'dimensions').pass)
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

  // ---- a hero asset: tighter dimensions, a budget of its own, a far version, poses ----
  const block = (h = 1) => box({ size: [0.5, h, 0.5] }).named('block'), dims = { reference: { dimensions: [{ name: 'height', measure: 'height', value: 1 }] } }
  const heroOf = extra => Object.assign({ id: 'h', tier: 'hero' }, dims, extra), budget = { h: { triangles: 100, far: 12, sheet: 2048 } }
  const hres = (shape, def, check, b = budget) => checkShape(shape, def, K.BUDGETS, b).find(r => r.check === check)
  t.ok('7% off passes for a prop', result(block(1.07), dims, 'dimensions').pass)
  t.ok('7% off fails for a hero asset', keys(hres(block(1.07), heroOf(), 'dimensions')) === 'size: height')
  t.ok('4% off passes for a hero asset', hres(block(1.04), heroOf(), 'dimensions').pass)
  t.ok('a hero asset is held to the budget recorded for it', hres(block(), heroOf(), 'triangles').pass && /12 triangles of 100 \(hero\)/.test(hres(block(), heroOf(), 'triangles').summary))
  t.ok('  and fails over it', keys(hres(block().refine(0.1), heroOf(), 'triangles')) === 'triangles')
  t.ok('  and fails with none recorded', !hres(block(), heroOf(), 'triangles', {}).pass)
  t.ok('  and its sheet is held to the size recorded', keys(hres(block(), heroOf({ skin: 4096 }), 'triangles')) === 'sheet' && hres(block(), heroOf({ skin: { size: 2048, unseen: 0.4 } }), 'triangles').pass)
  const fine = block().refine(0.2), versions = (def, farShape) => K.checkVersions((set, o) => ({ shape: o && o.far ? farShape : set && set.tall ? join(block(), box({ size: [0.1, 2, 0.1], at: [0, 0.5, 0] }).named('rod')) : fine }), def, budget)
  t.ok('a prop needs no far version', versions({ id: 'p' }, null).length === 0)
  t.ok('a hero asset without one fails', keys(versions(heroOf(), null)[0]) === 'far: none')
  t.ok('a far version that fills the same space passes', versions(heroOf({ far: true }), block())[0].pass, versions(heroOf({ far: true }), block())[0].summary)
  t.ok('one that is 5% short is caught', keys(versions(heroOf({ far: true }), block(0.95))[0]) === 'far: fit')
  t.ok('one over its budget is caught', keys(versions(heroOf({ far: true }), block().refine(0.3))[0]) === 'far: triangles')
  const posed = versions({ id: 'p', poses: [{ name: 'as built', set: {} }, { name: 'raised', set: { tall: 1 } }] }, null)
  t.ok('every pose is built and checked', posed.length === 1 && keys(posed[0]) === 'raised: poke: rod > block', keys(posed[0]))
  const allowIn = allows => versions({ id: 'p', poses: [{ name: 'as built', set: {} }, { name: 'raised', set: { tall: 1 } }], reference: { deviations: [{ what: 'x', allows }] } }, null)[0]
  t.ok('a deviation can allow something in one pose only', allowIn(['raised: poke: rod > block']).pass)
  t.ok('  and goes stale there when it is not found', keys(allowIn(['raised: poke: rod > block', 'raised: poke: block > rod'])) === 'stale: raised: poke: block > rod')
  t.ok('  the shape checks leave it to the poses', !K.checkShape(block(), { poses: [{ name: 'raised', set: {} }], reference: { deviations: [{ what: 'x', allows: ['raised: poke: rod > block'] }] } }, K.BUDGETS, K.HERO_BUDGETS).find(r => r.check === 'deviations'))
  t.ok('poses that are sound pass', versions({ id: 'p', poses: [{ name: 'as built', set: {} }] }, null)[0].pass)

  // ---- a moving part must not be pushed into what is beside it ----
  // a door that stands 10 mm into a wall as built (a joint), and how far it goes in when it moves
  const doorway = (def, rest = 0.19) => K.checkVersions(set => ({ shape: join(box({ size: [1, 1, 0.1], at: [0, 0.5, 0] }).named('wall'), box({ size: [0.2, 0.2, 0.3], at: [0, 0.5, (set && set.at) || rest] }).named('door')) }), def, budget)[0]
  const moves = (at, allows = []) => doorway({ id: 'p', poses: [{ name: 'pushed', set: { at } }], reference: { deviations: [{ what: 'x', allows }] } })
  t.ok('a part pushed 40 mm deeper into another than it is built is caught', keys(moves(0.15)) === 'pushed: clip: door + wall', keys(moves(0.15)))
  t.ok('  and the finding says how deep, and how deep it is as built', /are 50 mm into each other.*\(10(\.0)? mm as built\)/.test(moves(0.15).findings[0].text), moves(0.15).findings[0].text)
  t.ok('5 mm deeper is a joint that gives', moves(0.185).pass)
  t.ok('pulled out of its joint, it is no clip', !/clip/.test(keys(moves(0.25))))
  t.ok('a deviation can allow a clip in one pose', moves(0.15, ['pushed: clip: door + wall']).pass)
  t.ok('  or in every pose', moves(0.15, ['clip: door + wall']).pass)
  t.ok('  and that one goes stale when no pose finds it', keys(moves(0.185, ['clip: door + wall'])) === 'stale: clip: door + wall', keys(moves(0.185, ['clip: door + wall'])))
  t.ok('  the shape checks leave it to the poses', !K.checkShape(block(), { poses: [{ name: 'pushed', set: {} }], reference: { deviations: [{ what: 'x', allows: ['clip: door + wall'] }] } }, K.BUDGETS, K.HERO_BUDGETS).find(r => r.check === 'deviations'))
  t.ok('what goes right through is said once, as that', keys(posed[0]) === 'raised: poke: rod > block')
  const appears = K.checkVersions(set => ({ shape: join(box({ size: [1, 1, 0.1], at: [0, 0.5, 0] }).named('wall'), set && set.peg ? box({ size: [0.1, 0.1, 0.3], at: [0, 0.5, 0.12] }).named('peg') : []) }), { id: 'p', poses: [{ name: 'pegged', set: { peg: 1 } }] }, budget)[0]
  t.ok('a part that only the pose has is held to nothing as built', appears.pass, keys(appears))
  // a gun in a shell with an open mouth: it ends inside the shell, so through the wall is no poke-through
  const shell = () => lathe({ profile: [[0.3, 0], [0.3, 1]], open: true, sides: 16 }).named('shell')
  const gunned = to => K.checkVersions(set => ({ shape: join(shell(), rod({ path: [[0, 0.5, 0], (set && set.to) || [0, 1.5, 0]], radius: 0.02, sides: 6 }).named('gun')) }), { id: 'p', poses: [{ name: 'swung', set: { to } }] }, budget)[0]
  t.ok('a gun swung through the wall it stands inside is caught', /swung: clip: gun \+ shell/.test(keys(gunned([0.8, 0.9, 0]))) && !/poke/.test(keys(gunned([0.8, 0.9, 0]))), keys(gunned([0.8, 0.9, 0])))
  t.ok('  and the finding says they pass through each other', gunned([0.8, 0.9, 0]).findings.some(f => /pass through each other, at \[0\.\d+, 0\.\d+, .*as built they do not/.test(f.text)))
  t.ok('  swung within the mouth, it is not', !/clip/.test(keys(gunned([0.15, 1.5, 0]))), keys(gunned([0.15, 1.5, 0])))

  // ---- hooks: each is where it says it is ----
  const gunOf = (aim = 0) => join(box({ size: [0.3, 0.3, 0.3], at: [0, 0.15, 0] }).named('mount'), rod({ path: [[0, 0.15, 0], [0, 0.15 + 0.6 * Math.sin(aim), 0.6 * Math.cos(aim)]], radius: 0.02, sides: 6 }).named('gun'))
  const hooked = (hook, moved = hook) => K.checkVersions(set => ({ shape: gunOf(set && set.aim), hooks: [set && set.aim ? moved(set.aim) : hook(0)] }), { id: 'p', hooks: true, poses: [{ name: 'raised', set: { aim: 0.5 } }] }, budget).find(r => r.check === 'hooks')
  const muzzle = aim => ({ name: 'muzzle', kind: 'muzzle', at: [0, 0.15 + 0.6 * Math.sin(aim), 0.6 * Math.cos(aim)], on: 'gun' })
  t.ok('a hook on its part passes, as built and in every pose', hooked(muzzle).pass, hooked(muzzle).summary)
  t.ok('one that stays behind when its part moves is caught', keys(hooked(muzzle, () => muzzle(0))) === 'hook: muzzle' && /raised: muzzle \(muzzle\) is \d+ mm off gun/.test(hooked(muzzle, () => muzzle(0)).findings[0].text), hooked(muzzle, () => muzzle(0)).findings.map(f => f.text).join())
  t.ok('one on a part that is not there is caught', /which is not there/.test(hooked(() => ({ name: 'm', kind: 'muzzle', at: [0, 0, 0], on: 'barrel' })).findings[0].text))
  t.ok('one inside its part passes; outside it is caught', hooked(() => ({ name: 'heart', kind: 'engine', at: [0, 0.15, 0], in: 'mount' })).pass && keys(hooked(() => ({ name: 'heart', kind: 'engine', at: [0, 0.6, 0], in: 'mount' }))) === 'hook: heart')

  // ---- moves: turning the parts gives what the asset builds ----
  const lever = { name: 'lever', setting: 'aim', parts: ['gun'], pivot: [0, 0.15, 0], axis: [-1, 0, 0] }, aimSetting = { name: 'aim', kind: 'number', default: 0, min: -30, max: 40 }
  const moving = (list, shapeOf = set => gunOf(((set && set.aim) || 0) * Math.PI / 180), settings = [aimSetting], rebuilt = []) => K.checkVersions(set => ({ shape: shapeOf(set), moves: list }), { id: 'p', moves: { rebuilt } }, budget, settings).find(r => r.check === 'moves')
  t.ok('a move that turns its part to where the asset builds it passes', moving([lever]).pass, moving([lever]).findings.map(f => f.text).join())
  t.ok('  about the wrong pivot it is caught, and by how much', keys(moving([Object.assign({}, lever, { pivot: [0, 0.25, 0] })])) === 'move: lever' && /is \d+ mm from where the asset builds it/.test(moving([Object.assign({}, lever, { pivot: [0, 0.25, 0] })]).findings[0].text))
  t.ok('  the wrong way round it is caught', !moving([Object.assign({}, lever, { per: -1 })]).pass)
  t.ok('a setting that moves a part no move names is caught', /move: aim > mount/.test(keys(moving([lever], set => gunOf(((set && set.aim) || 0) * Math.PI / 180).move([0, 0, set && set.aim ? 0.01 : 0])))))
  t.ok('a move for a setting the asset has not is caught', !moving([Object.assign({}, lever, { setting: 'lift' })]).pass)
  const wearSetting = { name: 'wear', kind: 'number', default: 0.5, min: 0, max: 1 }
  t.ok('a setting that is neither a move nor named as rebuilt is caught', keys(moving([lever], undefined, [aimSetting, wearSetting])) === 'move: wear', keys(moving([lever], undefined, [aimSetting, wearSetting])))
  t.ok('  named as rebuilt, it passes', moving([lever], undefined, [aimSetting, wearSetting], ['wear']).pass)
  // a turret: its base turns, and carries the gun's elevation
  const pivot = [0, 0.4, 0], turret = set => join(box({ size: [0.3, 0.3, 0.3], at: [0, 0.15, 0] }).named('mount'),
    box({ size: [0.2, 0.1, 0.2], at: [0, 0.35, 0] }).turn({ y: (set && set.turn) || 0 }, pivot).named('base'),
    rod({ path: [pivot, [0, 0.4, 0.6]], radius: 0.02, sides: 6 }).turn({ x: -((set && set.aim) || 0), y: (set && set.turn) || 0 }, pivot).named('gun'))
  const round = { name: 'round', setting: 'turn', parts: ['base'], pivot, axis: [0, 1, 0] }, raise = { name: 'raise', setting: 'aim', parts: ['gun'], pivot, axis: [-1, 0, 0], after: 'round' }
  const turning = list => moving(list, turret, [aimSetting, { name: 'turn', kind: 'number', default: 0, min: -180, max: 180 }])
  t.ok('a move carried by another passes: its own turn first, then the one that carries it', turning([round, raise]).pass, turning([round, raise]).findings.map(f => f.text).join())
  t.ok('  not carried, the turn leaves its part behind, and that is caught', /move: turn > gun/.test(keys(turning([round, Object.assign({}, raise, { after: undefined })]))))
  t.ok('  carried by a move that is not there, it is caught', !turning([round, Object.assign({}, raise, { after: 'spin' })]).pass)
  t.ok('a turn whose two ends are the same place is tried a quarter of the way too', !turning([Object.assign({}, round, { per: -1 }), raise]).pass)
  // a version of the asset built of fewer parts (one baked for a game): a move may name a part it does not have
  const coarse = coarser => K.checkMoves(set => ({ shape: turret(set), moves: [round, Object.assign({}, raise, { parts: ['gun', 'sight'] })] }), { id: 'p', moves: {} }, [aimSetting, { name: 'turn', kind: 'number', default: 0, min: -180, max: 180 }], coarser)
  t.ok('a move that names a part the asset does not build is caught', /move: raise/.test(keys(coarse(false))) && /sight turned .* is not there/.test(coarse(false).findings[0].text), keys(coarse(false)))
  t.ok('  tried as a coarser version of itself, that part is passed over', coarse(true).pass, keys(coarse(true)))

  // ---- a big piece is searched by where its triangles are: the answers must not change ----
  const ballShape = K.ball({ at: [0, 0.5, 0], radius: 0.5, sides: 48, rings: 24 }).named('ball'), spike = (y0, y1) => rod({ path: [[0, y0, 0], [0, y1, 0]], radius: 0.02, sides: 8 }).named('spike')
  t.ok('a spike right through a fine ball is caught', keys(result(join(ballShape, spike(-0.2, 1.2)), {}, 'poke-through')) === 'poke: spike > ball')
  t.ok('a spike that ends inside it is a joint', result(join(ballShape, spike(0.5, 1.2)), {}, 'poke-through').pass && result(join(ballShape, spike(0.5, 1.2)), {}, 'attached').pass)
  t.ok('a spike 5 mm clear of it floats', /floating/.test(keys(result(join(ballShape, spike(1.005, 1.2)), {}, 'attached'))))

  // ---- from the eye ----
  const lens = { tanY: Math.tan(29 * K.DEG), aspect: 16 / 9, near: 0.22 }, eyeAt = { at: [0, 0, 0], ahead: [0, 0, 1] }
  const room = join(box({ size: [4, 4, 0.02], at: [0, 0, 1] }).named('wall'), box({ size: [0.4, 0.4, 0.004], at: [0, 0, 0.9], material: 'glass' }).named('pane'), box({ size: [0.1, 0.1, 0.1], at: [0.3, 0, 0.6] }).named('peg'))
  const rep = K.eyeReport(room, eyeAt, lens)
  t.ok('the wall fills the frame but for the peg', rep.parts[0].part === 'wall' && rep.parts[1].part === 'peg' && Math.abs(rep.solid - 1) < 1e-9 && rep.parts[0].share > 0.9)
  t.ok('glass does not count as solid', !rep.parts.find(p => p.part === 'pane'))
  t.ok('each part has its nearest distance and its place in the frame', Math.abs(rep.parts[1].nearest - 0.55) < 0.01 && rep.parts[1].box[0] > 0.5 && rep.parts[1].box[2] < 1)
  const open = K.eyeReport(join(box({ size: [0.4, 0.4, 0.004], at: [0, 0, 0.9], material: 'glass' }).named('pane'), box({ size: [0.1, 0.1, 0.1], at: [0.3, 0, 0.6] }).named('peg')), eyeAt, lens)
  t.ok('where nothing solid is, it looks out, some of it through glass', open.out > 0.9 && open.glazed > 0.03 && open.glazed < 0.2, open.glazed)
  const tooNear = K.eyeReport(join(room, box({ size: [0.05, 0.05, 0.3], at: [0.1, -0.1, 0.25] }).named('grip')), eyeAt, lens)
  t.ok('a part nearer than the near plane is reported as cut', tooNear.cut.length === 1 && tooNear.cut[0].part === 'grip')
  t.ok('  and fails the check', keys(K.checkEye(tooNear, {})) === 'cut: grip' && K.checkEye(rep, {}).pass)
  // the middle of the frame: 40% of its width and of its height
  t.ok('a wall behind the pane blocks the whole middle', rep.middle.solid === 1 && rep.middle.clear === 0 && rep.parts[0].middle > 0.95, JSON.stringify(rep.middle))
  t.ok('with the wall gone the middle is clear, and a peg at the side does not block it', open.middle.solid < 0.02 && open.middle.clear >= 0.4 && open.parts[0].middle < 0.02, JSON.stringify(open.middle))
  const barred = K.eyeReport(join(box({ size: [0.03, 2, 0.02], at: [0.1, 0, 0.9] }).named('bar'), box({ size: [0.1, 0.1, 0.1], at: [0.3, 0, 0.6] }).named('peg')), eyeAt, lens)
  t.ok('a bar across the middle blocks a share of it', barred.middle.solid > 0.03 && barred.middle.solid < 0.2 && barred.middle.clear < 0.3, JSON.stringify(barred.middle))
  // named eyes: nothing cut open from any; one that plays is held to the game's own openness; shares of the frame
  const view = (report, eye = {}) => [{ name: 'lean', eye, report }], game = { solid: barred.solid + 0.01, middle: barred.middle.solid + 0.01 }, plays = { plays: true }
  t.ok('a named eye that does not play is held to no openness', K.checkEye(open, {}, view(rep), game).pass)
  t.ok('one that plays may cover no more of the frame or of its middle than the game\'s own view', keys(K.checkEye(open, {}, view(rep, plays), game)) === 'open in lean: frame; open in lean: middle' && K.checkEye(open, {}, view(barred, plays), game).pass)
  t.ok('  one given its own most is held to that, not to the game\'s', K.checkEye(open, {}, view(barred, { plays: barred.solid + 0.05 }), { solid: barred.solid - 0.01, middle: 1 }).pass
    && keys(K.checkEye(open, {}, view(barred, { plays: barred.solid - 0.005 }), { solid: 1, middle: 1 })) === 'open in lean: frame')
  t.ok('  the middle alone can fail it', keys(K.checkEye(open, {}, view(barred, plays), { solid: 1, middle: barred.middle.solid - 0.01 })) === 'open in lean: middle')
  t.ok('  and with no game to give the budget it cannot be judged', keys(K.checkEye(open, {}, view(barred, plays))) === 'open in lean: budget')
  t.ok('  a deviation that names the finding allows it', K.checkEye(open, { reference: { deviations: [{ what: 'a window bar', allows: ['open in lean: middle'] }] } }, view(barred, plays), { solid: 1, middle: 0 }).pass)
  t.ok('  an allowance for something not found has gone stale', keys(K.checkEye(open, { reference: { deviations: [{ what: 'x', allows: ['open in lean: middle'] }] } }, view(barred, plays), game)) === 'stale: open in lean: middle')
  t.ok('  and the shape checks leave the eye\'s allowances to the eye check', !K.checkShape(room, { rests: false, reference: { deviations: [{ what: 'x', allows: ['open in lean: middle', 'share in lean: bar', 'cut in lean: grip'] }] } }, K.BUDGETS, K.HERO_BUDGETS).find(r => r.check === 'deviations'))
  t.ok('nothing may be cut open from a named eye either', keys(K.checkEye(open, {}, view(tooNear))).includes('cut in lean: grip'))
  const barShare = barred.parts.find(p => p.part === 'bar').share
  t.ok('a part is held to its share of the frame from a named eye', K.checkEye(open, {}, view(barred, { shares: { bar: [barShare - 0.01, barShare + 0.01] } })).pass
    && keys(K.checkEye(open, {}, view(barred, { shares: { bar: [barShare + 0.01, 1] } }))) === 'share in lean: bar' && keys(K.checkEye(open, {}, view(barred, { shares: { gone: [0.01, 1] } }))) === 'share in lean: gone')
  // the same numbers for a view that is not a shape: a picture of names
  const cover = K.coverReport(10, 10, k => k < 20 ? 'top' : k === 55 ? 'dot' : null)
  t.ok('a picture of names gives the same report', cover.solid === 0.21 && cover.parts[0].part === 'top' && cover.parts[0].share === 0.2 && cover.parts[0].middle === 0 && cover.middle.solid === 1 / 16 && cover.parts[1].middle === 1 / 16, JSON.stringify(cover))
  const painted = size => { const p = K.paintSkin(room, [], { size }); return K.eyeReport(p.shape, eyeAt, lens, { sheet: size }) }
  t.ok('a coarse sheet is soft, a fine one sharp', painted(128).soft > 0.9 && painted(128).parts[0].points > painted(1024).parts[0].points * 6, painted(128).parts[0].points + ' ' + painted(1024).parts[0].points)
  t.ok('  and softness fails a hero asset only', keys(K.checkEye(painted(128), { tier: 'hero' })) === 'soft' && K.checkEye(painted(128), {}).pass)

  {
    // does a man fit
    const pose = { stature: 1.74, eye: [0, 1.2, 0], shoulders: [[-0.2, 1, 0], [0.2, 1, 0]], elbows: [[-0.2, 0.68, 0], [0.2, 0.68, 0]], hands: [[-0.2, 0.68, 0.33], [0.2, 0.68, 0.33]],
      hips: [[-0.1, 0.5, 0], [0.1, 0.5, 0]], knees: [[-0.1, 0.5, 0.42], [0.1, 0.5, 0.42]], ankles: [[-0.1, 0.07, 0.42], [0.1, 0.07, 0.42]], toes: [[-0.1, 0.03, 0.6], [0.1, 0.03, 0.6]], touches: ['seat'] }
    const seat = K.box({ size: [0.5, 0.05, 0.5], at: [0, 0.4, 0.1] }).named('seat'), bar = K.box({ size: [0.6, 0.04, 0.04], at: [0, 0.5, 0.2] }).named('bar'), shelf = K.box({ size: [0.6, 0.04, 0.3], at: [0, 1.7, 0] }).named('shelf')
    const keys = r => r.findings.map(f => f.key).join()
    t.ok('a man who fits, fits: his seat may press on him', K.checkSits(K.join(seat, shelf), pose).pass, K.checkSits(K.join(seat, shelf), pose).summary)
    t.ok('  a bar through his thighs is found', keys(K.checkSits(K.join(seat, bar), pose)) === 'sits: left thigh > bar,sits: right thigh > bar', keys(K.checkSits(K.join(seat, bar), pose)))
    const long = Object.assign({}, pose, { knees: [[-0.1, 0.5, 0.6], [0.1, 0.5, 0.6]], ankles: [[-0.1, 0.07, 0.6], [0.1, 0.07, 0.6]], toes: [[-0.1, 0.03, 0.8], [0.1, 0.03, 0.8]] })
    t.ok('  thighs half as long again are not a man\'s', keys(K.checkSits(seat, long)) === 'sits: left thigh,sits: right thigh', keys(K.checkSits(seat, long)))
    const curled = Object.assign({}, pose, { eye: [0, 1.15, 0], shoulders: [[-0.2, 0.93, 0], [0.2, 0.93, 0]], elbows: [[-0.2, 0.61, 0], [0.2, 0.61, 0]], hands: [[-0.2, 0.61, 0.33], [0.2, 0.61, 0.33]] })
    t.ok('  a back may be bent but not stretched', K.checkSits(seat, curled).pass && !K.checkSits(seat, Object.assign({}, pose, { hips: [[-0.1, 0.42, 0], [0.1, 0.42, 0]], knees: [[-0.1, 0.42, 0.4], [0.1, 0.42, 0.4]] })).pass)
    const through = K.checkShape(K.join(K.box({ size: [1, 0.05, 0.05], at: [0, 0.5, 0] }).named('rail'), K.box({ size: [0.1, 1, 0.1], base: [0, 0, 0] }).named('post')), { rests: true }, K.BUDGETS).find(r => r.check === 'poke-through')
    t.ok('a poke-through finding says where the two pieces are', /the piece at \[0\.00, 0\.50, 0\.00\] through the one at \[0\.00, 0\.50, 0\.00\]/.test(through.findings[0].text), through.findings.map(f => f.text).join())
  }
  // what a picture check finds can be allowed by name, and an allowance that finds nothing has gone stale
  {
    const def = { reference: { deviations: [{ what: 'kept clean', allows: ['seeds: 1 3', 'seeds: 1 2', 'dark: hangar-door'] }] } }
    const found = [{ key: 'seeds: 1 3', text: 'seeds 1 and 3 look the same' }, { key: 'seeds: 2 3', text: 'seeds 2 and 3 look the same' }], bad = K.allowPictures(found, def, /^seeds: /)
    t.ok('a seeds finding the reference allows is not a problem; one it does not allow is', found[0].allowed === true && bad.some(f => f.key === 'seeds: 2 3') && !bad.some(f => f.key === 'seeds: 1 3'))
    t.ok('an allowance for a seeds finding that was not found is stale', bad.some(f => f.key === 'stale: seeds: 1 2'))
    t.ok('an allowance for another picture check is left to that check', !bad.some(f => f.key.includes('dark')))
  }
  // a middle version: the `mid` choice of a setting named `detail`, held to its own budget
  {
    const full = K.ball({ at: [0, 0.5, 0], radius: 0.5, sides: 24, rings: 12 }), mid = K.ball({ at: [0, 0.5, 0], radius: 0.5, sides: 12, rings: 6 }), small = K.box({ size: [1, 1, 1], at: [0, 0.5, 0] })
    const def = { id: 'thing', tier: 'hero', far: () => small, settings: { detail: { default: 'full', options: { full: 2, mid: 1 } } } }
    const build = (set, o) => ({ shape: o && o.far ? small : set.detail === 'mid' ? mid : full })
    const ok = K.checkVersions(build, def, { thing: { triangles: 1000, mid: 200, far: 20, sheet: 1024 } }), over = K.checkVersions(build, def, { thing: { triangles: 1000, mid: 100, far: 20, sheet: 1024 } })
    t.ok('an asset with a mid choice of `detail` has its middle version checked', ok.some(r => r.check === 'mid version' && r.pass) && ok.some(r => r.check === 'far version' && r.pass), ok.map(r => r.check + ' ' + r.pass).join(', '))
    t.ok('  and held to its own budget', over.some(r => r.check === 'mid version' && !r.pass && r.findings[0].key === 'mid: triangles'))
  }
}
