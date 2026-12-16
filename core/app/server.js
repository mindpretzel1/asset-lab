// The app's server: a little plain Node that gives the built page to one window on this computer, runs the lab's own
// commands when a button asks, and keeps reviews as files. It listens on this computer only (127.0.0.1) and stops
// when its window is closed.
//
// What it will and will not do:
//  - It runs only the commands in COMMANDS below, each built from checked parts, and never through a shell.
//  - It writes only under the data folder (reviews, where the person left off, its log, the last page that
//    started) and out/ (pictures).
//  - It never commits or pushes. The one thing it asks git to change is a fast-forward of each checkout at start.
//  - A request must come from its own page: the right address (Host), and for anything but a picture or the
//    status, the token the page was given when it was served.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn, execFile } = require('child_process')
const { ROOT, assetFolders } = require('../cli/scope'), files = require('../cli/files')

const PORT = 4517                                  // the app's usual port: the same every time, so that the window's own storage is found again
const LINGER = 10000                               // ms the server waits for a window to come back (a reload, a laptop waking) before it stops
const IDLE = 5 * 60000                             // ms it waits for a first window
const LIMIT = 2 << 20                              // bytes of request it will read
const LOG = 'app.log'                              // the log's name in the data folder: what a person is asked to send when something fails
const WORKED = 'last-page-that-worked'             // the last page that started, kept in the data folder: .html, and .json saying what it was

// The data folder: beside the checkouts, in neither. ASSET_LAB_DATA names another.
const dataDir = (root = ROOT) => path.resolve(process.env.ASSET_LAB_DATA || path.join(root, '..', 'asset-lab-data'))
const inside = (dir, file) => { const r = path.relative(dir, file); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)) }

// ---- the commands a button may run: name -> the arguments for lab.js. Each part is checked before it is used. ----
const LINK = /^#[\w%=&.,:;!~*'()+-]{0,2000}$/
function checked(r, o) {
  const have = o.assets()
  const asset = id => { if (typeof id !== 'string' || !have.includes(id)) throw new Error('no such asset: ' + String(id).slice(0, 40)); return id }
  const other = id => { if (typeof id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(id)) throw new Error('not a name to compare with'); return id }
  const link = t => { if (typeof t !== 'string' || !LINK.test(t)) throw new Error('not a lab link'); return t }
  return { asset, other, link }
}
const COMMANDS = {
  // the labelled contact sheet; with a link, of the asset as that link has it set and lit
  sheet: (r, c) => r.link ? ['render', '--link', c.link(r.link)] : ['render', c.asset(r.asset)],
  check: (r, c) => ['check', c.asset(r.asset)],
  compare: (r, c) => ['compare', c.asset(r.asset)].concat(r.with ? ['--with', c.other(r.with)] : []),
  overlay: (r, c) => ['overlay', c.asset(r.asset)],
}

// ---- git, read only but for one fast-forward ----
const git = (dir, args, ms = 5000) => new Promise(done => execFile('git', ['-C', dir, ...args], { timeout: ms, windowsHide: true, env: Object.assign({}, process.env, { GIT_TERMINAL_PROMPT: '0' }) },
  (err, out, errOut) => done({ ok: !err, out: String(out).trim(), why: String(errOut || (err && err.message) || '').trim().split('\n')[0] })))
// which commit a checkout is at: { commit, date } or null
async function versionOf(dir) {
  const r = await git(dir, ['log', '-1', '--format=%H %cs'])
  return r.ok && r.out ? { commit: r.out.split(' ')[0], date: r.out.split(' ')[1] } : null
}
// Bring a checkout up to the latest main, fast-forward only. -> 'updated', 'current', or why not:
// 'not updated: ...' (no network, or the checkout has changes of its own), 'left as it is (on <branch>)' for a
// checkout that is on another branch, which is somebody's work, or 'missing'.
async function pull(dir, ms = 30000) {
  const branch = await git(dir, ['rev-parse', '--abbrev-ref', 'HEAD'])
  if (!branch.ok) return 'missing'
  if (branch.out !== 'main') return 'left as it is (on ' + branch.out + ')'
  const before = await git(dir, ['rev-parse', 'HEAD']), got = await git(dir, ['pull', '--ff-only', '--quiet', 'origin', 'main'], ms)
  if (!got.ok) return 'not updated: ' + (got.why || 'no answer')
  return (await git(dir, ['rev-parse', 'HEAD'])).out === before.out ? 'current' : 'updated'
}

