// Loads the lab's own scope in Node: the files of core/load-order.txt joined into one function, then every asset
// file run inside it. The built page does the same from the same list (build.js), so both see one kit.
const fs = require('fs'), path = require('path')
const { ROOT, read } = require('./files')

// the scope's files: core/load-order.txt, then what the game plugin adds (its materials and budgets)
function orderedFiles() {
  const plugin = 'plugins/forty-below/plugin.js'
  return read('core/load-order.txt').split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#')).concat(fs.existsSync(path.join(ROOT, plugin)) ? require('../../' + plugin).scope : [])
}
// the names a script declares at the top level (column 0), leaving out private ones
function topNames(text) {
  const names = []
  for (const m of text.matchAll(/^(?:async\s+)?(?:function\*?|const|let|class)\s+([A-Za-z$][\w$]*)/gm)) names.push(m[1])
  return names
}
// the source of one function that runs the files and returns everything they declare
function scopeSource(files = orderedFiles()) {
  const texts = files.map(f => '// ---- ' + f + '\n' + read(f)), names = [...new Set(files.flatMap(f => topNames(read(f))))]
  return "'use strict';\n" + texts.join('\n') + '\nreturn {' + names.join(',') + '};\n'
}
// every asset folder under library/: { id, dir, files: [paths], images: [paths] }
function assetFolders() {
  const lib = path.join(ROOT, 'library')
  if (!fs.existsSync(lib)) return []
  return fs.readdirSync(lib, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => {
    const dir = 'library/' + d.name, js = fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith('.js')).sort()
    const refDir = path.join(ROOT, dir, 'reference'), ref = fs.existsSync(refDir) ? fs.readdirSync(refDir).sort() : []
    return { id: d.name, dir,
      files: [...js.filter(f => f === 'asset.js'), ...js.filter(f => f !== 'asset.js')].map(f => dir + '/' + f).concat(ref.filter(f => f.endsWith('.js')).map(f => dir + '/reference/' + f)),
      images: ref.filter(f => /\.(jpe?g|png)$/i.test(f)).map(f => dir + '/reference/' + f) }
  })
}
let cached = null
// -> the scope, with every asset registered
function loadLab() {
  if (cached) return cached
  const scope = new Function(scopeSource())()
  for (const a of assetFolders()) for (const f of a.files) scope.runSource(scope, read(f), f)
  return (cached = scope)
}
module.exports = { ROOT, read, orderedFiles, topNames, scopeSource, assetFolders, loadLab }
