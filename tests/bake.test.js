// The bake (plugins/forty-below/bake.js): an asset as data in the game's own baked format. The game's own reader
// gives back the bytes the lab draws with, the tables say what the asset says, the command keeps its files by their
// stamp and never writes into the game, and a baked version drawn through the game's own loader
// (game:src/models/baked-model.js) is the lab's own picture. Needs the game's checkout and Chromium.
const fs = require('fs'), path = require('path'), vm = require('vm')
const { ROOT, plugin } = require('../core/cli/files')

module.exports = async t => {
  const P = plugin(), K = require('../core/cli/scope').loadLab()
  if (!P.hasGame()) { t.ok('the game checkout is there (clone it beside this repo, or set FORTY_BELOW_DIR)', false, P.gameDir()); return }
  const B = require('../plugins/forty-below/bake'), game = B.gameScope(K), VSZ = game('VSZ'), bakedBytes = game('bakedBytes')
  const def = K.REGISTRY.assets.b17g, recipe = B.RECIPES.b17g

  // ---- the middle version: it has parts that move, glass, and two coats ----
  const r = B.bake(K, 'b17g', { only: ['mid'] })
  t.ok('the tables and the one version asked for', Object.keys(r.files).sort().join() === 'b17g-mid.js,b17g.js', Object.keys(r.files).join())
  // each file is a script that declares one constant, as the game's baked files are
  const constant = (file, name) => vm.runInNewContext(r.files[file] + ';' + name)
  const T = constant('b17g.js', 'B17G'), M = constant('b17g-mid.js', 'B17G_MID')
  t.ok('every file carries the stamp', /^[0-9a-f]{16}$/.test(r.stamp) && T.stamp === r.stamp && M.stamp === r.stamp)
  t.ok('a file says it is generated', Object.values(r.files).every(text => text.split('\n')[0].includes('DO NOT EDIT')))

  // the parts lie end to end, those that are glass last
  const set = Object.assign({}, recipe.set, recipe.versions.mid.set, recipe.versions.mid.coats.bare), built = K.buildAsset('b17g', set)
  const ends = M.parts.reduce((at, p) => p[1] === at ? at + p[2] : -1, 0), firstGlass = M.parts.findIndex(p => p[3])
  t.ok('the parts lie end to end and fill the mesh', ends === M.n, ends + ' of ' + M.n)
  t.ok('glass parts come last', firstGlass > 0 && M.parts.slice(firstGlass).every(p => p[3]) && M.parts.slice(0, firstGlass).every(p => !p[3]))
  t.ok('every part of the asset is there', M.parts.map(p => p[0]).sort().join() === built.shape.parts().sort().join())
  t.ok('the dome, the glazing and the nose are glass', ['top turret dome', 'glazing', 'nose'].every(n => M.parts.find(p => p[0] === n)[3] === 1))
  t.ok('the mesh is the version\'s triangles', M.n === built.shape.tris.length * 3 && T.mid.triangles === built.shape.tris.length)

  // the game's own reader gives back, part for part, what the lab's viewer uploads: labPack() of each part alone
  const painted = K.paintAsset(def, built, {}), labPack = game('labPack')
  const mesh = new Float32Array(bakedBytes(M.mesh, M.n * VSZ * 4).buffer)
  const wrong = M.parts.filter(([name, first, count]) => { const d = new Float32Array(labPack(painted.shape.only(name), true)); return d.length !== count * VSZ || d.some((v, i) => v !== mesh[first * VSZ + i]) })
  t.ok('every part reads back as the lab packs it', wrong.length === 0, wrong.map(p => p[0]).join(', '))
  const S = M.size, col = bakedBytes(M.coats.bare.col, S * S * 4), srf = bakedBytes(M.coats.bare.srf, S * S * 4), want = game('labSheetBytes')(painted.skin)
  t.ok('the sheet is the size the asset gives its middle version', S === def.skin.mid && painted.skin.size === S)
  t.ok('the colours read back as the lab uploads them', col.length === want.length && col.every((v, i) => v === want[i]))
  t.ok('the surface sheet reads back as the lab uploads it', srf.every((v, i) => v === painted.skin.surface[i]))
  const drab = bakedBytes(M.coats.drab.col, S * S * 4)
  let differ = 0
  for (let i = 0; i < col.length; i += 4) if (Math.abs(col[i] - drab[i]) > 16) differ++
  t.ok('two coats: bare metal and olive drab, and they differ', Object.keys(M.coats).join() === 'bare,drab' && differ > S * S / 20, differ + ' points')

  // ---- the tables ----
  const whole = K.buildAsset('b17g', Object.assign({}, recipe.set, recipe.versions.hero.set))
  t.ok('the hero has every hook and every move the asset gives', T.hero.hooks.length === whole.hooks.length && T.hero.moves.length === whole.moves.length, T.hero.hooks.length + ' hooks, ' + T.hero.moves.length + ' moves')
  const names = M.parts.map(p => p[0]), strays = T.mid.moves.flatMap(m => m.parts).filter(p => !names.includes(p))
  t.ok('a version\'s moves name only parts it has', strays.length === 0, strays.join(', '))
  t.ok('a move with no part of its own carries one that has', ['hero', 'mid', 'far'].every(v => T[v].moves.every(m => m.parts.length > 0 || T[v].moves.some(o => o.after === m.name))))
  t.ok('a move is carried by a move that is there', ['hero', 'mid', 'far'].every(v => T[v].moves.every(m => !m.after || T[v].moves.some(o => o.name === m.after))))
  t.ok('from far off only the ball turret turns', [...new Set(T.far.moves.flatMap(m => m.parts))].join() === 'ball turret')
  const all = T.hero.moves.concat(T.mid.moves, T.far.moves)
  t.ok('an axis is a unit vector', all.every(m => Math.abs(Math.hypot(...m.axis) - 1) < 1e-4))
  t.ok('a move starts from the setting as built, inside its range', ['hero', 'mid', 'far'].every(v => T[v].moves.every(m => m.from === T[v].built[m.setting] && m.min <= m.from && m.from <= m.max && typeof m.per === 'number')))
  t.ok('a formation ship is built with her wheels up and her engines running', T.mid.built.gear === 0 && T.mid.built.running === true && T.hero.built.gear === 1)
  // a move as the table has it, used as the game would: the main gear let down from where it is baked
  const gear = T.mid.moves.find(m => m.name === 'main gear'), leg = M.parts.find(p => p[0] === 'main gear'), down = K.buildAsset('b17g', Object.assign({}, set, { gear: 1 })).shape.only('main gear')
  let off = 0
  down.tris.forEach((tri, i) => tri.p.forEach((p, k) => { const o = (leg[1] + i * 3 + k) * VSZ; off = Math.max(off, K.v3dist(K.v3about([mesh[o], mesh[o + 1], mesh[o + 2]], gear.pivot, gear.axis, gear.per * (1 - gear.from)), p)) }))
  t.ok('the baked main gear, turned by its move, is the gear the asset builds down', down.tris.length * 3 === leg[2] && off < 0.001, (off * 1000).toFixed(2) + ' mm')
  // parked: the whole ship turned as the table says is the ship the asset builds standing on her wheels
  const lamp = b => b.hooks.find(h => h.name === 'lamp: tail').at, stood = K.buildAsset('b17g', { parked: true })
  t.near('parked turns the flying ship to where she stands', K.v3dist(K.v3about(lamp(whole), T.parked.pivot, T.parked.axis, T.parked.degrees), lamp(stood)), 0, 0.0005)

  // ---- the command: files kept by their stamp, never written into the game ----
  const dir = path.join(ROOT, 'out', 'test-bake'), said = [], log = console.log
  fs.rmSync(dir, { recursive: true, force: true })
  const run = a => { console.log = s => said.push(s); try { return B.command(Object.assign({ _: ['b17g'], only: 'far', out: dir }, a), K) } finally { console.log = log } }
  t.ok('nothing baked yet: out of date', run({ check: true }) === 1)
  t.ok('bakes', run({}) === 0 && fs.existsSync(path.join(dir, 'b17g.js')) && fs.existsSync(path.join(dir, 'b17g-far.js')))
  t.ok('one line said', said.length === 2 && /^bake b17g: .*far 906 triangles/.test(said[1]), said.join(' | '))
  t.ok('then up to date', run({ check: true }) === 0)
  t.ok('sheets of another size are another bake', run({ check: true, sheet: '4096' }) === 1)
  t.ok('a version not baked is out of date', run({ check: true, only: 'far,mid' }) === 1)
  const inGame = path.join(P.gameDir(), 'src', 'baked')
  t.throws('does not write into the game', () => run({ out: inGame }))
  t.ok('and wrote nothing there', !fs.existsSync(path.join(inGame, 'b17g.js')))
  t.throws('a version the recipe does not have', () => run({ only: 'near' }))
  t.throws('an asset with no recipe', () => B.bake(K, 'oil-drum'))
  t.throws('a sheet that is not a power of two', () => B.bake(K, 'b17g', { only: ['far'], sheet: 1000 }))
  fs.rmSync(dir, { recursive: true, force: true })

  // ---- in the lab's page, through the game's own bakedBytes, srfSheet and mkMesh ----
  // Node and the browser lay the same paint out on the sheet differently (their arithmetic differs in the last
  // place, and that decides which of two equal patches is placed first). So two proofs. The lab's own bytes, put
  // in the baked format in the page and read by the game's bakedModel(), are the identical picture; and the file Node baked,
  // read the same way, is that picture to within what another layout of the same paint gives.
  const { labPage } = require('../core/cli/page'), lab = await labPage()
  const got = await lab.run(async (V, state, text) => {
    const s = V.subject(V.fill(state)), shot = () => V.tile(state, 256, 256), before = V.png(shot())
    const drawn = m => { const own = {}; for (const p of s.parts) { own[p] = s.meshes[p].mesh; s.meshes[p].mesh = m.part[p] } const c = shot(); for (const p of s.parts) s.meshes[p].mesh = own[p]; return c }
    const drop = m => { for (const q of [m.solid, m.glass, ...Object.values(m.part)]) if (q) gl.deleteVertexArray(q.vao); gl.deleteTexture(m.tex); gl.deleteTexture(m.srf) }
    // the lab's own bytes as a baked version: deflated by the browser
    const pack = async bytes => {
      const z = new CompressionStream('deflate-raw'), w = z.writable.getWriter(); w.write(bytes); w.close()
      const out = new Uint8Array(await new Response(z.readable).arrayBuffer())
      let text = ''; for (let i = 0; i < out.length; i += 0x8000) text += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000))
      return { f: 0, d: btoa(text) }
    }
    const parts = [], all = []
    for (const p of s.parts) { const d = s.meshes[p].d; parts.push([p, all.length / VSZ, d.length / VSZ, s.meshes[p].mesh.glz ? 1 : 0]); for (let i = 0; i < d.length; i++) all.push(d[i]) }
    const mine = { size: s.skin.size, n: all.length / VSZ, parts, mesh: await pack(new Uint8Array(new Float32Array(all).buffer)),
      coats: { own: { col: await pack(labSheetBytes(s.skin)), srf: await pack(new Uint8Array(s.skin.surface.buffer, s.skin.surface.byteOffset, s.skin.surface.byteLength)) } } }
    const a = bakedModel(mine, 'own', s.parts), same = V.png(drawn(a)) === before
    // the file Node baked: every part a mesh of its own
    const E = new Function(text + '; return B17G_MID')(), m = bakedModel(E, 'bare', s.parts)
    const counts = s.parts.every(p => m.part[p] && m.part[p].n === s.meshes[p].mesh.n && m.part[p].glz === s.meshes[p].mesh.glz)
    const px = c => c.getContext('2d').getImageData(0, 0, 256, 256).data, A = px(shot()), Bk = px(drawn(m))
    let changed = 0, lit = 0
    for (let k = 0; k < A.length; k += 4) { if (Math.max(Math.abs(A[k] - Bk[k]), Math.abs(A[k + 1] - Bk[k + 1]), Math.abs(A[k + 2] - Bk[k + 2])) > 16) changed++; if (A[k] + A[k + 1] + A[k + 2] > 60) lit++ }
    // nothing set apart: two meshes, each holding its parts' corners end to end
    const j = bakedModel(E, 'bare'), held = mesh => {
      gl.bindVertexArray(mesh.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.getVertexAttrib(0, gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING))
      const d = new Float32Array(mesh.n * VSZ); gl.getBufferSubData(gl.ARRAY_BUFFER, 0, d); gl.bindVertexArray(null); return d
    }
    const joined = glass => { const d = held(glass ? j.glass : j.solid); let o = 0; for (const p of E.parts) if (!!p[3] === glass) { const one = m.of(p[0]); for (let i = 0; i < one.length; i++) if (d[o + i] !== one[i]) return false; o += one.length } return o === d.length }
    const out = { same, back: V.png(shot()) === before, counts, apart: [Object.keys(m.part).length, m.solid, m.glass], changed: changed / (256 * 256), lit: lit / (256 * 256),
      solid: joined(false), glass: joined(true), n: [j.solid.n, j.glass.n, E.n], glz: [j.solid.glz, j.glass.glz], shared: j.solid.tex === j.glass.tex && j.solid.srf === j.glass.srf && !!j.solid.srf,
      of: m.of('fuselage').length / VSZ, none: m.of('no such part'), error: gl.getError() }
    for (const x of [a, m, j]) drop(x)
    return out
  }, { asset: 'b17g', set }, r.files['b17g-mid.js'])
  t.ok('the lab\'s own bytes, baked in the page and read by the game\'s readers, are the identical picture', got.same)
  t.ok('and the lab\'s own picture again after it', got.back)
  t.ok('the baked file: set apart, every part is a mesh of its own with the lab\'s count, and glass is glass', got.counts && got.apart[0] === M.parts.length && got.apart[1] === null && got.apart[2] === null, JSON.stringify(got.apart))
  t.ok('the baked file drawn in place of the lab\'s own ship is the same picture but for the sheet\'s layout', got.lit > 0.05 && got.changed < 0.002, (got.changed * 100).toFixed(2) + '% of the picture differs; the ship is ' + (got.lit * 100).toFixed(0) + '% of it')
  t.ok('joined, the solid mesh holds every solid part end to end', got.solid)
  t.ok('joined, the glass mesh holds every glass part, and is drawn as glass', got.glass && got.glz.join() === '0,2', got.glz.join())
  t.ok('the two together are the whole ship, on one pair of sheets', got.n[0] + got.n[1] === got.n[2] && got.shared, got.n.join(' '))
  t.ok('a part\'s corners can be had by name (for the hangar\'s paint)', got.of === M.parts.find(p => p[0] === 'fuselage')[2] && got.none === null)
  t.ok('no graphics error', got.error === 0, got.error)
  t.note('baked ship against the lab\'s own: ' + (got.changed * 100).toFixed(2) + '% of the picture differs')
}
