// What the player has in front of him: for an asset with an eye, how much of the game's frame each part fills,
// where in the frame it is, how much of the middle of the frame it blocks, what the camera's near plane cuts open,
// and whether the painted sheet is fine enough for what is seen. Worked out from the shape with a small picture of our own (seenFrom), so it needs no renderer.

const SOFT = 2               // a point of the sheet wider than this many screen points looks soft
const SOFT_SHARE = 0.15      // at most this share of what is seen may be soft
const CUT_SHARE = 0.002      // a part the near plane cuts over more of the frame than this is a finding
const SCREEN = 1080          // the screen height sharpness is judged at
const MIDDLE = 0.4           // the middle of the frame that play needs clear: this share of its width and of its height
const MIDDLE_PART = 0.02     // a part covering more of the middle than this blocks it
const EYE_KEYS = /^(cut|cut in gameplay|middle): |^soft$/     // the findings of this check, as a deviation would allow them

/* shape: a built shape (painted, if sharpness is wanted: its corners then have places on the sheet).
   eye: { at, ahead }. lens: { tanY, aspect, near }, the game's (the plugin has it). sheet: the sheet's size in points.
   -> { parts: [{ part, share (of the frame), middle (the share of the frame's middle it covers), nearest (m ahead),
        box: [left, top, right, bottom] as shares of the frame, points: how many screen points one point of the
        sheet covers, on average }], largest first,
        middle: { share: MIDDLE, solid: how much of that middle is blocked, clear: the largest middle (as a share
        of the frame each way) that is clear but for MIDDLE_PART of it },
        solid: the share of the frame something solid fills, out: the share that looks out, glazed: how much of
        that is through glass, soft: the share of what is solid whose sheet is coarser than SOFT,
        cut: [{ part, share }] what the near plane cuts open } */
function eyeReport(shape, eye, lens, { sheet = 0, width = 480 } = {}) {
  const glassy = t => t.mat === 'glass'
  const seen = seenFrom(shape, eye, lens, { width, skip: glassy }), all = seenFrom(shape, eye, lens, { width })
  const close = seenFrom(shape, eye, Object.assign({}, lens, { near: 0.01 }), { width })
  const N = seen.tri.length, W = seen.width, H = seen.height, parts = {}, cut = {}, fine = new Map()
  const screenPoint = 2 * lens.tanY / SCREEN            // the width of a screen point at a distance of 1
  // how wide one point of the sheet is on this triangle, in metres
  const pointOf = t => {
    let v = fine.get(t)
    if (v === undefined) {
      const a = t.uv[0], b = t.uv[1], c = t.uv[2], onSheet = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2 * sheet * sheet
      fine.set(t, v = onSheet > 1e-9 ? Math.sqrt(_triArea(t.p) / onSheet) : Infinity)
    }
    return v
  }
  let solid = 0, glazed = 0, soft = 0, judged = 0, mid = 0, midSolid = 0
  const rings = new Array(20).fill(0)                  // solid points by how far from the middle they are, in twentieths of the frame
  for (let k = 0; k < N; k++) {
    const behindGlass = all.tri[k] >= 0 && glassy(shape.tris[all.tri[k]])
    if (close.depth[k] < lens.near - 1e-4) { const p = shape.tris[close.tri[k]].part; cut[p] = (cut[p] || 0) + 1 }
    const x = (k % W + 0.5) / W, y = (Math.floor(k / W) + 0.5) / H, off = 2 * Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)), inMiddle = off < MIDDLE
    if (inMiddle) mid++
    if (seen.tri[k] < 0) { if (behindGlass) glazed++; continue }
    const t = shape.tris[seen.tri[k]]
    const q = parts[t.part] || (parts[t.part] = { part: t.part, n: 0, mid: 0, nearest: Infinity, box: [1, 1, 0, 0], sum: 0, judged: 0 })
    q.n++; solid++; rings[Math.min(19, Math.floor(off * 20))]++
    if (inMiddle) { q.mid++; midSolid++ }
    q.nearest = Math.min(q.nearest, seen.depth[k])
    q.box = [Math.min(q.box[0], x), Math.min(q.box[1], y), Math.max(q.box[2], x), Math.max(q.box[3], y)]
    if (sheet && t.uv) { const pts = pointOf(t) / (seen.depth[k] * screenPoint); if (isFinite(pts)) { q.sum += pts; q.judged++; judged++; if (pts > SOFT) soft++ } }
  }
  // the largest middle that is clear: grow it a twentieth of the frame at a time while it stays clear
  let clear = 0
  for (let m = 1, within = 0; m <= 20; m++) { within += rings[m - 1]; if (within > MIDDLE_PART * N * (m / 20) ** 2) break; clear = m / 20 }
  return {
    middle: { share: MIDDLE, solid: mid ? midSolid / mid : 0, clear },
    parts: Object.values(parts).sort((a, b) => b.n - a.n).map(q => ({ part: q.part, share: q.n / N, middle: mid ? q.mid / mid : 0, nearest: q.nearest, box: q.box, points: q.judged ? q.sum / q.judged : null })),
    solid: solid / N, out: 1 - solid / N, glazed: N - solid ? glazed / (N - solid) : 0, soft: judged ? soft / judged : null,
    cut: Object.entries(cut).map(([part, n]) => ({ part, share: n / N })).filter(c => c.share > CUT_SHARE).sort((a, b) => b.share - a.share),
  }
}

