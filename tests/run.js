// Runs the tests: node lab.js test [<name> ...]. A test is tests/<name>.test.js exporting async t => { ... }.
// One line per test when it passes; every failed check is printed.
const fs = require('fs'), path = require('path')
const ORDER = ['docs', 'kit', 'checks', 'review', 'plugin', 'bake', 'render', 'assets', 'page', 'app']

async function run(a) {
  const have = ORDER.filter(n => fs.existsSync(path.join(__dirname, n + '.test.js'))), names = a._.length ? a._ : have
  let failed = 0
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
module.exports = { run, ORDER }
