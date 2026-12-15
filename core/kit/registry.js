// How asset files declare themselves, and how anything gets a Shape from them.
//   asset('enamel-mug', { about, status, settings, assemble, wear })   in <asset>/asset.js
//   part('enamel-mug/cup', settings => Shape)                         one file per part
//   reference('enamel-mug', { dimensions, photos, checklist, ... })   in <asset>/reference/reference.js
// A setting is a number ({ default, min, max, unit, note }), a choice ({ default, options: { name: value }, note })
// or a switch ({ default: true, note }). Every asset also has `seed`: which dents, chips and rust it gets.
//   far('enamel-mug', settings => Shape)                              its far version, if it has one (see below)
// More that an asset may declare:
//   tier: 'hero'   the player sees it close all the time. Its dimensions are held to 5%, it has a triangle budget
//                  of its own, and it must have a far version: a small shape that fills the same space, drawn
//                  when it is too far off for its detail to show.
//                  An asset seen at every distance (an aircraft) may also have a version between the two: the
//                  `mid` choice of a setting it names `detail`, held to a budget of its own. If `detail` has a
//                  `far` choice too, that is its far version and it needs no far(): every level is then the same
//                  parts, asked for more or less finely.
//   poses: [{ name, set: { setting: value } }]   positions of its moving parts in which it must still be sound
//   skin: 2048     how many points square its painted sheet is (1024 if not said; false for none), or
//                  { size, mid: 1024, far: 256 }: the sheet of each coarser choice of `detail`
//                  { size, unseen: 0.4 }: surfaces its eye cannot see are painted at that share of the fineness
//                  { size, fine: { part: 2 } }: that part is painted twice as finely as the rest
//   layout: { name: value }   measurements that several of its parts share (a wall's thickness, a list of
//                  openings), and lines they share (a hull's belly as a function of the station). Handed to
//                  every part and to `assemble`, `wear`, `eye`, `sits` and the far version, beside the
//                  settings. They are not settings: nobody turns them, and a setting of the same name wins.
//   finish(id, settings => [layers]), in a file of its own (finish.js): what is painted on it by rule before any
//                  wear: sheets of metal that differ, panel lines, markings. A big asset's paint is long enough
//                  to want its own file; the layers are laid first, the asset's `wear` over them.
//   rests: false   it does not stand on the floor (the inside of a turret, a thing that hangs). It is left where it
//                  was built, and the floor check is not run.
//   eye: { at: [x, y, z], ahead: [0, 0, 1] }   where someone's eye is when they use it, in the asset's own
//                  coordinates, and which way they look. The viewer's 'eye' view stands the camera there with the
//                  game's own lens. May be a function of the settings.
//   eyes: { name: { right, up, back, fov, near, set, plays, shares } }   other places to look from, by name:
//                  a composition of the same asset for some moment of its use. right, up, back: metres to the
//                  right of the true eye, above it and behind it (minus: ahead); it looks the same way. fov: its
//                  lens, degrees high (default: the game's). near: its own near plane, metres (default: the
//                  game's), for a view drawn into a picture or in a pass of its own. set: settings it is built
//                  with. plays: true: it is one to play from, held to the openness of the game's own view;
//                  plays: 0.35: one to play from that may cover this share of the frame instead.
//                  shares: { part: [least, most] } of the frame. The viewer's view 'eye-<name>' stands there.
//   sits: settings => pose   where a man's joints are when he uses it (see `sitter()` in core/scale/mannequin.js).
//                  `node lab.js check` then says whether he fits, and the viewer can draw him in place.

const STATUSES = ['draft', 'approved', 'rejected']
const SEED_SETTING = { default: 1, min: 1, max: 99, step: 1, note: 'which dents, chips and rust: same seed, same object' }

