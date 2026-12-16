// Runs the tests: node lab.js test [<name> ...]. A test is tests/<name>.test.js exporting async t => { ... }.
// One line per test when it passes; every failed check is printed.
const fs = require('fs'), path = require('path')
const ORDER = ['docs', 'kit', 'checks', 'review', 'plugin', 'bake', 'render', 'assets', 'page', 'live', 'app']

// The game moves on without the lab, and the app fetches the newest game every time it starts. So every run of the
// tests begins by bringing the game's checkout to its latest main (a fast-forward, exactly as the app does) and
// says which commit it tests against. Tests that pass against an older game prove little: that is how the app came
// to open on a black page. So a checkout on main that cannot be brought up to date fails the run. One on a branch
// of its own, or at a commit somebody chose, is somebody's work, and is tested as it is.
//   game: what knows the checkout (the plugin). waits: ms before each further try, for a network that hiccups.
//   -> { ok, line }
async function latestGame(game = require('../core/cli/files').plugin(), waits = [2000, 4000]) {
  if (!game || !game.hasGame()) return { ok: true, line: 'game: no checkout (the tests that need it say so)' }
  const { pull } = require('../core/app/server')
  let how = await pull(game.gameDir())
  for (const ms of waits) { if (!/^not updated/.test(how)) break; await new Promise(r => setTimeout(r, ms)); how = await pull(game.gameDir()) }
  const at = 'game ' + game.gameCommit().slice(0, 7)
  if (how === 'updated' || how === 'current') return { ok: true, line: at + ': the latest main' + (how === 'updated' ? ', just fetched' : '') }
  if (/^left as it is/.test(how)) return { ok: true, line: at + ', ' + how + ': tested as it is, which may not be the latest main' }
  return { ok: false, line: at + ' could not be brought to its latest main (' + how + '). The app fetches the newest game every time it starts, so tests against an older one prove little. To test a checkout as it is, put it on a branch of its own.' }
}

async function run(a) {
  const have = ORDER.filter(n => fs.existsSync(path.join(__dirname, n + '.test.js'))), names = a._.length ? a._ : have
  let failed = 0
  const game = await latestGame()
  console.log((game.ok ? '' : 'FAILED ') + game.line)
  if (!game.ok) failed++
  for (const name of names) {
    if (!have.includes(name)) { console.log('no such test: ' + name + ' (have: ' + have.join(', ') + ')'); failed++; continue }
    const t0 = Date.now(), fails = []
    let n = 0
    const t = {
      ok(what, cond, detail) { n++; if (!cond) fails.push(what + (detail !== undefined ? '  (' + detail + ')' : '')) },
      near(what, got, want, tol) { this.ok(what, Math.abs(got - want) <= tol, 'want ' + want + ' +/- ' + tol + ', got ' + got) },
      throws(what, f) { let threw = false; try { f() } catch (e) { threw = true } this.ok(what, threw, 'did not throw') },
      note(s) { console.log('  ' + s) },
    }
    try { await require(path.join(__dirname, name + '.test.js'))(t) } catch (e) { fails.push('threw: ' + (e && e.stack || e)) }
    for (const f of fails) console.log('  FAIL ' + f)
    console.log((fails.length ? 'FAILED ' : 'passed ') + name + ': ' + (n - Math.min(n, fails.length)) + '/' + n + ' checks, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s')
    failed += fails.length
  }
  // the browser page the picture tests share, if one was opened
  const page = require.cache[require.resolve('../core/cli/page')]
  if (page) await page.exports.closePage()
  return failed ? 1 : 0
}
module.exports = { run, ORDER, latestGame }
