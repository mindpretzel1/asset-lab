// Every asset in the library passes every check: the geometry checks for three seeds, and the two that look at
// pictures. This is `node lab.js check` as a test, so that a change to the kit cannot quietly break a prop.
const { loadLab } = require('../core/cli/scope')
module.exports = async t => {
  const K = loadLab(), checks = require('../core/checks/run'), ids = K.REGISTRY.list()
  t.ok('the library has assets', ids.length > 0)
  const lab = await require('../core/cli/page').labPage(), scene = await checks.sceneRange(lab)
  for (const id of ids) {
    const r = await checks.checkAsset(id, { lab, scene })
    for (const c of r.results) t.ok(id + ': ' + c.check, c.pass, c.summary + c.findings.filter(f => !f.allowed).map(f => '\n      ' + f.text).join(''))
    // what the app shows of it: every group, panel, label and pose names something the asset has
    { let err = ''; try { K.REGISTRY.layoutFor(id) } catch (e) { err = e.message } t.ok(id + ' is laid out for a person', !err, err) }
    // An asset that a game moves says where its hinges are from one way of standing (`set` in its moves), and the
    // moves check proves them from there. A window opens it as it stands by default and draws a handle on each
    // hinge, so they must hold from there too. A setting that stands the whole asset anew (the gear of an aircraft
    // parked tail down) is left out: no hinge says that.
    const def = K.REGISTRY.assets[id]
    if (def.moves) {
      const settings = K.REGISTRY.settings(id), usual = Object.fromEntries(Object.keys(def.moves.set || {}).map(n => [n, settings.find(s => s.name === n).default]))
      const found = K.checkMoves((s, o) => K.buildAsset(id, s, o), Object.assign({}, def, { moves: Object.assign({}, def.moves, { set: usual }) }), settings).findings
      const settingOf = Object.fromEntries(K.buildAsset(id, usual).moves.map(m => [m.name, m.setting]))
      const anew = new Set(found.filter(f => f.key.includes(' > ')).map(f => f.key.slice(6).split(' > ')[0]))
      const wrong = found.filter(f => !f.key.includes(' > ') && !f.key.slice(6).split(' + ').some(name => anew.has(settingOf[name])))
      t.ok(id + ': its hinges hold as it stands by default too', wrong.length === 0, wrong.map(f => '\n      ' + f.text).join(''))
    }
    // every setting's every choice still builds (a choice nobody looks at breaks without anyone noticing)
    for (const [name, s] of Object.entries(K.REGISTRY.assets[id].settings)) {
      const values = s.options ? Object.keys(s.options) : typeof s.default === 'number' ? [s.min, s.max] : [!s.default]
      for (const v of values) { let err = ''; try { K.buildAsset(id, { [name]: v }) } catch (e) { err = e.message } t.ok(id + ' builds with ' + name + ' = ' + v, !err, err) }
    }
  }
}
