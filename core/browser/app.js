// The page's line to the app's server, when there is one (core/app/server.js gives the page a token as it serves
// it). Opened as a plain file there is none: on is false, the buttons that need the server are left out, and what
// the page remembers is kept in the browser's own storage instead.
const LABAPP = (() => {
  const app = window.LAB_APP || null, KEY = 'asset-lab.place'
  async function ask(method, path, body) {
    const r = await fetch(path, { method, cache: 'no-store', headers: Object.assign({ 'X-Lab-Token': app.token }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined })
    const value = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(value.error || 'the app did not answer (' + r.status + ')')
    return value
  }
  // Run one of the lab's own commands on this computer: { command: 'sheet' | 'check' | 'compare' | 'overlay', asset, ... }.
  // tell(job) is called as it goes. -> the finished job: { code, output, files: [{ name, url }], seconds }
  async function run(request, tell = () => {}) {
    let job = await ask('POST', '/api/run', request)
    while (!job.done) { tell(job); await new Promise(r => setTimeout(r, 600)); job = await ask('GET', '/api/job/' + job.id) }
    tell(job)
    return job
  }
  // What the page remembers between visits (where the person left off, the quality they chose): one small object.
  // With the server it is a file in the data folder; without, the browser's storage.
  let place = {}, saving = null
  const local = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) { return {} } }
  const remembered = (app ? ask('GET', '/api/place').catch(() => ({})) : Promise.resolve(local())).then(p => { place = Object.assign(p || {}, place); return place })
  function remember(part) {
    Object.assign(place, part)
    if (!app) { try { localStorage.setItem(KEY, JSON.stringify(place)) } catch (e) { /* storage is off: nothing is remembered */ } return }
    clearTimeout(saving); saving = setTimeout(() => ask('PUT', '/api/place', place).catch(() => {}), 400)
  }
  // One open line tells the server this window is here: it stops a little after the last window is closed. If the
  // line stays down the server has stopped under an open window, and the page says so.
  if (app) {
    const line = new EventSource('/api/alive?t=' + app.token)
    let down = null
    line.onopen = () => { clearTimeout(down); document.body && document.body.classList.remove('adrift') }
    line.onerror = () => { clearTimeout(down); down = setTimeout(() => document.body.classList.add('adrift'), 8000) }
  }
  // note: a line from the server about this version (it is not the newest, and why), for the page to show
  return { on: !!app, note: app && app.note || '', get: p => ask('GET', p), put: (p, b) => ask('PUT', p, b), post: (p, b) => ask('POST', p, b || {}), run, remembered, remember, place: () => place }
})()
