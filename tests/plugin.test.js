// The Forty Below plugin: the page runs the game's own files unchanged, every light draws, a picture is the same
// every time, and what the plugin's notes say about the game is still true. Needs the game's checkout and Chromium.
const fs = require('fs'), path = require('path')
const { ROOT, plugin } = require('../core/cli/files')

module.exports = async t => {
  const P = plugin(), K = require('../core/cli/scope').loadLab()
  if (!P.hasGame()) { t.ok('the game checkout is there (clone it beside this repo, or set FORTY_BELOW_DIR)', false, P.gameDir()); return }
  const { labPage } = require('../core/cli/page'), lab = await labPage()
  await lab.page.evaluate(src => { if (!LAB.REGISTRY.assets['fixture-plain']) LAB.runSource(LAB, src, 'tests/fixture.js') }, require('./fixture'))
  t.note('game ' + P.gameCommit().slice(0, 7))

  // the game's files are in the page as they are in its checkout
  const html = fs.readFileSync(path.join(ROOT, 'out', 'lab.html'), 'utf8')
  const changed = P.gameFiles().filter(f => !html.includes(fs.readFileSync(path.join(P.gameDir(), 'src', f), 'utf8')))
  t.ok('every game file is in the page unchanged', changed.length === 0, changed.join(', '))
  for (const seam of Object.values(P.seams)) t.ok(seam + ' is in the page', html.includes(fs.readFileSync(path.join(ROOT, P.dir, seam), 'utf8')))

  // the page's table of where each file begins (core/browser/start.js names the file an error was in from it)
  const about = JSON.parse(/<script type="application\/json" id="lab-about">(.*)<\/script>/.exec(html)[1]), lines = html.split('\n')
  const begins = (name, file) => { const e = about.files.find(f => f[1] === name); return !!e && lines[e[0] - 1] === fs.readFileSync(file, 'utf8').split('\n')[0] }
  t.ok('the page knows on which of its lines each file begins: the game\'s, the plugin\'s, the lab\'s', begins('game: src/hangar/state.js', path.join(P.gameDir(), 'src/hangar/state.js')) && begins(P.dir + '/adapter.js', path.join(ROOT, P.dir, 'adapter.js'))
    && begins(P.dir + '/seam-no-aircraft.js', path.join(ROOT, P.dir, 'seam-no-aircraft.js')) && begins('core/kit/registry.js', path.join(ROOT, 'core/kit/registry.js')) && begins('core/browser/ui.js', path.join(ROOT, 'core/browser/ui.js'))
    && about.files.every((f, i) => !i || f[0] > about.files[i - 1][0]), about.files.length + ' files')
  t.ok('  and which versions it was made of', about.game === P.gameCommit() && typeof about.lab === 'string' && about.lab.length >= 7)

  // which of the game's files the lab runs is a rule by folder, read from the game's own order
  const order = P.gameOrder(), rule = names => P.gameFiles.call(Object.assign(Object.create(P), { gameOrder: () => names }))
  const stale = P.leaves.filter(f => !order.includes(f))
  t.ok('what the lab leaves out names only files the game still has', stale.length === 0, 'no longer in the game\'s order: ' + stale.join(', '))
  const more = order.slice(); more.splice(more.indexOf('models/b17.js'), 0, 'models/new-ship.js'); more.push('ui/new-card.js', 'scores/table.js')
  const got = rule(more)
  t.ok('a file the game adds to a folder the lab draws with is run, in the game\'s place for it', got.indexOf('models/new-ship.js') === got.indexOf('models/b17.js') - 1 && got.length === P.gameFiles().length + 1, got.length + ' files')
  t.ok('  one it adds to its screens, or a folder the lab has never drawn with, is not', !got.includes('ui/new-card.js') && !got.includes('scores/table.js'))
  const without = name => { try { rule(order.filter(f => !f.startsWith(name))); return '' } catch (e) { return e.message } }
  t.ok('  a folder or a file the lab draws with that is gone stops the build, by name', /no longer lists shaders\//.test(without('shaders/')) && /no longer lists settings\/store\.js/.test(without('settings/store.js')), without('shaders/'))
  t.ok('  and so does a seam whose file is gone', /no longer lists cinema\/state\.js/.test(without('cinema/state.js')), without('cinema/state.js'))
  // one copy of everything: the game's files and the plugin's share one scope, where a second function of the same
  // name would quietly replace the first. (The loader of a bake began in the lab; the game carries it now.)
  const twice = (() => {
    const seen = new Map(), dup = new Set()
    html.slice(0, html.indexOf('const LAB = (function () {')).split('<script>').forEach((text, i) => { for (const m of text.matchAll(/^(?:async )?function\*? *([\w$]+)/gm)) { if (seen.has(m[1])) dup.add(m[1]); seen.set(m[1], i) } })
    return { dup: [...dup], n: seen.size, has: n => seen.has(n) }
  })()
  t.ok('no function is declared twice in the scope the game and the plugin share', twice.dup.length === 0 && twice.n > 100, twice.dup.join(', ') + ' (' + twice.n + ' functions)')
  t.ok('  the loader of a bake is there, and it is the game\'s own', twice.has('bakedModel') && twice.has('bakedSkin') && P.gameFiles().includes('models/baked-model.js') && !fs.existsSync(path.join(ROOT, P.dir, 'baked-model.js')))

  const pic = (state, n = 128) => lab.run((V, state, n) => V.png(V.tile(state, n, n)), state, n)
  const look = state => lab.run((V, state) => V.look(state, 128), state)
  const base = { asset: 'fixture' }

  // every light draws the asset, neither black nor burnt out
  const cat = await lab.run(V => V.catalogue())
  t.ok('four lights', cat.lights.length === 4, cat.lights.map(l => l.id).join(', '))
  const first = {}
  for (const l of cat.lights) {
    const k = await look(Object.assign({ light: l.id }, base))
    t.ok(l.id + ' lights the asset', k.mean > 8 && k.mean < 235 && k.clipped < 0.2, 'mean ' + k.mean.toFixed(1) + ', clipped ' + k.clipped.toFixed(3))
    t.ok(l.id + ' has the asset in the picture', k.cover > 0.05 && k.cover < 0.8, 'cover ' + k.cover.toFixed(3))
    first[l.id] = await pic(Object.assign({ light: l.id }, base))
  }
  // the same state is the identical picture, also after other pictures in between
  for (const l of cat.lights) t.ok(l.id + ': same state, identical picture', await pic(Object.assign({ light: l.id }, base)) === first[l.id])
  t.ok('another light, another picture', first['hangar-lamp'] !== first['hangar-door'] && first['altitude-sun'] !== first.neutral)
  t.ok('another seed, another picture', await pic({ asset: 'fixture', set: { seed: 2 } }) !== first['hangar-lamp'])
  for (const light of ['hangar-lamp', 'altitude-sun']) t.ok(light + ': film look off is another picture', await pic({ asset: 'fixture', light, film: false }) !== first[light])
  t.ok('a part alone is not the part with the rest ghosted', await pic({ asset: 'fixture', part: 'handle', show: 'alone' }) !== await pic({ asset: 'fixture', part: 'handle', show: 'ghost' }))

  // plugins/forty-below/materials.js says how the game's shader takes a material, at the high effects level the lab
  // draws at. Four proofs. If one fails the game's shader has changed: correct that note and look again at what
  // each material's code and each look's rough and metal should be.
  const forget = () => lab.run(V => V.forget()), code = (name, v) => lab.page.evaluate(([name, v]) => { const was = LAB.MATERIALS[name].code; LAB.MATERIALS[name].code = v; return was }, [name, v])
  const metal = (name, v) => lab.page.evaluate(([name, v]) => { const was = LAB.MATERIAL_LOOKS[name].metal; LAB.MATERIAL_LOOKS[name].metal = v; return was }, [name, v])
  t.ok('the lab draws at the game\'s high effects level', cat.facts.level === 'high', cat.facts.level)
  for (const light of ['hangar-lamp', 'altitude-sun']) {
    // 1. with no painted sheet (as the hangar's own props are) the code is believed: steel and enamel are not paint
    const bare = await pic({ asset: 'fixture-bare', light }), same = []
    for (const finish of ['steel', 'enamel']) if (await pic({ asset: 'fixture-bare', light, set: { finish } }) === bare) same.push(finish)
    t.ok(light + ': with no sheet, the code is believed: steel and enamel do not look like paint', same.length === 0, 'the same as paint: ' + same.join(', '))
    // 2. with a sheet, the code is not asked how a point shines
    const steel = await pic({ asset: 'fixture', light, set: { finish: 'steel' } }), was = await code('steel', 0)
    await forget(); const dull = await pic({ asset: 'fixture', light, set: { finish: 'steel' } }); await code('steel', was); await forget()
    t.ok(light + ': with a sheet, the code changes nothing', steel === dull)
    // 3. the surface sheet is: steel that the sheet says is no metal is another picture
    const had = await metal('steel', 0)
    await forget(); const plain = await pic({ asset: 'fixture', light, set: { finish: 'steel' } }); await metal('steel', had); await forget()
    t.ok(light + ': with a sheet, what the surface sheet says of metal changes the picture', steel !== plain)
    // 4. a coloured point stays as it is whatever its code
    const paint = await pic({ asset: 'fixture-red', light }), old = await code('paint', 0.5)
    await forget(); const coded = await pic({ asset: 'fixture-red', light }); await code('paint', old); await forget()
    t.ok(light + ': a coloured point looks the same whatever its code', paint === coded)
    t.ok(light + ': flame does not look like paint', await pic({ asset: 'fixture', light, set: { finish: 'flame' } }) !== first[light])
  }
  const names = await lab.page.evaluate(() => [Object.keys(LAB.MATERIAL_LOOKS), Object.keys(LAB.MATERIALS)])
  t.ok('the plugin has a code for every material of the kit, and no others', names[0].slice().sort().join() === names[1].slice().sort().join(), names[0].filter(n => !names[1].includes(n)).concat(names[1].filter(n => !names[0].includes(n))).join(', '))

  // the hangar's own props, as the game builds them
  for (const l of cat.legacy) {
    const s = await lab.run((V, id) => { const s = V.subject({ asset: id }); return { triangles: s.shape.triangles, size: s.bounds.size } }, l.id)
    t.ok(l.id + ' builds', s.triangles > 20 && Math.max(...s.size) > 0.05 && Math.max(...s.size) < 2, s.triangles + ' triangles, ' + s.size.map(v => v.toFixed(2)).join(' x '))
    t.ok(l.id + ' draws', (await look({ asset: l.id })).cover > 0.03)
  }

  // the game-distance view: the asset is inside the hangar menu's own frame, among the hangar's clutter
  const spot = await lab.run(V => LAB_HOST.gameSpot('hangar-lamp', [0, 0.2, 0], 16 / 9))
  t.ok('the lab\'s place on the hangar floor is in the menu\'s frame', Math.abs(spot.x) < 0.9 && Math.abs(spot.y) < 0.9, JSON.stringify(spot))
  const alone = await pic({ asset: 'fixture', game: true }, 160), moved = await pic({ asset: 'fixture', game: true, set: { height: 0.6 } }, 160)
  t.ok('the asset shows at game distance', alone !== moved)
  t.note('the hangar floor clutter is ' + cat.facts.clutterTriangles + ' triangles; the asset stands ' + spot.distance.toFixed(1) + ' m from the menu camera')
  // an aircraft: it stands where the game's bomber stands, and is seen from inside the hangar
  const stand = await lab.run(V => { const l = LAB_HOST.lights.find(l => l.id === 'hangar-lamp'); return [l.place(30), l.place(1)] })
  t.ok('anything wider than a truck stands at the ship\'s stand', stand[0].at[0] === 0 && stand[0].at[2] < -20 && stand[1].at[0] !== 0, JSON.stringify(stand))
  // a camera far outside, looking at her: on the same bearing, inside the columns, under the rafters, through a lens no wider than the game's
  const outside = { pos: [60, 30, 80], at: [0, 2, -10], tanY: 0.2 }
  const seen = await lab.run((V, cam) => ({ ship: LAB_HOST.indoors('hangar-lamp', 30, cam, 0), prop: LAB_HOST.indoors('hangar-lamp', 1, cam, 0), air: LAB_HOST.indoors('neutral', 30, cam, 0), within: LAB_HOST.indoors('hangar-lamp', 30, { pos: [4, 3, 6], at: [0, 2, -10], tanY: 0.2 }, 0),
    hall: { hw: HGD.hw, eave: HGD.eave, apex: HGD.apex, z0: HGD.z0, z1: HGD.z1 }, stand: LAB_SHIP_STAND, rafter: LAB_RAFTER, lens: LAB_HOST.eye.tanY }), outside)
  const put = seen.ship, hall = seen.hall, bearing = (p, a) => Math.atan2(p[0] - a[0], p[2] - a[2])
  // where it stands in the hangar: her stand faces the doors, so her own x and z are the hangar's, turned half round
  const wx = seen.stand.at[0] - put.pos[0], wz = seen.stand.at[2] - put.pos[2], chord = hall.apex - seen.rafter.drop - (hall.apex - hall.eave) * Math.abs(wx) / (hall.hw - seen.rafter.inset)
  t.ok('a camera outside the hangar is brought in on its bearing, to within the columns', Math.abs(bearing(put.pos, put.at) - bearing(outside.pos, outside.at)) < 1e-9 && Math.abs(wx) < hall.hw - seen.rafter.inset && wz > hall.z0 && wz < hall.z1, JSON.stringify(put.pos))
  t.ok('  it stands under the rafters\' lower chord, so no ironwork hangs in front of her', put.pos[1] < chord - 0.5 && put.pos[1] > 0.29, put.pos[1].toFixed(2) + ' m, the chord there at ' + chord.toFixed(2) + ' m')
  t.ok('  its lens is wider, but never wider than the game\'s own in play', put.tanY > outside.tanY && put.tanY <= seen.lens + 1e-9 && put.widest === seen.lens, put.tanY + ' of ' + seen.lens)
  t.ok('  a camera already inside, a prop\'s camera and the open air are left alone', seen.within.tanY === 0.2 && seen.within.pos[0] === 4 && seen.prop.tanY === 0.2 && seen.air.tanY === 0.2 && seen.prop.pos[0] === 60)
  // the game's rafters are where the plugin's note says: a lower chord 0.95 m under the roof line, columns 0.66 m in from the wall
  const frames = require('fs').readFileSync(require('path').join(require('../plugins/forty-below/plugin').gameDir(), 'src/hangar/models.js'), 'utf8')
  t.ok('the rafters are where the plugin says they are', frames.includes('xi=s*(hw-.66)') && frames.includes('F=[xi,ev-.95,z]') && frames.includes('U=[0,ap-.95,z]'))
  t.ok('the page reported no errors', lab.errors.length === 0, lab.errors.join(' | '))

  // ---- the game itself, in play: its own page, a lab asset drawn at the gunner's eye ----
  const { playPage } = require('../plugins/forty-below/play'), crypto = require('crypto'), sum = b => crypto.createHash('sha1').update(b).digest('hex')
  const play = await playPage({ width: 320, height: 180, seconds: 1 })
  try {
    t.ok('the game starts a mission and holds still', play.info.state === 'play' && play.info.time > 0.9, JSON.stringify(play.info))
    t.ok('the lab\'s eye lens is the game\'s in play', Math.abs(Math.tan(play.info.fovY / 2 * Math.PI / 180) - cat.eye.tanY) < 1e-9 && play.info.near === cat.eye.near, play.info.fovY + ' degrees, near ' + play.info.near)
    const before = await play.shot(), again = await play.shot()
    t.ok('the same moment drawn twice is the same picture', sum(before) === sum(again))
    const built = await play.put('fixture-cabin', { source: [require('./fixture'), 'tests/fixture.js'] }), after = await play.shot()
    t.ok('a lab asset is drawn in the game\'s own frame', built.triangles > 50 && sum(after) !== sum(before), JSON.stringify(built))
    const kept = await play.page.evaluate(() => { __frame(1, 0); return [SCN.opaque.length, window.__noint, FX.ring] })
    await play.put('fixture-cabin', { painting: true, guns: true })
    t.ok('  under the painted interior and with the game\'s guns, when asked', sum(await play.shot()) !== sum(after) && kept[1] === 1 && kept[2] > 2, kept.join())
    const wrongLens = await play.put('fixture-cabin', { eye: 'back' }).then(() => '', e => e.message)
    t.ok('  from a named eye only if that eye has the game\'s lens: the game has one', /64 degree lens/.test(wrongLens), wrongLens)
    const lean = await play.put('fixture-cabin', { eye: 'lean' }), leanNear = await play.page.evaluate(() => CAM.near), leanShot = sum(await play.shot())
    t.ok('  a named eye brings its own near plane and settings, and says what it sees', leanNear === 0.05 && leanShot !== sum(after) && lean.sees.solid > 0.3 && lean.sees.parts[0].part === 'walls' && lean.sees.middle.share === 0.4, leanNear + ' ' + JSON.stringify(lean.sees).slice(0, 200))
    await play.clear()
    t.ok('taken out again, the game\'s frame is as it was, near plane and all', sum(await play.shot()) === sum(before) && await play.page.evaluate(() => CAM.near === NEAR))
    t.ok('the game\'s page reported no errors', play.errors.length === 0, play.errors.join(' | '))
  } finally { await play.close() }

  // what the game's own view covers: the budget a view to play from is held to
  const own = await require('../plugins/forty-below/play').ownView(), cover = K.coverReport(own.width, own.height, k => own.cells[k] ? own.names[own.cells[k] - 1] : null), B = K.PLAY_BUDGET
  t.ok('the game\'s own view is measured: painted interior, knees and guns', cover.solid > 0.15 && cover.solid < 0.6 && ['window ring', 'knees', 'guns', 'sight'].every(n => cover.parts.some(p => p.part === n)), JSON.stringify(cover.parts))
  t.ok('  the budget kept in the plugin is that measurement (node lab.js budget)', Math.abs(cover.solid - B.solid) < 0.002 && Math.abs(cover.middle.solid - B.middle) < 0.002, cover.solid + ' ' + cover.middle.solid + ' against ' + B.solid + ' ' + B.middle)
}
