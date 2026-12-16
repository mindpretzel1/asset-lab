// The Review tab: a guided checklist, notes pinned on the model, a verdict, and the whole review as one block of
// text for a session to act on. The questions and the text are core/review/review.js; this file is how a person
// goes through them. Nothing here changes an asset or a repo: a review is a small file in the person's own data
// folder (through the app's server), or in the browser's storage when the page is opened as a plain file.
if (LABUI) (() => {
  const { el, cat, ui, change, words, tip, assetOf, lights } = LABUI, V = LABVIEW, R = LABREVIEW, $ = id => document.getElementById(id)
  const state = () => LABUI.state(), Q = R.QUESTIONS, VERDICT = Q.length   // the step after the last question

  // ---- the reviews: one for each asset that has one, kept as the person goes ----
  const all = {}                                        // asset id -> its review
  const step = {}                                       // asset id -> the step that is open
  const sent = {}                                       // asset id -> what became of the last copy, until the review changes
  const KEY = 'asset-lab.review.'
  function local() {
    const found = {}
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(KEY)) found[k.slice(KEY.length)] = JSON.parse(localStorage.getItem(k)) } } catch (e) { /* no storage: nothing kept */ }
    return found
  }
  let waiting = 0                                       // saves on their way: the tests wait for none
  const loaded = (LABAPP.on ? LABAPP.get('/api/reviews').then(r => r.drafts || {}, () => ({})) : Promise.resolve(local())).then(found => {
    for (const [id, r] of Object.entries(found)) { const ok = assetOf(id) && R.sound(r, id); if (ok && !all[id]) all[id] = ok }
    lead(); if (LABUI.tab() === 'review') LABUI.panel(); pins()
  })
  const reviewOf = id => all[id] || (all[id] = R.fresh(id, LABUI.stampOf(id)))
  const timers = {}
  // keep a review that has just changed (a moment later, so that typing is one save and not forty)
  function keep(id) {
    delete sent[id]
    if (!timers[id]) waiting++
    clearTimeout(timers[id])
    timers[id] = setTimeout(async () => {
      delete timers[id]
      try {
        if (LABAPP.on) await LABAPP.put('/api/review/' + encodeURIComponent(id), all[id])
        else localStorage.setItem(KEY + id, JSON.stringify(all[id]))
      } catch (e) { LABUI.say('This review could not be saved: ' + e.message, true) }
      waiting--
    }, 300)
    lead()
  }
  // a review opens at its first question that is still open; one with every question answered, at the verdict
  const firstOpen = r => { const i = Q.findIndex(q => { const a = r.answers[q.id] || {}; return !a.score && !a.skip }); return i < 0 ? VERDICT : i }
  const stepOf = id => step[id] === undefined ? (step[id] = R.begun(reviewOf(id)) ? firstOpen(reviewOf(id)) : 0) : step[id]
  function go(i) { step[state().asset] = Math.max(0, Math.min(VERDICT, i)); LABUI.panel(); $('panel').scrollTop = 0 }
  const answered = r => { const t = R.tally(r); return t.scored + t.skipped }

  // ---- the bar: the one main action of the page, and the person's own verdict beside the asset's status ----
  const button = el('button', { id: 'review', class: 'main', title: tip('Score it, pin notes on it, approve or reject it', 'R'), onclick: () => LABUI.setTab('review') }, 'Review')
  const mine = el('span', { id: 'mine', class: 'status', hidden: true })
  $('lead').append(button); $('status').after(mine)
  function lead() {
    const a = assetOf(state().asset), r = a && all[a.id], going = r && R.begun(r)
    button.hidden = !a
    button.textContent = going && !sent[a.id] ? 'Continue review' : 'Review'
    button.classList.toggle('main', LABUI.tab() !== 'review')   // with the review open, its own next step is the main thing
    // the verdict waits in the review until a session records it: say so, or the status beside it reads as a mistake
    const waits = going && r.verdict && R.STATUS[r.verdict] !== a.status
    mine.hidden = !waits
    if (waits) { mine.textContent = 'Your review: ' + R.STATUS[r.verdict]; mine.title = 'Your verdict is in your review. It becomes the asset\'s status when a session is given the review: nothing on this computer changes the asset.' }
  }

  // ---- notes pinned on the model ----
  let editing = 0                                       // the number of the note whose words are open over the picture
  const asked = el('div', { id: 'asked', hidden: true })  // what the next click is for, while a note is being pinned
  const words3 = el('textarea', { rows: 3, placeholder: 'What is wrong here?', 'aria-label': 'What the note says' })
  const noteName = el('strong', {})
  const noteBox = el('div', { id: 'note', hidden: true }, el('div', { class: 'top' }, noteName, el('span', { class: 'grow' }),
    el('button', { class: 'quiet', id: 'drop-note', title: 'Delete this note', onclick: () => drop(editing) }, 'Delete')), words3,
    el('div', { class: 'row' }, el('button', { id: 'see-note', title: 'Put the picture back as it was when the note was pinned', onclick: () => see(editing) }, 'See it as pinned'), el('span', { class: 'grow' }), el('button', { class: 'main', id: 'done-note', onclick: () => edit(0) }, 'Done')))
  $('view').append(asked, noteBox)
  for (const type of ['pointerdown', 'pointerup', 'click', 'wheel']) noteBox.addEventListener(type, e => e.stopPropagation())
  words3.addEventListener('input', () => { const n = noteOf(editing); if (n) { n.text = words3.value; keep(state().asset); listed() } })
  words3.addEventListener('keydown', e => { if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); edit(0) } })
  const noteOf = n => { const r = all[state().asset]; return r && r.notes.find(x => x.n === n) }
  // the next click on the model pins a note there (or no longer does)
  function pinning(on) {
    const can = on && assetOf(state().asset)
    ui.click = can ? placed : null
    $('view').classList.toggle('pinning', !!can)
    asked.hidden = !can; asked.textContent = can ? 'Click the spot on the model that the note is about. Esc to cancel.' : ''
    if (can) edit(0)
    const b = $('add-note'); if (b) { b.classList.toggle('on', !!can); b.textContent = can ? 'Click the model…' : 'Add a note on the model' }
  }
  function placed(hit) {
    if (!hit) { asked.textContent = 'That is beside the model. Click on the model itself. Esc to cancel.'; return }
    const id = state().asset, r = reviewOf(id), point = hit.point.map(v => +v.toFixed(4)), at = stepOf(id)   // a tenth of a millimetre: a mug is looked at from a hand's width
    // the link is the whole view as it is now, with the spot: it opens exactly this, here and on the command line
    const n = { n: r.notes.length + 1, part: hit.part, point, text: '', link: V.link(Object.assign({}, state(), { pin: point })), under: LABUI.tab() === 'review' && at < VERDICT ? Q[at].id : '' }
    r.notes.push(n); keep(id); pinning(false)
    if (LABUI.tab() !== 'review') LABUI.setTab('review'); else LABUI.panel()
    edit(n.n)
  }
  // open a note's words over the picture, by its pin (0: close them)
  function edit(n) {
    editing = noteOf(n) ? n : 0
    if (editing) { const note = noteOf(editing); noteName.textContent = 'Note ' + note.n + (note.part ? ' · ' + words(note.part) : ''); words3.value = note.text }
    pins()
    if (editing) words3.focus()
  }
  function drop(n) {
    const id = state().asset, r = all[id]; if (!r) return
    r.notes = r.notes.filter(x => x.n !== n); r.notes.forEach((x, i) => { x.n = i + 1 })
    editing = 0; keep(id); LABUI.panel(); pins()
  }
  // the picture as it was when a note was pinned. Its pin is drawn by the review, so the link's own is left out.
  function see(n) {
    const note = noteOf(n); if (!note) return
    const st = V.unlink(note.link); delete st.pin
    LABUI.open(st); edit(n)
  }
  const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.002
  // Draw the pins where their spots are in the picture now. Called after every picture, so they follow the model.
  let dimming = 0
  function pins() {
    const box = $('pins'), st = state(), r = all[st.asset], info = LABUI.info(), shape = LABUI.aspect(), shown = []
    box.textContent = ''
    if (!info || !info.through) { noteBox.hidden = true; return }
    const where = point => { const s = V.spot(LABUI.live(), point, shape, info.through); return s.ahead && Math.abs(s.x) <= 1 && Math.abs(s.y) <= 1 ? s : null }
    const css = s => 'left:' + ((s.x * .5 + .5) * 100).toFixed(2) + '%;top:' + ((.5 - s.y * .5) * 100).toFixed(2) + '%'
    for (const n of r ? r.notes : []) {
      const s = where(n.point); if (!s) continue
      const b = el('button', { class: 'pin' + (n.n === editing ? ' on' : ''), 'data-note': n.n, style: css(s), title: n.text || 'Note ' + n.n + ': no words yet', onclick: e => { e.stopPropagation(); if (ui.click) pinning(false); edit(n.n === editing ? 0 : n.n) } }, n.n)
      box.append(b); shown.push([n, b, s])
    }
    // a spot that came in a link, and is no note of this review: a plain ring
    if (st.pin && !(r && r.notes.some(n => near(n.point, st.pin)))) { const s = where(st.pin); if (s) box.append(el('i', { class: 'ring', style: css(s), title: 'The spot this link points at. Esc takes the ring away.' })) }
    // the open note's words stand beside its pin, inside the picture
    const open = shown.find(x => x[0].n === editing)
    noteBox.hidden = !open
    if (open) {
      const v = $('view').getBoundingClientRect(), x = (open[2].x * .5 + .5) * v.width, y = (.5 - open[2].y * .5) * v.height, w = 264, h = 150
      noteBox.style.left = Math.max(8, Math.min(v.width - w - 8, x + w + 24 > v.width ? x - w - 18 : x + 18)) + 'px'
      noteBox.style.top = Math.max(8, Math.min(v.height - h - 8, y - 20)) + 'px'
    }
    // a pin whose spot is behind something is drawn faint. Finding that out is slow, so it waits for the model to rest.
    clearTimeout(dimming)
    if (shown.length) dimming = setTimeout(() => { for (const [n, b] of shown) if (b.isConnected) b.classList.toggle('behind', V.covered(LABUI.live(), n.point, shape, info.through)) }, 260)
  }
  LABUI.afterDraw.push(pins); LABUI.afterControls.push(lead)
  // the notes, listed in the panel; kept in step while one is typed
  function notes(r) {
    if (!r.notes.length) return null
    return [el('h3', {}, r.notes.length === 1 ? '1 note on the model' : r.notes.length + ' notes on the model'),
      el('ol', { class: 'notes', id: 'notes' }, r.notes.map(n => el('li', { 'data-note': n.n },
        el('button', { class: 'note', title: 'See it as it was pinned', onclick: () => see(n.n) }, el('b', {}, n.n), el('span', {}, el('strong', {}, words(n.part || 'asset')), el('span', { class: 'said' + (n.text.trim() ? '' : ' dim') }, n.text.trim() || 'No words yet'))),
        el('button', { class: 'quiet', 'aria-label': 'Delete note ' + n.n, title: 'Delete this note', onclick: () => { drop(n.n) } }, '✕'))))]
  }
  function listed() { const n = noteOf(editing), line = n && document.querySelector('#notes li[data-note="' + n.n + '"] .said'); if (line) { line.textContent = n.text.trim() || 'No words yet'; line.classList.toggle('dim', !n.text.trim()) } }
  const addNote = () => el('button', { id: 'add-note', class: ui.click ? 'on' : '', title: tip('Click a spot on the model and say what is wrong there', 'N'), onclick: () => pinning(!ui.click) }, ui.click ? 'Click the model…' : 'Add a note on the model')

  // ---- the tab ----
  // what is at hand for a question: the views it asks for, the asset's poses, the lights in turn
  function tools(a, q) {
    const st = V.fill(state())
    const view = (id, label, lit = true) => el('button', { class: lit && !st.cam && !st.game && st.view === id && !st.part ? 'on' : '', onclick: () => change({ part: null, view: id, cam: null, fit: true, game: false }, { slow: true, panel: true }) }, label)
    if (q.tools === 'whole') return el('div', { class: 'choices one' }, view('three-quarter', 'See it whole', false))
    if (q.tools === 'views') return el('div', { class: 'choices three' }, view('front', 'Front'), view('side', 'Side'), view('top', 'Top'))
    if (q.tools === 'close') return el('div', { class: 'choices one' }, view('close-up', 'Go in close', false))
    if (q.tools === 'poses') { const p = LABUI.poses(a); return p.length ? el('div', { class: 'choices', id: 'review-poses' }, p.map(x => el('button', { class: x.on ? 'on' : '', onclick: x.go }, x.name))) : null }
    if (q.tools === 'lights') {
      const i = Math.max(0, lights.findIndex(l => l.id === st.light)), next = lights[(i + 1) % lights.length]
      return el('div', { class: 'row', id: 'next-light' }, el('button', { onclick: () => change({ light: next.id, game: false }, { panel: true }) }, 'Next light'), el('span', { class: 'dim' }, 'Now: ' + lights[i].short + ' (' + (i + 1) + ' of ' + lights.length + ')'))
    }
    return null
  }
  // does the asset have anything that moves: a pose, a part a game turns, or settings that pose it
  const moves = a => { const s = LABUI.info() && LABUI.info().subject; return a.presets.length > 0 || a.panels.length > 1 || !!(s && s.moves && s.moves.length) }
  // the row of steps: each question by its number, then the verdict
  function steps(r, at) {
    const mark = q => { const a = r.answers[q.id] || {}; return a.skip ? ' skipped' : a.score ? ' done' : '' }
    return el('div', { class: 'steps', id: 'steps' }, Q.map((q, i) => el('button', { class: (i === at ? 'on' : '') + mark(q), 'data-step': i, title: q.ask, 'aria-label': 'Question ' + (i + 1) + ': ' + q.ask, onclick: () => go(i) }, i + 1)),
      el('button', { class: 'end' + (at === VERDICT ? ' on' : ''), 'data-step': VERDICT, title: 'Your scores, your verdict, and the review to hand over', onclick: () => go(VERDICT) }, 'Verdict'))
  }
  function question(a, r, at) {
    const q = Q[at], ans = r.answers[q.id] || {}, still = q.needs === 'moves' && !moves(a)
    const set = (part, again) => { r.answers[q.id] = Object.assign({ comment: ans.comment || '' }, part); keep(a.id); if (again) LABUI.panel() }
    return [
      el('p', { class: 'count' }, 'Question ' + (at + 1) + ' of ' + Q.length),
      el('h3', { id: 'question' }, q.ask),
      el('p', { class: 'look' }, still ? 'This asset has no poses to try. Skip this one, unless something on it should move.' : q.look),
      still ? null : tools(a, q),
      ans.skip ? el('p', { id: 'skipped' }, 'Skipped: it does not fit this asset. ', el('button', { onclick: () => set({}, true) }, 'Answer it after all'))
        : [el('div', { class: 'score', id: 'score', role: 'radiogroup', 'aria-label': 'Score, 1 to 5' }, [1, 2, 3, 4, 5].map(n => el('button', { role: 'radio', 'aria-checked': String(ans.score === n), class: ans.score === n ? 'on' : '', 'data-score': n, title: n + ': ' + R.SCALE[n], onclick: () => set(ans.score === n ? {} : { score: n }, true) }, n))),
          el('div', { class: 'ends' }, el('span', {}, '1: ' + q.low), el('span', {}, '5: ' + q.high))],
      el('textarea', { id: 'comment', rows: 3, placeholder: 'Comment (optional)', 'aria-label': 'Comment', oninput: e => { ans.comment = e.target.value; r.answers[q.id] = Object.assign({}, r.answers[q.id], { comment: e.target.value }); keep(a.id) } }, ans.comment || ''),
      el('p', {}, addNote()),
      el('div', { class: 'row nav' }, el('button', { id: 'back', disabled: at === 0, onclick: () => go(at - 1) }, 'Back'),
        ans.skip ? null : el('button', { id: 'skip', class: still ? 'main' : '', title: 'This question does not fit this asset', onclick: () => { set({ skip: true }); go(at + 1) } }, 'Skip'),
        el('span', { class: 'grow' }), el('button', { id: 'next', class: still && !ans.skip ? '' : 'main', onclick: () => go(at + 1) }, at === VERDICT - 1 ? 'To the verdict' : 'Next')),
      notes(r),
    ]
  }
  // the review as text, as it would be handed over now
  const textOf = (a, r) => R.text(r, { name: a.name, status: a.status, lab: (V.DATA.lab || {}).commit, game: String(cat.game.commit).slice(0, 7), when: R.when() })
  function verdict(a, r) {
    const t = R.tally(r), was = sent[a.id]
    const decide = v => { r.verdict = r.verdict === v ? null : v; keep(a.id); LABUI.panel() }
    return [
      el('h3', { id: 'question' }, 'Your review of ' + a.name),
      el('table', { class: 'scores', id: 'scores' }, Q.map((q, i) => { const ans = r.answers[q.id] || {}; return el('tr', { title: 'Go back to this question', onclick: () => go(i) }, el('td', {}, (i + 1) + '. ' + q.ask), el('td', { class: ans.score ? '' : 'dim' }, ans.skip ? 'Skipped' : ans.score ? ans.score + ' of 5' : 'Not answered')) })),
      t.scored ? el('p', { class: 'dim', id: 'average' }, 'Average ' + t.average.toFixed(1) + ' of 5 over ' + (t.scored === 1 ? '1 question' : t.scored + ' questions') + '.') : null,
      el('textarea', { id: 'summary', rows: 3, placeholder: 'Closing comment (optional)', 'aria-label': 'Closing comment', oninput: e => { r.summary = e.target.value; keep(a.id) } }, r.summary),
      el('div', { class: 'choices', id: 'verdict', role: 'group', 'aria-label': 'Verdict' },
        el('button', { class: r.verdict === 'approve' ? 'on' : '', 'data-verdict': 'approve', 'aria-pressed': String(r.verdict === 'approve'), onclick: () => decide('approve') }, 'Approve'),
        el('button', { class: r.verdict === 'reject' ? 'on' : '', 'data-verdict': 'reject', 'aria-pressed': String(r.verdict === 'reject'), onclick: () => decide('reject') }, 'Reject')),
      el('p', {}, el('button', { id: 'copy-review', class: 'main wide', onclick: () => send(a, r) }, 'Copy review for Fable')),
      was ? el('p', { id: 'sent', class: was.failed ? 'fail' : '' }, was.said, was.folder && [' ', el('button', { onclick: () => LABAPP.post('/api/reviews/show').catch(() => {}) }, 'Show the folder')]) : null,
      el('p', { class: 'dim' }, 'Nothing on this computer changes the asset. Your verdict travels in the review, and the session you give it to records it.'),
      notes(r),
      el('details', { class: 'fold', id: 'read-review', ontoggle: e => { if (e.target.open) e.target.lastChild.textContent = textOf(a, r) } }, el('summary', {}, 'Read it first'), el('pre', { class: 'ran' })),
      el('p', {}, again(a)),
    ]
  }
  // Put the review where Ctrl+V finds it, and keep it as a dated file: in the reviews folder through the app's
  // server, or as a download when the page is a plain file.
  function send(a, r) {
    const text = textOf(a, r)
    LABUI.copy(text, async () => {
      let name = a.id + '-' + R.when().replace(' ', '-').replace(':', '') + '.txt'
      try {
        if (LABAPP.on) { name = (await LABAPP.post('/api/review/' + encodeURIComponent(a.id), { text })).name; sent[a.id] = { name, text, folder: true, said: 'Copied: paste it into a session with Fable. Also saved in your reviews folder as ' + name + '.' } }
        else {
          const link = el('a', { href: 'data:text/plain;charset=utf-8,' + encodeURIComponent(text.replace(/\n/g, '\r\n')), download: name })
          document.body.append(link); link.click(); link.remove()
          sent[a.id] = { name, text, said: 'Copied: paste it into a session with Fable. Also saved to your downloads as ' + name + '.' }
        }
      } catch (e) { sent[a.id] = { name: '', text, failed: true, said: 'Copied, but the file could not be saved: ' + e.message } }
      lead(); LABUI.panel()
    })
  }
  // starting again asks once more first: a review is an hour of someone's attention
  let sure = ''
  function again(a) {
    if (sure !== a.id) return el('button', { class: 'quiet', id: 'start-again', onclick: () => { sure = a.id; LABUI.panel() } }, 'Start a new review')
    return el('span', { class: 'row', id: 'really' }, 'Clear every score and note?', el('button', { id: 'yes-again', onclick: () => { sure = ''; all[a.id] = R.fresh(a.id, LABUI.stampOf(a.id)); step[a.id] = 0; editing = 0; keep(a.id); LABUI.panel(); pins() } }, 'Yes, clear it'), el('button', { class: 'quiet', onclick: () => { sure = ''; LABUI.panel() } }, 'No'))
  }
  function make(a) {
    if (!a) return el('p', { class: 'dim', style: 'margin-top:12px' }, 'This is the prop the game has today, here to compare with. Reviews are for the lab\'s own assets.')
    const r = reviewOf(a.id), at = stepOf(a.id)
    if (sure && sure !== a.id) sure = ''
    return [
      steps(r, at),
      // the asset has moved on under the review: say so, once, at the top
      R.begun(r) && r.stamp && r.stamp !== LABUI.stampOf(a.id) ? el('p', { class: 'changed', id: 'changed' }, 'This asset has changed since you began this review. Carry on, or start a new one from the verdict page.') : null,
      at === VERDICT ? verdict(a, r) : question(a, r, at),
    ]
  }

  LABUI.addTab({ id: 'review', label: 'Review', key: 'R', title: 'Score it, pin notes on it, approve or reject it', make })
  LABUI.shortcuts.n = () => { if (!assetOf(state().asset)) return; if (LABUI.tab() !== 'review') LABUI.setTab('review'); pinning(!ui.click) }
  LABUI.KEYS.splice(LABUI.KEYS.length - 2, 0, ['R', 'Review: scores, notes and the verdict'], ['N', 'Pin a note on the model'])
  if (LABAPP.on) LABUI.MENU.splice(LABUI.MENU.length - 1, 0, ['Open the reviews folder', '', () => LABAPP.post('/api/reviews/show').catch(() => {})])
  // Esc: first stop pinning, then close the open note, then whatever Esc did before (the comparison ends)
  const otherwise = ui.escape
  ui.escape = () => { if (ui.click) { pinning(false); return true } if (editing) { edit(0); return true } return otherwise ? otherwise() : false }
  // a review waiting on a card in the library
  LABUI.cardNotes.push(id => {
    const r = all[id], a = assetOf(id)
    if (!a || !r || !R.begun(r)) return null
    return el('div', { class: 'mine' }, r.verdict ? (R.STATUS[r.verdict] === a.status ? 'Your review: ' + R.STATUS[r.verdict] + ', and recorded' : 'Your review: ' + R.STATUS[r.verdict] + ', not yet recorded') : 'Your review: ' + answered(r) + ' of ' + Q.length + ' answered')
  })
  // for the tests: the reviews as they are, and whether every save has landed
  LABUI.review = { of: id => all[id], step: () => stepOf(state().asset), go, pinning, edit, see, loaded, idle: () => waiting === 0 }
})()
