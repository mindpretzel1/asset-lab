// Builds the lab's page (asset-lab.html, not committed): one offline HTML file holding the game's renderer (read from the game's checkout, never
// copied into this repo's sources), the lab's scope, every asset's source and references, the viewer and the page.
// The command line renders through this same page in headless Chromium, so both views are one renderer.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('./quiet')
const { ROOT, read, scopeSource, assetFolders } = require('./scope')
const plugin = require('./files').plugin()
const PAGE = 'asset-lab.html'
const git = (...args) => execFileSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })

// the game's files the plugin asks for, in the game's own order, each with its seam
function gameScripts() {
  const dir = path.join(plugin.gameDir(), 'src')
  if (!plugin.hasGame()) throw new Error('no game checkout at ' + plugin.gameDir() + ': clone mindpretzel1/ball-turret-test beside this repo, or set FORTY_BELOW_DIR')
  return plugin.gameFiles().map(f => {
    const seam = plugin.seams[f] ? '<script>\n// ' + plugin.dir + '/' + plugin.seams[f] + '\n' + read(plugin.dir + '/' + plugin.seams[f]) + '</script>\n' : ''
    return seam + "<script>\n'use strict';\n// game: src/" + f + '\n' + fs.readFileSync(path.join(dir, f), 'utf8') + '\n</script>\n'
  }).join('')
}
// an asset's version before the latest change to it: HEAD's if its folder has uncommitted changes, otherwise the
// commit before the last one that touched it. null if it has no earlier version.
function previousVersion(dir) {
  try {
    const dirty = git('status', '--porcelain', '--', dir).trim() !== ''
    const commits = git('log', '--format=%H %cs', '-n', '2', '--', dir).trim().split('\n').filter(Boolean)
    const pick = dirty ? commits[0] : commits[1]
    if (!pick) return null
    const [commit, date] = pick.split(' '), files = {}
    for (const f of git('ls-tree', '-r', '--name-only', commit, '--', dir).trim().split('\n').filter(f => f.endsWith('.js')))
      files[f] = git('show', commit + ':' + f)
    const order = Object.keys(files).sort((a, b) => (b.endsWith('/asset.js') - a.endsWith('/asset.js')) || (a.includes('/reference/') - b.includes('/reference/')) || a.localeCompare(b))
    return { commit, date, files: Object.fromEntries(order.map(f => [f, files[f]])) }
  } catch (e) { return null }
}
const mime = f => /\.png$/i.test(f) ? 'image/png' : 'image/jpeg'
function labData() {
  const assets = assetFolders(), sources = {}, images = {}, previous = {}
  for (const a of assets) {
    for (const f of a.files) sources[f] = read(f)
    for (const f of a.images) images[f] = 'data:' + mime(f) + ';base64,' + fs.readFileSync(path.join(ROOT, f)).toString('base64')
    const old = previousVersion(a.dir); if (old) previous[a.id] = old
  }
  // the lab's own commit: a review says which version of the asset it was made on
  let lab = 'unknown'; try { lab = git('rev-parse', '--short', 'HEAD').trim() + (git('status', '--porcelain').trim() ? ' with uncommitted changes' : '') } catch (e) { /* not a checkout */ }
  return { lab: { commit: lab }, game: { commit: plugin.gameCommit(), files: plugin.gameFiles().length }, assets: assets.map(a => ({ id: a.id, dir: a.dir, files: a.files, images: a.images })), sources, images, previous }
}
const optional = f => fs.existsSync(path.join(ROOT, f)) ? read(f) : ''
// Where each file's first line is in the page: [[line of the page, file], ...] in order. The page's own start
// (core/browser/start.js) reads it to say in which file an error was. Every script begins with a line naming its
// file, and the lab's scope names each file it joins.
function fileLines(html) {
  const lines = html.split('\n').map(l => l.replace(/\r$/, '')), map = []
  for (let i = 1; i < lines.length; i++) {
    const m = /^\/\/ (---- )?((?:game: )?[\w./-]+\.js)$/.exec(lines[i])
    if (m && (m[1] || lines[i - 1] === '<script>' || lines[i - 1] === "'use strict';")) map.push([i + 2, m[2]])
  }
  return map
}
// the whole page as text
function build() {
  const info = labData(), data = JSON.stringify(info).replace(/</g, '\\u003c')
  const script = f => '<script>\n// ' + f + '\n' + read(f) + '</script>\n'
  // first the watcher that says so when the page does not start, then the page's line to the app's server, which
  // says "this window is here" before the long work starts
  const scripts = script('core/browser/start.js') + script('core/browser/app.js') + gameScripts()
    + plugin.page.map(script).join('')
    + '<script>\n// the lab\'s own scope: the files of core/load-order.txt\nconst LAB = (function () {\n' + scopeSource() + '})()\n</script>\n'
    + '<script type="application/json" id="lab-data">' + data + '</script>\n'
    + ['core/viewer/pool.js', 'core/viewer/view.js', 'core/review/review.js', 'core/browser/ui.js', 'core/browser/panels.js', 'core/browser/review.js', 'core/browser/gizmos.js'].map(f => optional(f) && script(f)).join('')
    + '<!--ABOUT-->\n'
  const html = read('core/browser/page.html').replace('/*STYLE*/', () => optional('core/browser/ui.css'))
    .replace('<!--BODY-->', () => optional('core/browser/body.html').replace('<!--STAGE-->', () => read(plugin.dir + '/' + plugin.stage)) || read(plugin.dir + '/' + plugin.stage))
    .replace('<!--SCRIPTS-->', () => scripts)
  // one line for one line: nothing above it moves
  const about = { lab: info.lab.commit, game: info.game.commit, files: fileLines(html) }
  return html.replace('<!--ABOUT-->', () => '<script type="application/json" id="lab-about">' + JSON.stringify(about).replace(/</g, '\\u003c') + '</script>')
}
// a fingerprint of everything a picture of one asset depends on, for skipping renders that would come out the same
function fingerprint(extra) {
  const h = crypto.createHash('sha1')
  h.update(scopeSource()); h.update(plugin.gameStamp())
  for (const f of [...plugin.page, ...Object.values(plugin.seams).map(s => plugin.dir + '/' + s), 'core/viewer/view.js']) h.update(read(f))
  h.update(JSON.stringify(extra))
  return h.digest('hex').slice(0, 16)
}
module.exports = { PAGE, build, fingerprint, previousVersion, labData }
