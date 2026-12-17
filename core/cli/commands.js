// What each command of lab.js does. Pictures go to out/ (never committed); a render whose inputs have not changed
// is not made again.
const fs = require('fs'), path = require('path')
const { ROOT, read, loadLab, assetFolders } = require('./scope')
const build = require('./build')

const fmt = v => (+v).toFixed(3)
// 'k=v,k=v' -> { k: v } with numbers and switches read as such
function settings(a) {
  const set = {}
  if (typeof a.set === 'string') for (const kv of a.set.split(',')) { const [k, v] = kv.split('='); set[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : +v }
  if (a.seed !== undefined) set.seed = +a.seed
  return set
}
function stateOf(a) {
  const [asset, part] = String(a._[0] || '').split('/')
  if (!asset) throw new Error('which asset? (node lab.js list)')
  const st = { asset, set: settings(a) }
  if (part) { st.part = part; st.show = 'alone' }
  if (a.light) st.light = a.light
  if (a['no-film']) st.film = false
  if (a.man) st.man = a.man
  return st
}
// make a picture unless one with the same inputs is already there. -> [file, made?]
async function cached(name, key, make) {
  const file = 'out/' + name + '.png', stamp = path.join(ROOT, 'out', name + '.key'), print = build.fingerprint(key)
  if (fs.existsSync(path.join(ROOT, file)) && fs.existsSync(stamp) && fs.readFileSync(stamp, 'utf8') === print) return [file, false]
  const { labPage, savePNG } = require('./page')
  // a picture that is not drawn by the lab's own page (make takes no page) does not open it
  savePNG(name, await make(make.length ? await labPage() : null)); fs.writeFileSync(stamp, print)
  return [file, true]
}
const sourcesOf = id => { const a = assetFolders().find(a => a.id === id); return a ? a.files.map(read) : [] }

function list() {
  const K = loadLab()
  for (const id of K.REGISTRY.list()) {
    const a = K.REGISTRY.assets[id], s = K.buildAsset(id).shape, b = s.bounds().size
    console.log(id.padEnd(16) + (a.status || '?').padEnd(9) + String(s.triangles).padStart(5) + ' tris  ' + b.map(fmt).join(' x ') + ' m  parts: ' + Object.keys(a.parts).join(', '))
  }
  return 0
}

async function render(a) {
  const { labPage } = require('./page')
  // --link "#..." is a whole view copied from the page's address bar; otherwise the view is built from the arguments
  const st = typeof a.link === 'string' ? await (await labPage()).run((V, t) => V.unlink(t), a.link) : stateOf(a)
  if (!st.asset) throw new Error('that link names no asset')
  const tile = a.small ? 192 : 384, name = 'sheets/' + st.asset + (st.part ? '.' + st.part : '') + (a.small ? '.small' : '')
  const [file, made] = await cached(name, ['sheet', st, tile, sourcesOf(st.asset)], lab => lab.run((V, st, tile) => V.png(V.sheet(st, { tile })), st, tile))
  console.log(file + (made ? '' : '  (unchanged, not rendered again)'))
  await (await labPage()).close()
  return 0
}

// One picture of exactly the view a link names, as the app's window shows it, with a ring on the spot the link
// pins. A review's notes each carry such a link: this is how a session sees what the person saw.
async function view(a) {
  const text = String(a._[0] || ''), size = /^(\d+)x(\d+)$/.exec(a.size || '1280x720')
  if (!text.includes('=')) throw new Error('which view? give a link in quotes, as the app copies it or a review writes it: node lab.js view "#a=crate&view=front"')
  if (!size || +size[1] < 64 || +size[2] < 64 || +size[1] > 4096 || +size[2] > 4096) throw new Error('--size is width x height in points, 64 to 4096 each: --size 1280x720')
  const { labPage } = require('./page'), lab = await labPage(), w = +size[1], h = +size[2]
  try {
    const st = await lab.run((V, t) => V.unlink(t), text)
    if (!st.asset) throw new Error('that link names no asset')
    // the file is named by the view itself, so that the same link always finds its own picture
    const name = 'views/' + st.asset + '.' + require('crypto').createHash('sha1').update(JSON.stringify([st, w, h])).digest('hex').slice(0, 8)
    const [file, made] = await cached(name, ['view', st, w, h, sourcesOf(st.asset)], lab => lab.run((V, st, w, h) => V.png(V.picture(st, w, h)), st, w, h))
    console.log(file + (made ? '' : '  (unchanged, not rendered again)'))
  } finally { await lab.close() }
  return 0
}

// the asset's outline over each drawing in its reference
async function overlay(a) {
  const { labPage } = require('./page')
  const st = stateOf(a), name = 'overlay/' + st.asset
  const [file, made] = await cached(name, ['overlay', st, sourcesOf(st.asset)], lab => lab.run(async (V, st) => V.png(await V.overlay(st)), st))
  console.log(file + (made ? '' : '  (unchanged, not rendered again)'))
  await (await labPage()).close()
  return 0
}

async function compare(a) {
  const { labPage } = require('./page')
  const st = stateOf(a), other = typeof a.with === 'string' ? a.with : null, tile = a.small ? 192 : 320
  const A = other ? Object.assign({}, st, { asset: other, set: {} }) : Object.assign({}, st, { version: 'previous' })
  const names = other ? [other, st.asset] : ['previous', 'current']
  let changed = ''
  const name = 'compare/' + st.asset + (other ? '.vs.' + other : '.previous') + (a.small ? '.small' : '')
  const [file, made] = await cached(name, ['compare', A, st, tile, sourcesOf(st.asset), other && sourcesOf(other), build.previousVersion('library/' + st.asset)],
    async lab => { const r = await lab.run((V, A, B, o) => { const c = V.compare(A, B, o); return [V.png(c), c.changed.join(', ')] }, A, st, { tile, names }); changed = r[1]; return r[0] })
  // how much of the picture changed is kept beside the picture, so that an unchanged one can still say it
  const note = path.join(ROOT, 'out', name + '.txt')
  if (made) fs.writeFileSync(note, changed)
  console.log(file + '  changed: ' + fs.readFileSync(note, 'utf8') + (made ? '' : '  (unchanged, not rendered again)'))
  await (await labPage()).close()
  return 0
}

function buildPage(a) {
  const html = build.build(), file = path.join(ROOT, build.PAGE), plugin = require('./files').plugin()
  if (a.check) {
    const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html
    console.log(same ? build.PAGE + ' is up to date' : build.PAGE + ' is out of date: run  node lab.js build')
    return same ? 0 : 1
  }
  fs.writeFileSync(file, html)
  console.log(build.PAGE + ' written: ' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB, game ' + plugin.gameCommit().slice(0, 7))
  return 0
}

// What an asset's eye sees, in numbers: how much of the game's frame each part fills and where, how sharp its sheet is
// there, and what the near plane cuts.
async function eye(a) {
  const { labPage } = require('./page')
  const lab = await labPage(), st = stateOf(a), pc = v => (v * 100).toFixed(1).padStart(5) + '%'
  const where = b => { const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; return (b[2] - b[0] > 0.8 && b[3] - b[1] > 0.8 ? 'all over' : (y < 0.33 ? 'top' : y > 0.67 ? 'bottom' : 'middle') + ' ' + (x < 0.33 ? 'left' : x > 0.67 ? 'right' : 'centre')) }
  const views = [['eye', 'its eye (authentic)']].concat(Object.keys(loadLab().REGISTRY.assets[st.asset].eyes || {}).map(n => ['eye-' + n, 'its ' + n + ' eye']))
  const B = loadLab().PLAY_BUDGET
  for (const [view, name] of views) {
    const r = await lab.run((V, st) => V.eyeReport(st), Object.assign({}, st, { view }))
    console.log(st.asset + ' from ' + name + ': solid over ' + pc(r.solid).trim() + ' of the frame, looks out over ' + pc(r.out).trim() + ' (' + pc(r.glazed).trim() + ' of that through glass)'
      + (r.soft === null ? '' : '; ' + pc(1 - r.soft).trim() + ' of what is seen is sharp at 1080 high'))
    console.log('the middle ' + pc(r.middle.share).trim() + ' of the frame is ' + pc(r.middle.solid).trim() + ' covered; the middle ' + pc(r.middle.clear).trim() + ' is clear')
    console.log('part'.padEnd(22) + ' frame  middle  nearest  where         screen points to one of the sheet')
    for (const p of r.parts.slice(0, a.all ? 999 : 16)) console.log(p.part.padEnd(22) + pc(p.share) + '  ' + pc(p.middle) + '  ' + p.nearest.toFixed(2) + ' m   ' + where(p.box).padEnd(14) + (p.points === null ? '' : p.points.toFixed(1)))
    if (r.parts.length > 16 && !a.all) console.log('... and ' + (r.parts.length - 16) + ' smaller parts (--all)')
    for (const c of r.cut) console.log('cut by the near plane: ' + c.part + ' over ' + pc(c.share).trim() + ' of the frame')
  }
  if (B) console.log("the game's own view: solid over " + pc(B.solid).trim() + ' of the frame, the middle ' + pc(B.middle).trim() + ' covered (' + B.parts.map(p => p.part + ' ' + pc(p.share).trim()).join(', ') + ')')
  await lab.close()
  return 0
}

// The game itself, in play: the frame as the game draws it, and the same moment with the asset at the gunner's eye.
// The game plugin opens the game's own page for this (its `play`); the two pictures are set side by side there.
async function inplay(a) {
  const st = stateOf(a), p = require('./files').plugin()
  if (!p || !p.play) throw new Error('the game plugin cannot open the game in play')
  const W = a.small ? 640 : 960, H = W * 9 / 16, num = k => a[k] === undefined ? undefined : +a[k]
  const o = { width: W, height: H, mission: num('mission') ? num('mission') - 1 : 0, seconds: num('seconds'), az: num('az'), el: num('el') }
  const opt = { set: st.set, painting: !!a['with-painting'], guns: !!a['with-guns'], bare: !!a.bare }, layout = { columns: num('columns') || 0, eyesOnly: !!a['eyes-only'] }
  const name = 'inplay/' + st.asset + (layout.eyesOnly ? '.eyes' : '') + (a.small ? '.small' : '')
  let said = ''
  const [file, made] = await cached(name, ['inplay', st, o, opt, layout, sourcesOf(st.asset), p.play.files.map(read)], async () => {
    const play = await require(path.join(ROOT, p.play.module)).playPage(o)
    try {
      // an asset with named eyes is shown from each of them beside the game as it is; one without, from its true eye.
      // What the plugin puts somewhere other than at the eye, it says where (`as`).
      const K = loadLab(), names = Object.keys(K.REGISTRY.assets[st.asset].eyes || {}), pc = v => (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%'
      const sees = r => 'covers ' + pc(r.solid) + ' of the frame, ' + pc(r.middle.solid) + ' of its middle' + (r.parts.some(q => q.middle > 0.005) ? ' (' + r.parts.filter(q => q.middle > 0.005).slice(0, 3).map(q => q.part + ' ' + pc(q.middle)).join(', ') + ')' : '')
      // what the game's own view covers is the plugin's kept measurement (node lab.js budget)
      if (opt.bare) await play.bare()
      const before = await play.shot(), B = K.PLAY_BUDGET
      const shots = [before], captions = [opt.bare ? 'the game as it is, without its painted interior' : 'the game as it is' + (B ? ': ' + sees({ solid: B.solid, middle: { solid: B.middle }, parts: B.parts }) : '')]
      let built = null
      for (const eye of names.length ? names : [null]) {
        built = await play.put(st.asset, Object.assign({ eye }, opt))
        shots.push(await play.shot())
        captions.push((eye ? eye + ': ' : 'with ' + st.asset + ': ') + (built.sees ? sees(built.sees) : built.as))
      }
      if (play.errors.length) throw new Error('the game\'s page reported: ' + play.errors.join('; '))
      const i = play.info
      const head = st.asset + ' in play: ' + built.triangles + ' triangles' + (built.sheet ? ', a ' + built.sheet + ' point sheet' : '') + '   mission ' + (o.mission + 1) + ' at ' + i.time + ' s, turret ' + i.az + ' round, ' + i.el + ' up   lens ' + i.fovY + ' degrees   game ' + p.gameCommit().slice(0, 7)
        + (opt.painting ? '   under the painted interior' : '') + (opt.guns ? '   the game\'s guns kept' : '')
      // --eyes-only leaves the game as it is out of the picture (a choice between eyes); --columns n wraps it into rows
      if (layout.eyesOnly && names.length > 1) { shots.shift(); captions.shift() }
      const r = await play.page.evaluate(sideBySide, [shots.map(b => 'data:image/png;base64,' + b.toString('base64')), captions, head, layout.columns])
      said = r.changed
      return r.png
    } finally { await play.close() }
  })
  const note = path.join(ROOT, 'out', name + '.txt')
  if (made) fs.writeFileSync(note, said)
  console.log(file + '  changed: ' + fs.readFileSync(note, 'utf8') + (made ? '' : '  (unchanged, not rendered again)'))
  return 0
}
// What the game's own view in play covers, measured in the game itself and kept as the plugin's budget for a view to
// play from: the plugin says where (its `play.budget`), and the file joins the lab's scope as PLAY_BUDGET.
async function budget(a) {
  const p = require('./files').plugin()
  if (!p || !p.play || !p.play.budget) throw new Error('the game plugin keeps no budget for a view to play from')
  const K = loadLab(), own = await require(path.join(ROOT, p.play.module)).ownView()
  const r = K.coverReport(own.width, own.height, k => own.cells[k] ? own.names[own.cells[k] - 1] : null), n = v => +v.toFixed(3)
  const text = '// What the game\'s own view in play covers: its painted interior, the gunner\'s knees and its guns, as shares of\n'
    + '// the frame and of its middle (the middle ' + r.middle.share * 100 + '% of its width and of its height). A view to play from must be at least\n'
    + '// as open: checkEye() in core/checks/eye.js holds an eye that `plays` to solid and middle.\n'
    + '// Generated by  node lab.js budget  from the game itself: do not edit.\n'
    + 'const PLAY_BUDGET = {\n  solid: ' + n(r.solid) + ',\n  middle: ' + n(r.middle.solid) + ',\n  clear: ' + n(r.middle.clear) + ',\n  parts: [\n'
    + r.parts.map(q => '    { part: \'' + q.part + '\', share: ' + n(q.share) + ', middle: ' + n(q.middle) + ' },\n').join('') + '  ],\n}\n'
  const file = path.join(ROOT, p.play.budget), same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text
  if (a.check) { console.log(p.play.budget + (same ? ' is up to date' : ' is out of date: run  node lab.js budget')); return same ? 0 : 1 }
  fs.writeFileSync(file, text)
  console.log(p.play.budget + ' written: the game\'s own view covers ' + (r.solid * 100).toFixed(1) + '% of the frame and ' + (r.middle.solid * 100).toFixed(1) + '% of its middle')
  return 0
}
// An asset as data the game can carry. The format is the game's own, so the game plugin does it (its `bake`).
function bake(a) {
  const p = require('./files').plugin()
  if (!p || !p.bake) throw new Error('the game plugin does not bake')
  return require(path.join(ROOT, p.bake.module)).command(a, loadLab())
}

// runs in a page: pictures side by side under one heading, each with a caption, `columns` to a row (all in one row
// unless given). -> { png, changed: how much of the second differs from the first }
async function sideBySide([urls, captions, head, columns]) {
  const imgs = await Promise.all(urls.map(u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u })))
  const w = imgs[0].width, h = imgs[0].height, c = document.createElement('canvas'), FONT = '12px "DejaVu Sans Mono", "Liberation Mono", Menlo, Consolas, monospace'
  const cols = Math.min(columns || imgs.length, imgs.length), rows = Math.ceil(imgs.length / cols)
  c.width = w * cols; c.height = 22 + rows * (h + 18)
  const g = c.getContext('2d'); g.fillStyle = '#15171a'; g.fillRect(0, 0, c.width, c.height); g.textBaseline = 'middle'
  g.fillStyle = '#d9d5c7'; g.font = 'bold ' + FONT; g.fillText(head, 6, 11, c.width - 12); g.font = FONT
  imgs.forEach((im, k) => { const x = k % cols * w, y = 22 + Math.floor(k / cols) * (h + 18); g.drawImage(im, x, y); g.fillText(captions[k], x + 5, y + h + 9, w - 10) })
  const second = [w * (1 % cols), 22 + Math.floor(1 / cols) * (h + 18)]
  const a = g.getImageData(0, 22, w, h).data, b = g.getImageData(second[0], second[1], w, h).data
  let n = 0
  for (let k = 0; k < a.length; k += 4) if (Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])) > 12) n++
  return { png: c.toDataURL('image/png'), changed: (100 * n / (w * h)).toFixed(1) + '% of the frame' }
}

module.exports = { list, render, view, compare, overlay, inplay, eye, budget, bake, build: buildPage, stateOf, cached, sourcesOf, check: a => require('../checks/run').command(a) }
