// The two gizmos that lie over the picture, as a 3D editor has them. Both are a quiet way to do what the page
// already does, and neither is part of a view: no link and no command-line picture has them.
//   the axis ball, in a corner: which way the asset is turned. Red is its right, green is up, blue is its front,
//     each named in the asset's own words (`sides` where it declares itself: a B-17's nose and right wing). A click
//     on an end looks at the asset from that side; a drag on the ball turns the camera; beside it are three small
//     buttons to come nearer, go further, and slide the view.
//   the hinge handles: when the selected part is one a setting moves (a flap, the gear, a turret), a coloured arc
//     on its real hinge, as long as the setting's travel, with a handle where the part stands now. Dragging the
//     handle changes that setting, as its slider does and within the same limits. The asset says where the hinge
//     is (`moves`); `hinges()` in the viewer hands it over as the asset stands in this view.
// X hides both, and shows them again.
const LABGIZMO = LABUI && (() => {
  const V = LABVIEW, K = LAB, { el, ui, tip, change, aspect } = LABUI, $ = id => document.getElementById(id)
  const NS = 'http://www.w3.org/2000/svg', svg = (tag, props = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(props)) if (v != null && v !== false) e.setAttribute(k, v); e.append(...kids.filter(k => k != null)); return e }
  // The only colours of the page that are not grey: one for each of the asset's three directions. They lie over
  // the picture, are small, and go away with one key. Muted, so that they tint nothing round them.
  const AXIS = ['#d2504a', '#74b04c', '#4a86d6']
  // the six ways to look at an asset: which side, along which axis, and where the camera then stands
  const SIDES = [
    { side: 'right', axis: 0, dir: [1, 0, 0], yaw: 90, pitch: 0 }, { side: 'left', axis: 0, dir: [-1, 0, 0], yaw: -90, pitch: 0 },
    { side: 'up', axis: 1, dir: [0, 1, 0], yaw: 0, pitch: 89 }, { side: 'down', axis: 1, dir: [0, -1, 0], yaw: 0, pitch: -89 },
    { side: 'front', axis: 2, dir: [0, 0, 1], yaw: 0, pitch: 0 }, { side: 'back', axis: 2, dir: [0, 0, -1], yaw: 180, pitch: 0 },
  ]
  const namesOf = () => (LABUI.assetOf(LABUI.state().asset) || {}).sides || { front: 'Front', back: 'Back', right: 'Right', left: 'Left', up: 'Up', down: 'Down' }
  const from = (side, names) => side === 'up' ? 'above' : side === 'down' ? 'below' : 'the ' + names[side].toLowerCase()
  const cam = () => V.camOf(LABUI.live(), aspect())
  const shown = () => ui.gizmos !== false

  // ---- the axis ball ----
  const SIZE = 104, ARM = 30
  // where the asset's three directions point in the picture: [across, up, away] for each, as the camera sees them
  function directions(through) {
    const far = K.v3dist(through.pos, through.at), step = far * 0.02, a = aspect(), o = V.spot(LABUI.live(), through.at, a, through)
    return SIDES.map(s => { const p = V.spot(LABUI.live(), K.v3mad(through.at, s.dir, step), a, through), k = through.tanY * p.far / step; return [(p.x - o.x) * a * k, (p.y - o.y) * k, (p.far - o.far) / step] })
  }
  function ball() {
    const nav = $('nav'), info = LABUI.info()
    nav.hidden = !shown() || !info || !info.through || LABUI.fixed()
    if (nav.hidden) return
    const names = namesOf(), dirs = directions(info.through), floor = LABUI.tilt(-89) > -89
    const ends = SIDES.map((s, i) => ({ s, x: dirs[i][0] * ARM, y: -dirs[i][1] * ARM, away: dirs[i][2], main: i % 2 === 0 })).sort((a, b) => b.away - a.away)
    const g = $('ball'); g.textContent = ''
    g.append(svg('circle', { class: 'pad', r: SIZE / 2 - 2 }))
    for (const e of ends) {
      const colour = AXIS[e.s.axis], off = e.s.side === 'down' && floor
      const title = off ? 'From below: not under this light, whose floor is in the way' : 'See it from ' + from(e.s.side, names)
      if (e.main) g.append(svg('line', { x2: e.x, y2: e.y, stroke: colour, 'stroke-width': 2.5, 'stroke-linecap': 'round' }))
      const dot = svg('circle', { class: 'end' + (off ? ' off' : ''), 'data-side': e.s.side, cx: e.x, cy: e.y, r: e.main ? 8 : 5.5, fill: e.main ? colour : '#1c1c1c', stroke: colour, 'stroke-width': 1.5, tabindex: off ? null : 0, role: 'button', 'aria-label': title }, svg('title', {}, title))
      g.append(dot)
      // the word for a main end stands outside it, away from the middle; an end that points at the camera has it beside it
      if (e.main) { const l = Math.hypot(e.x, e.y), ux = l > 6 ? e.x / l : 0.7, uy = l > 6 ? e.y / l : -0.7; g.append(svg('text', { x: e.x + ux * 12, y: e.y + uy * 12 + 3.5, 'text-anchor': ux > 0.35 ? 'start' : ux < -0.35 ? 'end' : 'middle' }, names[e.s.side])) }
    }
  }
  // Look at it from a side: the camera turns about what it looks at, as far off as it was. A click on the end that
  // already faces you goes round to the opposite side, whose own end is then hidden behind it.
  function lookFrom(side) {
    const c = cam(), same = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180) < 0.5
    let s = SIDES.find(s => s.side === side)
    if (Math.abs(c.pitch - s.pitch) < 0.5 && (s.axis === 1 || same(c.yaw, s.yaw))) s = SIDES.find(o => o.axis === s.axis && o !== s)
    if (LABUI.tilt(s.pitch) !== s.pitch) return        // from below, under a light with a floor
    change({ cam: Object.assign(c, { yaw: s.yaw, pitch: s.pitch }), game: false })
  }
  // a drag that begins on `e`: f(dx, dy, start) for each move, where start is the camera as the drag began
  function drag(e, f, done) {
    const at = { x: e.clientX, y: e.clientY, cam: LABUI.fixed() ? null : cam(), moved: false }
    const move = m => { const dx = m.clientX - at.x, dy = m.clientY - at.y; if (!at.moved && Math.hypot(dx, dy) < 4) return; at.moved = true; if (at.cam) f(dx, dy, at.cam) }
    const up = u => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (done) done(at.moved, u) }
    addEventListener('pointermove', move); addEventListener('pointerup', up); e.preventDefault()
  }
  const zoomBy = k => { if (LABUI.fixed()) return; const c = cam(); c.zoom = Math.max(0.02, Math.min(60, c.zoom * k)); change({ cam: c }) }
  function buildNav() {
    const nav = $('nav')
    const ballSvg = svg('svg', { id: 'ball-svg', width: SIZE + 60, height: SIZE + 20, viewBox: [-(SIZE / 2 + 30), -(SIZE / 2 + 10), SIZE + 60, SIZE + 20].join(' ') }, svg('title', {}, tip('Which way it is turned. Click an end to see it from there; drag to turn it', 'X hides this')), svg('g', { id: 'ball' }))
    ballSvg.addEventListener('pointerdown', e => {
      const end = e.target.closest ? e.target.closest('.end') : null
      // the same turn as a drag on the picture
      drag(e, (dx, dy, c) => change({ cam: Object.assign({}, c, { yaw: c.yaw + dx * 0.8, pitch: LABUI.tilt(c.pitch + dy * 0.6) }) }), moved => { if (!moved && end && !end.classList.contains('off')) lookFrom(end.dataset.side) })
    })
    ballSvg.addEventListener('keydown', e => { const end = e.target.closest && e.target.closest('.end'); if (end && (e.key === 'Enter' || e.key === ' ') && !end.classList.contains('off')) { e.preventDefault(); e.stopPropagation(); lookFrom(end.dataset.side) } })
    // slide: the point looked at moves across the picture with the pointer, as shift and drag does on the picture
    const slide = el('button', { id: 'nav-slide', title: 'Slide the view: press and drag', 'aria-label': 'Slide the view: press and drag' }, '✥')
    slide.addEventListener('pointerdown', e => {
      const span = K.v3len(V.scene(V.fill(LABUI.live())).focus.size), high = V.canvas.clientHeight
      drag(e, (dx, dy, c) => { const y = c.yaw * K.DEG, per = span / c.zoom / high * 1.2; change({ cam: Object.assign({}, c, { pan: [c.pan[0] + Math.cos(y) * dx * per, c.pan[1] + dy * per, c.pan[2] - Math.sin(y) * dx * per] }) }) })
    })
    nav.append(ballSvg, el('div', { id: 'nav-buttons' },
      el('button', { id: 'nav-nearer', title: 'Nearer', 'aria-label': 'Nearer', onclick: () => zoomBy(1.25) }, '+'),
      el('button', { id: 'nav-further', title: 'Further', 'aria-label': 'Further', onclick: () => zoomBy(0.8) }, '−'), slide))
  }

  // ---- the hinge handles ----
  let held = null                                      // the handle being dragged: { setting, at: [[value, x, y]], k }
  const place = (through, p, w, h) => { const s = V.spot(LABUI.live(), p, w / h, through); return s.ahead ? [(s.x * .5 + .5) * w, (.5 - s.y * .5) * h, s.far] : null }
  // The arc of one hinge, in the asset's own metres: the handle's place, and the place it would have at any other
  // value of the setting. The handle stands on the side of the hinge the part is on. A part that turns about its
  // own middle (a turret, a propeller) has no such side: its handle starts toward the asset's front (or up, where
  // the hinge itself points fore and aft) and goes round with the setting, so that it shows where the part faces.
  function arcOf(hinge, through) {
    const far = K.v3dist(through.pos, hinge.at), r = far * through.tanY * 0.2
    const flat = v => K.v3mad(v, hinge.axis, -K.v3dot(v, hinge.axis))
    const about = hinge.reach < hinge.round * 0.2, ahead = Math.abs(hinge.axis[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]
    const out = about ? K.v3about(flat(ahead), [0, 0, 0], hinge.axis, hinge.value * hinge.per) : flat(hinge.toward)
    const handle = K.v3mad(hinge.at, K.v3norm(out), r)
    return { r, handle, at: value => K.v3about(handle, hinge.at, hinge.axis, (value - hinge.value) * hinge.per) }
  }
  const colourOf = hinge => AXIS[[0, 1, 2].reduce((best, k) => Math.abs(hinge.axis[k]) > Math.abs(hinge.axis[best]) ? k : best, 0)]
  const said = (hinge, value) => LABUI.assetOf(LABUI.state().asset).labels[hinge.setting] + ': ' + value + (hinge.unit ? ' ' + hinge.unit : '')
  function handles() {
    const box = $('hinges'), info = LABUI.info(), a = LABUI.assetOf(LABUI.state().asset)
    box.textContent = ''
    if (!shown() || !info || !info.through || !a || !LABUI.state().part) return
    const w = V.canvas.clientWidth, h = V.canvas.clientHeight, through = info.through
    box.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
    let list = []
    try { list = V.hinges(LABUI.live()) } catch (e) { return }
    list.forEach((hinge, n) => {
      const arc = arcOf(hinge, through), colour = colourOf(hinge), sweep = Math.abs((hinge.max - hinge.min) * hinge.per)
      // the travel: the whole of it, or a full circle where the setting goes all the way round
      const steps = Math.max(8, Math.min(96, Math.ceil(Math.min(sweep, 360) / 4))), lo = sweep > 360 ? hinge.value - 180 / Math.abs(hinge.per) : hinge.min, hi = sweep > 360 ? hinge.value + 180 / Math.abs(hinge.per) : hinge.max
      const line = Array.from({ length: steps + 1 }, (v, k) => place(through, arc.at(lo + (hi - lo) * k / steps), w, h))
      const knob = place(through, arc.handle, w, h), ends = [-1, 1].map(s => place(through, K.v3mad(hinge.at, hinge.axis, s * arc.r * 0.8), w, h))
      if (!knob || line.some(p => !p) || ends.some(p => !p)) return
      const path = line.map((p, k) => (k ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''), label = said(hinge, hinge.value)
      const title = 'Drag to move it: ' + a.labels[hinge.setting].toLowerCase() + ', from ' + hinge.min + ' to ' + hinge.max + (hinge.unit ? ' ' + hinge.unit : '')
      const grip = svg('circle', { class: 'grip', cx: knob[0], cy: knob[1], r: 7.5, fill: colour, tabindex: 0, role: 'slider', 'aria-label': title, 'aria-valuemin': hinge.min, 'aria-valuemax': hinge.max, 'aria-valuenow': hinge.value }, svg('title', {}, title))
      grip.addEventListener('pointerdown', e => take(e, hinge, through, n))
      grip.addEventListener('keydown', e => { const by = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if (by) { e.preventDefault(); e.stopPropagation(); put(hinge, snap(hinge, hinge.value + by * hinge.step * 5), { slow: true, panel: true }) } })
      box.append(svg('g', { class: 'hinge' + (held && held.n === n ? ' held' : ''), 'data-setting': hinge.setting, 'data-move': hinge.name },
        svg('line', { class: 'pin', x1: ends[0][0], y1: ends[0][1], x2: ends[1][0], y2: ends[1][1], stroke: colour }),
        svg('path', { class: 'under', d: path }), svg('path', { class: 'travel', d: path, stroke: colour }),
        svg('circle', { class: 'stop', cx: line[0][0], cy: line[0][1], r: 2.5, fill: colour }), svg('circle', { class: 'stop', cx: line[steps][0], cy: line[steps][1], r: 2.5, fill: colour }),
        grip, svg('text', { x: knob[0] + 12, y: knob[1] - 10 }, label)))
    })
  }
  // a value on the slider's own steps, within the setting's limits
  const snap = (hinge, value) => +(Math.max(hinge.min, Math.min(hinge.max, hinge.min + Math.round((value - hinge.min) / hinge.step) * hinge.step))).toFixed(4)
  // set it as the slider would, and keep the slider in step where it is on show
  function put(hinge, value, how) {
    const st = LABUI.state(), input = $('set-' + hinge.setting)
    if (input) { input.value = value; const shown = input.parentElement.querySelector('.value'); if (shown) shown.textContent = value + (hinge.unit ? ' ' + hinge.unit : '') }
    change({ set: Object.assign({}, st.set, { [hinge.setting]: value }) }, how)
  }
  // The handle is taken: every value the setting can have is laid along the arc as the camera sees it now, and the
  // handle follows the pointer to the nearest of them. It may not jump across the arc where two parts of it lie
  // over each other in the picture: it looks only a fifth of the travel either way from where it is.
  function take(e, hinge, through, n) {
    const w = V.canvas.clientWidth, h = V.canvas.clientHeight, box = V.canvas.getBoundingClientRect(), arc = arcOf(hinge, through)
    const count = Math.round((hinge.max - hinge.min) / hinge.step), at = []
    for (let k = 0; k <= count; k++) { const value = snap(hinge, hinge.min + k * hinge.step), p = place(through, arc.at(value), w, h); at.push(p ? [value, p[0], p[1]] : null) }
    held = { n, k: Math.round((hinge.value - hinge.min) / hinge.step), value: hinge.value }
    const reach = Math.max(2, Math.ceil(count / 5))
    const move = m => {
      const x = m.clientX - box.left, y = m.clientY - box.top
      let best = held.k, near = Infinity
      for (let k = Math.max(0, held.k - reach); k <= Math.min(count, held.k + reach); k++) if (at[k]) { const d = Math.hypot(at[k][1] - x, at[k][2] - y); if (d < near) { near = d; best = k } }
      if (best === held.k) return
      held.k = best; held.value = at[best][0]
      put(hinge, held.value, { quick: true })
    }
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); const value = held.value; held = null; put(hinge, value, { slow: true, panel: true }) }
    addEventListener('pointermove', move); addEventListener('pointerup', up); e.preventDefault(); e.stopPropagation()
  }

  function render() { ball(); handles() }
  function toggle() { ui.gizmos = !shown(); LABAPP.remember({ gizmos: ui.gizmos }); render() }
  buildNav()
  LABUI.afterDraw.push(render)
  LABUI.shortcuts.x = toggle
  LABUI.KEYS.splice(LABUI.KEYS.length - 1, 0, ['X', 'Hide the axis ball and the hinge handles, or show them again'])
  LABUI.MOUSE.push(['Click an end of the axis ball', 'See it from that side'], ['Drag the axis ball', 'Turn the model'], ['Drag a hinge\'s handle', 'Move the selected part, as its slider does'])
  return { toggle, shown, render }
})()
