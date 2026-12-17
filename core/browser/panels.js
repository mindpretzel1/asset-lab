// The side panel's tabs: Settings (how the asset looks and how it is posed), Compare (with its older version, with
// the real thing, with how the game shows it) and Info (what it is, how it measures, its code). Each is made from
// the state as it is now and made again when the state changes. The frame they hang in is ui.js.
if (LABUI) (() => {
  const { el, cat, ui, change, sec, ran, show, slowly, nameOf, words, tip, assetOf, propOf, lights } = LABUI, V = LABVIEW, K = LAB, $ = id => document.getElementById(id)
  const state = () => LABUI.state(), filled = () => V.fill(LABUI.live())
  const dirOf = id => V.DATA.assets.find(a => a.id === id).dir
  // a small round "i" that shows and hides the long note of a control
  function about(label, note) {
    const text = el('div', { class: 'note', hidden: true }, note)
    const button = el('button', { class: 'info', 'aria-expanded': 'false', 'aria-label': 'About ' + label.toLowerCase(), title: 'What this does', onclick: () => { text.hidden = !text.hidden; button.setAttribute('aria-expanded', String(!text.hidden)) } }, 'i')
    return { button, text }
  }

  // ================= Settings =================
  // One control for one of the asset's named settings: a slider, a choice or a switch, with its short label. The
  // long note the asset's file gives it is behind the "i".
  function control(a, s, values) {
    const label = a.labels[s.name], id = 'set-' + s.name, unit = s.unit ? ' ' + s.unit : ''
    const set = (value, how) => change({ set: Object.assign({}, state().set, { [s.name]: value }) }, how)
    const note = about(label, s.note[0].toUpperCase() + s.note.slice(1) + (s.kind === 'number' ? '. From ' + s.min + ' to ' + s.max + unit + '.' : '.'))
    if (s.kind === 'number') {
      const shown = el('span', { class: 'value' }, values[s.name] + unit)
      const input = el('input', { type: 'range', id, 'data-setting': s.name, min: s.min, max: s.max, step: s.step || (s.max - s.min) / 200, value: values[s.name] })
      const read = () => +(+input.value).toFixed(4)
      // while it is dragged: a quick picture at once. Let go: the full one.
      input.addEventListener('input', () => { shown.textContent = read() + unit; set(read(), { quick: true }) })
      input.addEventListener('change', () => set(read(), { slow: true, panel: false }))
      return el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', { for: id }, label), shown, note.button), input, note.text)
    }
    const input = s.kind === 'choice'
      ? el('select', { id, 'data-setting': s.name, onchange: e => set(e.target.value, { slow: true, panel: false }) }, s.choices.map(o => el('option', { value: o, selected: o === values[s.name] }, words(o))))
      : el('input', { type: 'checkbox', id, 'data-setting': s.name, checked: !!values[s.name], onchange: e => set(e.target.checked, { slow: true, panel: false }) })
    return el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', { for: id }, label), input, note.button), note.text)
  }
  // which dents, chips and rust it gets: a number, but a person only wants "another one"
  function variation(values) {
    const note = about('Variation', 'Which dents, chips and rust it gets. The same number always gives the same object, so a review can name it.')
    const to = n => change({ set: Object.assign({}, state().set, { seed: Math.max(1, n) }) }, { slow: true })
    return el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', {}, 'Variation'), el('span', { class: 'value', 'data-setting': 'seed' }, 'No. ' + values.seed), note.button),
      el('div', { class: 'row' }, el('button', { disabled: values.seed <= 1, onclick: () => to(values.seed - 1) }, 'Previous'), el('button', { onclick: () => to(values.seed + 1) }, 'Another')), note.text)
  }
  const MODES = [['lit', 'Lit'], ['flat', 'Flat'], ['wire', 'Wireframe'], ['silhouette', 'Silhouette']]
  // how the picture is made, whatever the asset: the film look, the plain ways of drawing, the scale figure
  function display() {
    const st = filled(), film = about('Film look', 'The game\'s last pass: bloom, film curve, colour grade, vignette and grain. Off shows the plain picture under it.')
    const fig = about('Scale figure', 'A grey figure of known height beside the asset, with bands at eye, elbow, waist and knee.')
    return sec('Display', true,
      el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', { for: 'film' }, 'Film look'), el('input', { type: 'checkbox', id: 'film', checked: st.film, onchange: e => change({ film: e.target.checked }) }), film.button), film.text),
      el('div', { class: 'choices', id: 'mode', role: 'group', 'aria-label': 'Drawn as' }, MODES.map(([k, label]) => el('button', { class: st.mode === k ? 'on' : '', 'data-mode': k, onclick: () => change({ mode: k }, { panel: true }) }, label))),
      el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', { for: 'man' }, 'Scale figure'),
        el('select', { id: 'man', onchange: e => change({ man: e.target.value }, { slow: true, panel: false }) }, [['none', 'None']].concat(cat.mannequins.map(k => [k, K.MANNEQUINS[k] ? words(K.MANNEQUINS[k].label) : 'In its seat'])).map(([k, label]) => el('option', { value: k, selected: st.man === k }, label))), fig.button), fig.text))
  }
  // An asset's poses, for buttons: each with whether the asset stands in it now, and how to put it there. A pose
  // is the asset's own (`presets`); it sets what poses the asset and leaves how it looks alone.
  function poses(a) {
    const values = V.subject(filled()).values, posing = a.panels.filter(p => p.name !== 'Look').flatMap(p => p.settings), at = set => K.REGISTRY.resolve(a.id, set).plain
    return a.presets.map(p => {
      const want = at(p.set)
      return { name: p.name, on: posing.every(k => values[k] === want[k]), go: () => change({ set: Object.assign(Object.fromEntries(Object.entries(state().set || {}).filter(([k]) => !posing.includes(k))), p.set) }, { slow: true }) }
    })
  }
  function settings(a) {
    if (!a) return [el('p', { class: 'dim', style: 'margin-top:12px' }, 'This prop is built by the game\'s own code, as the game builds it. It has no settings here.'), display()]
    const values = V.subject(filled()).values, byName = Object.fromEntries(a.settings.map(s => [s.name, s])), rows = p => p.settings.map(n => control(a, byName[n], values))
    const look = a.panels.find(p => p.name === 'Look'), posed = a.panels.filter(p => p.name !== 'Look')
    const changed = Object.keys(state().set || {}).length > 0
    return [
      sec('Look', true, look ? rows(look) : null, values.seed !== undefined ? variation(values) : null),
      posed.map((p, i) => i === 0 && a.presets.length
        ? sec(p.name, true, el('div', { class: 'choices', id: 'poses' }, poses(a).map(x => el('button', { class: x.on ? 'on' : '', onclick: x.go }, x.name))),
          el('details', { class: 'fold', id: 'fine-tune' }, el('summary', {}, 'Fine-tune'), rows(p)))
        : sec(p.name, false, rows(p))),
      display(),
      el('p', { style: 'margin-top:12px' }, el('button', { disabled: !changed, onclick: () => change({ set: {} }, { slow: true }) }, 'Reset all settings')),
    ]
  }

  // ================= Compare =================
  // ---- the older version left of a line across the picture ----
  function compareWith(what) {
    ui.split = ui.split && ui.split.with === what ? null : { with: what, at: 0.5 }
    LABUI.controls(); slowly(() => { LABUI.draw(false); LABUI.panel() })
  }
  // ---- a picture of the real thing beside the model ----
  // every drawing view and photo the asset's reference holds: { key, title, credit, node(): the picture, drawing, view }
  function pictures(a) {
    const r = K.REGISTRY.assets[a.id].reference || {}, dir = dirOf(a.id) + '/reference/', src = f => V.DATA.images[dir + f], drawn = new Set((r.drawings || []).map(d => d.file))
    const credit = f => { const ph = (r.photos || []).find(p => p.file === f); return ph ? ph.by + ', ' + ph.date + '. ' + ph.rights + '.' : '' }
    // one view of a drawing: that part of the sheet, cut out
    const cut = (d, v) => { const [x, y, w, h] = v.crop, c = el('canvas', { width: w, height: h }), img = new Image(); img.onload = () => c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h); img.src = src(d.file); return c }
    return [
      ...(r.drawings || []).flatMap(d => d.views.map(v => ({ key: d.file + ' ' + v.name, title: 'Drawing, ' + v.name, credit: credit(d.file), node: () => cut(d, v), drawing: d, view: v }))),
      ...(r.photos || []).filter(ph => !drawn.has(ph.file)).map(ph => ({ key: ph.file, title: ph.shows, credit: credit(ph.file), node: () => el('img', { src: src(ph.file), alt: ph.shows }), photo: ph })),
    ]
  }
  // where a drawing was drawn from, as a camera's yaw and pitch. right, up: the asset's own directions that run
  // right and up on the paper. The kit's frame is left-handed, so the paper faces along up x right.
  function angleOf(v) {
    const n = K.v3cross(v.up, v.right)
    if (Math.abs(n[1]) > 0.99) return { yaw: Math.atan2(-v.up[0], -v.up[2]) / K.DEG, pitch: 89 * Math.sign(n[1]) }   // from above: the paper's up is the far side
    return { yaw: Math.atan2(n[0], n[2]) / K.DEG, pitch: Math.asin(n[1]) / K.DEG }
  }
  const angles = () => LABAPP.place().angles || {}
  function beside(item) {
    ui.beside = item
    const b = $('beside'), pic = item && item.node(); b.textContent = ''
    // a wide picture (an aircraft from the side) goes above the model, a tall one beside it
    const stack = () => $('stage').classList.toggle('stacked', !!ui.beside && (pic.naturalWidth || pic.width) > 1.5 * (pic.naturalHeight || pic.height))
    if (item) { stack(); pic.addEventListener('load', stack) }
    if (item) b.append(el('div', { class: 'pic' }, pic), el('figcaption', {}, el('div', {}, el('strong', {}, item.title), el('br'), el('small', {}, item.credit + (item.photo ? ' Turn the model to match it: the angle is kept with this photo.' : ' The model stands as the drawing shows it.'))),
      el('button', { title: tip('Back to the model alone', 'Esc'), onclick: () => beside(null) }, 'Close')))
    LABUI.controls()
    if (!item) return LABUI.panel()
    const key = state().asset + '/' + item.key
    // a drawing says how the asset is posed in it and where it is seen from; a photo's angle is the one last found by hand
    if (item.drawing) { const set = Object.assign({}, state().set, item.drawing.set), to = angleOf(item.view); slowly(() => { change({ set, cam: V.aim(Object.assign({}, state(), { set, part: null }), to.yaw, to.pitch, LABUI.aspect()), part: null }); LABUI.draw(false); LABUI.panel() }) }
    else { if (angles()[key]) change({ cam: angles()[key] }); LABUI.panel() }
  }
  LABUI.afterDraw.push(() => { const b = ui.beside, cam = state().cam; if (b && b.photo && cam) LABAPP.remember({ angles: Object.assign(angles(), { [state().asset + '/' + b.key]: cam }) }) })
  ui.escape = () => { if (ui.beside) { beside(null); return true } if (ui.split) { compareWith(ui.split.with); return true } return false }

  // ---- as the game shows it: the game's own camera and distance; for an asset with an eye, the view from it ----
  LABUI.inGame = () => { const st = filled(), a = assetOf(st.asset); return a && a.eye ? !st.cam && st.view === 'eye' : !!st.game }
  LABUI.asInGame = on => { const a = assetOf(state().asset); if (a && a.eye) LABUI.look(on ? 'eye' : 'three-quarter'); else change(on ? { game: true, film: true, mode: 'lit' } : { game: false }, { panel: true }) }

  function compare(a) {
    const st = filled(), game = about('As the game shows it', a && a.eye ? 'The view from the asset\'s own eye, through the game\'s lens in play.' : 'The game\'s own camera at the game\'s own distance, among the things the game puts round it, with its film look.')
    const inGame = sec('As the game shows it', true, el('div', { class: 'setting' }, el('div', { class: 'top' }, el('label', { for: 'game' }, 'Show it as the game does'),
      el('input', { type: 'checkbox', id: 'game', checked: LABUI.inGame(), title: tip('The game\'s own camera', 'G'), onchange: e => LABUI.asInGame(e.target.checked) }), game.button), game.text))
    const sheetOf = () => slowly(() => show(V.kept(() => V.sheet(state(), { tile: 320 })), 'Contact sheet of ' + nameOf(state().asset)))
    if (!a) { const l = propOf(state().asset); return [el('p', { style: 'margin-top:12px' }, 'This is the prop the game has today. Its rebuilt counterpart in the library is ', el('strong', {}, nameOf(l.like)), '.'), el('p', {}, el('button', { class: 'main', onclick: () => LABUI.choose(l.like) }, 'Open ' + nameOf(l.like))), inGame] }
    const old = V.DATA.previous[a.id], theirs = cat.legacy.filter(l => l.like === a.id), pics = pictures(a), on = ui.split && ui.split.with
    const changes = (A, names) => slowly(() => show(V.kept(() => V.compare(A, state(), { tile: 360, names })), 'What changed'))
    return [
      sec('Before and after', true,
        old || theirs.length ? el('div', { class: 'choices', id: 'older' },
          old && el('button', { class: on === 'previous' ? 'on' : '', 'data-with': 'previous', title: 'The version before the newest change, from ' + old.date, onclick: () => compareWith('previous') }, 'Previous version'),
          theirs.map(l => el('button', { class: on === l.id ? 'on' : '', 'data-with': l.id, title: 'The game\'s own ' + words(l.id).toLowerCase(), onclick: () => compareWith(l.id) }, 'In the game today'))) : null,
        on ? el('p', { class: 'dim' }, 'Drag the line across the picture. Left of it is the older one, under the same light, from the same place.')
          : old || theirs.length ? null : el('p', { class: 'dim' }, 'There is nothing older yet. An earlier version appears here once a change to this asset has been recorded.'),
        on ? el('p', {}, el('button', { onclick: () => changes(on === 'previous' ? Object.assign({}, state(), { version: 'previous' }) : Object.assign({}, state(), { asset: on, set: {}, part: null }), on === 'previous' ? ['before', 'now'] : [on, a.id]) }, 'Show what changed')) : null),
      pics.length ? sec('Beside the real thing', true,
        el('div', { class: 'thumbs', id: 'real' }, pics.map(p => { const pic = p.node(); return el('button', { class: ui.beside && ui.beside.key === p.key ? 'on' : '', title: p.title, onclick: () => beside(ui.beside && ui.beside.key === p.key ? null : p) }, pic, el('span', {}, p.drawing ? words(p.view.name) : p.title)) })),
        pics.some(p => p.drawing) ? el('p', {}, el('button', { onclick: () => { $('busy').hidden = false; V.overlay(state()).then(c => show(c, 'The model, in red, over the drawing'), e => LABUI.say(e.message, true)).finally(() => { $('busy').hidden = true }) } }, 'Lay the model over the drawing')) : null) : null,
      inGame,
      sec('All views on one sheet', true,
        ran({ command: 'sheet', link: V.link(Object.assign({}, state(), { part: null, cam: null })) }, 'Make the contact sheet', 'Twelve labelled views, as a session sees them.') || el('p', {}, el('button', { onclick: sheetOf }, 'Show the contact sheet')),
        old ? ran({ command: 'compare', asset: a.id }, 'Make the comparison sheet', 'This version and the one before, with what differs.') : null),
    ]
  }

  // ================= Info =================
  // the real source of what is selected, with its comments quieter than its code
  function code(text) {
    const pre = el('pre', { class: 'code' })
    for (const line of text.replace(/\n$/, '').split('\n')) {
      const at = line.search(/(^|\s)\/\/ /), l = el('span', { class: 'l' })
      if (at < 0) l.append(line || ' '); else l.append(line.slice(0, at), el('span', { class: 'c' }, line.slice(at)))
      pre.append(l)
    }
    return pre
  }
  const m = v => v.toFixed(2)
  const STATUS = { draft: 'Draft: not reviewed yet.', approved: 'Approved.', rejected: 'Rejected: it needs another pass.' }
  function info(a) {
    const s = V.subject(filled()), size = s.bounds.size
    const facts = rows => el('dl', { class: 'facts' }, rows.filter(Boolean).map(([k, v]) => [el('dt', {}, k), el('dd', {}, v)]))
    const numbers = facts([['Size', size.map(m).join(' × ') + ' m (wide, high, long)'], ['Triangles', s.shape.triangles.toLocaleString('en')],
      s.skin && ['Painted skin', s.skin.size + ' points square'], s.values.seed !== undefined && ['Variation', 'No. ' + s.values.seed], ['Game version', cat.game.commit.slice(0, 7)]])
    if (!a) { const l = V.legacy(state().asset); return [el('p', { style: 'margin-top:12px' }, 'The prop the game has today, built by the game\'s own code.'), numbers, sec('Its code', false, () => [el('p', { class: 'dim' }, 'The game calls it as ', el('code', {}, l.call), '. Read only.'), code(l.fn().toString())])] }
    const def = K.REGISTRY.assets[a.id], r = def.reference, part = state().part && a.parts.includes(state().part) ? state().part : null
    const built = set => K.buildAsset(a.id, Object.assign({}, state().set, set)), list = (title, items) => items && items.length ? [el('h3', {}, title), el('ul', { class: 'plain' }, items.map(i => el('li', {}, i)))] : []
    // the checks that need no picture, on the model as it is set now
    const results = el('div', { id: 'checked' })
    const check = () => slowly(() => {
      const all = K.checkShape(s.shape, def, K.BUDGETS, K.HERO_BUDGETS, built)
      if (a.eye) all.push(K.checkEye(V.eyeReport(Object.assign({}, state(), { view: 'eye', cam: null })), def, a.eyes.map(n => ({ name: n, eye: def.eyes[n], report: V.eyeReport(Object.assign({}, state(), { view: 'eye-' + n, cam: null, quick: true })) })), K.PLAY_BUDGET))
      results.textContent = ''
      results.append(el('table', {}, all.map(c => el('tr', {}, el('td', { class: c.pass ? 'pass' : 'fail' }, c.pass ? 'Pass' : 'Fail'), el('td', {}, el('strong', {}, words(c.check)), el('br'), c.summary, c.findings.map(f => el('div', { class: f.allowed ? 'dim' : 'fail' }, (f.allowed ? 'Allowed: ' : '') + f.text)))))))
    })
    const file = dirOf(a.id) + '/' + (part || 'asset') + '.js'
    return [
      el('p', { style: 'margin-top:12px' }, a.about[0].toUpperCase() + a.about.slice(1) + '.'),
      facts([['Status', STATUS[a.status] || words(a.status)], part && ['Selected', words(part)]]), numbers,
      sec('Checks', true, el('p', {}, el('button', { id: 'check-now', onclick: check }, 'Check it as it is set now'), ' ', el('small', {}, 'Is it closed, does it stand, is it the right size and weight.')), results,
        ran({ command: 'check', asset: a.id }, 'Run every check', 'The full run, with the checks that look at pictures. A big asset takes a few minutes.')),
      r ? sec('Measured against the real thing', false, () => {
        const rows = K.checkDimensions(s.shape, r, null, built).rows
        return [el('table', { id: 'measured' }, el('tr', {}, ['', 'Real', 'Model', 'Off by', ''].map(h => el('th', {}, h))), rows.map(d => el('tr', {},
          el('td', {}, d.name[0].toUpperCase() + d.name.slice(1), d.basis ? el('small', {}, ' (' + d.basis + ')') : ''),
          el('td', { class: 'n' }, d.expected === undefined ? '' : m(d.expected) + ' m'), el('td', { class: 'n' }, d.measured === undefined ? 'not measured' : m(d.measured) + ' m'),
          el('td', { class: 'n' }, d.measured === undefined ? '' : (d.off > 0 ? '+' : '') + (d.off * 100).toFixed(1) + '%'),
          el('td', { class: d.measured === undefined ? 'dim' : d.pass ? 'pass' : 'fail' }, d.measured === undefined ? '' : d.pass ? 'Pass' : 'Fail')))),
          r.figure ? el('p', { class: 'dim' }, r.figure) : null]
      }) : el('p', { class: 'dim' }, 'This asset has no reference to the real thing yet.'),
      r ? sec('About the real thing', false, () => [
        (r.checklist || []).length ? [el('h3', {}, 'What to look for'), el('ul', { class: 'plain' }, r.checklist.map(q => el('li', {}, el('strong', {}, q.ask), el('br'), q.answer)))] : [],
        list('Different on purpose', (r.deviations || []).map(d => d.what)), list('Not confirmed', r.unconfirmed),
        (r.sources || []).length ? [el('h3', {}, 'Sources'), el('ol', { class: 'plain' }, r.sources.map(x => el('li', {}, el('a', { href: x.url, target: '_blank', rel: 'noopener' }, x.name), el('small', {}, ' (' + x.kind + ')'))))] : [],
      ]) : null,
      sec('Its code', false, () => [el('p', { class: 'dim', id: 'code-file' }, file), code(V.DATA.sources[file] || '(no such file)')]),
    ]
  }

  LABUI.compareWith = compareWith; LABUI.beside = beside; LABUI.pictures = pictures; LABUI.poses = poses
  LABUI.addTab({ id: 'settings', label: 'Settings', make: settings })
  LABUI.addTab({ id: 'compare', label: 'Compare', make: compare })
  LABUI.addTab({ id: 'info', label: 'Info', make: info })
})()
