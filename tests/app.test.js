// The app: the server, the launcher, the setup's pieces and the page behind them. Nothing here needs Windows; what
// can only be tried there is in docs/SETUP.md's checklist.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { execFileSync, spawnSync } = require('../core/cli/quiet')
const { ROOT } = require('../core/cli/scope'), browser = require('../core/cli/browser'), { startServer, pull, PORT } = require('../core/app/server')
const setup = require('../core/app/setup'), icon = require('../core/app/icon'), zlib = require('zlib')

const wait = ms => new Promise(r => setTimeout(r, ms))
module.exports = async t => {
  // a folder with a space in its name, as a person's own folders have
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'asset lab test ')), data = path.join(tmp, 'the data')
  const changed = () => execFileSync('git', ['-C', ROOT, 'status', '--porcelain'], { encoding: 'utf8' })
  const before = changed()

  // ---- no console windows: every program is started hidden, through one module ----
  // (On Windows the server has no console, so each git or node it starts would open a window of its own.)
  const quietFile = 'core/cli/quiet.js', CP = 'child' + '_process'   // spelt in two halves so that this file passes its own check
  const skip = new Set(['.git', 'node_modules', 'out']), reach = []
  const walkAll = d => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const f = d ? d + '/' + e.name : e.name
    if (e.isDirectory()) { if (!skip.has(e.name)) walkAll(f) } else if (/\.(js|cjs|mjs)$/.test(e.name) && f !== quietFile && new RegExp(CP + '|process\\.binding').test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) reach.push(f) } }
  walkAll('')
  const walkAllCount = (text, d = '') => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).reduce((n, e) => { const f = d ? d + '/' + e.name : e.name
    return n + (e.isDirectory() ? (skip.has(e.name) ? 0 : walkAllCount(text, f)) : /\.js$/.test(e.name) && !f.startsWith('tests/') && f !== quietFile ? fs.readFileSync(path.join(ROOT, f), 'utf8').split(text).length - 1 : 0) }, 0)
  t.ok('only one file starts other programs (it starts each one hidden); every other file goes through it', reach.length === 0, reach.join(', ') + ' must use ' + quietFile + ' instead of ' + CP)
  const cp = require(CP), real = {}, got = []
  for (const n of ['execFile', 'execFileSync', 'spawn', 'spawnSync']) { real[n] = cp[n]; cp[n] = (cmd, args, o, done) => { got.push([n, cmd, args, o, typeof done]); return n } }
  delete require.cache[require.resolve('../' + quietFile)]
  try {
    const q = require('../' + quietFile)
    q.execFile('git', ['a'], { timeout: 5 }, () => {}); q.execFile('git', () => {}); q.execFileSync('git', ['a'], { windowsHide: false }); q.execFileSync('git'); q.spawn('node', { cwd: '.' }); q.spawn('node', ['b']); q.spawnSync('node', ['b'], { encoding: 'utf8' }); q.spawnShown('edge', ['c'], { detached: true })
  } finally { for (const n in real) cp[n] = real[n]; delete require.cache[require.resolve('../' + quietFile)] }
  t.ok('  it hides every one, however it is called, and keeps the other options', got.length === 8 && got.slice(0, 7).every(c => c[3].windowsHide === true && Array.isArray(c[2])) && got[0][3].timeout === 5 && got[0][4] === 'function' && got[1][4] === 'function' && got[4][3].cwd === '.' && got[6][3].encoding === 'utf8', JSON.stringify(got))
  t.ok('  but not the app\'s own window or the file manager, which are there to be seen', got[7] && got[7][0] === 'spawn' && got[7][3].windowsHide === false && got[7][3].detached === true)
  const seenBy = ['core/app/launch.js', 'core/app/server.js'].map(f => (fs.readFileSync(path.join(ROOT, f), 'utf8').match(/spawnShown\(/g) || []).length)
  t.ok('  those are the only three shown: the window, the page in another browser, the reviews folder', seenBy.join() === '2,1' && walkAllCount('spawnShown(') === 3, seenBy.join())

  // ---- finding the browser ----
  const win = { 'ProgramFiles(x86)': 'C:\\Program Files (x86)', ProgramFiles: 'C:\\Program Files', LOCALAPPDATA: 'C:\\Users\\Pip Z\\AppData\\Local' }
  const edge86 = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', edgeUser = 'C:\\Users\\Pip Z\\AppData\\Local\\Microsoft\\Edge\\Application\\msedge.exe'
  const find = (there, more) => browser.findBrowser(Object.assign({ env: win, platform: 'win32', exists: f => there.includes(f), registry: () => null }, more))
  t.ok('Edge is found where Windows installs it, though it is not on the PATH', find([edge86]) === edge86 && find([edgeUser]) === edgeUser)
  t.ok('Edge comes before Chrome', find(['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', edgeUser]) === edgeUser)
  t.ok('failing that, where the registry says it is', find(['D:\\Edge\\msedge.exe'], { registry: () => 'D:\\Edge\\msedge.exe' }) === 'D:\\Edge\\msedge.exe')
  t.ok('the registry\'s answer is read from what reg prints', browser.fromRegistry(() => '\r\nHKEY_LOCAL_MACHINE\\SOFTWARE\\...\\msedge.exe\r\n    (Default)    REG_SZ    C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe\r\n\r\n') === edge86)
  t.ok('no browser at all is said, not guessed', find([]) === null)
  t.ok('LAB_BROWSER names one outright', browser.findBrowser({ env: { LAB_BROWSER: '/opt/x/chrome', PATH: '' }, platform: 'linux', exists: f => f === '/opt/x/chrome' }) === '/opt/x/chrome')
  const args = browser.windowArgs('http://127.0.0.1:4517/', 'C:\\Users\\Pip Z\\Asset Lab\\asset-lab-data\\browser')
  t.ok('the window is Edge\'s app mode, with a profile of its own (a path with spaces is one argument)', args[0] === '--app=http://127.0.0.1:4517/' && args[1] === '--user-data-dir=C:\\Users\\Pip Z\\Asset Lab\\asset-lab-data\\browser')

  // ---- the setup's pieces ----
  t.ok('the shortcut command is one line with no double quotes: nothing in a path can break it', !/["\n]/.test(setup.SHORTCUTS) && /CreateShortcut/.test(setup.SHORTCUTS) && /'Desktop', 'Programs'/.test(setup.SHORTCUTS))
  let asked = null
  const made = setup.makeShortcuts('C:\\data\\asset-lab.ico', (cmd, a, o) => { asked = { cmd, a, env: o.env }; return { status: 0, stdout: 'C:\\Users\\Pip Z\\Desktop\\Asset Lab.lnk\r\nC:\\Users\\Pip Z\\Start Menu\\Programs\\Asset Lab.lnk\r\n', stderr: '' } })
  t.ok('PowerShell is asked for one command, not a script file, and is given the paths through the environment', asked.cmd === 'powershell.exe' && asked.a.includes('-Command') && asked.a.includes('Bypass') && !asked.a.some(x => /\.ps1/.test(x))
    && asked.env.LAB_CMD === path.join(ROOT, 'windows', 'asset-lab.cmd') && asked.env.LAB_ICON === 'C:\\data\\asset-lab.ico' && made.length === 2, JSON.stringify(made))
  t.throws('shortcuts that cannot be made are said', () => setup.makeShortcuts('x', () => ({ status: 1, stdout: '', stderr: 'Access denied' })))
  for (const f of ['windows/asset-lab.cmd', 'windows/setup.cmd']) {
    const text = fs.readFileSync(path.join(ROOT, f), 'latin1')
    t.ok(f + ' has Windows line ends, plain letters, and calls Node (no PowerShell script)', !/[^\r]\n/.test(text) && /\r\n/.test(text) && !/[^\x00-\x7f]/.test(text) && /node "%/.test(text) && !/\.ps1/i.test(text))
    t.ok(f + ' quotes every path it builds', !/(?<!")%(~dp0|LAB|USERPROFILE)[^"\r\n]*\\[^"\r\n]*(?!.*")\r\n/.test(text))
  }
  t.ok('.gitattributes keeps the .cmd files byte for byte', /^\*\.cmd -text$/m.test(fs.readFileSync(path.join(ROOT, '.gitattributes'), 'utf8')))
  const ico = icon.ico(), png = icon.png(64)
  t.ok('the icon is drawn by code: an .ico of six sizes, the largest a PNG', ico.readUInt16LE(2) === 1 && ico.readUInt16LE(4) === 6 && ico.subarray(ico.readUInt32LE(6 + 16 * 5 + 12)).subarray(1, 4).toString() === 'PNG')
  const idat = png.indexOf('IDAT'), rows = zlib.inflateSync(png.subarray(idat + 4, idat + 4 + png.readUInt32BE(idat - 4)))
  t.ok('  and the window\'s icon a PNG that reads back whole', png.subarray(1, 4).toString() === 'PNG' && png.readUInt32BE(16) === 64 && rows.length === 64 * (64 * 4 + 1))

  // ---- fetching the latest version: fast-forward only ----
  const g = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const origin = path.join(tmp, 'origin.git'), mine = path.join(tmp, 'my copy'), theirs = path.join(tmp, 'theirs')
  fs.mkdirSync(origin); g(origin, 'init', '--bare', '-b', 'main')
  execFileSync('git', ['clone', '-q', origin, theirs], { stdio: 'ignore' }); g(theirs, 'checkout', '-q', '-b', 'main'); fs.writeFileSync(path.join(theirs, 'a.txt'), 'one'); g(theirs, 'add', '.'); g(theirs, 'commit', '-q', '-m', 'one'); g(theirs, 'push', '-q', 'origin', 'main')
  execFileSync('git', ['clone', '-q', origin, mine], { stdio: 'ignore' })
  t.ok('nothing new: it says so', await pull(mine) === 'current')
  // the tests themselves begin with the same fetch, of the game (tests/run.js)
  const { latestGame } = require('./run'), asGame = { hasGame: () => true, gameDir: () => mine, gameCommit: () => g(mine, 'rev-parse', 'HEAD').trim() }
  let tested = await latestGame(asGame, [])
  t.ok('a test run says which commit of the game it tests, and that it is the latest main', tested.ok && /^game [0-9a-f]{7}: the latest main$/.test(tested.line), tested.line)
  fs.writeFileSync(path.join(theirs, 'a.txt'), 'two'); g(theirs, 'commit', '-q', '-am', 'two'); g(theirs, 'push', '-q', 'origin', 'main')
  tested = await latestGame(asGame, [])
  t.ok('a newer main is fetched', tested.ok && /: the latest main, just fetched$/.test(tested.line) && await pull(mine) === 'current' && fs.readFileSync(path.join(mine, 'a.txt'), 'utf8') === 'two', tested.line)
  fs.writeFileSync(path.join(mine, 'a.txt'), 'mine'); g(mine, 'commit', '-q', '-am', 'mine'); fs.writeFileSync(path.join(theirs, 'a.txt'), 'three'); g(theirs, 'commit', '-q', '-am', 'three'); g(theirs, 'push', '-q', 'origin', 'main')
  const split = await pull(mine)
  t.ok('a checkout with a commit of its own is left alone: fast-forward only', /^not updated/.test(split) && fs.readFileSync(path.join(mine, 'a.txt'), 'utf8') === 'mine', split)
  g(mine, 'reset', '-q', '--hard', 'HEAD~1'); fs.renameSync(origin, origin + '.gone')
  const off = await pull(mine)
  t.ok('with no way to reach it (offline), it says so and changes nothing', /^not updated/.test(off) && fs.readFileSync(path.join(mine, 'a.txt'), 'utf8') === 'two', off)
  tested = await latestGame(asGame, [10])
  t.ok('  a test run that cannot fetch the latest game fails, and says why that matters', !tested.ok && /could not be brought to its latest main \(not updated: .+\)\. The app fetches the newest game every time it starts/.test(tested.line), tested.line)
  g(mine, 'checkout', '-q', '-b', 'work')
  t.ok('a checkout on another branch is somebody\'s work: left as it is', /^left as it is \(on work\)/.test(await pull(mine)))
  tested = await latestGame(asGame, [])
  t.ok('  and a test run tests it as it is, and says so', tested.ok && /left as it is \(on work\): tested as it is, which may not be the latest main$/.test(tested.line), tested.line)
  t.ok('  with no game checkout at all, the run says so and the tests that need it fail by themselves', (await latestGame({ hasGame: () => false })).ok)
  t.ok('a folder that is no checkout is missing', await pull(path.join(tmp, 'nothing here')) === 'missing')

  // ---- the server, with a page and a command of the test's own ----
  const fake = path.join(tmp, 'fake lab.js')
  fs.writeFileSync(fake, "const fs = require('fs'), a = process.argv.slice(2)\nfs.mkdirSync('out/app-test', { recursive: true }); fs.writeFileSync('out/app-test/picture.png', 'png'); fs.writeFileSync('out/app-test/picture.key', 'key')\nsetTimeout(() => { console.log('ran ' + a.join(' ')); console.log('out/app-test/picture.png'); process.exit(a.includes('wooden-crate') ? 3 : 0) }, 250)\n")
  const log = []
  const s = await startServer({ port: 0, data, build: () => '<html><head></head><body>the page</body></html>', lab: fake, linger: 300, log: l => log.push(l) })
  await s.prepared
  const ask = async (at, o = {}) => { const r = await fetch(s.url.slice(0, -1) + at, Object.assign({}, o, { headers: Object.assign({}, o.token === false ? {} : { 'X-Lab-Token': s.token }, o.headers), body: o.body ? JSON.stringify(o.body) : undefined })); let value = null; try { value = await r.clone().json() } catch (e) { value = await r.text() } return { code: r.status, value, type: r.headers.get('content-type') } }
  // a request with a Host of its own, which fetch does not let a caller set
  const raw = (at, headers) => new Promise(done => http.get({ host: '127.0.0.1', port: s.port, path: at, headers }, r => { r.resume(); done(r.statusCode) }))
  t.ok('it listens on this computer only', s.url === 'http://127.0.0.1:' + s.port + '/' && PORT === 4517)
  let r = await ask('/api/status', { token: false })
  t.ok('the status says it is ready, and which commits it shows', r.value.app === 'asset-lab' && r.value.step === 'ready' && /^[0-9a-f]{40}$/.test(r.value.versions.lab.commit) && /^[0-9a-f]{40}$/.test(r.value.versions.game.commit), JSON.stringify(r.value))
  r = await ask('/', { token: false })
  t.ok('the page is served with the token it will ask with', r.value.includes('the page') && r.value.includes('window.LAB_APP = {"token":"' + s.token + '"}') && /text\/html/.test(r.type))
  t.ok('a request that names another address is turned away (a web site cannot pose as the app)', await raw('/api/status', { Host: 'evil.example:' + s.port }) === 403 && await raw('/api/status', { Host: '127.0.0.1:' + s.port }) === 200)
  t.ok('  and one sent by another site\'s page', (await ask('/api/status', { headers: { Origin: 'https://evil.example' } })).code === 403)
  t.ok('without the token only the page, its icon, the status and pictures are given', (await ask('/api/place', { token: false })).code === 403 && (await ask('/api/reviews', { token: false })).code === 403
    && (await ask('/api/run', { token: false, method: 'POST', body: { command: 'check', asset: 'oil-drum' } })).code === 403 && (await ask('/icon.png', { token: false })).code === 200)

  // commands: only the lab's own, from checked parts
  for (const [what, body] of [['an unknown command', { command: 'status', asset: 'oil-drum' }], ['an unknown asset', { command: 'check', asset: 'oil-drum; rm -rf .' }], ['a flag as an asset', { command: 'check', asset: '--geometry' }],
    ['a link that is not one', { command: 'sheet', link: '#a=oil-drum" --x' }], ['a strange name to compare with', { command: 'compare', asset: 'oil-drum', with: '../x' }]])
    t.ok(what + ' is refused', (r = await ask('/api/run', { method: 'POST', body })).code === 400 && !!r.value.error, JSON.stringify(r))
  r = await ask('/api/run', { method: 'POST', body: { command: 'sheet', asset: 'oil-drum' } })
  const first = r.value
  t.ok('a command starts and says so', r.code === 200 && first.done === false && first.command === 'sheet')
  t.ok('one at a time: a second is told to wait', (await ask('/api/run', { method: 'POST', body: { command: 'check', asset: 'oil-drum' } })).code === 409)
  const finished = async id => { for (let k = 0; k < 100; k++) { const j = (await ask('/api/job/' + id)).value; if (j.done) return j; await wait(50) } return null }
  let job = await finished(first.id)
  t.ok('it ran the lab\'s render, and its picture is listed', job && job.code === 0 && /^ran render oil-drum$/m.test(job.output) && job.files.length === 1 && job.files[0].name === 'out/app-test/picture.png', JSON.stringify(job))
  r = await ask(job.files[0].url, { token: false })
  t.ok('  and served', r.code === 200 && r.type === 'image/png' && r.value === 'png')
  t.ok('nothing else under out/ is, nor anything outside it', (await ask('/out/app-test/picture.key', { token: false })).code === 404 && (await ask('/out/%2e%2e/lab.js', { token: false })).code >= 400 && (await ask('/out/..%2Fpackage.json', { token: false })).code >= 400 && (await ask('/lab.js')).code === 404)
  const link = '#a=oil-drum&l=neutral&cam=120,10,2,0,0,0&s=wear:0.8;paint:oxide%20red'
  job = await finished((await ask('/api/run', { method: 'POST', body: { command: 'sheet', link } })).value.id)
  t.ok('a sheet of a linked view is given the link whole, as one argument', job.output.split('\n')[0] === 'ran render --link ' + link, job.output)
  job = await finished((await ask('/api/run', { method: 'POST', body: { command: 'compare', asset: 'oil-drum', with: 'hangar-drum' } })).value.id)
  t.ok('compare can name what to compare with', /^ran compare oil-drum --with hangar-drum$/m.test(job.output), job.output)
  job = await finished((await ask('/api/run', { method: 'POST', body: { command: 'check', asset: 'wooden-crate' } })).value.id)
  t.ok('a command that fails says so, with what it printed', job.code === 3 && /ran check wooden-crate/.test(job.output))

  // where the person left off, and reviews: files in the data folder
  await ask('/api/place', { method: 'PUT', body: { link: '#a=b17g', tab: 'review' } })
  t.ok('where the person left off is kept in the data folder', (await ask('/api/place')).value.tab === 'review' && JSON.parse(fs.readFileSync(path.join(data, 'place.json'), 'utf8')).link === '#a=b17g')
  await ask('/api/review/b17g', { method: 'PUT', body: { asset: 'b17g', verdict: 'approve', answers: { shape: { score: 4 } } } })
  r = await ask('/api/review/b17g')
  t.ok('a review in progress is kept and given back', r.value.draft.verdict === 'approve' && r.value.saved.length === 0 && fs.existsSync(path.join(data, 'reviews', 'b17g.draft.json')))
  r = await ask('/api/review/b17g', { method: 'POST', body: { text: 'Review of b17g\nVerdict: approve\n' } })
  const kept = r.value.file
  t.ok('a finished review is a dated text file in the reviews folder', r.code === 200 && path.dirname(kept) === path.join(data, 'reviews') && /^b17g-\d{4}-\d\d-\d\d-\d{4}\.txt$/.test(r.value.name) && fs.readFileSync(kept, 'utf8') === 'Review of b17g\r\nVerdict: approve\r\n', JSON.stringify(r.value))
  r = await ask('/api/reviews')
  t.ok('the app can list what has been reviewed', r.value.folder === path.join(data, 'reviews') && r.value.drafts.b17g.verdict === 'approve' && (await ask('/api/review/b17g')).value.saved.length === 1)
  t.ok('a review cannot be written anywhere else', (await ask('/api/review/..%2F..%2Fx', { method: 'PUT', body: {} })).code === 400 && (await ask('/api/review/b17g', { method: 'POST', body: { text: '' } })).code === 400)
  t.ok('nothing in the repo was touched', changed() === before, changed())

  // the server lasts as long as its window
  const hold = () => new Promise(done => { const q = http.get({ host: '127.0.0.1', port: s.port, path: '/api/alive?t=' + s.token }, res => { res.resume(); done(q) }) })
  t.ok('a window must have the token to count', await raw('/api/alive', {}) === 403)
  let line = await hold(); line.destroy(); await wait(120); line = await hold(); await wait(400)
  t.ok('a window that comes straight back (a reload) keeps it running', (await ask('/api/status')).code === 200)
  line.destroy()
  const why = await Promise.race([s.stopped, wait(3000).then(() => 'still running')])
  t.ok('when the window is closed the server stops', why === 'the window was closed' && log.some(l => /stopping: the window was closed/.test(l)), why)
  // the loading screen: shown at once, replaced by the page when it is built
  const { personPage, labPage } = require('../core/cli/page')
  let built = null
  const slow = await startServer({ port: 0, data, build: () => new Promise(r => { built = () => r('<html><head><title>built</title></head><body>the page</body></html>') }), linger: 300 })
  const waiting = await (await labPage()).browser.newPage({ viewport: { width: 1366, height: 768 } })
  await waiting.goto(slow.url); await waiting.waitForFunction(() => /Putting the page together/.test(document.getElementById('step').textContent))
  t.ok('while the page is built the window shows a loading screen, and counts as open', await waiting.title() === 'Asset Lab' && slow.status.windows === 1 && slow.status.step === 'building')
  built(); await waiting.waitForFunction(() => document.title === 'built', null, { timeout: 10000 })
  t.ok('  and then the page, by itself', (await waiting.textContent('body')).includes('the page'))
  await waiting.close(); await Promise.race([slow.stopped, wait(3000)])

  const lonely = await startServer({ port: 0, data, build: () => { throw new Error('no game checkout') }, idle: 200 })
  await lonely.prepared
  t.ok('a page that cannot be built: the loading screen says why', lonely.status.step === 'failed' && /no game checkout/.test(lonely.status.error) && (await (await fetch(lonely.url)).text()).includes('Putting the page together'))
  t.ok('a server nobody opens a window on stops by itself', await Promise.race([lonely.stopped, wait(3000).then(() => 'still running')]) === 'no window opened')
  let refused = ''
  try { await startServer({ port: 0, data: path.join(ROOT, 'out', 'data') }) } catch (e) { refused = e.message }
  t.ok('the data folder may not be inside a checkout', /outside both checkouts/.test(refused), refused)

  // ---- a page that does not start: said in the log, with the last page that did start kept for that day ----
  const data2 = path.join(tmp, 'more data'), log2 = [], pageOf = words => '<html><head></head><body>' + words + '</body></html>'
  const post = (srv, at, body, token = srv.token) => fetch(srv.url.slice(0, -1) + at, { method: 'POST', headers: { 'X-Lab-Token': token, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(async r => ({ code: r.status, value: await r.json().catch(() => null) }))
  const one = await startServer({ port: 0, data: data2, build: () => pageOf('the first page'), log: l => log2.push(l) }); await one.prepared
  let told = await post(one, '/api/failed', { text: 'Asset Lab could not start.\nWhat failed: x is not defined\nWhere: the game\'s file src/a.js, line 3' })
  t.ok('a page that did not start is one line in the log, and is told where the log is', told.code === 200 && told.value.folder === data2 && told.value.log === path.join(data2, 'app.log') && one.status.log === told.value.log
    && log2.some(l => l === 'THE PAGE DID NOT START. Asset Lab could not start. | What failed: x is not defined | Where: the game\'s file src/a.js, line 3'), JSON.stringify(told) + log2.join(' / '))
  t.ok('  with no earlier page kept, there is none to offer, and asking for one gives the newest', told.value.worked === null && (await (await fetch(one.url + '?worked=1')).text()).includes('the first page'))
  t.ok('  only the app\'s own page may say so', (await post(one, '/api/failed', { text: 'x' }, 'not the token')).code === 403 && (await post(one, '/api/started', {}, 'not the token')).code === 403)
  const kept2 = await post(one, '/api/started'), was = JSON.parse(fs.readFileSync(path.join(data2, 'last-page-that-worked.json'), 'utf8'))
  t.ok('a page that started is kept as the last page that worked, with its date', kept2.value.kept === true && fs.readFileSync(path.join(data2, 'last-page-that-worked.html'), 'utf8').includes('the first page') && /^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(was.when), JSON.stringify(was))
  t.ok('  once for each start', (await post(one, '/api/started')).value.kept === false)
  one.stop('the test is done with it'); await one.stopped
  const two = await startServer({ port: 0, data: data2, build: () => pageOf('the second page'), log: l => log2.push(l) }); await two.prepared
  told = await post(two, '/api/failed', { text: 'Asset Lab could not start.' })
  const older = await (await fetch(two.url + '?worked=1')).text()
  t.ok('when a newer page does not start, the last one that worked is offered', told.value.worked && told.value.worked.when === was.when, JSON.stringify(told.value))
  t.ok('  and served when asked for, saying which version it is; the newest stays where it was', older.includes('the first page') && /"older":true/.test(older) && older.includes('This is the version from ' + was.when + ', the last one that worked')
    && (await (await fetch(two.url)).text()).includes('the second page') && log2.some(l => /^opened the last page that worked/.test(l)))
  t.ok('  the server\'s line in the page adds no line to it: the page knows its own line numbers', older.split('\n').length === pageOf('').split('\n').length)
  await post(two, '/api/failed', { text: 'r is null (the lab\'s file core/browser/ui.js, line 88)', started: true })
  t.ok('an error after the start is a line of its own in the log', log2.includes('error in the page: r is null (the lab\'s file core/browser/ui.js, line 88)'))
  two.stop('the test is done with it'); await two.stopped
  const three = await startServer({ port: 0, data: data2, build: () => { throw new Error('the game no longer lists shaders/') }, log: l => log2.push(l) }); await three.prepared
  const fell = await (await fetch(three.url)).text()
  t.ok('a newest version that cannot be put together: the last page that worked is opened, and says so', three.status.step === 'ready' && fell.includes('the first page') && /"note":"The newest version could not be put together, so this is the last one that worked, from /.test(fell)
    && log2.includes('build failed: the game no longer lists shaders/'), three.status.step + ' ' + fell.slice(0, 300))
  three.stop('the test is done with it'); await three.stopped

  // ---- the real thing: the launcher starts the server on its own, the page opens from it, and closing it ends it ----
  const env = Object.assign({}, process.env, { ASSET_LAB_DATA: data }), port = 4500 + Math.floor(Math.random() * 400), lab = path.join(ROOT, 'lab.js')
  const launch = () => spawnSync(process.execPath, [lab, 'app', '--no-pull', '--no-window', '--port', String(port)], { env, encoding: 'utf8', timeout: 60000 })
  let out = launch()
  t.ok('the launcher starts the server in the background and returns', out.status === 0 && out.stdout.includes('http://127.0.0.1:' + port + '/'), out.stdout + out.stderr)
  const status = async () => { try { return await (await fetch('http://127.0.0.1:' + port + '/api/status')).json() } catch (e) { return null } }
  for (let k = 0; k < 100 && ((await status()) || {}).step !== 'ready'; k++) await wait(200)
  t.ok('  which builds the real page', ((await status()) || {}).step === 'ready', JSON.stringify(await status()))
  out = launch()
  t.ok('started again, it finds the one already running', out.status === 0 && out.stdout.includes(':' + port + '/') && fs.readFileSync(path.join(data, 'app.log'), 'utf8').split('\n').filter(l => /  start: /.test(l)).length === 1)
  const { page, errors } = await personPage('#a=enamel-mug', { width: 1366, height: 768 }, 'http://127.0.0.1:' + port + '/')
  const settled = async () => { await page.waitForTimeout(60); await page.waitForFunction(() => typeof LABUI !== 'undefined' && LABUI && LABUI.ready(), null, { timeout: 120000 }) }
  const level = async to => { await page.click('#quality button[data-level=' + to + ']'); await page.waitForTimeout(to === 'low' ? 700 : 100) }, shown = () => page.$eval('#quality .on', b => b.dataset.level)
  const picture = () => page.evaluate(() => LABVIEW.png(LABVIEW.tile(LABUI.state(), 96, 96)))
  t.ok('the page knows it is in the app', await page.evaluate(() => LABAPP.on && !!LAB_APP.token))
  for (let k = 0; k < 40 && !fs.existsSync(path.join(data, 'last-page-that-worked.json')); k++) await wait(100)
  t.ok('its first picture drawn, it is kept as the last page that worked', fs.existsSync(path.join(data, 'last-page-that-worked.html')) && /the page started: kept as the last page that worked/.test(fs.readFileSync(path.join(data, 'app.log'), 'utf8'))
    && !(await page.evaluate(() => LABAPP.note)) && await page.$eval('#notice', e => e.hidden))
  // quality
  // what the window itself draws at a level: the canvas's own points, and the game's effects level
  const drawn = () => page.evaluate(() => { const b = document.getElementById('view').getBoundingClientRect(); return { level: LABVIEW.quality().level, effects: LABVIEW.catalogue().facts.level, per: LABVIEW.canvas.width / b.width, wide: LABVIEW.canvas.width, high: LABVIEW.canvas.height } })
  await settled()
  const medium = await drawn(), onMedium = await picture()
  t.ok('a window starts at Medium: one picture point to a screen point, all of the game\'s effects', await shown() === 'medium' && medium.level === 'medium' && medium.effects === 'high' && Math.abs(medium.per - 1) < 0.01, JSON.stringify(medium))
  t.ok('  which is what the command line draws', onMedium === await (await labPage()).run((V, st) => V.png(V.tile(st, 96, 96)), await page.evaluate(() => LABUI.state())))
  t.ok('  each level says in its tooltip what it changes', (await page.$$eval('#quality button', bs => bs.map(b => b.title))).every(n => n.length > 40))
  await level('high'); await settled()
  const high = await drawn()
  t.ok('High draws twice as many points each way as the screen has, with the same effects', high.effects === 'high' && Math.abs(high.per - 2) < 0.01 && high.wide * high.high <= (await page.evaluate(() => LABVIEW.quality().most)) && await picture() === onMedium, JSON.stringify(high))
  await level('low'); await settled()
  const low = await drawn()
  t.ok('Low draws half as many each way, without the shade where parts meet', low.effects === 'medium' && Math.abs(low.per - 0.5) < 0.01 && await picture() !== onMedium, JSON.stringify(low))
  t.ok('  so one level draws sixteen times the points of another', high.wide * high.high > 15 * low.wide * low.high)
  const asKept = await page.evaluate(() => LABVIEW.png(LABVIEW.kept(() => LABVIEW.tile(LABUI.state(), 96, 96))))
  t.ok('  a picture that is kept is drawn as Medium draws, whatever the window is set to', asKept === onMedium && (await drawn()).level === 'low')
  t.ok('  and is remembered on this computer', JSON.parse(fs.readFileSync(path.join(data, 'place.json'), 'utf8')).quality === 'low')
  await level('medium')
  t.ok('back at Medium the picture is the same as before', await picture() === onMedium)
  await level('low'); await page.reload(); await settled()
  t.ok('opened again, the window is at the quality it was left at', await shown() === 'low' && (await page.evaluate(() => LABVIEW.quality())).level === 'low')
  // the lab's own commands, from buttons
  await page.click('#tabs button[data-tab=compare]'); await settled()
  await page.click('#panel button:has-text("Make the contact sheet")')
  await page.waitForFunction(() => !document.getElementById('sheet').hidden, null, { timeout: 120000 })
  const sheet = await page.$eval('#over', c => [c.width, c.height]), file = path.join(ROOT, 'out', 'sheets', 'enamel-mug.png')
  t.ok('a button renders the contact sheet with the lab\'s own command and shows it in the app', sheet[0] === 4 * 384 && sheet[1] > 3 * 384 && fs.existsSync(file) && /out\/sheets\/enamel-mug\.png/.test(await page.$eval('#panel pre.ran', e => e.textContent)), sheet.join())
  await page.click('#close-over'); await page.click('#tabs button[data-tab=info]'); await settled()
  await page.click('#panel button:has-text("Run every check")')
  await page.waitForFunction(() => { const p = document.querySelector('#panel pre.ran'); return p && /enamel-mug/.test(p.textContent) }, null, { timeout: 300000 })
  t.ok('a button runs every check and shows what the lab said', /^ok\s+enamel-mug\s+\d+\/\d+ checks/m.test(await page.$eval('#panel pre.ran', e => e.textContent)), await page.$eval('#panel pre.ran', e => e.textContent))
  // a review: kept on this computer as it goes, and handed over as a dated file
  await page.keyboard.press('r'); await settled()
  await page.click('#steps button[data-step="0"]'); await page.click('#score button[data-score="5"]')
  await page.click('#steps button.end'); await page.click('#verdict button[data-verdict=approve]')
  await page.waitForFunction(() => LABUI.review.idle(), null, { timeout: 10000 })
  const draft = JSON.parse(fs.readFileSync(path.join(data, 'reviews', 'enamel-mug.draft.json'), 'utf8'))
  t.ok('a review is kept in the data folder as it goes', draft.asset === 'enamel-mug' && draft.answers.first.score === 5 && draft.verdict === 'approve', JSON.stringify(draft))
  await page.click('#copy-review'); await page.waitForSelector('#sent', { timeout: 10000 })
  const said = await page.$eval('#sent', e => e.textContent), dated = /enamel-mug-\d{4}-\d\d-\d\d-\d{4}\.txt/.exec(said)
  const handed = dated ? fs.readFileSync(path.join(data, 'reviews', dated[0]), 'utf8') : ''
  t.ok('"Copy review for Fable" keeps the review as a dated file in the reviews folder', /^ASSET REVIEW: enamel-mug/.test(handed) && handed.includes('Verdict: APPROVE\r\n') && handed.includes('node lab.js status enamel-mug approved') && handed.includes('1. First impression: 5 of 5, excellent') && /Show the folder/.test(said), said)
  t.ok('  and a review begun in an earlier window is found again', await page.evaluate(() => { const r = LABUI.review.of('b17g'); return !!r && r.verdict === 'approve' && r.answers.shape.score === 4 }))
  await page.click('#more')
  t.ok('  and the menu opens the reviews folder', /Open the reviews folder/.test(await page.$eval('#menu', e => e.textContent)))
  await page.keyboard.press('Escape')
  t.ok('nothing went wrong in the page', errors.length === 0, errors.join(' | '))
  await page.close()
  let gone = false
  for (let k = 0; k < 80 && !gone; k++) { await wait(250); gone = !(await status()) }
  t.ok('closing the window stops the server', gone && /stopping: the window was closed/.test(fs.readFileSync(path.join(data, 'app.log'), 'utf8')))
  t.ok('  and still nothing in the repo was touched', changed() === before, changed())

  // ---- the game has moved on and the newest page does not start: a plain message, not a black window ----
  // (As at the game's round 19: one of its files that the others need as they load is not in the page.)
  const P = require('../core/cli/files').plugin(), log3 = []
  P.leaves.push('hangar/state.js')
  let broken; try { broken = require('../core/cli/build').build() } finally { P.leaves.pop() }
  const bad = await startServer({ port: 0, data, build: () => broken, linger: 300, log: l => log3.push(l) }); await bad.prepared
  const black = await (await labPage()).browser.newPage({ viewport: { width: 1366, height: 768 } })
  await black.goto(bad.url + '#a=enamel-mug'); await black.waitForFunction(() => { const m = document.getElementById('failed-more'); return m && m.textContent }, null, { timeout: 60000 })
  const says = await black.evaluate(() => ({ title: document.querySelector('#failed h1').textContent, text: document.getElementById('failed-text').textContent, more: document.getElementById('failed-more').textContent,
    main: [...document.querySelectorAll('#failed button.main:not([hidden])')].map(b => b.textContent), failed: LABSTART.failed, covers: (r => r.width === innerWidth && r.height === innerHeight)(document.getElementById('failed').getBoundingClientRect()) }))
  t.ok('the window says that it could not start, over the whole of it', says.title === 'Asset Lab could not start' && says.covers, JSON.stringify(says).slice(0, 300))
  t.ok('  what failed, and in which of the game\'s files', says.failed.what.length > 5 && /^the game's file src\/hangar\/[\w-]+\.js, line \d+$/.test(says.failed.where) && says.text.includes('What failed: ' + says.failed.what) && says.text.includes('Where: ' + says.failed.where)
    && /Versions: asset-lab \w+.*, the game [0-9a-f]{7}/.test(says.text), says.text)
  t.ok('  where the log is, and the same words are in it', says.more.includes('It is also in app.log, in the folder ' + data + '.') && log3.some(l => l.startsWith('THE PAGE DID NOT START. Asset Lab could not start. | What failed: ' + says.failed.what + ' | Where: ' + says.failed.where)), says.more + ' / ' + log3.join(' / '))
  t.ok('  and it offers the last version that worked, as the one main action', says.main.join() === 'Open the last version that worked' && /^The last version that worked is from \d{1,2} [A-Z][a-z]+ \d{4}\./.test(says.more), says.main.join() + ' / ' + says.more)
  const blackErrors = []; black.on('pageerror', e => blackErrors.push(e.message))
  await black.click('#failed-older'); await black.waitForFunction(() => typeof LABUI !== 'undefined' && LABUI && LABUI.ready(), null, { timeout: 120000 })
  const back = await black.evaluate(() => ({ note: document.getElementById('notice-text').textContent, shown: !document.getElementById('notice').hidden, asset: LABUI.state().asset, failed: LABSTART.failed, drawn: LABVIEW.look(LABUI.state(), 64).cover }))
  t.ok('that version opens, draws, and says under its bar which it is', /^This is the version from \d{1,2} [A-Z][a-z]+ \d{4}, the last one that worked\. The newest one did not start: what failed is in app\.log\.$/.test(back.note) && back.shown && back.asset === 'enamel-mug' && !back.failed && back.drawn > 0.05 && blackErrors.length === 0, JSON.stringify(back) + blackErrors.join(' | '))
  await black.click('#hide-notice')
  t.ok('  a line the person can put away', await black.$eval('#notice', e => e.hidden))
  await black.close(); await Promise.race([bad.stopped, wait(3000)])

  // ---- the double click itself: the launcher opens a browser in app mode with a profile of its own; when that
  // browser goes, so does the server. The browser here is Chromium with no window, standing in for Edge. ----
  const stand = path.join(tmp, 'browser.sh'), profile = path.join(data, 'browser')
  fs.writeFileSync(stand, '#!/bin/sh\nexec "' + require('playwright').chromium.executablePath() + '" --headless=new --no-sandbox ' + browser.SOFTWARE.join(' ') + ' "$@"\n', { mode: 0o755 })
  out = spawnSync(process.execPath, [lab, 'app', '--no-pull', '--port', String(port)], { env: Object.assign({}, env, { LAB_BROWSER: stand }), encoding: 'utf8', timeout: 60000 })
  let seen = null
  for (let k = 0; k < 240 && !(seen && seen.windows); k++) { await wait(250); seen = await status() }
  t.ok('a double click starts the server and opens its window, which the server sees', out.status === 0 && !!seen && seen.windows === 1 && fs.existsSync(profile), out.stdout + out.stderr + JSON.stringify(seen))
  spawnSync('pkill', ['-f', '--', '--user-data-dir=' + profile])
  gone = false
  for (let k = 0; k < 80 && !gone; k++) { await wait(250); gone = !(await status()) }
  t.ok('  and closing that window stops it', gone)

  // ---- the command line on a computer without Playwright: this computer's own browser, the same picture ----
  const lab1 = await labPage(), st = { asset: 'enamel-mug' }
  const ours = Buffer.from((await lab1.run((V, st) => V.png(V.sheet(st, { tile: 192 })), st)).split(',')[1], 'base64')
  for (const f of ['png', 'key']) fs.rmSync(path.join(ROOT, 'out', 'sheets', 'enamel-mug.small.' + f), { force: true })
  out = spawnSync(process.execPath, [lab, 'render', 'enamel-mug', '--small'], { env: Object.assign({}, process.env, { LAB_BROWSER: require('playwright').chromium.executablePath() }), encoding: 'utf8', timeout: 120000 })
  const theirsPng = fs.existsSync(path.join(ROOT, 'out', 'sheets', 'enamel-mug.small.png')) ? fs.readFileSync(path.join(ROOT, 'out', 'sheets', 'enamel-mug.small.png')) : Buffer.alloc(0)
  t.ok('the lab renders through a plain browser, with no Playwright, to the identical picture', out.status === 0 && theirsPng.equals(ours), out.stdout + out.stderr)

  // ---- both checkouts as Git for Windows makes them: every text file with Windows line ends (CR LF) ----
  // The conversion is git's own (core.autocrlf, which Git for Windows turns on). The game's copy is a clone made
  // with it. The lab's is this working tree, uncommitted work included, checked out with it through an index and an
  // object folder of the test's own, so that nothing is written into this repo. The lab's copy has no history: the
  // older version of an asset comes out of git, never from the files, so line ends do not reach it.
  const { pathToFileURL } = require('url'), asWin = path.join(tmp, 'as on Windows'), labW = path.join(asWin, 'asset lab'), gameW = path.join(asWin, 'ball turret test')
  fs.mkdirSync(path.join(asWin, 'objects'), { recursive: true })
  const own = { env: Object.assign({}, process.env, { GIT_INDEX_FILE: path.join(asWin, 'index'), GIT_OBJECT_DIRECTORY: path.join(asWin, 'objects') }), stdio: 'pipe' }
  execFileSync('git', ['-C', ROOT, 'add', '-A'], own)
  execFileSync('git', ['-C', ROOT, '-c', 'core.autocrlf=true', 'checkout-index', '-a', '--prefix=' + labW + '/'], own)
  execFileSync('git', ['clone', '-q', '--depth', '1', '-c', 'core.autocrlf=true', pathToFileURL(P.gameDir()).href, gameW], { stdio: 'pipe' })
  const windows = f => { const s = fs.readFileSync(f, 'latin1'); return /\r\n/.test(s) && !/(^|[^\r])\n/.test(s) }
  const texts = [[labW, 'core/load-order.txt'], [labW, 'plugins/forty-below/plugin.js'], [labW, 'core/browser/page.html'], [labW, 'core/viewer/view.js'], [labW, 'library/enamel-mug/asset.js'], [gameW, 'src/build-order.txt'], [gameW, 'src/hangar/state.js'], [gameW, 'src/models/b17g.js']]
  t.ok('a copy of both checkouts as Git for Windows makes them: Windows line ends in every text file', texts.every(([d, f]) => windows(path.join(d, f))) && changed() === before, texts.filter(([d, f]) => !windows(path.join(d, f))).map(x => x[1]).join(', ') + ' / ' + changed())
  t.ok('  the files Windows runs are left byte for byte', ['asset-lab.cmd', 'setup.cmd'].every(f => fs.readFileSync(path.join(labW, 'windows', f)).equals(fs.readFileSync(path.join(ROOT, 'windows', f)))))
  const onWindows = { cwd: labW, env: Object.assign({}, process.env, { FORTY_BELOW_DIR: gameW, LAB_BROWSER: require('playwright').chromium.executablePath() }), encoding: 'utf8', timeout: 120000 }
  out = spawnSync(process.execPath, [path.join(labW, 'lab.js'), 'build'], onWindows)
  const pageW = fs.existsSync(path.join(labW, 'asset-lab.html')) ? fs.readFileSync(path.join(labW, 'asset-lab.html'), 'utf8') : ''
  const about = html => JSON.parse((/id="lab-about">([^<]*)</.exec(html) || [0, '{}'])[1]), here = require('../core/cli/build').build()
  t.ok('the page is built from them', out.status === 0 && /^asset-lab\.html written/.test(out.stdout) && pageW.includes('\r\n'), out.stdout + out.stderr)
  t.ok('  every file begins on the same line as in the page built here, so an error is told by the right file and line', (about(pageW).files || []).length > 50 && JSON.stringify(about(pageW).files) === JSON.stringify(about(here).files) && pageW.split('\n').length === here.split('\n').length,
    pageW.split('\n').length + ' lines against ' + here.split('\n').length)
  // (with no page there is nothing more to try: the check above has said so)
  if (pageW) {
    // served and opened as on the PC: it starts and draws, with nothing in the way
    const logW = [], served = await startServer({ port: 0, data: path.join(asWin, 'data'), build: () => pageW, linger: 300, log: l => logW.push(l) }); await served.prepared
    const pc = await personPage('#a=enamel-mug', { width: 1366, height: 768 }, served.url)
    const seenW = await pc.page.evaluate(() => ({ started: LABSTART.started, failed: LABSTART.failed, message: !!document.getElementById('failed'), notice: !document.getElementById('notice').hidden, drawn: LABVIEW.look(LABUI.state(), 64).cover }))
    for (let i = 0; i < 50 && !logW.some(l => /the page started/.test(l)); i++) await wait(100)
    t.ok('  it starts and draws its first picture, with no error and no message', seenW.started === true && !seenW.failed && !seenW.message && !seenW.notice && seenW.drawn > 0.05 && pc.errors.length === 0 && logW.some(l => /the page started: kept as the last page that worked/.test(l)), JSON.stringify(seenW) + ' ' + pc.errors.join(' | ') + ' / ' + logW.join(' / '))
    await pc.page.close(); await Promise.race([served.stopped, wait(3000)])
    // the command line there (what the app's buttons run), through a plain browser as on the PC: the same picture
    out = spawnSync(process.execPath, [path.join(labW, 'lab.js'), 'render', 'enamel-mug', '--small'], onWindows)
    const sheetW = path.join(labW, 'out', 'sheets', 'enamel-mug.small.png')
    t.ok('  the command line draws from them the identical picture', out.status === 0 && fs.existsSync(sheetW) && fs.readFileSync(sheetW).equals(ours), out.stdout + out.stderr)
    // and when the page from them does not start, the line it names is still the line of the game's file that threw
    out = spawnSync(process.execPath, ['-e', "const P = require('./core/cli/files').plugin(); P.leaves.push('hangar/state.js'); require('fs').writeFileSync('broken.html', require('./core/cli/build').build())"], onWindows)
    const blackW = await (await labPage()).browser.newPage({ viewport: { width: 1366, height: 768 } })
    let fW = null
    if (out.status === 0) { await blackW.goto(pathToFileURL(path.join(labW, 'broken.html')).href); fW = await blackW.waitForFunction(() => LABSTART.failed, null, { timeout: 60000 }).then(h => h.jsonValue()) }
    const namedW = /src\/(hangar\/[\w-]+\.js), line (\d+)/.exec(fW ? fW.where : ''), thrownW = /^(\w+) is not defined$/.exec(fW ? fW.what : '')
    const lineW = namedW ? fs.readFileSync(path.join(gameW, 'src', namedW[1]), 'utf8').split('\r\n')[namedW[2] - 1] : ''
    t.ok('  a page from them that does not start names the right file and line', !!thrownW && lineW.includes(thrownW[1]), out.stderr + JSON.stringify(fW) + ' / ' + lineW.slice(0, 120))
    await blackW.close()
  }

  fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(path.join(ROOT, 'out', 'app-test'), { recursive: true, force: true })
}
