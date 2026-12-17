// The page's controls: the bar, the parts, the picture with its lights and views, the library, and the frame the
// side panel's tabs hang in (the tabs themselves are in panels.js). Everything seen of the asset is one `state`
// object (described at the top of core/viewer/view.js): every control changes the state, and the picture is drawn
// again from it. The state is also the text after # in the address, so a link brings back exactly this view.
// The command line opens the page with ?cli=1 and gets none of this.
const LABUI = (() => {
  if (new URLSearchParams(location.search).has('cli')) { document.body.classList.add('cli'); return null }
  const V = LABVIEW, K = LAB, cat = V.catalogue(), $ = id => document.getElementById(id)
  // el('button', { class: 'on', onclick: f }, 'text', child, ...): one element
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag)
    for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) e.setAttribute(k, v) }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) e.append(kid)
    return e
  }
  const assetOf = id => cat.assets.find(a => a.id === id), propOf = id => cat.legacy.find(l => l.id === id)
  // 'chin turret' and 'hangar-drum' as a person reads them
  const words = id => { const w = String(id).replace(/-/g, ' '); return w[0].toUpperCase() + w.slice(1) }
  const nameOf = id => (assetOf(id) || {}).name || words(id)
  // what a control is for, with the key that does the same
  const tip = (text, key) => text + ' (' + key + ')'
  // the light a window opens on comes first: the plugin says which (`opens`)
  const lights = [...cat.lights.filter(l => l.opens), ...cat.lights.filter(l => !l.opens)]
  const VIEWS = [['three-quarter', 'Three-quarter', 'Q'], ['front', 'Front', 'F'], ['side', 'Side', 'S'], ['top', 'Top', 'T']]

  let state = {}, tab = 'settings', lastInfo = null, ready = false, drawn = false
  // What is shown that is not part of a view, and so is in no link:
  //   split: { with: 'previous' or a prop of the game, at: 0 to 1 }  the older one, drawn left of a line across the picture
  //   beside: a picture of the real thing shown next to the model
  //   groups, folds: which groups of parts and which sections of the panel are open
  //   gizmos: whether the axis ball and the hinge handles are shown over the picture (gizmos.js)
  const ui = { split: null, beside: null, groups: {}, folds: {}, gizmos: true }
  const tabs = []                                      // { id, label, make(asset) -> what it shows }
  const afterDraw = []                                 // called after each picture (a review's pins follow the model)
  const afterControls = []                             // called when the controls are brought up to date (the review's button in the bar)

  // ---- drawing ----
  const aspect = () => { const b = $('view').getBoundingClientRect(); return b.width / Math.max(1, b.height) }
  // As many picture points to a screen point as the quality asks for (the host's own table says how many), but
  // never more points in all than it allows: a large window on a fine screen gets fewer to the screen point.
  function points() {
    const box = $('view').getBoundingClientRect(), q = V.quality()
    let per = Math.min(window.devicePixelRatio || 1, q.sharpness) * q.share
    const all = box.width * box.height * per * per
    if (all > q.most) per *= Math.sqrt(q.most / all)
    return [Math.max(64, Math.round(box.width * per)), Math.max(64, Math.round(box.height * per))]
  }
  // the older one of a comparison: this asset's previous version, or the prop the game has today
  const older = () => ui.split.with === 'previous' ? Object.assign({}, state, { version: 'previous' }) : Object.assign({}, state, { asset: ui.split.with, set: {}, part: null, hide: null, version: 'current' })
  // ---- nothing waits for paint ----
  // Painting a skin takes seconds. The window does not wait for it: it draws a stand-in at once (the shape as newly
  // built, each part that has only moved drawn as it was last painted: standIn() in core/viewer/view.js) and has
  // the skin painted on the computer's other cores (LABPOOL). When the paint is there the picture is drawn again.
  // While a slider is dragged only a small skin is asked for, and only if nothing has moved: wear, say.
  // If the page cannot paint on the side it paints as it used to, with "Working" over the picture.
  let aside = typeof LABPOOL !== 'undefined' && LABPOOL.on(), dragging = false, asked = '', final = false       // final: the picture in the window is the painted one
  const live = () => aside ? Object.assign({}, state, { live: true }) : state
  const coarse = () => Object.assign({}, state, { quick: true })
  const painted = () => !aside || V.has(state)
  function paintAside(info) {
    const only = info.subject.standIn, want = dragging ? coarse() : state
    // dragging: a small skin, when the stand-in shows nothing new (paint is all that changed)
    if (dragging && (!only || only.moved || only.reshaped || only.plain || V.has(want))) return
    // turning the view while it paints asks for nothing new: the same skin is on its way
    const key = JSON.stringify([want.asset, want.version, want.set, !!want.quick, !!want.far, want.view])
    if (asked === key) return
    asked = key; $('painting').hidden = false
    V.prepare(want).then(() => { if (asked === key) asked = ''; soon(false) },
      e => { aside = false; asked = ''; $('painting').hidden = true; console.warn('painting on the side is off: ' + e.message); slowly(() => draw(false)) })
  }
  function draw(quick) {
    const [w, h] = points(), now = aside ? live() : Object.assign({}, state, { quick })
    // the small skin a drag asked for, until the full one is there
    if (aside && !V.has(state) && V.has(coarse())) now.quick = true
    try {
      let o = {}
      if (ui.split) {
        // both under one camera: it frames the box that holds the two of them. The older is drawn first and kept
        // as a picture of its own, laid over the left of the newer.
        const was = Object.assign(older(), { quick }), a = V.scene(V.fill(was)).focus, b = V.scene(V.fill(now)).focus
        const focus = { min: a.min.map((v, k) => Math.min(v, b.min[k])), max: a.max.map((v, k) => Math.max(v, b.max[k])) }
        focus.size = K.v3sub(focus.max, focus.min); focus.centre = K.v3mid(focus.min, focus.max)
        o = { focus, points: [...V.scene(V.fill(was)).points, ...V.scene(V.fill(now)).points] }
        const c = $('before'), pic = V.tile(was, w, h, o); c.width = w; c.height = h; c.getContext('2d').drawImage(pic, 0, 0)
      }
      lastInfo = V.frame(now, w, h, o)
      final = !lastInfo.subject.standIn && !now.quick
      if (aside) { if (painted()) $('painting').hidden = true; else paintAside(lastInfo) }
      const st = V.fill(state)
      say(lastInfo.camera.cropped ? 'It does not all fit from here: under this light the camera cannot stand further back. ' + lights[0].short + ' light shows the whole.'
        : lastInfo.camera.nearer ? 'Under this light the camera cannot stand that far back, so it is nearer than you put it. ' + lights[0].short + ' light shows the whole.'
        : st.game ? 'The game\'s own camera, where the game shows it. It cannot be turned.' : '')
      // the first picture: the page has started (start.js watches for it)
      if (!drawn) { drawn = true; LABSTART.done() }
    } catch (e) { final = true; say(e.message, true); LABSTART.fail(e) }
    tools()
    for (const f of afterDraw) f()
  }
  // draw at the next frame, however many changes arrive before it
  let waiting = 0, wantQuick = false
  function soon(quick) { wantQuick = quick; if (!waiting) waiting = requestAnimationFrame(() => { waiting = 0; draw(wantQuick) }) }
  // something that takes a second or two (building a shape and painting its skin): say so first, then do it
  function slowly(work) {
    $('busy').hidden = false
    setTimeout(() => { try { work() } finally { $('busy').hidden = true; ready = true } }, 30)
  }
  // a line under the picture: something the person should know about this view, or what went wrong
  function say(text, fail) { const h = $('hint'); h.textContent = text || ''; h.hidden = !text; h.classList.toggle('fail', !!fail) }

  // ---- the state ----
  // change the state. how.quick: a small skin, at once (a slider being dragged). how.slow: this needs a new shape.
  // how.panel: the side panel shows something that has changed with it.
  function change(part, how = {}) {
    state = Object.assign({}, state, part)
    // a camera a hand turned under the asset comes up again when the light changes to one with a floor
    if (state.cam && state.cam.pitch < tilt(state.cam.pitch)) state.cam = Object.assign({}, state.cam, { pitch: tilt(state.cam.pitch) })
    dragging = !!how.quick; final = false
    history.replaceState(null, '', V.link(state))
    LABAPP.remember({ link: V.link(state) })
    controls()
    if (how.slow && aside) { draw(false); if (how.panel !== false) panel() }
    else if (how.slow) slowly(() => { draw(false); if (how.panel !== false) panel() })
    else { soon(!!how.quick); if (how.panel) panel() }
  }
  // the view an asset opens on: the whole of it, filling the picture
  const opening = (asset, keep = {}) => Object.assign({ asset, light: lights[0].id, fit: true }, keep)
  // show a whole state (a link, the place last left, another asset)
  function open(st) {
    state = st; ui.split = null; ui.beside = null
    history.replaceState(null, '', V.link(state)); LABAPP.remember({ link: V.link(state) })
    dragging = false; final = false
    closeLayers(); controls(); if (aside) { draw(false); panel(); ready = true } else slowly(() => { draw(false); panel() })
  }
  function choose(asset, part = null) {
    if (asset === state.asset) {
      // the camera stays where it is: a click on the model must not make the view jump. "Zoom to it" goes nearer.
      if (part) openGroupOf(part)
      return change(Object.assign({ part }, fixed() ? {} : { cam: V.camFor(live(), part, aspect()) }), { slow: true, panel: true })
    }
    // the light and how it is drawn stay as they are; the rest starts again
    const keep = {}; for (const k of ['light', 'film', 'mode']) if (state[k] !== undefined) keep[k] = state[k]
    open(opening(asset, keep))
  }
  // the game's own cameras stand where they stand: the one the game shows it from, and the one at the asset's eye
  const fixed = () => { const st = V.fill(state); return st.game || (!st.cam && /^eye/.test(st.view)) }
  // how far a hand may tilt the camera: to straight above, and to straight below where the light has no floor
  const tilt = pitch => Math.max((lights.find(l => l.id === V.fill(state).light) || {}).floor ? -15 : -89, Math.min(89, pitch))
  // fill the picture with what is selected (or the whole), seen from where the camera is now
  function zoomTo() { if (fixed()) return; const cam = V.camOf(live(), aspect()); change({ cam: V.aim(live(), cam.yaw, cam.pitch, aspect()) }) }
  const known = st => !!(st && st.asset && (assetOf(st.asset) || propOf(st.asset)))
  const first = () => cat.assets.length ? cat.assets[0].id : cat.legacy[0].id

  // ---- the bar ----
  function bar() {
    const a = assetOf(state.asset)
    $('name').textContent = nameOf(state.asset)
    $('status').textContent = a ? words(a.status) : 'In the game today'; $('status').className = 'status ' + (a ? a.status : '')
    $('about').textContent = a ? a.about[0].toUpperCase() + a.about.slice(1) : 'Built by the game\'s own code, for comparison'; $('about').title = $('about').textContent
    for (const b of $('quality').children) b.classList.toggle('on', b.dataset.level === V.quality().level)
  }
  function setQuality(level) { V.quality(level); LABAPP.remember({ quality: level }); bar(); soon(false) }
  const MENU = [
    ['Save this picture', '', () => slowly(() => { const b = $('view').getBoundingClientRect(); save(V.kept(() => V.picture(state, Math.round(b.width), Math.round(b.height))), state.asset) })],
    ['Save the contact sheet', '', () => slowly(() => save(V.kept(() => V.sheet(state, { tile: 384 })), state.asset + '.sheet'))],
    ['Show the painted skin', '', () => slowly(() => show(V.tile(Object.assign({}, state, { view: 'skin' }), 1024, 1024), 'The painted skin of ' + nameOf(state.asset)))],
    ['Open a copied link', 'Ctrl+V', () => { const hint = () => say('Copy the link, then press Ctrl+V in this window.'); if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(openLink, hint); else hint() }],
    ['Keyboard shortcuts', '?', () => keys(true)],
  ]
  function menu(open) {
    const m = $('menu'); m.hidden = !open; $('more').setAttribute('aria-expanded', !!open)
    if (!open) return
    m.textContent = ''
    for (const [label, key, act] of MENU) m.append(el('button', { role: 'menuitem', onclick: () => { menu(false); act() } }, label, key && el('span', {}, key)))
    const b = $('more').getBoundingClientRect(); m.style.top = b.bottom + 4 + 'px'; m.style.right = Math.max(8, window.innerWidth - b.right) + 'px'
  }

  // ---- the parts, in the asset's own groups ----
  const groupKey = (a, g) => a.id + '/' + g.name
  // a group is open if the person opened it, or it holds the selected part, or the asset has few parts
  const isOpen = (a, g) => { const k = ui.groups[groupKey(a, g)]; return k !== undefined ? k : a.parts.length <= 12 || g.parts.includes(state.part) }
  function openGroupOf(part) { const a = assetOf(state.asset), g = a && a.groups.find(g => g.parts.includes(part)); if (g) ui.groups[groupKey(a, g)] = true }
  let partsShown = ''
  function parts() {
    const a = assetOf(state.asset), box = $('parts'), now = JSON.stringify([state.asset, state.part, state.hide, a && a.groups.map(g => isOpen(a, g))])
    if (now === partsShown) return
    partsShown = now; box.textContent = ''
    box.append(el('h2', {}, 'Parts'))
    if (!a) { box.append(el('p', {}, 'This is the prop the game has today. It is one piece.')); return }
    box.append(el('button', { class: state.part ? '' : 'on', onclick: () => choose(a.id) }, 'Whole asset'))
    const flat = a.groups.length === 1 && !a.groups[0].name
    box.classList.toggle('flat', flat)
    for (const g of a.groups) {
      const open = flat || isOpen(a, g)
      if (!flat) box.append(el('button', { class: 'group' + (open ? ' open' : ''), 'aria-expanded': open, onclick: () => { ui.groups[groupKey(a, g)] = !open; LABAPP.remember({ groups: ui.groups }); parts() } }, g.name, el('span', { class: 'count' }, g.parts.length)))
      if (open) for (const p of g.parts) {
        // each part: click to select it; the mark at the right leaves it out of the picture (to see behind a wall)
        const out = (state.hide || []).includes(p)
        const toggle = e => { e.stopPropagation(); const h = (state.hide || []).filter(x => x !== p); change({ hide: out ? (h.length ? h : null) : h.concat(p) }) }
        box.append(el('button', { class: 'part' + (p === state.part ? ' on' : '') + (out ? ' out' : ''), 'data-part': p, onclick: () => choose(a.id, p) }, words(p),
          el('span', { class: 'hide', role: 'button', title: out ? 'Put it back in the picture' : 'Leave it out of the picture, to see behind it', onclick: toggle }, out ? 'Show' : 'Hide')))
      }
    }
    const on = box.querySelector('button.part.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' })
  }
  // the selected part, named over the picture, with what can be done with it
  function chosen() {
    const st = V.fill(state), c = $('chosen'); c.hidden = !st.part
    if (!st.part) return
    c.textContent = ''
    c.append(el('strong', {}, words(st.part)), el('span', { class: 'seg' },
      el('button', { class: st.show === 'ghost' ? 'on' : '', 'data-show': 'ghost', title: tip('The rest stays, see-through', 'A'), onclick: () => change({ show: 'ghost' }) }, 'Ghost the rest'),
      el('button', { class: st.show === 'alone' ? 'on' : '', 'data-show': 'alone', title: tip('Only this part', 'A'), onclick: () => change({ show: 'alone' }) }, 'Alone')),
      el('button', { id: 'zoom-to', title: tip('Fill the picture with this part', 'Z'), onclick: zoomTo }, 'Zoom to it'),
      el('button', { class: 'quiet', title: tip('Back to the whole asset', 'Esc'), 'aria-label': 'Back to the whole asset', onclick: () => choose(state.asset) }, '✕'))
  }

  // ---- the row under the picture: lights and views, one click each ----
  function tools() {
    const st = V.fill(state), a = assetOf(state.asset), shown = st.game ? lastInfo && lastInfo.light : st.light
    for (const b of $('lights').children) b.classList.toggle('on', b.dataset.light === (shown || st.light))
    for (const b of $('views').children) b.classList.toggle('on', !st.cam && !st.game && b.dataset.view === st.view)
    // the views there is no button for: the back, a close-up, and from the asset's own eye where it has one
    const more = $('more-views'), other = [['', 'Other views'], ['back', 'Back'], ['close-up', 'Close-up']]
    if (a && a.eye) other.push(['eye', 'From its eye, as in play'], ...a.eyes.map(n => ['eye-' + n, 'From the eye: ' + n]), ['eye-close', 'From its eye, close on the part'])
    more.textContent = ''
    for (const [value, label] of other) more.append(el('option', { value }, label))
    more.value = !st.cam && other.some(o => o[0] === st.view) ? st.view : ''
  }
  const look = view => change({ view, cam: null, fit: true, game: false }, { panel: true })
  function controls() {
    bar(); parts(); chosen(); tools()
    for (const b of $('tabs').children) { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-selected', b.dataset.tab === tab) }
    const s = ui.split
    $('before').hidden = $('divide').hidden = !s; $('beside').hidden = !ui.beside
    if (s) {
      $('before').style.clipPath = 'inset(0 ' + (100 - s.at * 100) + '% 0 0)'; $('divider').style.left = s.at * 100 + '%'; $('divider').setAttribute('aria-valuenow', Math.round(s.at * 100))
      $('before-name').textContent = s.with === 'previous' ? 'Before' : 'In the game today'
    }
    for (const f of afterControls) f()
  }
  function build() {
    for (const [i, l] of lights.entries()) $('lights').append(el('button', { 'data-light': l.id, title: tip(l.note[0].toUpperCase() + l.note.slice(1), i + 1), onclick: () => change({ light: l.id }) }, l.short))
    for (const [id, label, key] of VIEWS) $('views').append(el('button', { 'data-view': id, title: tip('See it from there, filling the picture', key), onclick: () => look(id) }, label))
    $('more-views').onchange = e => { if (e.target.value) look(e.target.value) }
    for (const level of V.qualities) $('quality').append(el('button', { 'data-level': level, title: V.qualityNotes[level] ? V.qualityNotes[level][0].toUpperCase() + V.qualityNotes[level].slice(1) : null, onclick: () => setQuality(level) }, words(level)))
    for (const b of document.querySelectorAll('[data-key]')) b.title = tip(b.title, b.dataset.key)
    $('open-library').onclick = () => library(true); $('close-library').onclick = () => library(false)
    $('copy-link').onclick = copyLink
    $('more').onclick = e => { e.stopPropagation(); menu($('menu').hidden) }
    document.addEventListener('click', () => menu(false))
    $('close-over').onclick = () => { $('sheet').hidden = true }
    $('save-over').onclick = () => save($('over'), state.asset + '.picture')
    $('over').onclick = () => $('sheet-room').classList.toggle('full')
    $('keys').onclick = () => keys(false)
  }
  function setTab(id) { tab = id; LABAPP.remember({ tab }); controls(); panel() }

  // ---- turning the model: drag to turn, shift or right button to slide, wheel to zoom, click to pick a part.
  // A view button puts the camera back. ----
  function hands() {
    const c = V.canvas
    const spot = e => { const box = c.getBoundingClientRect(); return [(e.clientX - box.left) / box.width * 2 - 1, 1 - (e.clientY - box.top) / box.height * 2] }
    let from = null
    c.addEventListener('contextmenu', e => e.preventDefault())
    c.addEventListener('pointerdown', e => {
      c.setPointerCapture(e.pointerId)
      if (fixed()) { from = { x: e.clientX, y: e.clientY, fixed: true }; return }
      from = { x: e.clientX, y: e.clientY, cam: V.camOf(live(), aspect()), moved: false, slide: e.shiftKey || e.button === 2, span: K.v3len(V.scene(V.fill(live())).focus.size) }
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
      } else { cam.yaw = from.cam.yaw + dx * 0.4; cam.pitch = tilt(from.cam.pitch + dy * 0.3) }
      change({ cam })
    })
    c.addEventListener('pointerup', e => {
      const was = from; from = null
      if (!was || was.moved) return
      // what is under the pointer, through the camera the picture was drawn with (two versions side by side share one)
      const [nx, ny] = spot(e), under = () => V.hit(live(), nx, ny, aspect(), lastInfo && lastInfo.through)
      // a tool that wants the next click (a note being pinned) gets it; otherwise a click selects the part under it
      if (ui.click) return ui.click(under())
      if (!assetOf(state.asset) || V.fill(state).game) return
      const hit = under(), part = hit ? hit.part : null
      if (part !== state.part) choose(state.asset, part)
    })
    c.addEventListener('wheel', e => {
      if (fixed()) return
      e.preventDefault()
      const cam = V.camOf(live(), aspect()); cam.zoom = Math.max(0.02, Math.min(60, cam.zoom * Math.exp(-e.deltaY * 0.0015)))
      change({ cam })
    }, { passive: false })
    new ResizeObserver(() => soon(false)).observe($('view'))
    // the line between the older version and this one: drag it, or step it with the arrow keys
    const d = $('divider'), put = at => { ui.split.at = Math.max(0.02, Math.min(0.98, at)); controls() }
    d.addEventListener('pointerdown', e => { d.setPointerCapture(e.pointerId); d.dragging = true })
    d.addEventListener('pointermove', e => { if (d.dragging) { const b = $('view').getBoundingClientRect(); put((e.clientX - b.left) / b.width) } })
    d.addEventListener('pointerup', () => { d.dragging = false })
    d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') put(ui.split.at - 0.05); if (e.key === 'ArrowRight') put(ui.split.at + 0.05) })
  }

  // ---- the keyboard: every key is also named in the tooltip of the control it stands for ----
  const KEYS = [
    ['1 to ' + lights.length, 'The lights, in the order of their buttons'], ['Q  F  S  T', 'Three-quarter, front, side and top view'],
    ['G', 'As the game shows it, and back'], ['A', 'The selected part alone, or with the rest ghosted'], ['H', 'Leave the selected part out of the picture'], ['Z', 'Fill the picture with the selected part, or with the whole'],
    ['L', 'The library'], ['C', 'Copy a link to this view'], ['Ctrl+V', 'Open a link you copied: from here, from a review, or one sent to you'], ['Esc', 'Close what is open, or go back to the whole asset'], ['?', 'This list'],
  ]
  const shortcuts = {}                                 // a key -> what it does; tabs add their own
  const MOUSE = []                                     // what the mouse does on something a later script adds (the gizmos)
  function keyboard() {
    lights.forEach((l, i) => { shortcuts[i + 1] = () => change({ light: l.id }) })
    for (const [id, , key] of VIEWS) shortcuts[key.toLowerCase()] = () => look(id)
    Object.assign(shortcuts, {
      g: () => LABUI.asInGame(!LABUI.inGame()),
      a: () => { if (state.part) change({ show: V.fill(state).show === 'alone' ? 'ghost' : 'alone' }) },
      h: () => { if (state.part) change({ hide: (state.hide || []).filter(x => x !== state.part).concat(state.part), part: null }, { slow: true, panel: true }) },
      z: zoomTo, l: () => library($('library').hidden), c: copyLink, '?': () => keys($('keys').hidden),
    })
    document.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
      if (e.key === 'Escape') return escape()
      const act = shortcuts[e.key.toLowerCase()]
      if (act && [...document.querySelectorAll('.layer')].every(l => l.hidden || l.id === 'library' && e.key.toLowerCase() === 'l' || l.id === 'keys' && e.key === '?')) { e.preventDefault(); act() }
    })
  }
  // Esc closes the uppermost thing that is open; with nothing open it goes back to the whole asset
  function escape() {
    if (!$('menu').hidden) return menu(false)
    for (const id of ['keys', 'sheet', 'library']) if (!$(id).hidden) { $(id).hidden = true; if (id === 'library') soon(false); return }
    if (ui.escape && ui.escape()) return
    if (state.pin) return change({ pin: null })         // the ring a link brought with it
    if (state.part) choose(state.asset)
  }
  function keys(open) {
    const k = $('keys'); k.hidden = !open
    if (!open) return
    k.textContent = ''
    k.append(el('div', { onclick: e => e.stopPropagation() }, el('h2', {}, 'Keyboard shortcuts'), el('dl', {}, KEYS.map(([key, what]) => [el('dt', {}, el('kbd', {}, key)), el('dd', {}, what)])),
      el('h2', {}, 'With the mouse'), el('dl', {}, [['Drag', 'Turn the model'], ['Shift and drag', 'Slide it across the picture'], ['Wheel', 'Nearer and further'], ['Click', 'Select the part under the pointer'], ...MOUSE].map(([key, what]) => [el('dt', {}, key), el('dd', {}, what)])),
      el('button', { onclick: () => keys(false) }, 'Close')))
  }
  function closeLayers() { for (const id of ['keys', 'sheet', 'library']) $(id).hidden = true; menu(false) }

  // ---- the library: every asset as a small picture, with where it stands ----
  // A picture is drawn once for each version of an asset's source and kept in the browser's own storage.
  const stampOf = id => {
    const a = V.DATA.assets.find(x => x.id === id), text = (a ? a.files.map(f => V.DATA.sources[f]).join('') : '') + cat.game.commit + '2'
    let h = 5381; for (let i = 0; i < text.length; i++) h = (h * 33 ^ text.charCodeAt(i)) >>> 0
    return h.toString(36)
  }
  const thumbs = {}, wanted = []
  function thumbOf(id) {
    if (thumbs[id]) return thumbs[id]
    try { const kept = JSON.parse(localStorage.getItem('asset-lab.thumb.' + id) || 'null'); if (kept && kept.stamp === stampOf(id)) return (thumbs[id] = kept.picture) } catch (e) { /* no storage: drawn again each time */ }
    return null
  }
  // draw the pictures still missing, one at a time, so that the page stays alive between them
  function drawThumbs() {
    if ($('library').hidden || !wanted.length) return
    const id = wanted.shift(), pic = document.querySelector('#cards [data-asset="' + id + '"] .pic')
    setTimeout(() => {
      try {
        thumbs[id] = V.tile(Object.assign(opening(id), { quick: true }), 384, 288).toDataURL('image/jpeg', 0.86)
        try { localStorage.setItem('asset-lab.thumb.' + id, JSON.stringify({ stamp: stampOf(id), picture: thumbs[id] })) } catch (e) { /* storage is full or off */ }
        if (pic) { pic.textContent = ''; pic.append(el('img', { src: thumbs[id], alt: '' })) }
      } catch (e) { if (pic) pic.textContent = 'No picture' }
      drawThumbs()
    }, 40)
  }
  const cardNotes = []                                 // id -> a line under a card (a review waiting to be recorded)
  function library(open) {
    $('library').hidden = !open
    if (!open) return soon(false)                      // the small pictures were drawn in the model's own canvas
    const box = $('cards'); box.textContent = ''; wanted.length = 0
    const card = (id, name, about, status, label) => {
      const have = thumbOf(id); if (!have) wanted.push(id)
      return el('button', { class: 'card' + (id === state.asset ? ' on' : ''), 'data-asset': id, onclick: () => (id === state.asset ? library(false) : choose(id)) },
        el('div', { class: 'pic' }, have ? el('img', { src: have, alt: '' }) : 'Drawing…'),
        el('div', { class: 'text' }, el('div', { class: 'head' }, el('strong', {}, name), el('span', { class: 'status ' + status }, label)), el('div', { class: 'about' }, about[0].toUpperCase() + about.slice(1)), cardNotes.map(f => f(id))))
    }
    box.append(el('h2', {}, 'Assets'), el('div', { class: 'cards' }, cat.assets.map(a => card(a.id, a.name, a.about, a.status, words(a.status)))))
    if (cat.legacy.length) box.append(el('h2', {}, 'In the game today', el('small', {}, 'Built by the game\'s own code. Here to compare with.')),
      el('div', { class: 'cards' }, cat.legacy.map(l => card(l.id, words(l.id), 'The game\'s current prop. Its rebuilt counterpart is ' + nameOf(l.like) + '.', '', 'In the game'))))
    drawThumbs()
  }

  // ---- the side panel: one tab at a time ----
  function panel() {
    const p = $('panel'), t = tabs.find(t => t.id === tab) || tabs[0], top = p.dataset.tab === tab + ' ' + state.asset ? p.scrollTop : 0
    p.textContent = ''; p.dataset.tab = tab + ' ' + state.asset
    if (t) p.append(...[t.make(assetOf(state.asset))].flat(Infinity).filter(Boolean))
    p.scrollTop = top
  }
  function addTab(t) {
    tabs.push(t)
    $('tabs').append(el('button', { role: 'tab', 'data-tab': t.id, title: t.key ? tip(t.title || t.label, t.key) : t.title, onclick: () => setTab(t.id) }, t.label))
    if (t.key) shortcuts[t.key.toLowerCase()] = () => setTab(t.id)
  }
  // A section of the panel that folds, and stays as the person left it. sec('Look', true, ...what is in it).
  // Given one function instead, it is asked for what is in the section when the section is first opened.
  function sec(name, open, ...kids) {
    const was = ui.folds[name] === undefined ? open : ui.folds[name], later = kids.length === 1 && typeof kids[0] === 'function' ? kids[0] : null
    const body = el('div', {}, later ? (was ? later() : null) : kids)
    let filled = !later || was
    return el('details', { class: 'sec', open: was, 'data-sec': name, ontoggle: e => {
      ui.folds[name] = e.target.open; LABAPP.remember({ folds: ui.folds })
      if (e.target.open && !filled) { filled = true; body.append(...[later()].flat(Infinity).filter(Boolean)) }
    } }, el('summary', {}, name), body)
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
      box.append(el('p', {}, el('button', { disabled: !!r.busy, onclick: go }, r.busy ? 'Working… ' + Math.round(r.busy) + ' s' : label), note && [' ', el('small', {}, note)]))
      if (r.output) box.append(el('pre', { class: 'ran ' + (r.code ? 'fail' : '') }, r.output.trim()))
      for (const f of r.files || []) box.append(el('p', {}, el('button', { onclick: () => showFile(f.url, f.name) }, 'Show ' + f.name)))
    }
    async function go() {
      runs[key] = { busy: 0.1 }; fill()
      try { const job = await LABAPP.run(request, j => { runs[key] = j.done ? j : { busy: j.seconds || 0.1 }; fill() }); if (job.files.length) showFile(job.files[0].url, job.files[0].name) }
      catch (e) { runs[key] = { output: e.message, code: 1 }; fill() }
    }
    fill()
    return box
  }
  // a picture the server made, shown large like the page's own
  function showFile(url, name) {
    const img = new Image()
    img.onload = () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); show(c, name) }
    img.src = url
  }

  // ---- a big picture over the window (a contact sheet, a comparison, the skin) ----
  function show(canvas, name) {
    const o = $('over'); o.width = canvas.width; o.height = canvas.height; o.getContext('2d').drawImage(canvas, 0, 0)
    $('sheet-name').textContent = name || ''; $('sheet-room').classList.remove('full'); $('sheet').hidden = false
    soon(false)                                        // the model's own canvas was used to make it
  }
  function save(canvas, name) {
    const a = el('a', { href: canvas.toDataURL('image/png'), download: 'asset-lab.' + name + '.png' })
    document.body.append(a); a.click(); a.remove()
  }
  // put text where Ctrl+V finds it. then(): what to do once it is there
  function copy(text, then) {
    const byHand = () => { const t = el('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); then() }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(then, byHand); else byHand()
  }
  // A link pasted into the window opens its view: the app's own window has no address bar to paste it into.
  // text: anything with a link in it (a line of a review, a whole message).
  function openLink(text) {
    const found = /#[a-z]+=[^\s"'<>]*/i.exec(String(text || '')), st = found && V.unlink(found[0])
    if (!known(st)) { say('That is not a link to a view of an asset here. Copy one with "Copy link", or from a review.', true); return false }
    open(st); return true
  }
  function copyLink() { copy(location.href, () => { $('copy-link').textContent = 'Copied'; setTimeout(() => { $('copy-link').textContent = 'Copy link' }, 1200) }) }

  build(); hands(); keyboard()
  document.addEventListener('paste', e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return
    const text = e.clipboardData ? e.clipboardData.getData('text') : ''
    if (/#[a-z]+=/i.test(text)) { e.preventDefault(); openLink(text) }
  })
  window.addEventListener('hashchange', () => { if (location.hash !== V.link(state)) { const st = V.unlink(location.hash); open(known(st) ? st : opening(first())) } })
  // When every script of the page has run (the tabs have added themselves): the quality this computer was last set
  // to, then the first picture. A window starts at medium: it is smooth on a laptop's graphics, and High is one
  // click away. With no link in the address it opens where the person left off; the first time, on the first asset.
  if (LABAPP.note) { $('notice-text').textContent = LABAPP.note; $('notice').hidden = false; $('hide-notice').onclick = () => { $('notice').hidden = true; soon(false) } }
  document.addEventListener('DOMContentLoaded', () => LABAPP.remembered.then(place => {
    V.quality(V.qualities.includes(place.quality) ? place.quality : V.qualities.includes('medium') ? 'medium' : V.quality().level)
    Object.assign(ui.groups, place.groups); Object.assign(ui.folds, place.folds); ui.gizmos = place.gizmos !== false
    if (tabs.some(t => t.id === place.tab)) tab = place.tab
    const linked = location.hash.length > 1 && V.unlink(location.hash), last = place.link && V.unlink(place.link)
    open(known(linked) ? linked : known(last) ? last : opening(first()))
  }))
  return {
    state: () => state, live, aside: () => aside, ready: () => ready && $('busy').hidden && final && !waiting, info: () => lastInfo, change, choose, open, opening, look, setTab, tab: () => tab,
    // for the tabs (panels.js, and the review): the page's own building blocks
    el, cat, ui, lights, assetOf, propOf, nameOf, words, tip, aspect, fixed, tilt, draw, soon, slowly, say, panel, controls, addTab, sec, ran, show, showFile, save, copy, shortcuts, KEYS, MOUSE, MENU, afterDraw, afterControls, cardNotes, stampOf, openLink,
    // set by panels.js: seeing the asset as the game shows it
    asInGame: () => {}, inGame: () => false,
  }
})()
