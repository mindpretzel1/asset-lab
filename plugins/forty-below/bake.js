// node lab.js bake <asset>: an asset as data the game can carry, in the format of the game's own baked files
// (game:src/baked/sheets.js): a generated script that declares one constant, its bytes deflated and in base64, read
// in the page by the game's bakedBytes() (game:src/models/skin.js). Plain Node, no browser. Written to out/bake/ and
// never into the game: the game's developer takes the files from there (docs/round-5/INTEGRATION.md).
//
// What is written, for an asset named B17G in the game:
//   b17g.js           const B17G: the tables. For each version its settings as built, its hooks (where the game hangs
//                     things) and its moves (how the game turns each moving part), as plain numbers.
//   b17g-<version>.js const B17G_<VERSION>: the mesh in the game's own vertex layout, a table of its parts, and the
//                     two sheets of each coat: its colours (col) and its surface sheet (srf).
// The few lines that turn one of those constants into the game's meshes are the game's own now
// (game:src/models/baked-model.js). They were written here and the game took them in at its round 19; the lab keeps
// no copy, and its page and the bake test run the game's.
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto')
const { ROOT, read, scopeSource, assetFolders } = require('../../core/cli/scope')
const plugin = require('./plugin')

// A formation ship's two paints. No squadron code, letter or number: the game letters each ship itself, by her seed.
const FORMATION = {
  bare: { ship: 'formation', finish: 'bare metal', lettered: false },
  drab: { ship: 'formation', finish: 'olive drab', lettered: false },
}
// What is baked of each asset: its versions, and each version's coats.
//   name      the constant's name in the game
//   set       settings every version is built with
//   versions  each a mesh of its own, chosen by settings that change the shape
//   coats     each a pair of sheets of its own on that mesh, chosen by settings that change the paint and nothing
//             else: the bake stops if a coat moves a corner
//   tables    more for the tables, from the asset's own layout
const RECIPES = {
  b17g: {
    name: 'B17G',
    // level, as she flies: the game sets her down on her wheels itself, by `parked` in the tables
    set: { parked: false },
    versions: {
      // our own ship, wheels down and engines stopped. Her wheels go up by a move; her blades are parts of their
      // own, to leave off under the game's whirling discs.
      hero: { set: { detail: 'hero' }, coats: { ours: { ship: 'ours' } } },
      // a formation ship in flight: wheels up, hubs without blades
      mid: { set: { detail: 'mid', gear: 0, running: true }, coats: FORMATION },
      far: { set: { detail: 'far', gear: 0, running: true }, coats: FORMATION },
    },
    // standing on her wheels: the whole ship turned tail down about the main wheels' contact, as a move is written
    tables: def => { const g = def.layout.landing; return { parked: { pivot: [0, g.ground, -g.main.station], axis: [1, 0, 0], degrees: -g.angle } } },
  },
}

// The game's files the bake runs: its vertex builder (MB, VSZ, the glass colour) and its reader of baked bytes.
const GAME_FILES = ['core/math.js', 'models/kit.js', 'models/skin.js']
const OWN_FILES = ['plugins/forty-below/pack.js', 'plugins/forty-below/bake.js']

// The game's own packer under plain Node, run as the game's tools/lib/shade.js runs its models: with something that
// answers to every name a page has and does nothing. pack.js then runs in that scope as it does in the lab's page,
// so the bytes baked are the bytes the lab draws with. -> name => that name's value in the scope
function gameScope(K) {
  const nothing = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'length' ? 0 : nothing, apply: () => nothing, construct: () => nothing, set: () => true })
  const scope = vm.createContext({ console, document: nothing, window: nothing, navigator: nothing, localStorage: nothing, gl: nothing, atob, LAB: { shapeNormals: K.shapeNormals, MATERIALS: K.MATERIALS } })
  if (!plugin.hasGame()) throw new Error('no game checkout at ' + plugin.gameDir() + ': clone mindpretzel1/ball-turret-test beside this repo, or set FORTY_BELOW_DIR')
  for (const f of GAME_FILES) vm.runInContext(fs.readFileSync(path.join(plugin.gameDir(), 'src', f), 'utf8'), scope, { filename: 'game:src/' + f })
  vm.runInContext(read('plugins/forty-below/pack.js'), scope, { filename: 'plugins/forty-below/pack.js' })
  return name => vm.runInContext(name, scope)
}

