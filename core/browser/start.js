// Watches the page start, and says so plainly when it does not. This is the first script of the page, so that it
// still runs when a later one fails: a file the game has added that the lab does not run yet, for one. Without it
// such a page is black, with nothing to tell the person why.
//
// The page has started when its first picture is drawn: the page says so with LABSTART.done(). Opened with ?cli=1
// (the command line) there are no controls, and it has started when every script has run and the viewer is there.
// An error before that is a failed start: the first one is the cause, the rest follow from it.
//   LABSTART.started    true once it has
//   LABSTART.failed     null, or { what, where, text }: what the first error said, in which file, and the whole report
//   LABSTART.done()     the first picture is drawn
//   LABSTART.fail(e)    the page itself caught what stops its first picture
// After the start, an error nobody caught is a line in the app's log (the first few), for when a person is asked
// to send it.
const LABSTART = (() => {
  const app = window.LAB_APP || null, cli = /[?&]cli=1/.test(location.search), errors = []
  let started = false, failed = null, loaded = document.readyState === 'complete', checking = 0, told = 0
  const about = () => { try { return JSON.parse(document.getElementById('lab-about').textContent) } catch (e) { return {} } }
  // Which file a line of this page came from. The build leaves a table of where each file's first line is.
  function fileOf(line) {
    let at = null
    for (const f of about().files || []) { if (f[0] > line) break; at = f }
    if (!at) return ''
    const game = at[1].startsWith('game: ')
    return (game ? 'the game\'s file ' + at[1].slice(6) : 'the lab\'s file ' + at[1]) + ', line ' + (line - at[0] + 1)
  }
  // the first line of this page that an error's own account of itself names
  const lineIn = stack => { const m = /(?:\.html|\/)(?:\?[^:\s)]*)?:(\d+):\d+/.exec(String(stack || '')); return m ? +m[1] : 0 }
  function note(what, line) {
    // (the line is turned into a file when it is asked for: the table of files is at the end of the page)
    errors.push({ what: String(what || 'an error with no message').replace(/^Uncaught /, '').replace(/^(\w*Error): /, ''), line, get where() { return this.line ? fileOf(this.line) : '' } })
    if (started) return tell(errors[errors.length - 1])
    if (!failed) { clearTimeout(checking); checking = setTimeout(check, 50) }
  }
  const here = url => String(url || '').split(/[?#]/)[0] === location.href.split(/[?#]/)[0]
  window.addEventListener('error', e => { if (e.message) note(e.message, here(e.filename) && e.lineno || lineIn(e.error && e.error.stack)) })
  window.addEventListener('unhandledrejection', e => note(e.reason && e.reason.message || e.reason, lineIn(e.reason && e.reason.stack)))
  window.addEventListener('load', () => { loaded = true; check() })

  // every script has run, or an error has just arrived: has the page failed to start?
  function check() {
    if (started || failed || !loaded) return
    // (a constant whose own making threw can never be read: even asking whether it is there throws)
    const there = (() => { try { return typeof LABVIEW !== 'undefined' && (cli || typeof LABUI !== 'undefined') } catch (e) { return false } })()
    if (cli && there) { started = true; return }              // the command line needs the viewer and nothing else
    if (there && !errors.length) return                       // still on its way to the first picture
    const first = errors[0] ? { what: errors[0].what, where: errors[0].where } : { what: 'the page\'s scripts did not all run', where: '' }, v = about()
    const two = n => String(n).padStart(2, '0'), d = new Date()
    const text = ['Asset Lab could not start.', 'What failed: ' + first.what, 'Where: ' + (first.where || 'not known'),
      'Versions: asset-lab ' + (v.lab || 'unknown') + ', the game ' + (v.game || 'unknown').slice(0, 7) + (app && app.older ? ' (the last version that worked)' : ''),
      'When: ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes())]
      .concat(errors.length > 1 ? ['Then: ' + (errors.length - 1) + ' more errors, which follow from the first'] : []).join('\n')
    failed = { what: first.what, where: first.where, text }
    if (!cli) show()
  }
  const ask = (path, body) => fetch(path, { method: 'POST', cache: 'no-store', headers: { 'X-Lab-Token': app.token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json())
  // after the start: what went wrong unseen is a line in the app's log, the first few of them
  function tell(error) { if (app && told++ < 8) ask('/api/failed', { text: error.what + (error.where ? ' (' + error.where + ')' : ''), started: true }).catch(() => {}) }

  // ---- the message, over the whole window ----
  function show() {
    const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e }
    const copy = el('button', { id: 'failed-copy', textContent: 'Copy this for Fable' }), older = el('button', { id: 'failed-older', className: 'main', textContent: 'Open the last version that worked', hidden: true })
    const more = el('p', { id: 'failed-more', className: 'dim' })
    copy.onclick = () => {
      const done = () => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy this for Fable' }, 1500) }
      const byHand = () => { const r = document.createRange(); r.selectNodeContents(document.getElementById('failed-text')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); try { document.execCommand('copy') } catch (e) { /* it is selected: Ctrl+C copies it */ } done() }
      navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(failed.text).then(done, byHand) : byHand()
    }
    older.onclick = () => { location.href = location.pathname + '?worked=1' }
    document.body.append(el('div', { id: 'failed', role: 'alert' }, el('div', {},
      el('h1', { textContent: 'Asset Lab could not start' }),
      el('p', { textContent: 'The newest files of the lab and the game did not start together. Your reviews are safe, and nothing on this computer was changed.' }),
      el('pre', { id: 'failed-text', textContent: failed.text }),
      el('p', { className: 'row' }, older, copy), more)))
    copy.classList.toggle('main', true)
    if (!app) { more.textContent = 'Send the text above to Fable.'; return }
    // the server writes it to its log, and says where the log is and whether an earlier version worked
    ask('/api/failed', { text: failed.text }).then(r => {
      if (r.worked && !app.older) { older.hidden = false; copy.classList.remove('main') }
      more.textContent = (r.worked && !app.older ? 'The last version that worked is from ' + r.worked.when + '. ' : '') + 'Send the text above to Fable. It is also in app.log, in the folder ' + r.folder + '.'
    }, () => { more.textContent = 'Send the text above to Fable.' })
  }
  return {
    get failed() { return failed }, get started() { return started },
    done() { if (started) return; started = true; clearTimeout(checking); const box = document.getElementById('failed'); if (box) box.remove(); failed = null; if (app && !app.older) ask('/api/started', {}).catch(() => {}) },
    fail(e) { if (!started) note(e && e.message || e, lineIn(e && e.stack)) },
  }
})()