// The check: nothing is cut open by the near plane, and (for a hero asset) what is seen is sharp enough.
// play: the same report from the asset's gameplay eye, if it has one. That view is the one played from, so it is
// held to more: nothing cut open there either, and the middle of the frame clear for aiming.
function checkEye(report, def, play) {
  const allows = ((def && def.reference && def.reference.deviations) || []).flatMap(d => d.allows || []), findings = [], pc = v => (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%'
  for (const c of report.cut) findings.push({ key: 'cut: ' + c.part, text: c.part + ' comes nearer to the eye than the camera draws: it is cut open over ' + pc(c.share) + ' of the frame' })
  if (def && def.tier === 'hero' && report.soft !== null && report.soft > SOFT_SHARE)
    findings.push({ key: 'soft', text: pc(report.soft) + ' of what is seen has a sheet coarser than ' + SOFT + ' screen points to one of its own (at ' + SCREEN + ' high); ' + pc(SOFT_SHARE) + ' is allowed' })
  if (play) {
    for (const c of play.cut) findings.push({ key: 'cut in gameplay: ' + c.part, text: 'in the gameplay view ' + c.part + ' comes nearer than the camera draws: it is cut open over ' + pc(c.share) + ' of the frame' })
    for (const p of play.parts) if (p.middle > MIDDLE_PART)
      findings.push({ key: 'middle: ' + p.part, text: 'in the gameplay view ' + p.part + ' covers ' + pc(p.middle) + ' of the middle ' + pc(MIDDLE) + ' of the frame, which is for aiming (clear now: the middle ' + pc(play.middle.clear) + ')' })
  }
  // an allowance for something this check no longer finds has gone stale
  for (const a of allows) if (EYE_KEYS.test(a) && !findings.some(f => f.key === a)) findings.push({ key: 'stale: ' + a, text: 'allowed but not found: ' + a })
  const top = r => r.parts.slice(0, 3).map(p => p.part + ' ' + pc(p.share)).join(', ')
  const middle = r => 'the middle ' + pc(MIDDLE) + ' is ' + pc(r.middle.solid) + ' blocked'
  return _result('from the eye', findings, 'solid over ' + pc(report.solid) + ' of the frame (' + top(report) + '), looks out over ' + pc(report.out) + ', ' + middle(report)
    + (report.soft === null ? '' : '; ' + pc(1 - report.soft) + ' of what is seen is sharp at ' + SCREEN + ' high')
    + (play ? '; gameplay view: solid over ' + pc(play.solid) + ', ' + middle(play) : ''), allows)
}
