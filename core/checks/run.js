// node lab.js check [<asset> ...] [--geometry]: every check for every asset. One line per asset when it passes;
// every finding when it does not. The geometry checks (core/checks/geometry.js) run here in Node, for three seeds.
// The two picture checks need the page and Chromium; --geometry leaves them out.
const { loadLab } = require('../cli/scope')

const SEEDS = [1, 2, 3]
const LIGHTS = ['hangar-lamp', 'hangar-door']     // the lights an asset's brightness is judged in
const DARKER = 0.75, BRIGHTER = 1.15              // how far outside the range of the hangar's own props an asset may be
const CLIPPED = 0.01                              // the share of an asset that may burn out to white (unless it gives off light)
const SEEDS_DIFFER = 0.01                         // two seeds must change at least this share of the asset's picture

// the geometry checks for one asset, over the seeds: the first seed's results, with any other seed's failures added
function geometry(K, id) {
  const def = K.REGISTRY.assets[id]
  let first = null
  for (const seed of SEEDS) {
    const results = K.checkShape(K.buildAsset(id, { seed }).shape, def, K.BUDGETS, K.HERO_BUDGETS, set => K.buildAsset(id, Object.assign({ seed }, set)))
    if (!first) { first = results; continue }
    for (const r of results) if (!r.pass) {
      const mine = first.find(f => f.check === r.check)
      if (mine && mine.pass) { mine.pass = false; mine.summary = 'seed ' + seed + ': ' + r.summary; mine.findings = r.findings.map(f => Object.assign({}, f, { text: 'seed ' + seed + ': ' + f.text })) }
    }
  }
  first.push(...K.checkVersions((set, o) => K.buildAsset(id, set, o), def, K.HERO_BUDGETS, K.REGISTRY.settings(id)))
  if (def.sits) { const b = K.buildAsset(id); first.push(K.checkSits(b.shape, b.sits, def)) }
  return first
}