// Bytes as the game's baked files hold them, as pack() in game:tools/bake.js writes them: deflated, then base64.
// Smooth sheets pack smaller as each byte's difference from the one four to its left (f: 1); the smaller is kept.
function packed(bytes) {
  const steps = Buffer.alloc(bytes.length)
  for (let i = 0; i < bytes.length; i++) steps[i] = (bytes[i] - (i >= 4 ? bytes[i - 4] : 0)) & 255
  const plain = zlib.deflateRawSync(bytes, { level: 9 }), stepped = zlib.deflateRawSync(steps, { level: 9 })
  return stepped.length < plain.length ? { f: 1, d: stepped.toString('base64') } : { f: 0, d: plain.toString('base64') }
}

// Everything a bake is made from, as sixteen letters: the lab's kit, the asset's files, the packer, the game's
// files it runs, and the size of the sheets. A baked file carries it; --check compares it.
function stampOf(id, sheet) {
  const h = crypto.createHash('sha256'), folder = assetFolders().find(a => a.id === id)
  h.update(scopeSource())
  for (const f of folder.files.concat(OWN_FILES)) h.update(f + '\0' + read(f) + '\0')
  for (const f of GAME_FILES) h.update(f + '\0' + fs.readFileSync(path.join(plugin.gameDir(), 'src', f), 'utf8') + '\0')
  h.update('sheet ' + sheet)
  return h.digest('hex').slice(0, 16)
}

// numbers to a hundredth of a millimetre, all the way down
const rounded = v => typeof v === 'number' ? +v.toFixed(5) : Array.isArray(v) ? v.map(rounded) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, rounded(x)])) : v
// a value as JavaScript, on one line
const written = v => Array.isArray(v) ? '[' + v.map(written).join(',') + ']'
  : v && typeof v === 'object' ? '{' + Object.entries(v).filter(e => e[1] !== undefined).map(([k, x]) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)) + ':' + written(x)).join(',') + '}'
  : JSON.stringify(v)

// A version's two tables as the game reads them.
//   hooks  as the asset gives them, at their places with the settings as built
//   moves  those that turn a part this version has, and those that carry one that does (a gun's swing has no part
//          of its own: it carries the gun's rise). `axis` is a unit vector and `per` is always written; `from` is
//          the setting's value as built and `min`, `max` its range, so that the game needs nothing else to turn a
//          part: degrees = per x (value - from), right-handed about the line through `pivot` along `axis`
function tablesOf(K, def, built, parts) {
  const has = m => m.parts.filter(p => parts.includes(p)), kept = new Set(built.moves.filter(m => has(m).length).map(m => m.name))
  for (let more = true; more;) { more = false; for (const m of built.moves) if (kept.has(m.name) && m.after && !kept.has(m.after)) { kept.add(m.after); more = true } }
  const moves = built.moves.filter(m => kept.has(m.name)).map(m => {
    const s = def.settings[m.setting] || {}
    return { name: m.name, setting: m.setting, parts: has(m), pivot: m.pivot, axis: K.v3norm(m.axis), per: m.per === undefined ? 1 : m.per, after: m.after, from: built.values[m.setting], min: s.min, max: s.max }
  })
  return { built: built.values, hooks: rounded(built.hooks), moves: rounded(moves) }
}

// The settings one version is built with, in one of its coats (the first, unless named).
const settingsOf = (recipe, version, coat) => Object.assign({}, recipe.set, version.set, version.coats[coat || Object.keys(version.coats)[0]])
// The lab's own check of the moves (checkMoves in core/checks/geometry.js), from the settings this version is built
// with rather than the asset's usual ones: built at both ends of every setting, each part must be where its move
// turns it to. A table that does not hold is not written.
function provenMoves(K, id, def, set, what) {
  const from = Object.assign({}, def, { moves: Object.assign({}, def.moves, { set }) })
  const r = K.checkMoves((s, o) => K.buildAsset(id, s, o), from, K.REGISTRY.settings(id), true)
  if (!r.pass) throw new Error('the moves of ' + what + ' do not hold from the settings it is baked with:\n  ' + r.findings.map(f => f.text).join('\n  '))
}
// One version: built once for each coat, painted, and packed part by part as the lab's viewer uploads it.
// scale: how many times the asset's usual sheet. -> { n, size, parts, mesh: bytes, coats: { name: { col, srf } } }
function bakeVersion(K, game, id, recipe, version, scale) {
  const def = K.REGISTRY.assets[id], labPack = game('labPack'), labGlass = game('labGlass'), labSheetBytes = game('labSheetBytes'), VSZ = game('VSZ')
  const ask = typeof def.skin === 'object' ? def.skin : { size: def.skin }
  const out = { coats: {} }
  for (const coat of Object.keys(version.coats)) {
    const built = K.buildAsset(id, settingsOf(recipe, version, coat)), size = (ask[built.values.detail] || ask.size) * scale, painted = K.paintAsset(def, built, { size })
    // the parts that are not glass first, then those that are; each in the asset's own order
    const each = painted.shape.parts().map(name => { const s = painted.shape.only(name); return { name, glass: labGlass(s) ? 1 : 0, d: new Float32Array(labPack(s, true)) } })
    const order = each.filter(p => !p.glass).concat(each.filter(p => p.glass)), parts = []
    let n = 0
    for (const p of order) { parts.push([p.name, n, p.d.length / VSZ, p.glass]); n += p.d.length / VSZ }
    const all = new Float32Array(n * VSZ)
    order.forEach((p, i) => all.set(p.d, parts[i][1] * VSZ))
    const mesh = Buffer.from(all.buffer), surface = painted.skin.surface
    if (!out.mesh) Object.assign(out, { n, size, parts, mesh })
    else if (!mesh.equals(out.mesh)) throw new Error('the coat "' + coat + '" changes the mesh of ' + id + ': a coat may change the paint only')
    out.coats[coat] = { col: Buffer.from(labSheetBytes(painted.skin)), srf: Buffer.from(surface.buffer, surface.byteOffset, surface.byteLength) }
  }
  return out
}

