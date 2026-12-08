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
  const { labPage, savePNG } = require('./page'), lab = await labPage()
  savePNG(name, await make(lab)); fs.writeFileSync(stamp, print)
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

module.exports = { list, render, compare, build: buildPage, stateOf, cached, sourcesOf, check: a => require('../checks/run').command(a) }
