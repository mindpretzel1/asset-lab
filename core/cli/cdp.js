// A page in a headless browser without Playwright: the browser's own remote-control protocol (the one its developer
// tools speak), over the WebSocket that Node has built in. For a computer that has Edge or Chrome and nothing else
// installed: the app's buttons run the lab's commands there. Where Playwright is installed, page.js uses that.
const fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process')
const { headlessArgs } = require('./browser')

const wait = ms => new Promise(r => setTimeout(r, ms))
// run `test` every 50 ms until it gives something, or fail after `limit` ms saying `what`
async function until(test, limit, what) {
  for (const t0 = Date.now(); Date.now() - t0 < limit; await wait(50)) { const got = await test(); if (got) return got }
  throw new Error(what)
}

// exe: the browser's path. url: the page. ready: an expression that is truthy in the page once it has started.
// -> { evaluate(expression): its value, ready: what that expression gave, errors: [text], close() }
async function cdpPage(exe, url, { width = 1280, height = 800, ready, timeout = 60000 } = {}) {
  if (typeof WebSocket === 'undefined') throw new Error('rendering without Playwright needs Node 22 or newer (this is ' + process.version + ')')
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'asset-lab-page-'))
  const child = spawn(exe, headlessArgs(profile), { stdio: 'ignore', windowsHide: true })
  let gone = null
  child.on('error', e => { gone = e.message }); child.on('exit', code => { gone = gone || 'it stopped (code ' + code + ')' })
  const close = async () => {
    if (!child.killed && child.exitCode === null) { child.kill(); await until(() => child.exitCode !== null || child.signalCode !== null, 5000, 'the browser did not stop').catch(() => {}) }
    for (let k = 0; k < 20; k++) { try { fs.rmSync(profile, { recursive: true, force: true }); break } catch (e) { await wait(100) } }   // Windows lets go of its files a moment late
  }
  try {
    // the browser writes the port it listens on, and the address of its control socket, into its own folder
    const where = path.join(profile, 'DevToolsActivePort')
    const [port, address] = await until(() => { if (gone) throw new Error('the browser at ' + exe + ' did not start: ' + gone); try { const l = fs.readFileSync(where, 'utf8').split('\n'); return l.length > 1 && l[1] ? l : null } catch (e) { return null } },
      timeout, 'the browser at ' + exe + ' did not say where to reach it')
    const ws = new WebSocket('ws://127.0.0.1:' + port.trim() + address.trim())
    await new Promise((yes, no) => { ws.addEventListener('open', yes, { once: true }); ws.addEventListener('error', () => no(new Error('could not reach the browser')), { once: true }) })
    const asked = new Map(), errors = []
    let n = 0, session
    ws.addEventListener('message', m => {
      const msg = JSON.parse(m.data)
      if (msg.id && asked.has(msg.id)) { const [yes, no] = asked.get(msg.id); asked.delete(msg.id); msg.error ? no(new Error(msg.error.message)) : yes(msg.result) }
      else if (msg.method === 'Runtime.exceptionThrown') { const d = msg.params.exceptionDetails; errors.push((d.exception && d.exception.description) || d.text) }
      else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push(msg.params.args.map(a => a.value !== undefined ? a.value : a.description).join(' ').slice(0, 500))
    })
    ws.addEventListener('close', () => { for (const [, no] of asked.values()) no(new Error('the browser closed')); asked.clear() })
    const send = (method, params = {}) => new Promise((yes, no) => { asked.set(++n, [yes, no]); ws.send(JSON.stringify(Object.assign({ id: n, method, params }, session ? { sessionId: session } : {}))) })
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
    session = (await send('Target.attachToTarget', { targetId, flatten: true })).sessionId
    await send('Page.enable'); await send('Runtime.enable')
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
    // the value of an expression in the page; a promise is waited for
    const evaluate = async expression => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text)
      return r.result.value
    }
    await send('Page.navigate', { url })
    const was = ready ? await until(() => evaluate(ready).catch(() => false), timeout, 'the page did not start' + (errors.length ? ': ' + errors.join('; ') : '')) : true
    return { evaluate, ready: was, errors, close: async () => { try { ws.close() } catch (e) { /* already closed */ } await close() } }
  } catch (e) { await close(); throw e }
}
module.exports = { cdpPage }
