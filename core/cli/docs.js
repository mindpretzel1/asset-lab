// Keeps the docs honest. Two jobs:
//   1. generated files: written from the code by `node lab.js docs`, and checked to be current by the docs test;
//   2. the docs check: every CLAUDE.md names only things that exist, every folder has notes, every asset has its
//      settings and its reference.
// A fact lives in one place (the code); these files are views of it. Each starts with a "do not edit" line.
const fs = require('fs'), path = require('path')
const { ROOT, read, exists } = require('./files')
const { BANNER } = require('./files')

// ---- generated files: [file, () => text]. Later rounds add a line here and nothing else. ----
function commandsDoc() {
  const { COMMANDS } = require('../../lab.js')
  return BANNER('the COMMANDS table in lab.js') + '# Commands\n\nRun from the repo root. Output is one line when something passes and details only when it fails.\n\n| Command | What it does |\n| --- | --- |\n'
    + Object.entries(COMMANDS).map(([k, c]) => '| `node lab.js ' + k + (c.args ? ' ' + c.args.replace(/\|/g, '\\|') : '') + '` | ' + c.does + ' |').join('\n') + '\n'
}
const GENERATED = [['docs/COMMANDS.md', commandsDoc]]
function generated() { return GENERATED.concat(require('./docs-more').GENERATED) }

// ---- the docs check ----
const SKIP_DIRS = new Set(['.git', 'out', 'node_modules'])
// names the notes may use although git does not hold them: what the lab writes for itself
const NOT_COMMITTED = new Set(['out', 'asset-lab.html'])
function walk(dir, out = []) {
  for (const d of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (!d.isDirectory() || SKIP_DIRS.has(d.name)) continue
    const sub = dir ? dir + '/' + d.name : d.name
    out.push(sub); walk(sub, out)
  }
  return out
}
// an asset folder (and what is under it) is described by its asset.js and its reference, not by a CLAUDE.md
const inAsset = dir => /^library\/[^/]+/.test(dir)
function jsFiles(dir = '', out = []) {
  for (const d of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    if (SKIP_DIRS.has(d.name)) continue
    const f = dir ? dir + '/' + d.name : d.name
    if (d.isDirectory()) jsFiles(f, out); else if (f.endsWith('.js')) out.push(f)
  }
  return out
}
// every name a JS source declares as a function, method or arrow constant
function declared(text) {
  const names = new Set()
  for (const m of text.matchAll(/(?:function\*?\s+|(?:const|let)\s+|\.prototype\.)([A-Za-z_$][\w$]*)|^\s+(?:async\s+|get\s+|static\s+)?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{|([A-Za-z_$][\w$]*)\s*[:=]\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/gm))
    names.add(m[1] || m[2] || m[3])
  return names
}
function gameNames() {
  const plugin = require('../../plugins/forty-below/plugin.js')
  if (!plugin.hasGame()) return null
  const names = new Set(), src = path.join(plugin.gameDir(), 'src')
  const go = dir => { for (const d of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, d.name); if (d.isDirectory()) { if (d.name !== 'records') go(f) } else if (f.endsWith('.js')) for (const n of declared(fs.readFileSync(f, 'utf8'))) names.add(n) } }
  go(src)
  return { names, dir: plugin.gameDir() }
}
/* What a CLAUDE.md may put in backticks and have checked:
     a path (has a slash or a known ending) -> must exist, from the repo root or from the file's own folder
     name() -> must be declared somewhere in this repo's JavaScript
     node lab.js <command> -> must be a command
     game:path and game:name() -> the same, in the game's checkout (skipped, and said so, when it is not there)
   Anything with <placeholders>, wildcards or spaces is prose and left alone. */
