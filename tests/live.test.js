// Settings that feel live in the window: a part that only moves is moved at once as it was last painted, nothing
// waits for paint (it is painted on the side, on the computer's other cores), paint alone is painted again from what
// the shape already said, earlier results are kept, and what arrives in the end is exactly what the command line
// draws. Opened in the test browser as a person opens it (no ?cli=1).
const { pathToFileURL } = require('url')
const { labPage, personPage } = require('../core/cli/page')
module.exports = async t => {
  const lab = await labPage(), { page, errors } = await personPage('#a=twin-fifties&l=neutral&fit=1', { width: 1366, height: 768 })
  const ready = () => page.waitForFunction(() => LABUI.ready(), null, { timeout: 180000 })
  const frame = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))))
  const go = async to => { await page.evaluate(h => { location.hash = h }, to); await page.waitForTimeout(150); await ready() }
  // a slider as a hand moves it: 'input' while it is dragged, 'change' when it is let go
  const drag = async (name, v) => { await page.$eval('#panel input[data-setting=' + name + ']', (e, v) => { e.value = v; e.dispatchEvent(new Event('input')) }, v); await frame() }
  const letGo = async (name, v) => { await page.$eval('#panel input[data-setting=' + name + ']', (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')) }, v); await frame() }
  const now = () => page.evaluate(() => { const s = LABUI.info().subject; return { standIn: s.standIn || null, sheet: s.skin ? s.skin.size : 0, ready: LABUI.ready(), busy: !document.getElementById('busy').hidden, painting: !document.getElementById('painting').hidden, jobs: LABPOOL.done.length, set: LABUI.state().set } })
  // a small picture of a state's outline as numbers, kept in the page by name; and how much of one differs from another
  const keep = (name, live) => page.evaluate(({ name, live }) => { const c = LABVIEW.tile(Object.assign({}, live ? LABUI.live() : LABUI.state(), { mode: 'silhouette' }), 240, 180), d = document.createElement('canvas'); d.width = 240; d.height = 180; const g = d.getContext('2d'); g.drawImage(c, 0, 0); (window.kept = window.kept || {})[name] = g.getImageData(0, 0, 240, 180).data }, { name, live })
  const differ = (a, b) => page.evaluate(({ a, b }) => { const A = window.kept[a], B = window.kept[b]; let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 36) n++; return n / (A.length / 4) }, { a, b })
  // everything a picture is made from, as one mark: the sheet's colours, its second sheet, and where every corner lies on it
  const MARK = st => { const s = LABVIEW.subject(LABVIEW.fill(st)); let h = 2166136261; for (const a of [s.skin.pixels, s.skin.surface]) for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 16777619); const f = new Float64Array(1), w = new Uint32Array(f.buffer); for (const tr of s.shape.tris) if (tr.uv) for (const u of tr.uv) for (const v of u) { f[0] = v; h = Math.imul(h ^ w[0], 16777619); h = Math.imul(h ^ w[1], 16777619) } return [h >>> 0, s.skin.size, s.shape.tris.length, s.skin.covered].join(' ') }
  const PNG = st => { LABVIEW.quality('high'); return LABVIEW.png(LABVIEW.tile(st, 320, 240)) }

  // ---- the move that takes one set of points onto another ----
  const moves = await page.evaluate(() => {
    const K = LAB, a = [[0, 0, 0], [1, 0, 0], [0, 2, 0], [0.3, 0.4, 0.5], [-1, 0.2, 3]], turned = a.map(p => K.v3add(K.v3turn(p, { x: 30, y: -50, z: 10 }, [0.2, 0.1, 0]), [0.5, -2, 4]))
    const M = LABVIEW.moveOf(a, turned), by = p => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]]
    return { same: LABVIEW.moveOf(a, a.map(p => p.slice())), off: Array.isArray(M) ? Math.max(...a.map((p, i) => K.v3dist(by(p), turned[i]))) : 9, bent: LABVIEW.moveOf(a, turned.map((p, i) => i === 3 ? K.v3add(p, [0, 0.001, 0]) : p)), grown: LABVIEW.moveOf(a, a.map(p => K.v3scale(p, 1.01))), fewer: LABVIEW.moveOf(a, a.slice(1)), line: LABVIEW.moveOf([[0, 0, 0], [1, 0, 0], [2, 0, 0]], [[0, 1, 0], [1, 1, 0], [2, 1, 0]]) }
  })
  t.ok('points that have not moved: said so', moves.same === 'same')
  t.ok('points turned and shifted as a whole: the one move that does it, to a hundredth of a millimetre', moves.off < 1e-5, moves.off)
  t.ok('one point out of place by a millimetre, a shape grown by a hundredth, a point fewer: no move', moves.bent === null && moves.grown === null && moves.fewer === null)
  t.ok('points all on one line cannot say how they were turned: no move', moves.line === null)

  // ---- the twin fifties: opened, painted on the side ----
  let s = await now()
  const pool = await page.evaluate(() => ({ on: LABUI.aside(), workers: LABPOOL.workers(), done: LABPOOL.done.map(d => [d.asset, d.sheet, d.bands, d.read]) }))
  t.ok('the window paints on the side, on the other cores', pool.on && pool.workers >= 1 && pool.done.length === 1 && pool.done[0].join() === ['twin-fifties', 2048, pool.workers * 6, 0].join(), JSON.stringify(pool))
  t.ok('  and what it then shows is the painted asset', s.ready && !s.standIn && s.sheet === 2048 && !s.painting, JSON.stringify(s))
  await keep('level')
  // ---- a setting that only moves parts ----
  await drag('elevation', -45)
  s = await now()
  t.ok('dragging the guns\' elevation moves every part as a whole, as painted, in the next frame', !!s.standIn && s.standIn.moved === 10 && s.standIn.plain === 0 && s.standIn.reshaped === 0 && s.set.elevation === -45, JSON.stringify(s))
  t.ok('  with no "Working" over the picture, and nothing painted for it', !s.busy && !s.ready && s.jobs === 1 && !s.painting, JSON.stringify(s))
  await keep('moved', true)
  for (const v of [-50, -60, -70, -52]) await drag('elevation', v)
  s = await now()
  t.ok('  however far it is dragged, nothing is painted until it is let go', s.jobs === 1 && s.standIn.moved === 10 && !(await page.evaluate(() => LABPOOL.busy())), JSON.stringify(s))
  await letGo('elevation', -45)
  s = await now()
  t.ok('let go: the paint is asked for, and the window says so quietly', !s.ready && !!s.standIn && s.painting && !s.busy && await page.evaluate(() => LABPOOL.busy()), JSON.stringify(s))
  // the window is not held: the view can be turned while it paints
  await page.click('#views button[data-view=side]'); await frame()
  const turned = await page.evaluate(() => ({ view: LABUI.state().view, standIn: !!LABUI.info().subject.standIn, yaw: Math.round(LABVIEW.camOf(LABUI.live(), 1).yaw) }))
  t.ok('  the view can be turned while it paints', turned.view === 'side' && turned.standIn && turned.yaw === 90, JSON.stringify(turned))
  await page.click('#views button[data-view=three-quarter]'); await ready()
  s = await now()
  t.ok('  then the painted picture arrives by itself', !s.standIn && s.sheet === 2048 && s.jobs === 2 && !s.painting, JSON.stringify(s))
  await keep('painted')
  const near = await differ('moved', 'painted'), far = await differ('level', 'painted')
  t.ok('the moved parts stand where the painted ones then stand, to the picture point (and not where they stood before)', near < 0.002 && far > 0.03, 'moved against painted ' + near.toFixed(4) + ', before against painted ' + far.toFixed(4))
  const mine = await page.evaluate(({ MARK, PNG }) => { const st = LABUI.state(); return { mark: new Function('return ' + MARK)()(st), png: new Function('return ' + PNG)()(st), st } }, { MARK: MARK.toString(), PNG: PNG.toString() })
  // ---- earlier results are kept ----
  await letGo('elevation', 0)
  s = await now()
  t.ok('back to a value that was painted before: there in the next frame, nothing painted again', s.ready && !s.standIn && s.jobs === 2 && s.sheet === 2048, JSON.stringify(s))
  for (let v = -1; v > -40; v -= 3) await drag('elevation', v)
  await letGo('elevation', -45)
  s = await now()
  t.ok('  dragging through forty values pushes nothing painted out', s.ready && s.jobs === 2, JSON.stringify(s))
  // ---- a setting that changes a part's shape ----
  await drag('spacing', 0.75)
  s = await now()
  t.ok('parts that change shape but keep their triangles (each holds both guns, set wider apart) carry their paint along', !!s.standIn && s.standIn.reshaped === 10 && s.standIn.moved === 0 && s.standIn.plain === 0 && s.jobs === 2 && !s.busy, JSON.stringify(s))
  await drag('spacing', 0.711); await drag('rounds', 3)
  s = await now()
  t.ok('a part with other triangles (fewer rounds on the belts) is shown at once in its plain colours, the rest as painted', !!s.standIn && s.standIn.plain === 2 && s.standIn.reshaped === 0 && s.standIn.moved === 0 && s.jobs === 2 && !s.busy, JSON.stringify(s))

  // ---- what arrives in the end is what the command line draws ----
  const theirs = await lab.run((V, a) => ({ mark: new Function('return ' + a.MARK)()(a.st), png: new Function('return ' + a.PNG)()(a.st) }), { MARK: MARK.toString(), PNG: PNG.toString(), st: mine.st })
  t.ok('the twin fifties as the window painted them on the side are the command line\'s, byte for byte: sheet, second sheet and every corner\'s place', mine.mark === theirs.mark, mine.mark + ' / ' + theirs.mark)
  t.ok('  and so is the picture', mine.png === theirs.png)

  // ---- a setting that is only paint ----
  await go('#a=enamel-mug&l=neutral')
  const before = await page.evaluate(() => LABPOOL.done.length)
  // read in the very frame the drag is drawn in: the small skin may be there a moment later
  const atOnce = await page.$eval('#panel input[data-setting=wear]', e => { e.value = 1; e.dispatchEvent(new Event('input')); return new Promise(r => requestAnimationFrame(() => r(LABUI.info().subject.standIn || null))) })
  t.ok('dragging wear moves nothing: the picture stays as painted', !!atOnce && atOnce.moved === 0 && atOnce.plain === 0, JSON.stringify(atOnce))
  await page.waitForFunction(() => LABUI.info().subject.skin && !LABUI.info().subject.standIn, null, { timeout: 60000 })
  s = await now()
  t.ok('  so a small skin is painted on the side while it is dragged', s.sheet === 256 && !s.ready && s.jobs === before + 1 && !s.busy, JSON.stringify(s))
  await letGo('wear', 1); await ready()
  s = await now()
  const last = await page.evaluate(() => LABPOOL.done[LABPOOL.done.length - 1])
  t.ok('  and the full one when it is let go', s.sheet === 1024 && s.jobs === before + 2, JSON.stringify(s))
  t.ok('  painted from what the shape had already said: nothing is searched again', last.sheet === 1024 && last.read === last.bands && last.bands > 0, JSON.stringify(last))
  const mug = await page.evaluate(({ MARK, PNG }) => { const st = LABUI.state(); return { mark: new Function('return ' + MARK)()(st), png: new Function('return ' + PNG)()(st), st } }, { MARK: MARK.toString(), PNG: PNG.toString() })
  const mugTheirs = await lab.run((V, a) => ({ mark: new Function('return ' + a.MARK)()(a.st), png: new Function('return ' + a.PNG)()(a.st), pool: LABPOOL.started() }), { MARK: MARK.toString(), PNG: PNG.toString(), st: mug.st })
  t.ok('  that repainted mug is the command line\'s too, byte for byte, and its picture', mug.mark === mugTheirs.mark && mug.png === mugTheirs.png, mug.mark + ' / ' + mugTheirs.mark)
  t.ok('the command line paints as it always did: its page starts no workers', mugTheirs.pool === false)
  t.ok('no errors in the page', errors.length === 0, errors.join(' | '))
  await page.close()

  // ---- a page that cannot paint on the side paints as before ----
  const plain = await lab.browser.newPage({ viewport: { width: 900, height: 600 } }), plainErrors = []
  plain.on('pageerror', e => plainErrors.push(e.message))
  await plain.addInitScript(() => { window.Worker = undefined })
  await plain.goto(pathToFileURL(lab.file).href + '#a=enamel-mug&l=neutral')
  await plain.waitForFunction(() => typeof LABUI !== 'undefined' && LABUI && LABUI.ready(), null, { timeout: 120000 })
  const was = await plain.evaluate(() => LABVIEW.png(LABVIEW.tile(LABUI.state(), 64, 64)))
  await plain.$eval('#panel input[data-setting=wear]', e => { e.value = 1; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')) })
  await plain.waitForTimeout(80); await plain.waitForFunction(() => LABUI.ready(), null, { timeout: 120000 })
  const after = await plain.evaluate(() => ({ aside: LABUI.aside(), standIn: !!LABUI.info().subject.standIn, sheet: LABUI.info().subject.skin.size, wear: LABUI.state().set.wear, png: LABVIEW.png(LABVIEW.tile(LABUI.state(), 64, 64)) }))
  t.ok('without workers the window paints as it used to, and a slider still works', after.aside === false && !after.standIn && after.sheet === 1024 && after.wear === 1 && after.png !== was && plainErrors.length === 0, JSON.stringify(Object.assign({}, after, { png: after.png.length })) + plainErrors.join(' | '))
  await plain.close()
}
