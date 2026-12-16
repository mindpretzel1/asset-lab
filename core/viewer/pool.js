// Painting off to one side, for the window. An asset's skin takes seconds to paint, and painted on the page's own
// thread it stops the window for all of them. LABPOOL paints on the computer's other cores instead: each worker
// loads the lab's scope and the assets (the same text the page runs), builds the shape it is asked for, and paints
// some bands of the sheet; one of them then puts the bands together. The painter is the kit's own, in the kit's
// own three steps (skinPlan in core/kit/skin.js), so the sheet is the one paintSkin() gives, byte for byte.
// The command line never comes here: it paints as it always did.
//
// A worker keeps the plan of the last shapes it painted, and what the shape alone says of every point of its bands.
// A setting that changes only the paint (wear) is then painted again in a fraction of the time: nothing is searched.
const LABPOOL = (() => {
  // ---- the worker's side: this function's text is run in each worker, after the lab's scope ----
  function painter() {
    const K = LAB, previous = {}, bits = new Float64Array(1), words = new Uint32Array(bits.buffer), names = new Map()
    let DATA = null
    const kept = new Map()                             // sheet size -> { key, plan, fields: { 'y0 y1': {} } }: the last shape at each size
    const registryFor = (id, version) => {
      if (version !== 'previous') return K.REGISTRY
      if (!previous[id]) { const r = previous[id] = K.makeRegistry(); for (const [f, text] of Object.entries(DATA.previous[id].files)) K.runSource(K, text, f, { asset: r.asset, part: r.part, reference: r.reference, far: r.far, finish: r.finish }) }
      return previous[id]
    }
    // a number that is the same for the same shape: every corner, colour, material and part of every triangle
    const mark = shape => {
      let h = 2166136261
      const num = v => { bits[0] = v; h = Math.imul(h ^ words[0], 16777619); h = Math.imul(h ^ words[1], 16777619) }
      // a triangle's smoothing group is a number that goes up with every build: only which triangles share one counts
      const groups = new Map(), group = g => { let n = groups.get(g); if (n === undefined) groups.set(g, n = groups.size); return n }
      const name = s => { let n = names.get(s); if (n === undefined) names.set(s, n = names.size + 1); h = Math.imul(h ^ n, 16777619) }
      for (const t of shape.tris) { for (let k = 0; k < 3; k++) { num(t.p[k][0]); num(t.p[k][1]); num(t.p[k][2]); num(t.c[k][0]); num(t.c[k][1]); num(t.c[k][2]) } name(t.mat); name(t.part); num(t.mark ? 1 : 0); num(group(t.smooth)) }
      return (h >>> 0) + ' ' + shape.tris.length
    }
    const planFor = j => {
      const reg = registryFor(j.asset, j.version), def = reg.assets[j.asset], b = reg.build(j.asset, j.values, { far: !!j.far })
      const from = j.own && b.eye && b.eye.eyes[j.own], ask = K.skinAsk(def, b, { lens: j.lens, from, size: j.size })
      if (!ask) return null
      const key = [mark(b.shape), JSON.stringify([ask.o.size, ask.o.seen, ask.o.fine]), ask.layers.some(l => l.needs === 'shade')].join(' ')
      let had = kept.get(ask.o.size)
      if (!had || had.key !== key) kept.set(ask.o.size, had = { key, plan: K.skinPlan(b.shape, ask.layers, ask.o), fields: {} })
      return { ask, had }
    }
    onmessage = e => {
      const m = e.data
      try {
        if (m.load) { DATA = m.load; for (const [f, text] of DATA.sources) K.runSource(K, text, f); postMessage({ loaded: true }); return }
        if (m.bands) {
          const p = planFor(m.job)
          if (!p) { postMessage({ id: m.id, none: true }); return }
          let read = 0
          for (const [y0, y1] of m.bands) {
            // what the shape says of each point is kept for sheets up to 2048 square: a larger one's would not fit
            const f = p.ask.o.size <= 2048 ? p.had.fields[y0 + ' ' + y1] || (p.had.fields[y0 + ' ' + y1] = {}) : null
            if (f && f.data) read++
            const r = p.had.plan.rows(p.ask.layers, y0, y1, f)
            postMessage({ id: m.id, band: r }, [r.pixels.buffer, r.surface.buffer, r.high.buffer])
          }
          postMessage({ id: m.id, done: true, read })
          return
        }
        if (m.finish) {
          const p = planFor(m.job), out = p.had.plan.finish(m.finish), tris = out.shape.tris, uv = new Float64Array(tris.length * 6).fill(-1)
          tris.forEach((t, i) => { if (t.uv) for (let k = 0; k < 3; k++) { uv[i * 6 + k * 2] = t.uv[k][0]; uv[i * 6 + k * 2 + 1] = t.uv[k][1] } })
          postMessage({ id: m.id, skin: out.skin, uv }, [out.skin.pixels.buffer, out.skin.surface.buffer, uv.buffer])
        }
      } catch (err) { postMessage({ id: m.id, failed: String(err && err.message || err) }) }
    }
  }

  // ---- the page's side ----
  const MOST = 8                                       // workers at most: each holds a plan of the sheet, some tens of megabytes
  const BANDS = 6                                      // bands a worker: the sheet is not evenly full, so each takes rows from all over it
  let workers = null, off = '', next = 1, running = null, queued = null
  const done = []                                      // every sheet painted here: { asset, sheet, ms, bands, read (bands painted from what was kept) }
  const count = () => Math.max(1, Math.min(MOST, (navigator.hardwareConcurrency || 2) - 1))
  // the lab's scope as the page itself runs it
  const scopeText = () => { const s = [...document.scripts].find(s => /^\s*\/\/ the lab's own scope/.test(s.textContent)); if (!s) throw new Error('the page has no lab scope'); return s.textContent }
  function start(data) {
    const url = URL.createObjectURL(new Blob([scopeText(), '\n;(', painter.toString(), ')()'], { type: 'text/javascript' }))
    const sources = data.assets.flatMap(a => a.files).map(f => [f, data.sources[f]])
    workers = Array.from({ length: count() }, () => {
      const w = new Worker(url)
      w.onerror = e => fail('a painting worker stopped: ' + (e.message || 'it could not start'))
      w.onmessage = e => heard(w, e.data)
      w.postMessage({ load: { sources, previous: data.previous } })
      return w
    })
  }
  // something went wrong with the workers: the pool is off from now on, and whoever waits is told
  function fail(why) {
    off = why
    if (workers) for (const w of workers) w.terminate()
    workers = null
    for (const j of [running, queued]) if (j) j.no(new Error(why))
    running = queued = null
  }
  function heard(w, m) {
    const j = running
    if (m.loaded || !j || m.id !== j.id) return
    if (m.failed) return fail(m.failed)
    if (m.none) { running = null; j.yes(null); return go() }
    if (m.band) { j.parts.push(m.band); return }
    if (m.done) {
      j.read += m.read
      if (--j.left) return
      j.parts.sort((a, b) => a.y0 - b.y0)
      workers[0].postMessage({ id: j.id, job: j.job, finish: j.parts }, j.parts.flatMap(p => [p.pixels.buffer, p.surface.buffer, p.high.buffer]))
      return
    }
    if (m.skin) { running = null; done.push({ asset: j.job.asset, sheet: j.job.sheet, ms: performance.now() - j.t0, bands: j.parts.length, read: j.read }); j.yes({ skin: m.skin, uv: m.uv }); go() }
  }
  function go() {
    if (running || !queued) return
    const j = running = queued; queued = null
    j.t0 = performance.now(); j.parts = []; j.left = workers.length; j.read = 0
    // the sheet in bands, dealt round the workers like cards
    const n = workers.length * BANDS, size = j.job.sheet, cuts = Array.from({ length: n + 1 }, (_, i) => Math.round(i * size / n))
    workers.forEach((w, k) => w.postMessage({ id: j.id, job: j.job, bands: cuts.slice(0, n).map((y0, i) => [y0, cuts[i + 1]]).filter((b, i) => i % workers.length === k && b[1] > b[0]) }))
  }
  /* Paint a skin. job: { asset, version, values, far, own (the named eye its sheet is spent for), lens, size (as
     paintAsset() takes it: undefined for the asset's own), sheet (the size that comes to, for cutting it in bands) }
     -> a promise of { skin, uv (six numbers a triangle: where its corners lie on the sheet; -1 for a mark) },
     or of null for an asset with no skin, or for a job that another replaced before it was begun. One job is
     painted at a time; one more may wait, and a newer one takes its place. */
  function paint(job, data) {
    if (off) return Promise.reject(new Error(off))
    try { if (!workers) start(data) } catch (e) { fail('painting on the side is not possible here: ' + e.message); return Promise.reject(new Error(off)) }
    return new Promise((yes, no) => {
      if (queued) queued.yes(null)
      queued = { id: next++, job, yes, no }
      go()
    })
  }
  return { paint, on: () => !off && typeof Worker !== 'undefined', why: () => off, workers: () => workers ? workers.length : count(), busy: () => !!(running || queued), started: () => !!workers, done, stop: () => fail('stopped') }
})()
