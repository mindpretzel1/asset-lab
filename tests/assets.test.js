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
    // every setting's every choice still builds (a choice nobody looks at breaks without anyone noticing)
    for (const [name, s] of Object.entries(K.REGISTRY.assets[id].settings)) {
      const values = s.options ? Object.keys(s.options) : typeof s.default === 'number' ? [s.min, s.max] : [!s.default]
      for (const v of values) { let err = ''; try { K.buildAsset(id, { [name]: v }) } catch (e) { err = e.message } t.ok(id + ' builds with ' + name + ' = ' + v, !err, err) }
    }
  }
}
