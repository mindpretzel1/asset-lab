// The game itself, in play, for before and after. Opens the game's own built page headless through the game's own
// test helper (tools/lib/browser.js in its checkout), starts a mission the way its tests do, and draws real frames on
// a clock this file owns, so the same call gives the same picture. A lab asset can then be put in the turret
// (in-play.js) and the same moment drawn again. Nothing is written to the game's checkout.
const fs = require('fs'), path = require('path')
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..')

/* o: { width, height, mission: which (0 is the first), seconds: how far in, az, el: where the turret points (degrees;
        left as the game sets them when not given) }
   -> { shot(): PNG buffer of the frame as it stands, put(id, o): draw a lab asset at the gunner's eye, or an aircraft
        as his own ship (see in-play.js), bare(), clear(), info, errors, close() } */
async function playPage(o = {}) {
  const plugin = require('./plugin'), game = plugin.gameDir()
  const { open, startMission } = require(path.join(game, 'tools', 'lib', 'browser.js'))
  const { scopeSource, assetFolders, read } = require(path.join(ROOT, 'core', 'cli', 'scope'))
  const { browser, page, errors } = await open({ seed: 11, manual: 1, w: o.width || 1280, h: o.height || 720 })
  await startMission(page, o.mission || 0, {})
  // skip to the moment, then stand still: every later frame is drawn with no time passing
  const info = await page.evaluate(([sec, az, el]) => {
    __skip(Math.round(sec * 60)); window.__hold = 1
    const tu = G.tu; if (az !== null) tu.az = tu.dAz = az * Math.PI / 180; if (el !== null) tu.el = tu.dEl = el * Math.PI / 180
    tu.azV = tu.elV = 0
    // the game works the turret's axes out from its angles as it steps; held still, it must be asked to
    if (az !== null || el !== null) updateTurret(0)
    __frame(2, 0)
    return { state: G.state, time: +G.t.toFixed(2), az: +(tu.az * 180 / Math.PI).toFixed(1), el: +(tu.el * 180 / Math.PI).toFixed(1), fovY: +(FOVY * 180 / Math.PI).toFixed(1), near: NEAR, ring: FX.ring, size: [W, H] }
  }, [o.seconds === undefined ? 3 : o.seconds, o.az === undefined ? null : o.az, o.el === undefined ? null : o.el])
  let lab = false
  const shot = async () => { await page.evaluate(() => __frame(2, 0)); return page.screenshot() }
  return {
    page, errors, info, shot,
    async put(id, opt = {}) {
      if (!lab) {
        // the lab's own scope and every asset, then the two plugin files that draw them here. (The game's page has
        // its own loader of baked sheets, src/models/baked-model.js, which pack.js uses.)
        await page.addScriptTag({ content: 'const LAB = (function () {\n' + scopeSource() + '})()\n' })
        await page.evaluate(files => { for (const [f, text] of files) LAB.runSource(LAB, text, f) }, assetFolders().flatMap(a => a.files).map(f => [f, read(f)]))
        if (opt.source) await page.evaluate(([text, f]) => LAB.runSource(LAB, text, f), opt.source)
        for (const f of ['pack.js', 'in-play.js']) await page.addScriptTag({ content: fs.readFileSync(path.join(HERE, f), 'utf8') })
        lab = true
      }
      return page.evaluate(([id, opt]) => LAB_PLAY.put(id, opt), [id, { set: opt.set, skin: opt.skin, painting: opt.painting, guns: opt.guns, eye: opt.eye, bare: opt.bare }])
    },
    clear: () => page.evaluate(() => typeof LAB_PLAY !== 'undefined' && LAB_PLAY.clear()),
    // every later frame without the game's painted interior, to see the whole of it (an aircraft flown as the
    // gunner's ship is mostly behind that painting). The last pass treats all inside FX.ring as the round window.
    bare: () => page.evaluate(() => { window.__noint = 1; FX.ring = 3 }),
    close: () => browser.close(),
  }
}
/* What the game's own view covers: its painted interior, the gunner's knees and its guns, as a small picture of names.
   Always measured in a page of one size (OWN_VIEW), because the game paints its interior to the page's size and thin
   lines come out a little differently at another.
   -> { width, height, names, cells: for each point of the picture, row by row, 0 for looking out or 1 + the place in
   names of what covers it }. The painting is read from the two pictures the game paints it into, split by where in
   the frame a point is (the game paints it in rings about the round window); the guns are whatever of the frame
   changes when the game's gun mesh is left out. */
const OWN_VIEW = { width: 960, height: 540 }
async function ownView() {
  const play = await playPage(OWN_VIEW)
  try {
    const own = await play.page.evaluate(() => {
      const w = 480, h = 270, names = ['sight', 'window ring', 'ribs and placards', 'shell', 'knees', 'guns'], made = [], keep = canvasTex, collect = collectScene
      // the game paints its interior into two canvases and hands each to canvasTex(): painting it again shows them
      canvasTex = (old, cv) => { made.push(cv); return keep(old, cv) }
      try { buildInterior() } finally { canvasTex = keep }
      const small = src => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, w, h); return g.getImageData(0, 0, w, h).data }
      const frame = small(made[0]), body = small(made[1]), was = window.__noint
      window.__noint = 1
      __frame(2, 0); const withGuns = small(gl.canvas)
      collectScene = function () { collect(); SCN.opaque = SCN.opaque.filter(it => it.mesh !== MODELS.guns) }
      __frame(2, 0); const without = small(gl.canvas)
      collectScene = collect; window.__noint = was; __frame(2, 0)
      const cells = new Array(w * h), R = FX.ring
      for (let k = 0; k < w * h; k++) {
        // where the point is, in the half-heights the game paints in
        const r = Math.hypot(((k % w) + 0.5 - w / 2) / (h / 2), (Math.floor(k / w) + 0.5 - h / 2) / (h / 2)), i = 4 * k
        const gun = Math.max(Math.abs(withGuns[i] - without[i]), Math.abs(withGuns[i + 1] - without[i + 1]), Math.abs(withGuns[i + 2] - without[i + 2])) > 12
        cells[k] = frame[i + 3] >= 128 ? (r < R * 0.984 ? 1 : r < R * 1.116 ? 2 : r < 1.93 ? 3 : 4) : body[i + 3] >= 128 ? 5 : gun ? 6 : 0
      }
      return { width: w, height: h, names, cells }
    })
    if (play.errors.length) throw new Error('the game\'s page reported: ' + play.errors.join('; '))
    return own
  } finally { await play.close() }
}
module.exports = { playPage, ownView }
