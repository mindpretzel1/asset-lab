// The viewer: contact sheets, comparisons, links, picking a part, the numbers read from pictures, and the scale
// figure. Needs the game's checkout and Chromium (the scale figure's own checks do not).
const { loadLab } = require('../core/cli/scope'), { plugin } = require('../core/cli/files')

module.exports = async t => {
  // ---- the scale figure ----
  const K = loadLab()
  const stand = K.mannequin('standing'), sit = K.mannequin('seated'), small = K.mannequin('seated-small')
  t.near('the standing figure is 1.74 m', K.measure(stand, 'height'), 1.74, 0.01)
  t.near('seated, his head is at seat height plus sitting height', K.measure(sit, 'top', 'figure'), (K.LANDMARKS.seat + K.LANDMARKS.sittingHeight) * 1.74, 0.03)
  t.near('the smaller seated figure is in proportion', K.measure(small, 'top', 'figure') / K.measure(sit, 'top', 'figure'), 1.65 / 1.74, 0.005)
  t.near('his seat block is as high as the back of his knee', K.measure(sit, 'top', 'seat block'), K.landmark('seat'), 0.002)
  t.near('eye height', K.landmark('eye'), 1.63, 0.02)
  t.throws('an unknown figure is refused', () => K.mannequin('giant'))

  if (!plugin().hasGame()) { t.ok('the game checkout is there (clone it beside this repo, or set FORTY_BELOW_DIR)', false); return }
  const { labPage } = require('../core/cli/page'), lab = await labPage()
  await lab.page.evaluate(src => { if (!LAB.REGISTRY.assets['fixture-plain']) LAB.runSource(LAB, src, 'tests/fixture.js') }, require('./fixture'))

  // ---- sheets and comparisons ----
  const T = 96, size = c => [c.width, c.height]
  const sheet = await lab.run((V, T) => { const c = V.sheet({ asset: 'fixture' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a contact sheet is twelve labelled tiles', sheet[0] === 4 * T && sheet[1] === 40 + 3 * (T + 18), sheet.join('x'))
  const part = await lab.run((V, T) => { const c = V.sheet({ asset: 'fixture', part: 'handle', show: 'alone' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a part has a sheet of its own', part[0] === 4 * T)
  const old = await lab.run((V, T) => { const c = V.sheet({ asset: 'hangar-drum' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a hangar prop has a sheet', old[0] === 4 * T)
  const cmp = await lab.run((V, T) => { const c = V.compare({ asset: 'hangar-crate' }, { asset: 'fixture' }, { tile: T }); return [c.width, c.height] }, T)
  t.ok('a comparison is two pictures and their difference: three views and game distance', cmp[0] === 3 * T && cmp[1] === 40 + 4 * (T + 18), cmp.join('x'))
  const none = await lab.run(V => { try { V.sheet({ asset: 'fixture', version: 'previous' }, { tile: 64 }); return '' } catch (e) { return e.message } })
  t.ok('no previous version is said plainly', /no previous version/.test(none), none)
  const wrong = await lab.run(V => { try { V.tile({ asset: 'fixture', set: { height: 9 } }, 64, 64); return '' } catch (e) { return e.message } })
  t.ok('a setting out of range is refused', /outside/.test(wrong), wrong)

  // ---- from an asset's eye ----
  {
    // the middle of a picture, and a point a quarter in from its right edge: [r, g, b]
    const at = (st, fx = 0.5) => lab.run((V, st, fx) => { const c = V.tile(st, 160, 90); return [...c.getContext('2d').getImageData(Math.round(160 * fx), 50, 1, 1).data.slice(0, 3)] }, st, fx)
    const eye = { asset: 'fixture-cabin', view: 'eye', light: 'altitude-sun', film: false }
    const ahead = await at(eye), post = await at(eye, 0.7), wall = await at(eye, 0.03)
    t.ok('from the eye, the sky shows through the window ahead', ahead[2] > 90 && ahead[2] > ahead[0], ahead.join())
    t.ok('  the red post stands to the right', post[0] > post[2] * 2, post.join())
    t.ok('  and the wall is at the edge of the frame', wall[1] > wall[2] && wall[0] < 120, wall.join())
    // Glass, with the game's round 15 renderer: looked at squarely it takes almost nothing away, in play and in the
    // hangar alike. So the middle of the picture is nearly what it is with no pane, and the pane is still drawn:
    // somewhere in the picture it mirrors something.
    const whole = st => lab.run((V, st) => { const c = V.tile(st, 160, 90); return [...c.getContext('2d').getImageData(0, 0, 160, 90).data] }, st)
    const differs = (a, b) => { let n = 0; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) n++; return n }
    const near = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]))
    const noPane = await at(Object.assign({ hide: ['pane'] }, eye))
    t.ok('glass in the play frame is clear looked at squarely', near(ahead, noPane) < 12, ahead.join() + ' with, ' + noPane.join() + ' without')
    t.ok('  and is not nothing: the picture with it is another picture', differs(await whole(eye), await whole(Object.assign({ hide: ['pane'] }, eye))) > 0)
    // copies: the subject drawn again beside itself, as a formation is one ship many times
    const alone = { asset: 'fixture', light: 'neutral', view: 'three-quarter' }
    t.ok('copies draw the subject again at their offsets', differs(await whole(alone), await whole(Object.assign({ copies: [[0.4, 0, 0], [-0.4, 0, 0]] }, alone))) > 200)
    // a hook of kind 'propeller' that is turning is drawn as the game draws a running propeller: its own disc
    const fan = { asset: 'fixture-fan', light: 'altitude-sun', view: 'front' }, still = await whole(fan), turning = await whole(Object.assign({ set: { running: true } }, fan))
    t.ok('a turning propeller\'s hook gets the game\'s whirling disc', differs(still, turning) > 200, differs(still, turning) + ' values differ')
    const lamp = Object.assign({}, eye, { light: 'hangar-lamp' }), dark = await at(lamp), darkNo = await at(Object.assign({ hide: ['pane'] }, lamp))
    t.ok('glass in the hangar is clear too', near(dark, darkNo) < 12, dark.join() + ' with, ' + darkNo.join() + ' without')
    t.ok('  and is not nothing there either', differs(await whole(lamp), await whole(Object.assign({ hide: ['pane'] }, lamp))) > 0)
    const lens = await lab.run(V => { const f = V.frame({ asset: 'fixture-cabin', view: 'eye' }, 160, 90); return [f.camera.tanY, f.camera.near, V.catalogue().eye.tanY, V.catalogue().eye.near] })
    t.ok('the eye view uses the game\'s lens and near plane', lens[0] === lens[2] && lens[1] === lens[3] && lens[1] > 0.1, lens.join())
    const play = await lab.run(V => { const f = V.frame({ asset: 'fixture-cabin', view: 'eye-back' }, 160, 90); return [f.camera.pos, f.camera.at, f.camera.tanY, f.camera.near, V.catalogue().eye.near, V.catalogue().assets.find(a => a.id === 'fixture-cabin').eyes] })
    t.ok('the view from a named eye stands there, looks the same way, through its own lens and the game\'s near plane', play[0].map(v => v.toFixed(3)).join() === '0.100,0.050,-0.500' && Math.abs(play[1][0] - 0.1) < 1e-9 && play[1][2] > play[0][2] && Math.abs(play[2] - Math.tan(32 * Math.PI / 180)) < 1e-9 && play[3] === play[4] && play[5].join() === 'back,lean', JSON.stringify(play))
    const lean = await lab.run(V => { const st = { asset: 'fixture-cabin', view: 'eye-lean' }, f = V.frame(st, 160, 90); return [f.camera.pos, f.camera.tanY, f.camera.near, V.catalogue().eye.tanY, V.fill(st).set.lever, V.fill({ asset: 'fixture-cabin' }).set.lever] })
    t.ok('  one with a near plane and settings of its own brings them, and keeps the game\'s lens', lean[0].map(v => v.toFixed(3)).join() === '0.000,0.000,-0.200' && lean[1] === lean[3] && lean[2] === 0.05 && lean[4] === 30 && lean[5] === undefined, JSON.stringify(lean))
    const noPlay = await lab.run(V => { try { V.tile({ asset: 'fixture-red', view: 'eye-back' }, 64, 64); return '' } catch (e) { return e.message } }), noName = await lab.run(V => { try { V.tile({ asset: 'fixture-cabin', view: 'eye-nowhere' }, 64, 64); return '' } catch (e) { return e.message } })
    t.ok('an asset without an eye has no named eyes, and an eye that is not named says so', /no eye/.test(noPlay) && /no eye named nowhere/.test(noName), noPlay + ' | ' + noName)
    const playRep = await lab.run(V => [V.eyeReport({ asset: 'fixture-cabin', view: 'eye-back' }), V.eyeReport({ asset: 'fixture-cabin' })])
    t.ok('the eye report can be had from a named eye: further back, more wall in the frame', playRep[0].solid > playRep[1].solid && playRep[0].middle.share === 0.4, playRep[0].solid + ' ' + playRep[1].solid)
    const close = await lab.run(V => { const f = V.frame({ asset: 'fixture-cabin', view: 'eye-close', part: 'post', show: 'alone' }, 160, 90); return [f.camera.tanY, f.camera.pos, f.camera.at] })
    t.ok('the close view from the eye looks at the part through a longer lens', close[0] < lens[0] && close[1].join() === '0,0,-0.3' && close[2][0] > 0.2, JSON.stringify(close))
    const none = await lab.run(V => { try { V.tile({ asset: 'fixture', view: 'eye' }, 64, 64); return '' } catch (e) { return e.message } })
    t.ok('an asset with no eye says so', /has no eye/.test(none), none)
    const wide = await lab.run((V, T) => { const c = V.sheet({ asset: 'fixture-cabin' }, { tile: T }); return [c.width, c.height] }, T)
    t.ok('its sheet starts with the game\'s frame from the eye, then the same from each named eye, then its own tiles', wide[0] === 4 * T && wide[1] === 40 + 3 * (4 * T * 9 / 16 + 18) + T + 18, wide.join('x'))
    const hung = await lab.run(V => { const s = V.subject({ asset: 'fixture-cabin' }); return [s.lift, s.bounds.min[1]] })
    t.near('an asset that does not rest is hung with its lowest point on the floor', hung[0] + hung[1], 0, 1e-9)
    const through = await lab.run(V => [V.pick({ asset: 'fixture-cabin', view: 'eye' }, 0.4, -0.3, 16 / 9), V.pick({ asset: 'fixture-cabin', view: 'eye', hide: ['post'] }, 0.4, -0.3, 16 / 9)])
    t.ok('a click from the eye picks what is seen; a hidden part is not picked', through[0] === 'post' && through[1] === 'pane', through.join())
    const hid = { asset: 'fixture-cabin', view: 'eye', hide: ['walls', 'post'] }
    const back = await lab.run((V, st) => [V.link(st), JSON.stringify(V.fill(V.unlink(V.link(st)))) === JSON.stringify(V.fill(st))], hid)
    t.ok('hidden parts and the eye view are kept in a link', back[1] && /hide=walls,post/.test(back[0]) && /view=eye/.test(back[0]), back[0])
    // what the eye sees, in numbers, through the game's lens
    const rep = await lab.run(V => V.eyeReport({ asset: 'fixture-cabin' }))
    const postSeen = rep.parts.find(p => p.part === 'post')
    t.ok('the eye report: the walls fill most of what is solid, the window looks out through glass', rep.parts[0].part === 'walls' && rep.out > 0.3 && rep.glazed === 1, JSON.stringify([rep.parts[0].part, rep.out, rep.glazed]))
    t.ok('  the post is to the right, 0.6 m ahead', postSeen && postSeen.box[0] > 0.5 && Math.abs(postSeen.nearest - 0.57) < 0.02, JSON.stringify(postSeen))
    t.ok('  and how sharp the sheet is there is known', postSeen.points > 1 && rep.soft > 0.5, postSeen.points)
    // its far version
    const farOne = await lab.run(V => { const s = V.subject({ asset: 'fixture-cabin', far: true }), l = V.link({ asset: 'fixture-cabin', far: true }); return [s.shape.triangles, V.subject({ asset: 'fixture-cabin' }).shape.triangles, l, V.unlink(l).far] })
    t.ok('the far version is a subject of its own, and a link keeps it', farOne[0] === 12 && farOne[1] > 12 && /far=1/.test(farOne[2]) && farOne[3] === true, farOne.join(' '))
    t.ok('  and it differs from the full one in a picture', (await lab.run(V => V.differ({ asset: 'fixture-cabin' }, { asset: 'fixture-cabin', far: true }, 96))).changed > 0.02)
  }

  // ---- links ----
  const state = { asset: 'fixture', part: 'handle', show: 'alone', light: 'neutral', film: false, mode: 'wire', man: 'seated', set: { height: 0.45, finish: 'steel', seed: 7 }, cam: { yaw: 123.5, pitch: 12, zoom: 1.5, pan: [0.1, 0, -0.2] } }
  const round = await lab.run((V, st) => { const l = V.link(st); return [l, JSON.stringify(V.fill(V.unlink('file:///x.html' + l))), JSON.stringify(V.fill(st))] }, state)
  t.ok('a link gives back the same view', round[1] === round[2], round[0])
  t.ok('the default view is a short link', await lab.run(V => V.link({ asset: 'fixture' })) === '#a=fixture')

  // ---- picking a part in the picture ----
  // up the middle of the front view: the block, then the thin handle above it, then nothing
  const column = await lab.run(V => { const out = []; for (let y = -0.9; y <= 0.99; y += 0.01) out.push(V.pick({ asset: 'fixture', view: 'front' }, 0, y, 1)); return out })
  const seen = column.filter((p, i) => p !== column[i - 1])
  t.ok('a click picks the part under it', seen.join() === ',block,,handle,', seen.map(p => p || 'nothing').join(' > '))
  t.ok('a click beside the asset picks nothing', await lab.run(V => V.pick({ asset: 'fixture', view: 'front' }, 0.97, 0.97, 1)) === null)
  const struck = await lab.run(V => { const h = V.hit({ asset: 'fixture', view: 'front' }, 0, -0.5, 1), b = V.subject(V.fill({ asset: 'fixture' })).bounds; return [h.piece, h.part, h.point.every((v, k) => v > b.min[k] - 1e-6 && v < b.max[k] + 1e-6), V.hit({ asset: 'fixture', view: 'front' }, 0.97, 0.97, 1)] })
  t.ok('  and says where on it: a point of the asset, in its own metres', struck[0] === 'block' && struck[1] === 'block' && struck[2] === true && struck[3] === null, JSON.stringify(struck))

  // ---- a spot on the asset: where it falls in the picture, and a ring on it ----
  const spots = await lab.run(V => {
    // hit a point of the picture, then ask where the point struck falls: it must be the same place
    const there = (s, aspect, x, y) => { const h = V.hit(s, x, y, aspect); if (!h) return null; const p = V.spot(s, h.point, aspect); return [p.x - x, p.y - y, p.ahead, p.far - h.far, V.covered(s, h.point, aspect)] }
    const st = { asset: 'fixture', view: 'three-quarter', fit: true }, game = Object.assign({}, st, { game: true }), front = { asset: 'fixture', view: 'front' }
    const g = V.spot(game, V.subject(V.fill(st)).bounds.centre, 16 / 9), struck = V.hit(front, 0, -0.5, 1)
    return { wide: there(st, 16 / 9, 0.05, -0.2), tall: there(st, 0.6, 0.05, -0.2), game: there(game, 16 / 9, g.x, g.y), inGame: [Math.abs(g.x) < 1, Math.abs(g.y) < 1, g.ahead],
      front: V.covered(front, struck.point, 1), back: V.covered({ asset: 'fixture', view: 'back' }, struck.point, 1), behind: V.spot(front, [0, 0, 1000], 1).ahead,
      through: (() => { const f = V.frame(st, 320, 180); return [f.through === f.camera, typeof V.frame(game, 320, 180).through.tanY] })() }
  })
  const exact = r => !!r && Math.abs(r[0]) < 1e-6 && Math.abs(r[1]) < 1e-6 && r[2] === true && Math.abs(r[3]) < 1e-6 && r[4] === false
  t.ok('a spot on the asset falls in the picture where it was clicked, whatever the picture\'s shape', exact(spots.wide) && exact(spots.tall), JSON.stringify(spots))
  t.ok('  in the game\'s own view too', exact(spots.game) && spots.inGame.every(Boolean), JSON.stringify([spots.game, spots.inGame]))
  t.ok('a spot on the far side is covered; one in view is not; one behind the camera is not ahead', spots.front === false && spots.back === true && spots.behind === false, JSON.stringify(spots))
  t.ok('a frame says which camera it was drawn through, the game\'s as numbers', spots.through[0] === true && spots.through[1] === 'number')
  const pins = await lab.run(V => {
    const st = { asset: 'fixture', view: 'front', pin: [0.1234567, 0.2, -3], cam: { yaw: 10, pitch: 5, zoom: 2, pan: [0, 0, 0] }, set: { wear: 0.5 } }, l = V.link(st)
    return [l, JSON.stringify(V.unlink(l).pin), V.unlink('#a=fixture&pin=1,2').pin, V.unlink('#a=fixture&pin=1,x,3').pin, V.link({ asset: 'fixture', pin: null })]
  })
  t.ok('a link carries a pinned spot, to a tenth of a millimetre', pins[0] === '#a=fixture&cam=10,5,2,0,0,0&pin=0.1235,0.2,-3&s=wear:0.5' && pins[1] === '[0.1235,0.2,-3]' && pins[4] === '#a=fixture', JSON.stringify(pins))
  t.ok('  and a spot that is not three numbers is no spot', pins[2] === undefined && pins[3] === undefined)
  const ringed = await lab.run(V => {
    const st = { asset: 'fixture', view: 'front' }, h = V.hit(st, 0, -0.5, 16 / 9), w = 320, hh = 180
    const data = s => V.picture(s, w, hh).getContext('2d').getImageData(0, 0, w, hh).data
    const plain = data(st), pinned = data(Object.assign({}, st, { pin: h.point })), tile = V.tile(st, w, hh).getContext('2d').getImageData(0, 0, w, hh).data
    let changed = 0, far = 0, same = true
    for (let k = 0; k < plain.length; k += 4) {
      if (plain[k] !== tile[k] || plain[k + 1] !== tile[k + 1]) same = false
      if (plain[k] === pinned[k] && plain[k + 1] === pinned[k + 1] && plain[k + 2] === pinned[k + 2]) continue
      changed++; const x = k / 4 % w, y = Math.floor(k / 4 / w); far = Math.max(far, Math.hypot(x - w / 2, y - hh * 0.75))
    }
    const g = V.picture(Object.assign({}, st, { game: true }), w, hh)
    return { changed, far, same, game: [g.width, g.height] }
  })
  t.ok('a picture of a state with a pinned spot has a ring on it, and is otherwise the same picture', ringed.changed > 60 && ringed.far < 16 && ringed.same, JSON.stringify(ringed))
  t.ok('  and of the game\'s view it is the whole frame', ringed.game.join() === '320,180')

  // ---- a view that fills the picture ----
  // how much of a picture's width and height the asset's outline takes
  const spans = (st, w, h) => lab.run((V, st, w, h) => { const d = V.tile(Object.assign({}, st, { mode: 'silhouette' }), w, h).getContext('2d').getImageData(0, 0, w, h).data; let x0 = w, x1 = 0, y0 = h, y1 = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4] < 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } return [(x1 - x0 + 1) / w, (y1 - y0 + 1) / h, (x0 + x1 + 1) / 2 / w, (y0 + y1 + 1) / 2 / h] }, st, w, h)
  const wide = { asset: 'fixture', light: 'neutral', view: 'three-quarter', fit: true }
  const loose = await spans(Object.assign({}, wide, { fit: false }), 320, 180), tight = await spans(wide, 320, 180), tall = await spans(wide, 180, 320)
  t.ok('fit: the asset takes nine tenths of the picture one way and is within it the other, in the middle', Math.abs(Math.max(tight[0], tight[1]) - 0.9) < 0.02 && Math.abs(tight[2] - 0.5) < 0.02 && Math.abs(tight[3] - 0.5) < 0.02, tight.map(v => v.toFixed(3)).join(' '))
  t.ok('  whatever the shape of the picture', Math.abs(Math.max(tall[0], tall[1]) - 0.9) < 0.02 && tall[0] > tall[1], tall.map(v => v.toFixed(3)).join(' '))
  t.ok('  without it the camera only clears the asset\'s bounding sphere, and the asset is smaller', Math.max(loose[0], loose[1]) < 0.75, loose.map(v => v.toFixed(3)).join(' '))
  const fitLink = await lab.run((V, st) => [V.link(st), V.unlink(V.link(st)).fit, V.link(Object.assign({}, st, { cam: { yaw: 1, pitch: 2, zoom: 1, pan: [0, 0, 0] } })), V.link(Object.assign({}, st, { fit: false }))], wide)
  t.ok('  it is in the link, and a camera turned by hand needs none', fitLink[0] === '#a=fixture&l=neutral&fit=1' && fitLink[1] === true && !/fit/.test(fitLink[2]) && fitLink[3] === '#a=fixture&l=neutral', fitLink.join(' '))
  const apart = (a, b) => Math.hypot(...a.pos.map((v, k) => v - b.pos[k]), ...a.at.map((v, k) => v - b.at[k]), a.tanY - b.tanY)
  const hand = await lab.run((V, st) => { const a = 16 / 9, cam = V.camOf(st, a), sel = Object.assign({}, st, { part: 'handle', cam: V.camFor(st, 'handle', a) }), up = V.aim(st, 10, 60, a)
    return [V.frame(st, 320, 180).camera, V.frame(Object.assign({}, st, { cam }), 320, 180).camera, V.frame(sel, 320, 180).camera, V.frame(Object.assign({}, st, { cam: up }), 320, 180).camera, up] }, wide)
  t.near('the same view as a camera a hand can turn (camOf) is the same camera', apart(hand[0], hand[1]), 0, 1e-9)
  t.near('selecting a part need not move the camera (camFor)', apart(hand[0], hand[2]), 0, 1e-9)
  const above = await spans(Object.assign({}, wide, { view: undefined, fit: false, cam: hand[4] }), 320, 180)
  t.ok('a camera can be aimed from any side and still fill the picture (aim)', hand[4].yaw === 10 && hand[4].pitch === 60 && Math.abs(Math.max(above[0], above[1]) - 0.9) < 0.02, above.map(v => v.toFixed(3)).join(' '))

  // ---- numbers from pictures ----
  const same = await lab.run(V => V.differ({ asset: 'fixture' }, { asset: 'fixture' }, 96))
  const seeds = await lab.run(V => V.differ({ asset: 'fixture', set: { seed: 1 } }, { asset: 'fixture', set: { seed: 2 } }, 96))
  t.ok('a view does not differ from itself', same.changed === 0 && same.mean === 0)
  t.ok('two seeds differ', seeds.changed > 0.01, JSON.stringify(seeds))

  // ---- the checks that look at pictures ----
  const checks = require('../core/checks/run'), scene = await checks.sceneRange(lab)
  if (!K.REGISTRY.assets.fixture) K.runSource(K, require('./fixture'), 'tests/fixture.js')
  const fromEye = await checks.pictures(lab, K, 'fixture-cabin', scene)
  t.ok('an asset with an eye is judged from its eye', fromEye.length === 1 && fromEye[0].check === 'from the eye' && !fromEye[0].pass && fromEye[0].findings[0].key === 'soft', JSON.stringify(fromEye[0]))
  const judged = async id => Object.fromEntries((await checks.pictures(lab, K, id, scene)).map(r => [r.check, r]))
  const ok = await judged("fixture"), plain = await judged("fixture-plain"), black = await judged("fixture-black"), white = await judged("fixture-white")
  t.ok('a wooden block is as bright as things in the hangar are', ok.brightness.pass, ok.brightness.summary)
  t.ok('its seeds look different', ok.seeds.pass, ok.seeds.summary)
  t.ok('an asset that ignores its seed is caught', !plain.seeds.pass && plain.brightness.pass, plain.seeds.summary)
  t.ok('a black block is caught as too dark', !black.brightness.pass && /dark/.test(black.brightness.findings[0].key), black.brightness.summary)
  t.ok('a white block is caught as too bright', !white.brightness.pass && /bright|clipped/.test(white.brightness.findings[0].key), white.brightness.summary)
  for (const id of Object.keys(K.REGISTRY.assets).filter(id => id.startsWith('fixture'))) delete K.REGISTRY.assets[id]      // keep the tests' assets out of the library


  const { cached } = require('../core/cli/commands'), fs = require('fs'), path = require('path'), { ROOT } = require('../core/cli/files')
  for (const f of ['png', 'key']) fs.rmSync(path.join(ROOT, 'out', 'test', 'cache.' + f), { force: true })
  const make = l => l.run(V => V.png(V.tile({ asset: 'fixture' }, 32, 32)))
  const a = await cached('test/cache', ['x', 1], make), b = await cached('test/cache', ['x', 1], make), c = await cached('test/cache', ['x', 2], make)
  t.ok('an unchanged picture is not rendered again, a changed one is', a[1] === true && b[1] === false && c[1] === true, [a[1], b[1], c[1]].join())
  // ---- the outline over a drawing ----
  // red where only the model is, a darker red where the drawing's lines lie under it, black where only the drawing is
  const over = await lab.run(async V => {
    const c = await V.overlay({ asset: 'b17g' }, { width: 400 }), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let model = 0, drawing = 0
    for (let k = 0; k < d.length; k += 4) { if (d[k] > d[k + 1] + 40) model++; else if (d[k] < 80 && d[k + 1] < 80 && d[k + 3] > 0) drawing++ }
    return { model: model / (c.width * c.height), drawing: drawing / (c.width * c.height), size: [c.width, c.height] }
  })
  t.ok('the overlay shows the model and the drawing under it', over.model > 0.15 && over.model < 0.6 && over.drawing > 0.005, JSON.stringify(over))
  t.ok('an asset with no drawing is refused', await lab.run(V => V.overlay({ asset: 'fixture' }).then(() => false, () => true)))
  t.ok('the page reported no errors', lab.errors.length === 0, lab.errors.join(' | '))

  // ---- one linked view from the command line: what the page draws for the same link ----
  const { spawnSync } = require('../core/cli/quiet')
  const noted = '#a=enamel-mug&l=neutral&cam=40,25,1.5,0,0.01,0&pin=0,0.05,0.04&s=wear:0.6'
  const want = await lab.run((V, l) => V.png(V.picture(V.unlink(l), 320, 180)), noted)
  const ran = spawnSync(process.execPath, [path.join(ROOT, 'lab.js'), 'view', noted, '--size', '320x180'], { encoding: 'utf8', timeout: 240000 })
  const named = /^(out\/views\/enamel-mug\.[0-9a-f]{8}\.png)\b/.exec(ran.stdout || '')
  t.ok('"view" draws one picture of a link, named by the view', ran.status === 0 && !!named, (ran.stdout || '') + (ran.stderr || ''))
  t.ok('  the same picture the page draws for that link, ring and all', !!named && 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, named[1])).toString('base64') === want)
  const noLink = spawnSync(process.execPath, [path.join(ROOT, 'lab.js'), 'view', 'crate'], { encoding: 'utf8', timeout: 60000 })
  t.ok('  and something that is no link is refused, with an example', noLink.status !== 0 && /give a link in quotes/.test(noLink.stdout + noLink.stderr), noLink.stdout + noLink.stderr)
}