function checkDocs() {
  const problems = [], notes = []
  const dirs = walk(''), mine = new Set()
  for (const f of jsFiles()) if (f !== 'asset-lab.html') for (const n of declared(read(f))) mine.add(n)
  const game = exists('plugins/forty-below/plugin.js') ? gameNames() : null
  const { COMMANDS } = require('../../lab.js')
  let skippedGame = 0
  for (const dir of ['', ...dirs]) {
    if (inAsset(dir)) continue
    const file = (dir ? dir + '/' : '') + 'CLAUDE.md'
    if (!exists(file)) { problems.push(file + ' is missing: every folder has notes'); continue }
    for (const m of read(file).matchAll(/`([^`\n]+)`/g)) {
      let t = m[1]
      const cmd = /^node lab\.js (\S+)/.exec(t)
      if (cmd) { if (!COMMANDS[cmd[1]]) problems.push(file + ' names the command `' + cmd[1] + '`, which lab.js does not have'); continue }
      if (/[<>*\s]/.test(t)) continue
      const inGame = t.startsWith('game:'); if (inGame) t = t.slice(5)
      if (inGame && !game) { skippedGame++; continue }
      const fn = /^([A-Za-z_$][\w$.]*)\(\)$/.exec(t)
      if (fn) {
        const name = fn[1].split('.').pop()
        if (!(inGame ? game.names : mine).has(name)) problems.push(file + ' names the function `' + t + '`, which ' + (inGame ? 'the game' : 'this repo') + ' does not declare')
      } else if (t.includes('/') || /\.(js|md|html|txt|json|css|lock)$/.test(t)) {
        const ok = inGame ? fs.existsSync(path.join(game.dir, t)) : exists(t) || exists(path.join(dir, t)) || NOT_COMMITTED.has(t.replace(/\/$/, ''))
        if (!ok) problems.push(file + ' names `' + t + '`, which does not exist' + (inGame ? ' in the game' : ''))
      }
    }
  }
  if (skippedGame) notes.push(skippedGame + ' game names not checked: no game checkout')
  // assets: settings with a note (and a range, for numbers), a status, parts, and a reference with sourced dimensions
  if (exists('library')) {
    const K = require('./scope').loadLab()
    for (const d of fs.readdirSync(path.join(ROOT, 'library'), { withFileTypes: true })) {
      if (!d.isDirectory()) continue
      const id = d.name, a = K.REGISTRY.assets[id], at = 'library/' + id
      if (!a || !a.declared) { problems.push(at + ' has no asset.js that declares asset(\'' + id + '\')'); continue }
      if (!a.about) problems.push(at + ': asset.js has no `about`')
      if (!K.STATUSES.includes(a.status)) problems.push(at + ': status must be one of ' + K.STATUSES.join(', '))
      if (!a.settings || !Object.keys(a.settings).length) problems.push(at + ' has no settings')
      for (const [k, s] of Object.entries(a.settings || {})) {
        if (!s.note) problems.push(at + ': setting ' + k + ' has no note')
        if (typeof s.default === 'number' && !(s.min <= s.default && s.default <= s.max)) problems.push(at + ': setting ' + k + ' needs min and max round its default')
      }
      // finish.js holds the asset's paint (finish()), not a part
      const parts = fs.readdirSync(path.join(ROOT, at)).filter(f => f.endsWith('.js') && f !== 'asset.js' && !(f === 'finish.js' && a.finish)).map(f => f.slice(0, -3))
      // a file is named after a part it declares (a dash for a space); parts that share its measurements may live with it
      for (const p of parts) if (!a.parts[p.replace(/-/g, ' ')] && !a.parts[p]) problems.push(at + '/' + p + '.js does not declare part(\'' + id + '/' + p.replace(/-/g, ' ') + '\')')
      if (!parts.length) problems.push(at + ' has no parts')
      const r = a.reference
      if (!r) { problems.push(at + ' has no reference/reference.js'); continue }
      if (!r.dimensions || !r.dimensions.length) problems.push(at + ': the reference has no dimensions')
      const sources = (r.sources || []).length
      for (const dim of r.dimensions || []) if (!(dim.like || dim.landmark || (dim.source >= 1 && dim.source <= sources))) problems.push(at + ': dimension "' + dim.name + '" has no source')
      for (const ph of r.photos || []) {
        if (!exists(at + '/reference/' + ph.file)) problems.push(at + ': photo ' + ph.file + ' is not in reference/')
        for (const k of ['shows', 'date', 'rights', 'source']) if (!ph[k]) problems.push(at + ': photo ' + ph.file + ' has no ' + k)
      }
      for (const q of r.checklist || []) if (!q.answer) problems.push(at + ': checklist question "' + q.ask + '" is not answered')
    }
  }
  // generated files
  for (const [file, make] of generated()) {
    if (!exists(file)) problems.push(file + ' is missing: run  node lab.js docs')
    else if (read(file) !== make()) problems.push(file + ' is out of date: run  node lab.js docs')
  }
  return { problems, notes }
}

function command(a) {
  if (a.check) { const r = checkDocs(); for (const p of r.problems) console.log('  ' + p); console.log(r.problems.length ? 'docs: ' + r.problems.length + ' problems' : 'docs are in order'); return r.problems.length ? 1 : 0 }
  let n = 0
  for (const [file, make] of generated()) { const text = make(); if (!exists(file) || read(file) !== text) { fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true }); fs.writeFileSync(path.join(ROOT, file), text); n++ } }
  console.log('docs: ' + generated().length + ' generated files, ' + n + ' rewritten')
  return 0
}
module.exports = { command, checkDocs, BANNER, generated }
