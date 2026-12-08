// The game itself, in play, for before and after. Opens the game's own built page headless through the game's own
// test helper (tools/lib/browser.js in its checkout), starts a mission the way its tests do, and draws real frames on
// a clock this file owns, so the same call gives the same picture. A lab asset can then be put in the turret
// (in-play.js) and the same moment drawn again. Nothing is written to the game's checkout.
const fs = require('fs'), path = require('path')
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..')

/* o: { width, height, mission: which (0 is the first), seconds: how far in, az, el: where the turret points (degrees;
        left as the game sets them when not given) }
   -> { shot(): PNG buffer of the frame as it stands, put(id, o): draw a lab asset at the gunner's eye (see in-play.js),
        clear(), info, errors, close() } */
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
    tu.azV = tu.elV = 0; __frame(2, 0)
    return { state: G.state, time: +G.t.toFixed(2), az: +(tu.az * 180 / Math.PI).toFixed(1), el: +(tu.el * 180 / Math.PI).toFixed(1), fovY: +(FOVY * 180 / Math.PI).toFixed(1), near: NEAR, ring: FX.ring, size: [W, H] }
  }, [o.seconds === undefined ? 3 : o.seconds, o.az === undefined ? null : o.az, o.el === undefined ? null : o.el])
  let lab = false
  const shot = async () => { await page.evaluate(() => __frame(2, 0)); return page.screenshot() }
  return {
    page, errors, info, shot,
    async put(id, opt = {}) {
      if (!lab) {
        // the lab's own scope and every asset, then the two plugin files that draw them here
        await page.addScriptTag({ content: 'const LAB = (function () {\n' + scopeSource() + '})()\n' })
        await page.evaluate(files => { for (const [f, text] of files) LAB.runSource(LAB, text, f) }, assetFolders().flatMap(a => a.files).map(f => [f, read(f)]))
        if (opt.source) await page.evaluate(([text, f]) => LAB.runSource(LAB, text, f), opt.source)
        for (const f of ['pack.js', 'in-play.js']) await page.addScriptTag({ content: fs.readFileSync(path.join(HERE, f), 'utf8') })
        lab = true
      }
      return page.evaluate(([id, opt]) => LAB_PLAY.put(id, opt), [id, { set: opt.set, skin: opt.skin, painting: opt.painting, guns: opt.guns, gameplay: opt.gameplay }])
    },
    clear: () => page.evaluate(() => typeof LAB_PLAY !== 'undefined' && LAB_PLAY.clear()),
    close: () => browser.close(),
  }
}
module.exports = { playPage }
