// Opens the lab's page in a headless browser for the command line and the tests. One fixed environment: Chromium's
// software renderer (SwiftShader), the same flags the game's own tests use, so a picture is the same on every run.
// With Playwright installed (a session's machine) it drives Playwright's Chromium. Without it (a person's own PC,
// where the app runs these commands) it drives the Edge or Chrome that is there, through cdp.js.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url')
const { ROOT } = require('./scope'), { build } = require('./build'), { findBrowser, SOFTWARE } = require('./browser')
let open = null
// In the page: has it started (true), or failed to (the page's own account of it, from core/browser/start.js)?
// Kept as text because both ways of driving a browser run it there.
const STARTED = "typeof LABSTART !== 'undefined' && (LABSTART.failed ? { failed: LABSTART.failed } : LABSTART.started)"
const didNotStart = f => new Error('the lab page did not start: ' + f.what + (f.where ? ' (' + f.where + ')' : ''))

// file:///... for a path: right on Windows too, and with spaces in it
const address = (file, more = '') => pathToFileURL(file).href + more
// -> { run(fn, ...args): fn(LABVIEW, ...args) in the page, errors, close(); with Playwright also page and browser }.
// Opened once and shared. LAB_BROWSER: the path of a browser to drive without Playwright, even where it is installed.
async function labPage() {
  if (open) return open
  let chromium = null
  if (!process.env.LAB_BROWSER) try { ({ chromium } = require('playwright')) } catch (e) { /* not installed: this computer's own browser, below */ }
  const file = path.join(ROOT, 'out', 'lab.html')
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, build())
  if (!chromium) return (open = await ownBrowser(file))
  const browser = await chromium.launch({ args: SOFTWARE })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 500)) })
  await page.goto(address(file, '?cli=1'))
  try {
    const how = await (await page.waitForFunction(STARTED, null, { timeout: 60000 })).jsonValue()
    if (how.failed) throw didNotStart(how.failed)
  } catch (e) { await browser.close(); throw /did not start/.test(e.message) ? e : new Error('the lab page did not start: ' + (errors.join('; ') || e.message)) }
  open = {
    page, errors, browser, file,
    // run fn(LABVIEW, ...args) in the page
    run: (fn, ...args) => page.evaluate(([src, args]) => (0, eval)('(' + src + ')')(LABVIEW, ...args), [fn.toString(), args]),
    close: async () => { open = null; await browser.close() },
  }
  return open
}
// the same page in the Edge or Chrome this computer has, with no Playwright
async function ownBrowser(file) {
  const exe = findBrowser()
  if (!exe) throw new Error('rendering needs a browser: Edge or Chrome on this computer, or Playwright with Chromium (the build and the geometry checks need none)')
  const page = await require('./cdp').cdpPage(exe, address(file, '?cli=1'), { ready: STARTED })
  if (page.ready.failed) { await page.close(); throw didNotStart(page.ready.failed) }
  return {
    errors: page.errors, file,
    run: (fn, ...args) => page.evaluate('(' + fn.toString() + ')(LABVIEW, ...' + JSON.stringify(args) + ')'),
    close: async () => { open = null; await page.close() },
  }
}
// write a picture the page made (a PNG data URL) to out/<name>.png
function savePNG(name, dataURL) {
  const file = path.join(ROOT, 'out', name + '.png')
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(dataURL.split(',')[1], 'base64'))
  return path.relative(ROOT, file)
}
// the same page as a person opens it, with its controls (no ?cli=1), in the same browser. link: the text after #.
// at: the address the app's server gives it out at, instead of the file. -> { page, errors }. The tests use it;
// it closes with the browser.
async function personPage(link = '', size = { width: 1400, height: 860 }, at = null) {
  const lab = await labPage(), page = await lab.browser.newPage({ viewport: size, deviceScaleFactor: 1 }), errors = []
  page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 500)) })
  await page.goto(at ? at + link : address(lab.file, link))
  await page.waitForFunction(() => typeof LABUI !== 'undefined' && LABUI && LABUI.ready(), null, { timeout: 120000 })
  return { page, errors }
}
const closePage = async () => { if (open) await open.close() }
module.exports = { labPage, personPage, savePNG, closePage }
