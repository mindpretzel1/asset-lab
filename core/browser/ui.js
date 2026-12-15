// The page's controls. Everything seen is one `state` object (described at the top of core/viewer/view.js). Every
// control changes the state, and the picture is drawn again from it. The state is also the text after # in the
// address, so a link brings back exactly this view. The command line opens the page with ?cli=1 and gets none of this.
const LABUI = (() => {
  if (new URLSearchParams(location.search).has('cli')) { document.body.classList.add('cli'); return null }
  const V = LABVIEW, K = LAB, cat = V.catalogue(), $ = id => document.getElementById(id)
  // el('button', { class: 'on', onclick: f }, 'text', child, ...): one element
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag)
    for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v) }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid)
    return e
  }
  const TABS = ['settings', 'source', 'reference', 'checks', 'compare'], MODES = { lit: 'Lit', flat: 'Flat', wire: 'Wireframe', silhouette: 'Silhouette' }
  const libraryAsset = id => cat.assets.find(a => a.id === id), hangarProp = id => cat.legacy.find(l => l.id === id)
  const dirOf = id => V.DATA.assets.find(a => a.id === id).dir
  const m = v => v.toFixed(3)

  let state = {}, tab = 'settings', lastInfo = null, overlay = null

  // ---- drawing ----
  let waiting = 0, wantQuick = false
  function draw(quick) {
    // as many picture points to a screen point as the quality allows (the game's own table says how many)
    const box = $('view').getBoundingClientRect(), q = V.quality(), dpr = Math.min(window.devicePixelRatio || 1, q.sharpness) * q.share
    const w = Math.max(64, Math.round(box.width * dpr)), h = Math.max(64, Math.round(box.height * dpr))
    try { lastInfo = V.frame(Object.assign({}, state, { quick }), w, h); facts() } catch (e) { $('facts').textContent = e.message; $('facts').classList.add('fail') }
  }
  // draw at the next frame, however many changes arrive before it
  function soon(quick) { wantQuick = quick; if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; draw(wantQuick) }) }
  // something that takes a second or two (building a shape and painting its skin): say so first, then do it
  function slowly(work) {
    $('busy').hidden = false
    setTimeout(() => { try { work() } finally { $('busy').hidden = true } }, 30)
  }
  function facts() {
    const s = lastInfo.subject, b = s.bounds, size = [0, 1, 2].map(k => b.max[k] - b.min[k]), light = cat.lights.find(l => l.id === lastInfo.light)
    $('facts').classList.remove('fail')
    $('facts').textContent = state.asset + (state.part ? '/' + state.part : '') + '   ' + s.shape.triangles + ' triangles   ' + size.map(m).join(' x ') + ' m (w h d)'
      + (s.values.seed !== undefined ? '   seed ' + s.values.seed : '') + '   ' + light.label + '   game ' + cat.game.commit.slice(0, 7)
  }

  // ---- the state ----
  // change the state. how.quick: a small skin, at once (a slider being dragged). how.slow: this needs a new shape.
  function change(part, how = {}) {
    state = Object.assign({}, state, part)
    history.replaceState(null, '', V.link(state))
    controls()
    if (how.slow) slowly(() => { draw(false); if (how.panel !== false) panel() }); else soon(!!how.quick)
  }
  function choose(asset, part = null) {
    if (asset === state.asset) return change({ part }, { panel: true, slow: true })
    // a view from the eye is kept only for an asset that has one
    const to = libraryAsset(asset) || {}, view = state.view || '', has = view === 'eye' || view === 'eye-close' ? to.eye : (to.eyes || []).includes(view.slice(4)), back = /^eye/.test(view) && !has ? { view: 'three-quarter' } : {}
    change(Object.assign({ asset, part, set: {}, version: 'current', cam: null, hide: null }, back), { slow: true })
  }
  function fromLink() {
    const wanted = V.unlink(location.hash), known = wanted.asset && (libraryAsset(wanted.asset) || hangarProp(wanted.asset))
    state = Object.assign({ asset: cat.assets.length ? cat.assets[0].id : cat.legacy[0].id }, known ? wanted : {})
    closeOverlay(); controls(); slowly(() => { draw(false); panel() })
  }

  // ---- the tree, from the library's folders ----
  function tree() {
    const t = $('tree'); t.textContent = ''
    t.append(el('h2', {}, 'Library'))
    for (const a of cat.assets) {
      t.append(el('button', { class: a.id === state.asset && !state.part ? 'on' : '', title: a.about, onclick: () => choose(a.id) }, a.id, el('span', { class: 'status ' + a.status }, a.status)))
      // each part: click to select it; the mark at the right leaves it out of the picture (to see behind a wall)
      if (a.id === state.asset) for (const p of a.parts) {
        const out = (state.hide || []).includes(p)
        t.append(el('button', { class: 'part' + (p === state.part ? ' on' : '') + (out ? ' out' : ''), onclick: () => choose(a.id, p) }, p,
          el('span', { class: 'hide', title: out ? 'put ' + p + ' back' : 'leave ' + p + ' out of the picture', onclick: e => { e.stopPropagation(); const h = (state.hide || []).filter(x => x !== p); change({ hide: out ? (h.length ? h : null) : h.concat(p) }) } }, out ? 'out' : 'hide')))
      }
    }
    t.append(el('h2', { title: 'Built by the game\'s own code, read from its checkout. For comparison.' }, 'The hangar\'s own'))
    for (const l of cat.legacy) t.append(el('button', { class: l.id === state.asset ? 'on' : '', title: 'the game\'s ' + l.call, onclick: () => choose(l.id) }, l.id))
  }

  // ---- the row of controls over the picture ----
  function controls() {
    tree()
    const a = libraryAsset(state.asset), st = V.fill(state)
    $('title').textContent = a ? a.about + ' · ' + a.status : 'the hangar\'s own prop, from the game'
    $('light').value = st.light; $('film').checked = st.film; $('game').checked = st.game; $('man').value = st.man
    for (const o of [...$('view-name').options]) if (o.dataset.eye) o.remove(); else if (/^eye/.test(o.value)) o.hidden = o.disabled = !(a && a.eye)
    // the asset's own named eyes, after the true one
    for (const n of (a && a.eyes) || []) { const o = el('option', { value: 'eye-' + n }, n + ': from that eye'); o.dataset.eye = '1'; $('view-name').insertBefore(o, [...$('view-name').options].find(x => x.value === 'eye-close')) }
    $('view-name').value = st.cam ? 'free' : st.view
    for (const b of $('mode').children) b.classList.toggle('on', b.dataset.mode === st.mode)
    $('show').hidden = !st.part
    for (const b of $('show').children) b.classList.toggle('on', b.dataset.show === st.show)
    for (const b of $('tabs').children) { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-selected', b.dataset.tab === tab) }
  }
  function buildControls() {
    for (const l of cat.lights) $('light').append(el('option', { value: l.id, title: l.note }, l.label))
    const named = { eye: 'authentic: the true eye', 'eye-close': 'from the eye, close on the part' }
    for (const v of cat.views.filter(v => v !== 'skin')) $('view-name').append(el('option', { value: v, title: v === 'eye' ? cat.eye.label : '' }, named[v] || v))
    $('view-name').append(el('option', { value: 'free' }, 'turned by hand'))
    $('man').append(el('option', { value: 'none' }, 'none'), ...cat.mannequins.map(k => el('option', { value: k }, (K.MANNEQUINS[k] || { label: 'in the seat, where the asset says' }).label)))
    for (const [k, label] of Object.entries(MODES)) $('mode').append(el('button', { 'data-mode': k, onclick: () => change({ mode: k }) }, label))
    $('show').append(el('button', { 'data-show': 'ghost', onclick: () => change({ show: 'ghost' }) }, 'In place'), el('button', { 'data-show': 'alone', onclick: () => change({ show: 'alone' }) }, 'Alone'))
    for (const t of TABS) $('tabs').append(el('button', { role: 'tab', 'data-tab': t, onclick: () => { tab = t; controls(); panel() } }, t[0].toUpperCase() + t.slice(1)))
    $('light').onchange = e => change({ light: e.target.value })
    $('film').onchange = e => change({ film: e.target.checked })
    $('game').onchange = e => change({ game: e.target.checked })
    $('man').onchange = e => change({ man: e.target.value }, { slow: true, panel: false })
    $('view-name').onchange = e => { if (e.target.value !== 'free') change({ view: e.target.value, cam: null }) }
    for (const level of V.qualities) $('quality').append(el('option', { value: level }, level[0].toUpperCase() + level.slice(1)))
    $('quality').value = V.quality().level
    $('quality').onchange = e => { V.quality(e.target.value); LABAPP.remember({ quality: e.target.value }); soon(false) }
    $('copy-link').onclick = copyLink
    $('save-picture').onclick = () => slowly(() => { const box = $('view').getBoundingClientRect(); save(V.tile(state, Math.round(box.width), Math.round(box.height)), state.asset) })
    $('save-sheet').onclick = () => slowly(() => save(V.sheet(state, { tile: 384 }), state.asset + '.sheet'))
    $('close-over').onclick = closeOverlay
  }

  // ---- turning the model: drag to turn, shift or right button to slide, wheel to zoom, click to pick a part.
  // Choosing a named view in the row above puts the camera back. ----
  function hands() {
    const c = V.canvas
    // the game's own cameras stand where they stand: the hangar menu's, and the one at the eye
    const fixed = () => { const st = V.fill(state); return st.game || (!st.cam && /^eye/.test(st.view)) }
    let from = null
    c.addEventListener('contextmenu', e => e.preventDefault())
    c.addEventListener('pointerdown', e => {
      if (V.fill(state).game) return
      c.setPointerCapture(e.pointerId)
      if (fixed()) { from = { x: e.clientX, y: e.clientY, fixed: true }; return }
      from = { x: e.clientX, y: e.clientY, cam: V.camOf(state), moved: false, slide: e.shiftKey || e.button === 2, span: K.v3len(V.scene(V.fill(state)).focus.size) }
    })
    c.addEventListener('pointermove', e => {
      if (!from || from.fixed) return
      const dx = e.clientX - from.x, dy = e.clientY - from.y
      if (!from.moved && Math.hypot(dx, dy) < 4) return
      from.moved = true
      const cam = Object.assign({}, from.cam)
      if (from.slide) {
        // slide the point looked at across the picture: right is the camera's right, up is up
        const y = cam.yaw * K.DEG, per = from.span / cam.zoom / c.clientHeight * 1.2
        cam.pan = [from.cam.pan[0] + Math.cos(y) * dx * per, from.cam.pan[1] + dy * per, from.cam.pan[2] - Math.sin(y) * dx * per]
      } else { cam.yaw = from.cam.yaw + dx * 0.4; cam.pitch = Math.max(-15, Math.min(89, from.cam.pitch + dy * 0.3)) }
      change({ cam })
    })
    c.addEventListener('pointerup', e => {
      const was = from; from = null
      if (!was || was.moved || V.fill(state).game || !libraryAsset(state.asset)) return
      const box = c.getBoundingClientRect(), nx = (e.clientX - box.left) / box.width * 2 - 1, ny = 1 - (e.clientY - box.top) / box.height * 2
      const hit = V.pick(state, nx, ny, box.width / box.height)
      if (hit !== state.part) change({ part: hit }, { slow: true })
    })
    c.addEventListener('wheel', e => {
      if (fixed()) return
      e.preventDefault()
      const cam = V.camOf(state); cam.zoom = Math.max(0.3, Math.min(14, cam.zoom * Math.exp(-e.deltaY * 0.0015)))
      change({ cam })
    }, { passive: false })
    new ResizeObserver(() => soon(false)).observe($('view'))
  }

  // ---- the side panel ----
  function panel() {
    const p = $('panel'); p.textContent = ''
    const a = libraryAsset(state.asset)
    p.append(...({ settings, source, reference, checks, compare })[tab](a).flat().filter(Boolean))
  }

  // sliders, choices and switches, made from the asset's named settings; and the seed
  function settings(a) {
    if (!a) return [el('p', { class: 'dim' }, 'The hangar\'s own prop has no settings here: it is built by the game\'s code as the hangar builds it.')]
    const values = V.subject(V.fill(state)).values
    const set = (name, value, how) => change({ set: Object.assign({}, state.set, { [name]: value }) }, how)
    const rows = a.settings.filter(s => s.name !== 'seed').map(s => {
      const shown = el('span', {}, s.kind === 'number' ? values[s.name] + (s.unit ? ' ' + s.unit : '') : '')
      let input
      if (s.kind === 'number') {
        input = el('input', { type: 'range', min: s.min, max: s.max, step: s.step || (s.max - s.min) / 200, value: values[s.name], 'aria-label': s.name })
        const read = () => +(+input.value).toFixed(4)
        input.addEventListener('input', () => { shown.textContent = read() + (s.unit ? ' ' + s.unit : ''); set(s.name, read(), { quick: true }) })
        input.addEventListener('change', () => set(s.name, read(), { slow: true, panel: false }))
      } else if (s.kind === 'choice') {
        input = el('select', { 'aria-label': s.name, onchange: e => set(s.name, e.target.value, { slow: true, panel: false }) }, s.choices.map(o => el('option', { value: o, selected: o === values[s.name] }, o)))
      } else input = el('input', { type: 'checkbox', checked: !!values[s.name], 'aria-label': s.name, onchange: e => set(s.name, e.target.checked, { slow: true, panel: false }) })
      return el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', {}, s.name), shown), input, el('div', { class: 'note' }, s.note + (s.kind === 'number' ? ' (' + s.min + ' to ' + s.max + ')' : '')))
    })
    const seed = el('input', { type: 'number', min: 1, step: 1, value: values.seed, style: 'width:6em', 'aria-label': 'seed', onchange: e => set('seed', Math.max(1, Math.round(+e.target.value) || 1), { slow: true, panel: false }) })
    return [
      el('h3', {}, 'Status'),
      el('p', {}, el('span', { class: 'status ' + a.status }, a.status), ' ', el('small', {}, 'Kept in the asset\'s own file. To change it: ', el('code', {}, 'node lab.js status ' + a.id + ' approved'))),
      el('h3', {}, 'Settings'), rows,
      el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', {}, 'seed'), el('span', {})), seed, ' ',
        el('button', { onclick: () => { seed.value = +seed.value + 1; seed.dispatchEvent(new Event('change')) } }, 'Next'),
        el('div', { class: 'note' }, 'which dents, chips and rust it gets: the same seed is always the same object')),
      el('p', {}, el('button', { onclick: () => { change({ set: {} }, { slow: true }) } }, 'Back to defaults'), ' ', el('button', { onclick: () => slowly(() => show(V.tile(Object.assign({}, state, { view: 'skin' }), 1024, 1024))) }, 'Show the painted skin')),
    ]
  }

  // the real source of what is selected: the part's own file, or the asset's
  function code(text) {
    const pre = el('pre', { class: 'code' })
    for (const line of text.replace(/\n$/, '').split('\n')) {
      const at = line.search(/(^|\s)\/\/ /), l = el('span', { class: 'l' })
      if (at < 0) l.append(line || ' '); else l.append(line.slice(0, at), el('span', { class: 'c' }, line.slice(at)))
      pre.append(l)
    }
    return pre
  }
  function source(a) {
    if (!a) { const l = V.legacy(state.asset); return [el('h3', {}, 'From the game, read only'), el('p', { class: 'dim' }, 'Called as ', el('code', {}, l.call), ' in the game\'s hangar. This is the game\'s own function, as its checkout has it.'), code(l.fn().toString())] }
    const file = dirOf(a.id) + '/' + (state.part || 'asset') + '.js'
    return [el('h3', {}, file), code(V.DATA.sources[file] || '(no such file)')]
  }

  // what the asset is held to: dimensions against the model as it is now, the photos, the checklist
  function reference(a) {
    const r = a && K.REGISTRY.assets[a.id].reference
    if (!r) return [el('p', { class: 'dim' }, a ? 'This asset has no reference yet.' : 'The hangar\'s own prop has no reference. Pick the library asset it is compared with to see one.')]
    const dir = dirOf(a.id) + '/reference/', rows = K.checkDimensions(V.subject(V.fill(state)).shape, r, null, set => K.buildAsset(a.id, Object.assign({}, state.set, set))).rows
    const list = (title, items) => items && items.length ? [el('h3', {}, title), el('ul', { class: 'plain' }, items.map(i => el('li', {}, i)))] : []
    return [
      el('h3', {}, 'Dimensions (metres)'),
      el('table', {}, el('tr', {}, ['', 'reference', 'model', 'off by', ''].map(h => el('th', {}, h))), rows.map(d => el('tr', {},
        el('td', {}, d.name, d.basis ? el('small', {}, ' (' + d.basis + ')') : d.source ? el('small', {}, ' [' + d.source + ']') : ''),
        el('td', { class: 'n' }, d.expected === undefined ? '' : m(d.expected)), el('td', { class: 'n' }, d.measured === undefined ? 'not measured' : m(d.measured)),
        el('td', { class: 'n' }, d.measured === undefined ? '' : (d.off > 0 ? '+' : '') + (d.off * 100).toFixed(1) + '%'),
        el('td', { class: d.measured === undefined ? 'dim' : d.pass ? 'pass' : 'fail' }, d.measured === undefined ? '' : d.pass ? 'pass' : 'FAIL')))),
      r.figure && [el('h3', {}, 'Beside the figure'), el('p', {}, r.figure, ' ', el('button', { onclick: () => change({ man: V.fill(state).man === 'none' ? 'standing' : 'none' }, { slow: true, panel: false }) }, 'Show or hide the figure'))],
      (r.photos || []).length ? el('h3', {}, 'Period photos') : null,
      (r.photos || []).map(ph => el('figure', {}, el('img', { src: V.DATA.images[dir + ph.file], alt: ph.shows, loading: 'lazy' }),
        el('figcaption', {}, ph.material ? el('b', {}, 'Material. ') : '', ph.shows, el('br'), el('small', {}, ph.by + ', ' + ph.date + '. ' + ph.rights + '. ', el('a', { href: ph.source, target: '_blank', rel: 'noopener' }, 'source'))))),
      (r.checklist || []).length ? [el('h3', {}, 'Checklist, answered from the contact sheet'), el('ul', { class: 'plain' }, r.checklist.map(q => el('li', {}, el('b', {}, q.ask), el('br'), q.answer)))] : [],
      list('Deviations, on purpose', (r.deviations || []).map(d => d.what)),
      list('Not confirmed', r.unconfirmed),
      (r.sources || []).length ? [el('h3', {}, 'Sources'), el('ol', { class: 'plain' }, r.sources.map(s => el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.name), el('small', {}, ' (' + s.kind + ')'))))] : [],
    ]
  }

  // the checks that need no picture, on the model as it is set now
  function checks(a) {
    if (!a) return [el('p', { class: 'dim' }, 'The checks are for library assets.')]
    const def = K.REGISTRY.assets[a.id], results = K.checkShape(V.subject(V.fill(state)).shape, def, K.BUDGETS, K.HERO_BUDGETS, set => K.buildAsset(a.id, Object.assign({}, state.set, set)))
    if (a.eye) results.push(K.checkEye(V.eyeReport(Object.assign({}, state, { view: 'eye', cam: null })), def, a.eyes.map(n => ({ name: n, eye: def.eyes[n], report: V.eyeReport(Object.assign({}, state, { view: 'eye-' + n, cam: null, quick: true })) })), K.PLAY_BUDGET))
    return [
      el('h3', {}, 'Checks, on this seed and these settings'),
      el('table', {}, results.map(r => el('tr', {}, el('td', { class: r.pass ? 'pass' : 'fail' }, r.pass ? 'pass' : 'FAIL'), el('td', {}, el('b', {}, r.check), el('br'), r.summary,
        r.findings.map(f => el('div', { class: f.allowed ? 'dim' : 'fail' }, (f.allowed ? 'allowed: ' : '') + f.text)))))),
      el('p', { class: 'dim' }, 'The command line runs these for seeds 1, 2 and 3, and more: brightness against the hangar\'s own props, whether seeds look different, the far version and the poses: ', el('code', {}, 'node lab.js check ' + a.id)),
      ran({ command: 'check', asset: a.id }, 'Run every check', 'The full run, on this computer. A big asset takes a few minutes.'),
    ]
  }

  // side by side under one camera, with what differs
  function compare(a) {
    const side = (A, names) => slowly(() => show(V.compare(A, state, { tile: 360, names })))
    if (!a) { const l = hangarProp(state.asset); return [el('p', {}, 'This is the hangar\'s current prop. Its rebuilt counterpart in the library is ', el('b', {}, l.like), '.'), el('p', {}, el('button', { onclick: () => choose(l.like) }, 'Go to ' + l.like))] }
    const old = V.DATA.previous[a.id], theirs = cat.legacy.filter(l => l.like === a.id)
    return [
      el('h3', {}, 'With its previous version'),
      old ? el('p', {}, el('button', { onclick: () => side(Object.assign({}, state, { version: 'previous' }), ['previous', 'current']) }, 'Compare with ' + old.date + ' (' + old.commit.slice(0, 7) + ')'))
        : el('p', { class: 'dim' }, 'There is none yet. One appears when a commit changes the asset\'s files; this page holds the version before the newest change.'),
      el('h3', {}, 'With the hangar\'s own'),
      theirs.length ? theirs.map(l => el('p', {}, el('button', { onclick: () => side(Object.assign({}, state, { asset: l.id, set: {}, part: null }), [l.id, a.id]) }, 'Compare with ' + l.id), ' ', el('small', {}, 'the game\'s ' + l.call)))
        : el('p', { class: 'dim' }, 'The hangar has no prop of this kind.'),
      el('h3', {}, 'All views at once'),
      el('p', {}, el('button', { onclick: () => slowly(() => show(V.sheet(state, { tile: 320 }))) }, 'Show the contact sheet')),
      ran({ command: 'sheet', link: V.link(Object.assign({}, state, { part: null, cam: null })) }, 'Render the contact sheet', 'The same sheet as a session sees: made by the lab\'s own command, as this view is set and lit.'),
      old ? ran({ command: 'compare', asset: a.id }, 'Render the comparison', 'With the previous version, made by the lab\'s own command.') : null,
    ]
  }

  // ---- the lab's own commands, run on this computer by the app's server: a button, what it said, and its pictures.
  // Opened as a plain file there is no server, and no button. ----
  const runs = {}                                       // what each command last said, kept while the page is open
  function ran(request, label, note) {
    if (!LABAPP.on) return null
    const key = JSON.stringify(request), box = el('div', {})
    const fill = () => {
      const r = runs[key] || {}
      box.textContent = ''
      box.append(el('p', {}, el('button', { disabled: !!r.busy, onclick: go }, r.busy ? 'Working\u2026 ' + Math.round(r.busy) + ' s' : label), ' ', el('small', {}, note)))
      if (r.output) box.append(el('pre', { class: 'ran ' + (r.code ? 'fail' : '') }, r.output.trim()))
      for (const f of r.files || []) box.append(el('p', {}, el('button', { onclick: () => showFile(f.url) }, 'Show ' + f.name)))
    }
    async function go() {
      runs[key] = { busy: 0.1 }; fill()
      try { const job = await LABAPP.run(request, j => { runs[key] = j.done ? j : { busy: j.seconds || 0.1 }; fill() }); if (job.files.length) showFile(job.files[0].url) }
      catch (e) { runs[key] = { output: e.message, code: 1 }; fill() }
    }
    fill()
    return box
  }
  // a picture the server made, laid over the model like the page's own
  function showFile(url) {
    const img = new Image()
    img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); show(c) }
    img.src = url
  }

  // ---- a picture laid over the model (a comparison, a sheet, the skin) ----
  function show(canvas) {
    const o = $('over'); o.width = canvas.width; o.height = canvas.height; o.getContext('2d').drawImage(canvas, 0, 0)
    o.hidden = false; $('close-over').hidden = false; overlay = canvas
  }
  function closeOverlay() { $('over').hidden = true; $('close-over').hidden = true; overlay = null }
  function save(canvas, name) {
    const a = el('a', { href: canvas.toDataURL('image/png'), download: 'asset-lab.' + name + '.png' })
    document.body.append(a); a.click(); a.remove()
  }
  function copyLink() {
    const done = () => { $('copy-link').textContent = 'Copied'; setTimeout(() => { $('copy-link').textContent = 'Copy link' }, 1200) }
    const byHand = () => { const t = el('input', { value: location.href }); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); done() }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(location.href).then(done, byHand); else byHand()
  }

  buildControls(); hands()
  window.addEventListener('hashchange', () => { if (location.hash !== V.link(state)) fromLink() })
  // The quality this computer was last set to, then the first picture. A window starts at medium: it is smooth on
  // a laptop's graphics, and High is one click away.
  LABAPP.remembered.then(place => {
    const level = V.qualities.includes(place.quality) ? place.quality : V.qualities.includes('medium') ? 'medium' : V.quality().level
    V.quality(level); $('quality').value = level
    fromLink()
  })
  return { state: () => state, change, choose, overlay: () => overlay }
})()
