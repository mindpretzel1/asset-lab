// Opens the lab's page in headless Chromium for the command line and the tests. One fixed environment: Chromium's
// software renderer (SwiftShader), the same flags the game's own tests use, so a picture is the same on every run.
const fs = require('fs'), path = require('path')
const { ROOT } = require('./scope'), { build } = require('./build')
let open = null

// -> { page, call(name, ...args): run LABVIEW[name] in the page, close() }. Opened once and shared.
async function labPage() {
  if (open) return open
  let chromium
  try { ({ chromium } = require('playwright')) } catch (e) { throw new Error('rendering needs Playwright with Chromium (the build and the geometry checks do not)') }
  const file = path.join(ROOT, 'out', 'lab.html')
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, build())
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 500)) })
  await page.goto('file://' + file + '?cli=1')
  try { await page.waitForFunction(() => typeof LABVIEW !== 'undefined', null, { timeout: 60000 }) }
  catch (e) { await browser.close(); throw new Error('the lab page did not start: ' + (errors.join('; ') || e.message)) }
  open = {
    page, errors, browser, file,
    // run fn(LABVIEW, ...args) in the page
    run: (fn, ...args) => page.evaluate(([src, args]) => (0, eval)('(' + src + ')')(LABVIEW, ...args), [fn.toString(), args]),
    close: async () => { open = null; await browser.close() },
  }
  return open
}
// write a picture the page made (a PNG data URL) to out/<name>.png
function savePNG(name, dataURL) {
  const file = path.join(ROOT, 'out', name + '.png')
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(dataURL.split(',')[1], 'base64'))
  return path.relative(ROOT, file)
}
// the same page as a person opens it, with its controls (no ?cli=1), in the same browser. link: the text after #.
// -> { page, errors }. The tests use it; it closes with the browser.
async function personPage(link = '', size = { width: 1400, height: 860 }) {
  const lab = await labPage(), page = await lab.browser.newPage({ viewport: size, deviceScaleFactor: 1 }), errors = []
  page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 500)) })
  await page.goto('file://' + lab.file + link)
  await page.waitForFunction(() => typeof LABUI !== 'undefined' && LABUI && document.getElementById('busy').hidden && document.getElementById('facts').textContent !== '', null, { timeout: 120000 })
  return { page, errors }
}
const closePage = async () => { if (open) await open.close() }
module.exports = { labPage, personPage, savePNG, closePage }
