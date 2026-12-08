// What the player has in front of him: for an asset with an eye, how much of the game's frame each part fills,
// where in the frame it is, what the camera's near plane cuts open, and whether the painted sheet is fine enough
// for what is seen. Worked out from the shape with a small picture of our own (seenFrom), so it needs no renderer.

const SOFT = 2               // a point of the sheet wider than this many screen points looks soft
const SOFT_SHARE = 0.15      // at most this share of what is seen may be soft
const CUT_SHARE = 0.002      // a part the near plane cuts over more of the frame than this is a finding
const SCREEN = 1080          // the screen height sharpness is judged at

/* shape: a built shape (painted, if sharpness is wanted: its corners then have places on the sheet).
   eye: { at, ahead }. lens: { tanY, aspect, near }, the game's (the plugin has it). sheet: the sheet's size in points.
   -> { parts: [{ part, share (of the frame), nearest (m ahead), box: [left, top, right, bottom] as shares of the
        frame, points: how many screen points one point of the sheet covers, on average }], largest first,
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
  let solid = 0, glazed = 0, soft = 0, judged = 0
  for (let k = 0; k < N; k++) {
    const behindGlass = all.tri[k] >= 0 && glassy(shape.tris[all.tri[k]])
    if (close.depth[k] < lens.near - 1e-4) { const p = shape.tris[close.tri[k]].part; cut[p] = (cut[p] || 0) + 1 }
    if (seen.tri[k] < 0) { if (behindGlass) glazed++; continue }
    const t = shape.tris[seen.tri[k]], x = (k % W + 0.5) / W, y = (Math.floor(k / W) + 0.5) / H
    const q = parts[t.part] || (parts[t.part] = { part: t.part, n: 0, nearest: Infinity, box: [1, 1, 0, 0], sum: 0, judged: 0 })
    q.n++; solid++
    q.nearest = Math.min(q.nearest, seen.depth[k])
    q.box = [Math.min(q.box[0], x), Math.min(q.box[1], y), Math.max(q.box[2], x), Math.max(q.box[3], y)]
    if (sheet && t.uv) { const pts = pointOf(t) / (seen.depth[k] * screenPoint); if (isFinite(pts)) { q.sum += pts; q.judged++; judged++; if (pts > SOFT) soft++ } }
  }
  return {
    parts: Object.values(parts).sort((a, b) => b.n - a.n).map(q => ({ part: q.part, share: q.n / N, nearest: q.nearest, box: q.box, points: q.judged ? q.sum / q.judged : null })),
    solid: solid / N, out: 1 - solid / N, glazed: N - solid ? glazed / (N - solid) : 0, soft: judged ? soft / judged : null,
    cut: Object.entries(cut).map(([part, n]) => ({ part, share: n / N })).filter(c => c.share > CUT_SHARE).sort((a, b) => b.share - a.share),
  }
}

// The check: nothing is cut open by the near plane, and (for a hero asset) what is seen is sharp enough.
function checkEye(report, def) {
  const allows = ((def && def.reference && def.reference.deviations) || []).flatMap(d => d.allows || []), findings = [], pc = v => (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%'
  for (const c of report.cut) findings.push({ key: 'cut: ' + c.part, text: c.part + ' comes nearer to the eye than the camera draws: it is cut open over ' + pc(c.share) + ' of the frame' })
  if (def && def.tier === 'hero' && report.soft !== null && report.soft > SOFT_SHARE)
    findings.push({ key: 'soft', text: pc(report.soft) + ' of what is seen has a sheet coarser than ' + SOFT + ' screen points to one of its own (at ' + SCREEN + ' high); ' + pc(SOFT_SHARE) + ' is allowed' })
  const top = report.parts.slice(0, 3).map(p => p.part + ' ' + pc(p.share)).join(', ')
  return _result('from the eye', findings, 'solid over ' + pc(report.solid) + ' of the frame (' + top + '), looks out over ' + pc(report.out)
    + (report.soft === null ? '' : '; ' + pc(1 - report.soft) + ' of what is seen is sharp at ' + SCREEN + ' high'), allows)
}