// how bright the hangar's own props come out in each light: the range an asset should fall in
async function sceneRange(lab) {
  return lab.run((V, lights) => {
    const out = {}
    for (const light of lights) {
      const means = V.catalogue().legacy.filter(l => !V.legacy(l.id).glow).map(l => V.look({ asset: l.id, light }, 160).mean)
      out[light] = [Math.min(...means), Math.max(...means)]
    }
    return out
  }, LIGHTS)
}
async function pictures(lab, K, id, scene) {
  const out = [], def = K.REGISTRY.assets[id], glows = !!def.light, findings = [], said = []
  // an asset seen from inside is judged from its eye, not by the hangar's light on its outside
  if (def.eye) {
    // its named eyes are judged too, on a quick sheet: what they are held to does not depend on the paint
    const views = []
    for (const [name, eye] of Object.entries(def.eyes || {})) views.push({ name, eye, report: await lab.run((V, id, view) => V.eyeReport({ asset: id, view, quick: true }), id, 'eye-' + name) })
    return [K.checkEye(await lab.run((V, id) => V.eyeReport({ asset: id }), id), def, views, K.PLAY_BUDGET)]
  }
  for (const light of LIGHTS) {
    const k = await lab.run((V, st) => V.look(st, 160), { asset: id, light }), [lo, hi] = scene[light]
    said.push(light + ' ' + k.mean.toFixed(0) + ' (hangar props ' + lo.toFixed(0) + ' to ' + hi.toFixed(0) + ', floor ' + k.around.toFixed(0) + ')')
    if (!glows && k.mean < lo * DARKER) findings.push({ key: 'dark: ' + light, text: light + ': it averages ' + k.mean.toFixed(0) + ' of 255, darker than anything in the hangar (its darkest prop is ' + lo.toFixed(0) + ')' })
    if (!glows && k.mean > hi * BRIGHTER) findings.push({ key: 'bright: ' + light, text: light + ': it averages ' + k.mean.toFixed(0) + ' of 255, brighter than anything in the hangar (its brightest prop is ' + hi.toFixed(0) + ')' })
    if (!glows && k.clipped > CLIPPED) findings.push({ key: 'clipped: ' + light, text: light + ': ' + (k.clipped * 100).toFixed(1) + '% of it burns out to white' })
  }
  // a finding the asset's reference allows by name is not a problem (allowPictures in geometry.js)
  const bad = K.allowPictures(findings, def, /^(dark|bright|clipped): /)
  out.push({ check: 'brightness', pass: !bad.length, summary: bad.length ? bad.length + ' problems' : said.join('; ') + (glows ? '; gives off light, so not held to the range' : '') + (findings.length ? ' (' + findings.length + ' allowed as deviations)' : ''), findings })
  // a hero is seen close, and its wear is fine: its seeds are compared close up
  const pairs = [[SEEDS[0], SEEDS[1]], [SEEDS[0], SEEDS[2]]], seedFindings = [], shares = [], view = def.tier === 'hero' ? 'close-up' : 'three-quarter'
  for (const [a, b] of pairs) {
    const d = await lab.run((V, id, a, b, view) => V.differ({ asset: id, view, set: { seed: a } }, { asset: id, view, set: { seed: b } }, 192), id, a, b, view)
    shares.push((d.changed * 100).toFixed(1) + '%')
    if (d.changed < SEEDS_DIFFER) seedFindings.push({ key: 'seeds: ' + a + ' ' + b, text: 'seeds ' + a + ' and ' + b + ' look the same: only ' + (d.changed * 100).toFixed(2) + '% of the picture differs' })
  }
  const same = K.allowPictures(seedFindings, def, /^seeds: /)
  out.push({ check: 'seeds', pass: !same.length, summary: same.length ? same.length + ' problems' : 'seeds differ over ' + shares.join(' and ') + ' of the picture' + (seedFindings.length ? ' (' + seedFindings.length + ' allowed as deviations)' : ''), findings: seedFindings })
  return out
}

// -> { id, pass, results }
async function checkAsset(id, { geometryOnly, lab, scene } = {}) {
  const K = loadLab()
  if (!K.REGISTRY.assets[id] || !K.REGISTRY.assets[id].declared) throw new Error('no asset "' + id + '" (have: ' + K.REGISTRY.list().join(', ') + ')')
  const results = geometry(K, id)
  if (!geometryOnly) results.push(...await pictures(lab, K, id, scene))
  return { id, pass: results.every(r => r.pass), results }
}
function report(r, verbose) {
  const tri = r.results.find(x => x.check === 'triangles')
  console.log((r.pass ? 'ok     ' : 'FAILED ') + r.id.padEnd(16) + r.results.filter(x => x.pass).length + '/' + r.results.length + ' checks' + (tri ? '   ' + tri.summary : ''))
  for (const x of r.results) {
    if (x.pass && !verbose) continue
    console.log('  ' + (x.pass ? 'ok   ' : 'FAIL ') + x.check + ': ' + x.summary)
    for (const f of x.findings) if (!f.allowed || verbose) console.log('       ' + (f.allowed ? '(allowed) ' : '') + f.text)
  }
}
async function command(a) {
  const K = loadLab(), ids = a._.length ? a._ : K.REGISTRY.list(), geometryOnly = !!a.geometry
  if (!ids.length) { console.log('no assets yet'); return 0 }
  let lab = null, scene = null, failed = 0
  if (!geometryOnly) { lab = await require('../cli/page').labPage(); scene = await sceneRange(lab) }
  for (const id of ids) { const r = await checkAsset(id, { geometryOnly, lab, scene }); report(r, !!a.verbose); if (!r.pass) failed++ }
  if (lab) await lab.close()
  return failed ? 1 : 0
}
module.exports = { command, checkAsset, geometry, sceneRange, pictures, SEEDS, LIGHTS }
