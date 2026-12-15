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
  const changed = P.gameFiles.filter(f => !html.includes(fs.readFileSync(path.join(P.gameDir(), 'src', f), 'utf8')))
  t.ok('every game file is in the page unchanged', changed.length === 0, changed.join(', '))
  for (const seam of Object.values(P.seams)) t.ok(seam + ' is in the page', html.includes(fs.readFileSync(path.join(ROOT, P.dir, seam), 'utf8')))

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
  const outside = { pos: [60, 30, 80], at: [0, 2, -10], tanY: 0.2 }
  const seen = await lab.run((V, cam) => [LAB_HOST.indoors('hangar-lamp', 30, cam, 0), LAB_HOST.indoors('hangar-lamp', 1, cam, 0), LAB_HOST.indoors('neutral', 30, cam, 0)], outside)
  const share = k => (seen[0].pos[k] - outside.at[k]) / (outside.pos[k] - outside.at[k])
  t.ok('a camera outside the hangar is brought in along its line of sight, with a wider lens', seen[0].pos[1] < 12 && Math.abs(share(0) - share(1)) < 1e-9 && Math.abs(share(0) - share(2)) < 1e-9 && Math.abs(seen[0].tanY * share(0) - outside.tanY) < 1e-9, JSON.stringify(seen[0]))
  t.ok('  a prop\'s camera and the open air are left alone', seen[1].tanY === 0.2 && seen[2].tanY === 0.2 && seen[1].pos[0] === 60)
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
