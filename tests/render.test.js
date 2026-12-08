// The viewer: contact sheets, comparisons, links, picking a part, the numbers read from pictures, and the scale
// figure. Needs the game's checkout and Chromium (the scale figure's own checks do not).
const { loadLab } = require('../core/cli/scope'), { plugin } = require('../core/cli/files')

module.exports = async t => {
  // ---- the scale figure ----
  const K = loadLab()
  const stand = K.mannequin('standing'), sit = K.mannequin('seated'), small = K.mannequin('seated-small')
  t.near('the standing figure is 1.74 m', K.measure(stand, 'height'), 1.74, 0.01)
  t.near('seated, his head is at seat height plus sitting height', K.measure(sit, 'top', 'figure'), (K.LANDMARKS.seat + K.LANDMARKS.sittingHeight) * 1.74, 0.03)
  t.near('the smaller seated figure is in proportion', K.measure(small, 'top', 'figure') / K.measure(sit, 'top', 'figure'), 1.65 / 1.74, 0.005)
  t.near('his seat block is as high as the back of his knee', K.measure(sit, 'top', 'seat block'), K.landmark('seat'), 0.002)
  t.near('eye height', K.landmark('eye'), 1.63, 0.02)
  t.throws('an unknown figure is refused', () => K.mannequin('giant'))

  if (!plugin().hasGame()) { t.ok('the game checkout is there (clone it beside this repo, or set FORTY_BELOW_DIR)', false); return }
  const { labPage } = require('../core/cli/page'), lab = await labPage()
  await lab.page.evaluate(src => { if (!LAB.REGISTRY.assets['fixture-plain']) LAB.runSource(LAB, src, 'tests/fixture.js') }, require('./fixture'))

  // ---- sheets and comparisons ----
  const T = 96, size = c => [c.width, c.height]
  const sheet = await lab.run((V, T) => { const c = V.sheet({ asset: 'fixture' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a contact sheet is twelve labelled tiles', sheet[0] === 4 * T && sheet[1] === 40 + 3 * (T + 18), sheet.join('x'))
  const part = await lab.run((V, T) => { const c = V.sheet({ asset: 'fixture', part: 'handle', show: 'alone' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a part has a sheet of its own', part[0] === 4 * T)
  const old = await lab.run((V, T) => { const c = V.sheet({ asset: 'hangar-drum' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a hangar prop has a sheet', old[0] === 4 * T)
  const cmp = await lab.run((V, T) => { const c = V.compare({ asset: 'hangar-crate' }, { asset: 'fixture' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a comparison is two pictures and their difference: three views and game distance', cmp[0] === 3 * T && cmp[1] === 40 + 4 * (T + 18), cmp.join('x'))
  const none = await lab.run(V => { try { V.sheet({ asset: 'fixture', version: 'previous' }, { tile: 64 }); return '' } catch (e) { return e.message } })
  t.ok('no previous version is said plainly', /no previous version/.test(none), none)
  const wrong = await lab.run(V => { try { V.tile({ asset: 'fixture', set: { height: 9 } }, 64, 64); return '' } catch (e) { return e.message } })
  t.ok('a setting out of range is refused', /outside/.test(wrong), wrong)

  // ---- links ----
  const state = { asset: 'fixture', part: 'handle', show: 'alone', light: 'neutral', film: false, mode: 'wire', man: 'seated', set: { height: 0.45, finish: 'steel', seed: 7 }, cam: { yaw: 123.5, pitch: 12, zoom: 1.5, pan: [0.1, 0, -0.2] } }
  const round = await lab.run((V, st) => { const l = V.link(st); return [l, JSON.stringify(V.fill(V.unlink('file:///x.html' + l))), JSON.stringify(V.fill(st))] }, state)
  t.ok('a link gives back the same view', round[1] === round[2], round[0])
  t.ok('the default view is a short link', await lab.run(V => V.link({ asset: 'fixture' })) === '#a=fixture')

  // ---- picking a part in the picture ----
  // up the middle of the front view: the block, then the thin handle above it, then nothing
  const column = await lab.run(V => { const out = []; for (let y = -0.9; y <= 0.99; y += 0.01) out.push(V.pick({ asset: 'fixture', view: 'front' }, 0, y, 1)); return out })
  const seen = column.filter((p, i) => p !== column[i - 1])
  t.ok('a click picks the part under it', seen.join() === ',block,,handle,', seen.map(p => p || 'nothing').join(' > '))
  t.ok('a click beside the asset picks nothing', await lab.run(V => V.pick({ asset: 'fixture', view: 'front' }, 0.97, 0.97, 1)) === null)

  // ---- numbers from pictures ----
  const same = await lab.run(V => V.differ({ asset: 'fixture' }, { asset: 'fixture' }, 96))
  const seeds = await lab.run(V => V.differ({ asset: 'fixture', set: { seed: 1 } }, { asset: 'fixture', set: { seed: 2 } }, 96))
  t.ok('a view does not differ from itself', same.changed === 0 && same.mean === 0)
  t.ok('two seeds differ', seeds.changed > 0.01, JSON.stringify(seeds))

  // ---- the checks that look at pictures ----
  const checks = require('../core/checks/run'), scene = await checks.sceneRange(lab)
  if (!K.REGISTRY.assets.fixture) K.runSource(K, require('./fixture'), 'tests/fixture.js')
  const judged = async id => Object.fromEntries((await checks.pictures(lab, K, id, scene)).map(r => [r.check, r]))
  const ok = await judged("fixture"), plain = await judged("fixture-plain"), black = await judged("fixture-black"), white = await judged("fixture-white")
  t.ok('a wooden block is as bright as things in the hangar are', ok.brightness.pass, ok.brightness.summary)
  t.ok('its seeds look different', ok.seeds.pass, ok.seeds.summary)
  t.ok('an asset that ignores its seed is caught', !plain.seeds.pass && plain.brightness.pass, plain.seeds.summary)
  t.ok('a black block is caught as too dark', !black.brightness.pass && /dark/.test(black.brightness.findings[0].key), black.brightness.summary)
  t.ok('a white block is caught as too bright', !white.brightness.pass && /bright|clipped/.test(white.brightness.findings[0].key), white.brightness.summary)
  for (const id of Object.keys(K.REGISTRY.assets).filter(id => id.startsWith('fixture'))) delete K.REGISTRY.assets[id]      // keep the tests' assets out of the library


  const { cached } = require('../core/cli/commands'), fs = require('fs'), path = require('path'), { ROOT } = require('../core/cli/files')
  for (const f of ['png', 'key']) fs.rmSync(path.join(ROOT, 'out', 'test', 'cache.' + f), { force: true })
  const make = l => l.run(V => V.png(V.tile({ asset: 'fixture' }, 32, 32)))
  const a = await cached('test/cache', ['x', 1], make), b = await cached('test/cache', ['x', 1], make), c = await cached('test/cache', ['x', 2], make)
  t.ok('an unchanged picture is not rendered again, a changed one is', a[1] === true && b[1] === false && c[1] === true, [a[1], b[1], c[1]].join())
  t.ok('the page reported no errors', lab.errors.length === 0, lab.errors.join(' | '))
}