/* Start the server. o: { port (0: any free one), data, token, pull: fast-forward both checkouts first,
     build: () => the page as text (the lab's own build by default), lab: the script a command runs (lab.js),
     linger, idle: ms, log: line => {}, restart: () => {} called when the lab's own code was updated }
   -> { port, url, token, status, stop(why), stopped: a promise } once it is listening. */
async function startServer(o = {}) {
  const root = ROOT, plugin = files.plugin(), data = path.resolve(o.data || dataDir()), log = o.log || (() => {})
  for (const repo of [root, plugin.gameDir()]) if (inside(repo, data)) throw new Error('the data folder must be outside both checkouts: ' + data)
  const reviews = path.join(data, 'reviews')
  fs.mkdirSync(reviews, { recursive: true })
  const token = o.token || crypto.randomBytes(18).toString('hex'), outDir = path.join(root, 'out')
  // step: starting, updating, building, ready or failed. windows: how many have this server's page open
  const status = { app: 'asset-lab', root, step: 'starting', note: '', error: '', updated: {}, versions: {}, reviews, log: path.join(data, LOG), windows: 0 }
  // html: the page being served. fresh: it is this start's own build, so if it starts it becomes the last that worked
  let html = null, port = 0, fresh = false
  const worked = path.join(data, WORKED + '.html'), workedAs = path.join(data, WORKED + '.json')
  const short = v => ((v || {}).commit || '?').slice(0, 7)

  // ---- getting ready: the latest of both checkouts, then the page ----
  async function prepare() {
    const dirs = { lab: root, game: plugin.gameDir() }
    if (o.pull) {
      status.step = 'updating'
      for (const [name, dir] of Object.entries(dirs)) { status.updated[name] = await pull(dir); log('update ' + name + ': ' + status.updated[name]) }
      // the lab's own code is new: the rest is for a fresh process to do
      if (status.updated.lab === 'updated' && o.restart) { log('the lab was updated: starting again'); return o.restart() }
      if (Object.values(status.updated).some(u => /^not updated/.test(u))) status.note = 'Could not get the latest version, so this is the one already on this computer.'
    }
    status.step = 'building'
    await new Promise(r => setTimeout(r, 20))        // let the window hear that before the build keeps this process busy
    const kept = path.join(root, require('../cli/build').PAGE)
    try { html = await (o.build || require('../cli/build').build)(); fresh = true; if (!o.build) fs.writeFileSync(kept, html) }
    catch (e) {
      log('build failed: ' + e.message)
      // a build that fails leaves the last page that started, or else the last one that was built
      const was = lastWorked(), old = was ? worked : !o.build && fs.existsSync(kept) ? kept : null
      if (!old) { status.step = 'failed'; status.error = e.message; return }
      html = fs.readFileSync(old, 'utf8')
      status.note = 'The newest version could not be put together, so this is ' + (was ? 'the last one that worked, from ' + was.when : 'the one before it') + '. What failed is in ' + LOG + '.'
    }
    for (const [name, dir] of Object.entries(dirs)) status.versions[name] = await versionOf(dir)
    status.step = 'ready'
    log('ready: lab ' + short(status.versions.lab) + ', game ' + short(status.versions.game))
  }

  // ---- the page says how its start went (core/browser/start.js) ----
  const WHEN = { day: 'numeric', month: 'long', year: 'numeric' }
  // what the last page that started was: { when, lab, game }, or null if none is kept
  function lastWorked() { const w = readJSON(workedAs); return w && fs.existsSync(worked) ? w : null }
  // The first picture was drawn. This start's own build is kept as the last page that worked, for a day when the
  // newest one does not start.
  function started() {
    if (!fresh) return { kept: false }
    fresh = false
    writeFile(worked, html); writeFile(workedAs, JSON.stringify({ when: new Date().toLocaleDateString('en-GB', WHEN), lab: short(status.versions.lab), game: short(status.versions.game) }, null, 1))
    log('the page started: kept as the last page that worked')
    return { kept: true }
  }
  // The page did not start, or after its start something went wrong that nobody saw: a line in the log. -> where the
  // log is, and what the last page that started was
  function failedToStart(r) {
    const text = String(r.text || '').slice(0, 4000).split(/\r?\n/).map(l => l.trim()).filter(Boolean).join(' | ')
    log((r.started ? 'error in the page: ' : 'THE PAGE DID NOT START. ') + text)
    return { folder: data, log: status.log, worked: lastWorked() }
  }

  // ---- commands ----
  const jobs = new Map()
  let running = null, count = 0
  function run(request) {
    const make = COMMANDS[request.command]
    if (!make) throw new Error('no such command: ' + String(request.command).slice(0, 40))
    const args = make(request, checked(request, { assets: () => assetFolders().map(a => a.id) }))
    if (running) throw Object.assign(new Error('still busy with ' + running.command), { code: 409 })
    const job = { id: String(++count), command: request.command, asset: request.asset || null, started: Date.now(), done: false, code: null, output: '', files: [] }
    const child = spawn(process.execPath, [o.lab || path.join(root, 'lab.js'), ...args], { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
    const hear = chunk => { if (job.output.length < 200000) job.output += chunk }
    child.stdout.on('data', hear); child.stderr.on('data', hear)
    const end = code => {
      if (job.done) return
      Object.assign(job, { done: true, code, seconds: (Date.now() - job.started) / 1000 }); running = null
      // the pictures it says it wrote, if they are there
      for (const m of job.output.matchAll(/\bout\/[\w./ -]+?\.png\b/g)) {
        const file = path.join(root, m[0])
        if (inside(outDir, file) && fs.existsSync(file) && !job.files.some(f => f.name === m[0])) job.files.push({ name: m[0], url: '/' + m[0].split('/').map(encodeURIComponent).join('/') + '?t=' + Math.round(fs.statSync(file).mtimeMs) })
      }
      log('ran ' + args.join(' ') + ': code ' + code + ', ' + job.seconds.toFixed(1) + ' s')
    }
    child.on('error', e => { hear('could not start: ' + e.message); end(1) }); child.on('close', code => end(code === null ? 1 : code))
    job.stop = () => child.kill()
    jobs.set(job.id, job); running = job
    for (const id of jobs.keys()) if (jobs.size > 20) jobs.delete(id)      // the last twenty are kept
    return job
  }
  const told = j => ({ id: j.id, command: j.command, asset: j.asset, done: j.done, code: j.code, seconds: j.done ? j.seconds : (Date.now() - j.started) / 1000, output: j.output, files: j.files })

  // ---- reviews and where the person left off: plain files in the data folder ----
  const safeName = id => { if (!/^[a-z0-9-]{1,60}$/.test(String(id))) throw new Error('not an asset name'); return id }
  const readJSON = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) { return null } }
  // written beside itself first, then moved into place: a file is never left half written
  const writeFile = (file, text) => { const tmp = file + '.part'; fs.writeFileSync(tmp, text); fs.renameSync(tmp, file) }
  const two = n => String(n).padStart(2, '0')
  const stamp = (d = new Date()) => d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '-' + two(d.getHours()) + two(d.getMinutes())
  function reviewOf(id) {
    const saved = fs.readdirSync(reviews).filter(f => f.startsWith(id + '-') && f.endsWith('.txt')).sort().reverse()
    return { draft: readJSON(path.join(reviews, id + '.draft.json')), saved: saved.map(f => ({ name: f, file: path.join(reviews, f) })) }
  }
  // every asset that has a review begun: { id: its draft }
  const allReviews = () => Object.fromEntries(fs.readdirSync(reviews).filter(f => f.endsWith('.draft.json')).map(f => [f.slice(0, -11), readJSON(path.join(reviews, f))]).filter(([, d]) => d))
  // the review as text, in a dated file
  function keepReview(id, text) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('an empty review')
    const name = id + '-' + stamp() + '.txt', file = path.join(reviews, name)
    writeFile(file, text.replace(/\r?\n/g, '\r\n'))      // Notepad's line ends: the file is for a person on Windows
    log('review kept: ' + name)
    return { name, file }
  }
  // show the reviews folder in the computer's own file manager
  function showReviews() {
    const [cmd, args] = process.platform === 'win32' ? ['explorer.exe', [reviews]] : process.platform === 'darwin' ? ['open', [reviews]] : ['xdg-open', [reviews]]
    try { spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref() } catch (e) { /* no file manager: the path is shown in the app */ }
    return { folder: reviews }
  }

  // ---- windows: each holds one connection open, and the server stops a little after the last one goes ----
  const windows = new Set()
  let seen = false, parting = null, over = null
  const stopped = new Promise(r => { over = r })
  const first = setTimeout(() => { if (!seen) stop('no window opened') }, o.idle || IDLE)
  function stop(why) {
    if (!server.listening) return
    log('stopping: ' + why)
    clearTimeout(first); clearTimeout(parting); clearInterval(beat)
    if (running) running.stop()
    for (const w of windows) w.end()
    server.close(() => over(why)); server.closeAllConnections()
  }
  function alive(req, res) {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' })
    res.write('retry: 1000\n\n')
    windows.add(res); seen = true; clearTimeout(parting); status.windows = windows.size
    req.on('close', () => { windows.delete(res); status.windows = windows.size; if (!windows.size) parting = setTimeout(() => stop('the window was closed'), o.linger === undefined ? LINGER : o.linger) })
  }
  const beat = setInterval(() => { for (const w of windows) w.write(': still here\n\n') }, 20000)

  // ---- answering ----
  const TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8' }
  const send = (res, code, body, type = 'application/json; charset=utf-8') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(body) }
  const json = (res, value, code = 200) => send(res, code, JSON.stringify(value))
  const refuse = (res, code, why) => json(res, { error: why }, code)
  const body = req => new Promise((yes, no) => {
    let text = '', size = 0
    req.on('data', c => { size += c.length; if (size > LIMIT) { no(Object.assign(new Error('too much'), { code: 413 })); req.destroy() } else text += c })
    req.on('end', () => { try { yes(text ? JSON.parse(text) : {}) } catch (e) { no(Object.assign(new Error('not JSON'), { code: 400 })) } })
    req.on('error', no)
  })
  const loading = () => fs.readFileSync(path.join(__dirname, 'loading.html'), 'utf8')
  // the page is told who serves it: its token, with which it may ask for more, and anything the person should know
  // about this version (more: { note }, and older: true for the last page that worked, served in place of the newest)
  // It goes on the line <head> is on: a line more, and the page's own table of where each file begins would be out by one.
  const withToken = (page, more) => page.replace('<head>', () => '<head><script>window.LAB_APP = ' + JSON.stringify(Object.assign({ token }, more)).replace(/</g, '\\u003c') + '</script>')
  // the last page that worked, when the newest did not start and the person asked for it
  function olderPage() {
    const was = lastWorked()
    if (!was) return null
    log('opened the last page that worked (' + was.when + ': lab ' + was.lab + ', game ' + was.game + ')')
    return withToken(fs.readFileSync(worked, 'utf8'), { older: true, note: 'This is the version from ' + was.when + ', the last one that worked. The newest one did not start: what failed is in ' + LOG + '.' })
  }

  async function answer(req, res) {
    const here = ['127.0.0.1:' + port, 'localhost:' + port], url = new URL(req.url, 'http://' + here[0]), at = url.pathname
    // only this computer's own window: another site that names this address in its own (a trick of DNS) is turned away
    if (!here.includes(req.headers.host)) return refuse(res, 403, 'not this address')
    if (req.headers.origin && !here.map(h => 'http://' + h).includes(req.headers.origin)) return refuse(res, 403, 'not from the app')
    const get = req.method === 'GET', mine = req.headers['x-lab-token'] === token || url.searchParams.get('t') === token
    if (get && at === '/') {
      const ready = status.step === 'ready', older = ready && url.searchParams.get('worked') ? olderPage() : null
      return send(res, 200, older || withToken(ready ? html : loading(), ready && status.note ? { note: status.note } : {}), 'text/html; charset=utf-8')
    }
    if (get && at === '/api/status') return json(res, status)
    if (get && at === '/icon.png') return send(res, 200, require('./icon').png(64), 'image/png')
    if (get && at.startsWith('/out/')) {
      const file = path.join(root, decodeURIComponent(at)), type = TYPES[path.extname(file).toLowerCase()]
      if (!type || !inside(outDir, file) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return refuse(res, 404, 'no such picture')
      return send(res, 200, fs.readFileSync(file), type)
    }
    // everything else is for the page this server gave out, which has the token
    if (!mine) return refuse(res, 403, 'the app\'s own page only')
    if (get && at === '/api/alive') return alive(req, res)
    if (req.method === 'POST' && at === '/api/started') return json(res, started())
    if (req.method === 'POST' && at === '/api/failed') return json(res, failedToStart(await body(req)))
    if (get && at === '/api/place') return json(res, readJSON(path.join(data, 'place.json')) || {})
    if (req.method === 'PUT' && at === '/api/place') { writeFile(path.join(data, 'place.json'), JSON.stringify(await body(req), null, 1)); return json(res, { kept: true }) }
    if (req.method === 'POST' && at === '/api/run') return json(res, told(run(await body(req))))
    const job = /^\/api\/job\/(\d+)(\/stop)?$/.exec(at)
    if (job) {
      const j = jobs.get(job[1])
      if (!j) return refuse(res, 404, 'no such run')
      if (job[2] && req.method === 'POST') j.stop()
      return json(res, told(j))
    }
    if (get && at === '/api/reviews') return json(res, { folder: reviews, drafts: allReviews() })
    if (req.method === 'POST' && at === '/api/reviews/show') return json(res, showReviews())
    const review = /^\/api\/review\/([^/]+)$/.exec(at)
    if (review) {
      const id = safeName(decodeURIComponent(review[1]))
      if (get) return json(res, reviewOf(id))
      if (req.method === 'PUT') { writeFile(path.join(reviews, id + '.draft.json'), JSON.stringify(await body(req), null, 1)); return json(res, { kept: true }) }
      if (req.method === 'POST') return json(res, keepReview(id, (await body(req)).text))
    }
    refuse(res, 404, 'nothing here')
  }
  const server = http.createServer((req, res) => { answer(req, res).catch(e => { if (!res.headersSent) refuse(res, e.code >= 400 && e.code < 500 ? e.code : 400, e.message); else res.end() }) })
  // the port may still be held for a moment by the server this one takes over from
  await new Promise((yes, no) => {
    let tries = 0
    server.on('error', e => { if (e.code === 'EADDRINUSE' && o.port && ++tries < 40) setTimeout(() => server.listen(o.port, '127.0.0.1'), 250); else no(e) })
    server.listen(o.port === undefined ? PORT : o.port, '127.0.0.1', yes)
  })
  port = server.address().port
  log('listening on 127.0.0.1:' + port + ', data in ' + data)
  const prepared = prepare().catch(e => { status.step = 'failed'; status.error = e.message; log('failed: ' + e.stack) })
  return { port, url: 'http://127.0.0.1:' + port + '/', token, status, data, reviews, stop, stopped, prepared }
}
module.exports = { startServer, pull, versionOf, dataDir, COMMANDS, PORT, LOG }