// The files of a bake as text. only: the versions to write (all of them without it); the tables always cover all.
// -> { stamp, files: { name: text }, versions: { name: { triangles, size, coats, bytes } }, read: seconds the
//      game's own reader took to unpack everything written }
function bake(K, id, { sheet, only } = {}) {
  const recipe = RECIPES[id], def = K.REGISTRY.assets[id]
  if (!recipe) throw new Error('the game plugin has no recipe to bake ' + id + ' (has: ' + Object.keys(RECIPES).join(', ') + ')')
  const ask = typeof def.skin === 'object' ? def.skin : { size: def.skin }, full = sheet || ask.size
  if (!(full >= 256 && full <= 8192 && Number.isInteger(Math.log2(full)))) throw new Error('--sheet takes a power of two from 256 to 8192, not ' + sheet)
  for (const v of only || []) if (!recipe.versions[v]) throw new Error(id + ' has no version "' + v + '" to bake (has: ' + Object.keys(recipe.versions).join(', ') + ')')
  const game = gameScope(K), bakedBytes = game('bakedBytes'), stamp = stampOf(id, full), N = recipe.name
  const files = {}, versions = {}, tables = []
  let reading = 0
  // packed, and read back by the game's own reader: it must return the bytes that went in
  const entry = (what, bytes) => {
    const e = packed(bytes), t0 = Date.now(), back = bakedBytes(e, bytes.length)
    reading += Date.now() - t0
    if (!Buffer.from(back.buffer, back.byteOffset, back.length).equals(bytes)) throw new Error("the game's bakedBytes() does not read back " + what)
    return "{f:" + e.f + ",d:'" + e.d + "'}"
  }
  for (const [v, version] of Object.entries(recipe.versions)) {
    const file = id + '-' + v + '.js', name = N + '_' + v.toUpperCase(), set = settingsOf(recipe, version), built = K.buildAsset(id, set), t = tablesOf(K, def, built, built.shape.parts())
    if (def.moves) provenMoves(K, id, def, set, id + "'s " + v + ' version')
    tables.push(' ' + v + ':{file:' + written(file) + ',name:' + written(name) + ',triangles:' + built.shape.tris.length + ',coats:' + written(Object.keys(version.coats)) + ',\n'
      + '  built:' + written(t.built) + ',\n'
      + '  hooks:[\n' + t.hooks.map(h => '   ' + written(h)).join(',\n') + '],\n'
      + '  moves:[\n' + t.moves.map(m => '   ' + written(m)).join(',\n') + ']}')
    if (only && !only.includes(v)) continue
    const b = bakeVersion(K, game, id, recipe, version, full / ask.size)
    files[file] = '// ' + id + ', the ' + v + ' version, as data for the game. Generated by  node lab.js bake ' + id + '  in the asset lab: DO NOT EDIT.\n'
      + '// mesh: n vertices in the game\'s own layout (VSZ floats each), no index: bakedBytes(' + name + '.mesh, n*VSZ*4).\n'
      + '// parts: [name, first vertex, vertices, 1 if it is all glass], in the order they lie in the mesh.\n'
      + '// coats: for each paint its colours (col) and its surface sheet (srf), size x size points of four bytes.\n'
      + 'const ' + name + "={stamp:'" + stamp + "',size:" + b.size + ',n:' + b.n + ',\n'
      + ' parts:[' + b.parts.map(written).join(',') + '],\n'
      + ' mesh:' + entry(v + "'s mesh", b.mesh) + ',\n'
      + ' coats:{' + Object.entries(b.coats).map(([c, s]) => '\n  ' + c + ':{col:' + entry(v + ' ' + c + ' colours', s.col) + ',\n   srf:' + entry(v + ' ' + c + ' surface', s.srf) + '}').join(',') + '}};\n'
    versions[v] = { triangles: b.n / 3, size: b.size, coats: Object.keys(b.coats).length, bytes: files[file].length }
  }
  files[id + '.js'] = '// ' + id + ': the tables for the game. Generated by  node lab.js bake ' + id + '  in the asset lab: DO NOT EDIT.\n'
    + '// Metres, y up, +z toward the nose, +x to starboard, in the asset\'s own frame with the settings in `built`.\n'
    + '// hooks: where the game hangs things. A hook `on` or `in` a part goes with that part when it turns.\n'
    + '// moves: how the game turns a part. degrees = per x (value - from), right-handed about the line through `pivot`\n'
    + '//   along `axis`; a move with `after` is carried by that move: turn by its own first, then by the other.\n'
    + 'const ' + N + "={stamp:'" + stamp + "',sheet:" + full + ',\n'
    + Object.entries(rounded(recipe.tables ? recipe.tables(def) : {})).map(([k, x]) => ' ' + k + ':' + written(x) + ',\n').join('')
    + tables.join(',\n') + '};\n'
  return { stamp, files, versions, read: reading / 1000 }
}

