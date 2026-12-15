// node lab.js app: the lab as an app on this computer. What the desktop shortcut runs.
//
//   node lab.js app            start the server in the background (or find the one already running) and open its window
//   node lab.js app --serve    be the server, in this terminal, until its window is closed
//   node lab.js app --setup    once, after cloning: fetch the game's checkout and make the shortcuts (setup.js)
//
// The launcher itself lasts a second: it starts the server as a process of its own, with no window, waits until
// it answers, opens the browser window and goes. The server fetches the latest version, builds the page and
// stops when the window is closed. What it did is in app.log in the data folder.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process')
const { ROOT } = require('../cli/scope'), { findBrowser, windowArgs } = require('../cli/browser')
const { startServer, dataDir, PORT } = require('./server')

const wait = ms => new Promise(r => setTimeout(r, ms))
const tooOld = () => +process.versions.node.split('.')[0] < 22 ? 'Asset Lab needs Node 22 or newer; this is ' + process.version + '. Install the current LTS from nodejs.org.' : null
// the log: one dated line for each thing the server did. Started afresh when it has grown long.
function logTo(data) {
  const file = path.join(data, 'app.log')
  fs.mkdirSync(data, { recursive: true })
  try { if (fs.statSync(file).size > 400000) fs.renameSync(file, file + '.old') } catch (e) { /* no log yet */ }
  return line => { try { fs.appendFileSync(file, new Date().toISOString() + '  ' + line + '\n') } catch (e) { /* a log that cannot be written stops nothing */ } }
}
// what answers on a port: the lab's server status, { other: true } for something else, null for nothing
async function statusOf(port) {
  try { const s = await (await fetch('http://127.0.0.1:' + port + '/api/status', { signal: AbortSignal.timeout(1500) })).json(); return s && s.app === 'asset-lab' ? s : { other: true } }
  catch (e) { return e.name === 'TimeoutError' || e instanceof SyntaxError ? { other: true } : null }
}
// the first of ten ports that is this lab's server, or free: { port, running }
async function findPort(from) {
  for (let port = from; port < from + 10; port++) {
    const s = await statusOf(port)
    if (!s) return { port, running: false }
    if (!s.other && path.resolve(s.root) === ROOT) return { port, running: true }
  }
  throw new Error('ports ' + from + ' to ' + (from + 9) + ' are all in use by other programs')
}
// the server as a process of its own: it outlives this one and has no window
function startDetached(port, a, env = process.env) {
  const args = [path.join(ROOT, 'lab.js'), 'app', '--serve', '--port', String(port)].concat(a['no-pull'] ? ['--no-pull'] : [])
  spawn(process.execPath, args, { cwd: ROOT, detached: true, stdio: 'ignore', windowsHide: true, env }).unref()
}
// the window: Edge (or Chrome) in app mode. Without either, the address in whatever opens web pages here.
function openWindow(url, data) {
  const exe = findBrowser()
  if (exe) { spawn(exe, windowArgs(url, path.join(data, 'browser')), { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); return exe }
  const [cmd, args] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]
  spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref()
  return null
}

// be the server until its window is closed
async function serve(a) {
  const data = dataDir(), log = logTo(data), port = a.port === undefined ? PORT : +a.port
  process.on('uncaughtException', e => { log('error: ' + (e.stack || e)); process.exit(1) })
  log('start: node ' + process.version + ', ' + process.platform + ', lab at ' + ROOT)
  let again = false
  // the lab's own code was updated: hand over to a fresh process on the same port, with the same token, so the
  // window that is waiting never notices
  const restart = () => { again = true; server.stop('updated') }
  const server = await startServer({ port, data, log, token: process.env.LAB_APP_TOKEN, pull: !a['no-pull'], restart })
  console.log('Asset Lab is at ' + server.url)
  await server.stopped
  if (again) startDetached(server.port, { 'no-pull': true }, Object.assign({}, process.env, { LAB_APP_TOKEN: server.token }))
  return 0
}

async function command(a) {
  const old = tooOld()
  if (old) { console.log(old); return 1 }
  if (a.setup) return require('./setup').setup(a)
  if (a.serve) return serve(a)
  const data = dataDir(), { port, running } = await findPort(a.port === undefined ? PORT : +a.port), url = 'http://127.0.0.1:' + port + '/'
  if (!running) {
    startDetached(port, a)
    let up = null
    for (let k = 0; k < 80 && !up; k++) { await wait(250); up = await statusOf(port) }
    if (!up) { console.log('Asset Lab did not start. Send this file to Fable: ' + path.join(data, 'app.log')); return 1 }
  }
  if (!a['no-window']) openWindow(url, data)
  console.log('Asset Lab is open at ' + url)
  return 0
}
module.exports = { command, statusOf, findPort, openWindow, logTo }