function makeRegistry() {
  const assets = {}
  const need = id => assets[id] || (assets[id] = { id, parts: {} })
  const settingsOf = id => {
    const a = assets[id]
    if (!a || !a.settings) throw new Error('no asset "' + id + '" (have: ' + Object.keys(assets).join(', ') + ')')
    return Object.entries(Object.assign({}, a.settings, { seed: SEED_SETTING })).map(([name, s]) => Object.assign({ name,
      kind: s.options ? 'choice' : typeof s.default === 'boolean' ? 'switch' : 'number' }, s, s.options ? { choices: Object.keys(s.options) } : {}))
  }
  // values as given (numbers, choice names, booleans) -> checked, with defaults filled in
  const resolve = (id, given = {}) => {
    const list = settingsOf(id), plain = {}, built = {}
    for (const k of Object.keys(given)) if (!list.find(s => s.name === k)) throw new Error(id + ' has no setting "' + k + '" (has: ' + list.map(s => s.name).join(', ') + ')')
    for (const s of list) {
      let v = given[s.name] === undefined ? s.default : given[s.name]
      if (s.kind === 'number') { v = Number(v); if (!(v >= s.min && v <= s.max)) throw new Error(id + '.' + s.name + ' = ' + v + ' is outside ' + s.min + '..' + s.max) }
      if (s.kind === 'choice' && !(v in s.options)) throw new Error(id + '.' + s.name + ' = "' + v + '" is not one of ' + s.choices.join(', '))
      if (s.kind === 'switch') v = v === true || v === 'true' || v === 1 || v === '1'
      plain[s.name] = v
      built[s.name] = s.kind === 'choice' ? s.options[v] : v
    }
    return { plain, built }
  }
  return {
    assets,
    asset(id, def) {
      const a = Object.assign(need(id), def, { declared: true }), detail = def.settings && def.settings.detail
      if (!a.far && detail && detail.options && 'far' in detail.options) a.far = 'detail'
    },
    part(path, build) { const cut = path.lastIndexOf('/'); need(path.slice(0, cut)).parts[path.slice(cut + 1)] = build },
    reference(id, ref) { need(id).reference = ref },
    far(id, build) { need(id).far = build },
    finish(id, build) { need(id).finish = build },
    list() { return Object.keys(assets).filter(id => assets[id].declared).sort() },
    settings: settingsOf,
    resolve,
    // -> { shape, values (as given, with defaults), light (if the asset gives off light), wear (its layers of wear),
    //      eye (if it has one) }
    // The skin is not painted here: paintSkin(shape, wear) does that, and only pictures need it.
    build(id, given, { far = false } = {}) {
      const a = assets[id]
      if (far && !a.far) throw new Error(id + ' has no far version')
      // its far version is its own parts, asked for coarsely
      if (far && a.far === 'detail') return this.build(id, Object.assign({}, given, { detail: 'far' }))
      const r = resolve(id, given), plain = r.plain, built = a.layout ? Object.assign({}, a.layout, r.built) : r.built, parts = {}
      if (!far) for (const [name, f] of Object.entries(a.parts)) {
        const s = f(built)
        if (!(s instanceof Shape)) throw new Error(id + '/' + name + ' did not return a Shape')
        parts[name] = s.named(name)
      }
      let shape = far ? a.far(built) : a.assemble ? a.assemble(parts, built) : join(Object.values(parts))
      if (!(shape instanceof Shape)) throw new Error(id + ': ' + (far ? 'far' : 'assemble') + ' did not return a Shape')
      if (a.rests !== false) shape = shape.settle()
      const eye = typeof a.eye === 'function' ? a.eye(built) : a.eye, ahead = eye && v3norm(eye.ahead || [0, 0, 1])
      // a named eye is given in the true eye's own frame: to its right, above it, behind it
      const right = eye && v3norm(v3cross(Math.abs(ahead[1]) > 0.99 ? [0, 0, -1] : [0, 1, 0], ahead)), up = eye && v3cross(ahead, right), eyes = {}
      if (eye) for (const [name, g] of Object.entries(a.eyes || {}))
        eyes[name] = { at: v3mad(v3mad(v3mad(eye.at, right, g.right || 0), up, g.up || 0), ahead, -(g.back || 0)), ahead, fov: g.fov || null, near: g.near || null }
      return { shape, values: plain, light: a.light ? a.light(built) : null, wear: [...(a.finish ? a.finish(built) : []), ...(a.wear ? a.wear(built) : [])],
        eye: eye ? { at: eye.at, ahead, eyes } : null, sits: a.sits ? a.sits(built) : null }
    },
  }
}

// the lab's own registry; a second one is made to build an asset's previous version beside its current one
const REGISTRY = makeRegistry()
function asset(id, def) { REGISTRY.asset(id, def) }
function part(path, build) { REGISTRY.part(path, build) }
function reference(id, ref) { REGISTRY.reference(id, ref) }
function far(id, build) { REGISTRY.far(id, build) }
function finish(id, build) { REGISTRY.finish(id, build) }
function buildAsset(id, given, o) { return REGISTRY.build(id, given, o) }

// run a piece of asset source with a scope's names in reach. `scope` is the object the lab's names live in;
// `over` swaps some of them (a second registry's asset, part and reference, to build a previous version)
function runSource(scope, text, file, over) {
  const all = Object.assign({}, scope, over), names = Object.keys(all)
  try { new Function(...names, "'use strict';" + text + '\n//# sourceURL=lab:///' + file)(...names.map(n => all[n])) }
  catch (e) { e.message = file + ': ' + e.message; throw e }
}