// where a bake goes unless told: out/bake/<asset>, or out/bake/<asset>-<sheet> for sheets of another size
const folderOf = (K, id, a) => {
  const ask = K.REGISTRY.assets[id].skin, usual = typeof ask === 'object' ? ask.size : ask
  return a.out ? path.resolve(a.out) : path.join(ROOT, 'out', 'bake', a.sheet && +a.sheet !== usual ? id + '-' + a.sheet : id)
}
const named = (id, a) => ({ sheet: a.sheet ? +a.sheet : undefined, only: typeof a.only === 'string' ? a.only.split(',') : undefined })
// the baked files a call would write, and whether each is there with this stamp
function upToDate(K, id, a) {
  if (!RECIPES[id]) throw new Error('the game plugin has no recipe to bake ' + id + ' (has: ' + Object.keys(RECIPES).join(', ') + ')')
  const o = named(id, a), ask = K.REGISTRY.assets[id].skin, stamp = stampOf(id, o.sheet || (typeof ask === 'object' ? ask.size : ask)), dir = folderOf(K, id, a)
  const files = [id + '.js'].concat((o.only || Object.keys(RECIPES[id].versions)).map(v => id + '-' + v + '.js'))
  return files.every(f => { const p = path.join(dir, f); if (!fs.existsSync(p)) return false; const fd = fs.openSync(p, 'r'), head = Buffer.alloc(2048); fs.readSync(fd, head, 0, 2048, 0); fs.closeSync(fd); return head.toString('utf8').includes("stamp:'" + stamp + "'") })
}
// node lab.js bake <asset> [--sheet n] [--only version,...] [--out folder] [--check]
function command(a, K) {
  const id = a._[0]
  if (!id || !K.REGISTRY.assets[id]) throw new Error('which asset? (can bake: ' + Object.keys(RECIPES).join(', ') + ')')
  const dir = folderOf(K, id, a), shown = path.relative(ROOT, dir).startsWith('..') ? dir : path.relative(ROOT, dir)
  if (a.check) { const same = upToDate(K, id, a); console.log('bake ' + id + ': ' + shown + (same ? ' is up to date' : ' is out of date: run  node lab.js bake ' + id)); return same ? 0 : 1 }
  // never into the game: its developer takes the files from here
  if (!path.relative(plugin.gameDir(), dir).startsWith('..')) throw new Error('the lab does not write into the game (' + dir + '): bake to a folder outside it')
  const t0 = Date.now(), r = bake(K, id, named(id, a)), MB = n => (n / 1e6).toFixed(n < 1e6 ? 2 : 1) + ' MB'
  fs.mkdirSync(dir, { recursive: true })
  for (const [f, text] of Object.entries(r.files)) fs.writeFileSync(path.join(dir, f), text)
  console.log('bake ' + id + ': ' + shown + '  ' + Object.entries(r.versions).map(([v, x]) => v + ' ' + x.triangles + ' triangles, ' + x.size + ' sheet' + (x.coats > 1 ? ' x ' + x.coats + ' coats' : '') + ', ' + MB(x.bytes)).join('; ')
    + '; tables ' + MB(r.files[id + '.js'].length) + '  (stamp ' + r.stamp + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s, of which the game\'s reader ' + r.read.toFixed(1) + ' s)')
  return 0
}
module.exports = { RECIPES, GAME_FILES, gameScope, packed, stampOf, bake, upToDate, command }
