// The page as a person uses it: it opens on the asset filling the picture, the bar, the library, the parts in their
// groups, picking and turning, the lights and views (by button and by key), the settings with their poses, the
// three ways of comparing, the info tab, the review (its questions, notes pinned on the model, the verdict and the
// text handed over), saving, and a link that brings back exactly one view. Opened in the test browser without
// ?cli=1, so its controls are there.
const fs = require('fs'), path = require('path'), { spawnSync } = require('../core/cli/quiet')
const { labPage, personPage } = require('../core/cli/page'), { ROOT } = require('../core/cli/files')
module.exports = async t => {
  const link = '#a=enamel-mug&p=handle&show=alone&l=neutral&f=0&m=flat&man=standing&cam=120,10,2,0,0,0&s=wear:0.8;seed:4'
  const { page, errors } = await personPage(link)
  const state = () => page.evaluate(() => LABUI.state())
  const settled = async () => { await page.waitForTimeout(80); await page.waitForFunction(() => typeof LABUI !== 'undefined' && LABUI && LABUI.ready(), null, { timeout: 120000 }); await page.waitForTimeout(40) }
  const picture = () => page.evaluate(() => LABVIEW.png(LABVIEW.tile(LABUI.state(), 64, 64)))
  const hash = () => page.evaluate(() => location.hash)
  const parts = () => page.$$eval('#parts button', bs => bs.map(b => (b.classList.contains('on') ? '*' : '') + b.firstChild.textContent))
  const tab = async name => { await page.click('#tabs button[data-tab=' + name + ']'); await settled() }
  const go = async to => { await page.evaluate(h => { location.hash = h }, to); await page.waitForTimeout(150); await settled() }
  const text = sel => page.$eval(sel, e => e.textContent)
  // open a section of the panel (it stays as it was last left, so it may be open already)
  const unfold = async name => { await page.$eval('#panel details[data-sec="' + name + '"]', d => { d.open = true }); await page.waitForTimeout(80) }
  // the colours of what a selector finds that are not a neutral grey
  const tinted = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].flatMap(e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.borderTopColor] }).filter(c => { const m = c.match(/\d+/g); return m && !(m[0] === m[1] && m[1] === m[2]) }), sel)
  const lit = () => page.$eval('#lights .on', b => b.textContent), viewed = () => page.$$eval('#views .on', bs => bs.map(b => b.textContent).join())

  // ---- a link brings back a view ----
  let s = await state()
  t.ok('a link restores asset, part, light, film, mode, figure, camera and settings', s.asset === 'enamel-mug' && s.part === 'handle' && s.show === 'alone' && s.light === 'neutral' && s.film === false && s.mode === 'flat' && s.man === 'standing' && s.cam.yaw === 120 && s.set.wear === 0.8 && s.set.seed === 4, JSON.stringify(s))
  t.ok('the address still says the same', await hash() === link, await hash())
  t.ok('the controls show it', await lit() === 'Studio' && await viewed() === '' && !(await page.$eval('#film', e => e.checked)) && await page.$eval('#mode .on', e => e.dataset.mode) === 'flat' && await page.$eval('#man', e => e.value) === 'standing' && await text('#chosen strong') === 'Handle')
  // the first asset is the first in the alphabet, whichever that is
  const first = await page.evaluate(() => LAB.REGISTRY.list()[0])
  await go('#a=no-such-thing')
  s = await state()
  t.ok('a link to something that does not exist opens the first asset', s.asset === first, s.asset)
  t.ok('an asset opens whole, under the plain light, filling the picture', s.light === 'neutral' && s.fit === true && !s.part && !s.cam && /fit=1/.test(await hash()), JSON.stringify(s))

  // ---- the bar and the library ----
  await go('#a=oil-drum')
  t.ok('the bar says what it is, in plain words, and its status', await text('#name') === 'Oil drum' && await text('#status') === 'Draft' && /^55 US gallon/.test(await text('#about')), await text('#name') + '|' + await text('#status'))
  await page.click('#open-library')
  await page.waitForFunction(() => !document.querySelector('#cards .pic:not(:has(img))'), null, { timeout: 240000 })
  const cards = await page.$$eval('#cards .card', cs => cs.map(c => (c.classList.contains('on') ? '*' : '') + c.querySelector('strong').textContent + ':' + c.querySelector('.status').textContent))
  t.ok('the library shows every asset with its status, and the game\'s own props', ['*Oil drum:Draft', 'Folding chair:Draft', 'Hurricane lamp:Draft', 'Wooden crate:Draft', 'Hangar drum:In the game', 'Hangar chair:In the game'].every(n => cards.includes(n)), cards.join(' '))
  const pics = await page.$$eval('#cards .card img', is => Promise.all(is.map(i => i.decode().then(() => i.naturalWidth, () => 0))))
  t.ok('  each with a small picture of it', pics.length === cards.length && pics.every(w => w === 384), pics.join())
  t.ok('  which are kept for the next visit', await page.evaluate(() => JSON.parse(localStorage.getItem('asset-lab.thumb.oil-drum')).picture.startsWith('data:image/jpeg')))
  await page.click('#cards .card[data-asset=folding-chair]'); await settled()
  s = await state()
  t.ok('a click on a card opens that asset, whole', s.asset === 'folding-chair' && s.fit === true && !s.part && await page.$eval('#library', e => e.hidden), JSON.stringify(s))
  await page.keyboard.press('l'); await page.waitForTimeout(60)
  t.ok('L opens the library and Esc closes it', !(await page.$eval('#library', e => e.hidden)) && (await page.keyboard.press('Escape'), await page.$eval('#library', e => e.hidden)))

  // ---- parts: a flat list for a small asset ----
  await go('#a=oil-drum&l=neutral&fit=1')
  t.ok('a small asset\'s parts are one list', (await parts()).join() === '*Whole asset,Body,Bungs', (await parts()).join())
  const whole = await picture()
  await page.click('#parts button[data-part=bungs]'); await settled()
  s = await state()
  t.ok('a click on a part selects it, with the rest ghosted', s.part === 'bungs' && s.show !== 'alone' && await text('#chosen strong') === 'Bungs' && (await parts()).includes('*Bungs') && await picture() !== whole)
  // the same point of the model is at the same place in the picture: the selection did not move the camera
  const stays = await page.evaluate(() => { const st = LABUI.state(), a = LABUI.aspect(), was = LABVIEW.hit(Object.assign({}, st, { part: null, cam: null }), 0.1, -0.2, a), now = LABVIEW.hit(st, 0.1, -0.2, a); return Math.hypot(...was.point.map((v, k) => v - now.point[k])) })
  t.near('  and the camera stays where it was', stays, 0, 1e-6)
  const ghosted = await picture()
  await page.click('#chosen button[data-show=alone]'); await page.waitForTimeout(80)
  t.ok('"Alone" leaves the rest out', (await state()).show === 'alone' && await picture() !== ghosted)
  const far = (await state()).cam.zoom
  await page.keyboard.press('z'); await page.waitForTimeout(80)
  t.ok('"Zoom to it" fills the picture with the part', (await state()).cam.zoom > far * 1.5 && (await page.$eval('#zoom-to', b => b.title)).endsWith('(Z)'), far + ' -> ' + (await state()).cam.zoom)
  await tab('info')
  await unfold('Its code')
  t.ok('the info tab shows that part\'s own file', await text('#code-file') === 'library/oil-drum/bungs.js' && (await text('#panel pre.code')).includes("part('oil-drum/bungs'"))
  await page.hover('#parts button.part[data-part=bungs]'); await page.click('#parts button.part[data-part=bungs] .hide'); await page.waitForTimeout(80)
  t.ok('"Hide" leaves a part out of the picture, and the link says so', (await state()).hide.join() === 'bungs' && /hide=bungs/.test(await hash()))
  await page.click('#parts button.part[data-part=bungs] .hide'); await page.waitForTimeout(80)
  await page.keyboard.press('Escape'); await settled()
  t.ok('Esc goes back to the whole asset', (await state()).part === null && (await state()).hide === null && (await parts()).includes('*Whole asset'))

  // ---- settings: one control for each named setting, short labels, the note behind an "i" ----
  await go('#a=oil-drum&l=neutral&fit=1'); await tab('settings')
  const made = await page.$$eval('#panel details[data-sec=Look] [data-setting]', es => es.map(e => e.dataset.setting + ':' + (e.type || e.tagName.toLowerCase())))
  t.ok('one control for each named setting, and the variation', made.join() === 'paint:select-one,wear:range,dents:range,seed:span', made.join())
  t.ok('  the long note is hidden until its "i" is pressed', await page.$eval('#panel .setting .note', e => e.hidden) && (await page.click('#panel .setting button.info'), !(await page.$eval('#panel .setting .note', e => e.hidden))))
  const before = await picture()
  await page.$eval('#panel input[data-setting=wear]', e => { e.value = 1; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')) }); await settled()
  t.ok('a slider changes the setting, the address and the picture', (await state()).set.wear === 1 && (await hash()).includes('s=wear:1') && await picture() !== before)
  await page.selectOption('#panel select[data-setting=paint]', 'oxide red'); await settled()
  t.ok('a choice does too', (await state()).set.paint === 'oxide red')
  const seed1 = await picture()
  await page.click('#panel button:has-text("Another")'); await settled()
  t.ok('"Another" gives the next variation', (await state()).set.seed === 2 && await picture() !== seed1 && await text('#panel [data-setting=seed]') === 'No. 2')
  await page.click('#panel button:has-text("Reset all settings")'); await settled()
  t.ok('"Reset all settings" clears them', Object.keys((await state()).set).length === 0 && await hash() === '#a=oil-drum&l=neutral&fit=1', await hash())

  // ---- turning, zooming, picking ----
  await go('#a=oil-drum')
  const box = await page.$eval('#gl', e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height] }), cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 100, cy + 20, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(80)
  s = await state()
  t.ok('a drag turns the model', s.cam && Math.abs(s.cam.yaw - 75) < 1 && s.cam.pitch > 20 && (await hash()).includes('cam='), JSON.stringify(s.cam))
  t.ok('  and picks nothing', !s.part)
  await page.mouse.wheel(0, -300); await page.waitForTimeout(80)
  t.ok('the wheel zooms in', (await state()).cam.zoom > 1.3, String((await state()).cam.zoom))
  await page.click('#views button[data-view=front]'); await page.waitForTimeout(80)
  s = await state()
  t.ok('a view button puts the camera back, filling the picture', s.cam === null && s.view === 'front' && s.fit === true && await viewed() === 'Front')
  const filled = await page.evaluate(() => { const b = document.getElementById('view').getBoundingClientRect(), n = 256, st = Object.assign({}, LABUI.state(), { mode: 'silhouette' }), d = LABVIEW.tile(st, Math.round(n * b.width / b.height), n).getContext('2d').getImageData(0, 0, Math.round(n * b.width / b.height), n); let top = n, bottom = 0; for (let y = 0; y < n; y++) for (let x = 0; x < d.width; x++) if (d.data[(y * d.width + x) * 4] < 128) { top = Math.min(top, y); bottom = Math.max(bottom, y) } return (bottom - top) / n })
  t.ok('  a drum seen from the front takes nine tenths of the picture\'s height', filled > 0.86 && filled < 0.93, String(filled))
  await page.keyboard.press('t'); await page.waitForTimeout(80)
  t.ok('Q, F, S and T are the views', (await state()).view === 'top' && await viewed() === 'Top' && (await page.$eval('#views button[data-view=top]', b => b.title)).endsWith('(T)'))
  await page.selectOption('#more-views', 'back'); await page.waitForTimeout(80)
  t.ok('the other views are in a list beside them', (await state()).view === 'back' && await viewed() === '')
  await page.keyboard.press('q'); await page.waitForTimeout(80)
  await go('#a=enamel-mug&l=neutral&fit=1')
  await page.mouse.click(cx, cy); await settled()
  t.ok('a click on the model selects that part in the list', (await state()).part === 'cup' && (await parts()).includes('*Cup'), (await parts()).join())
  await page.mouse.click(box[0] + 8, box[1] + 8); await settled()
  t.ok('a click beside it selects the whole asset again', (await state()).part === null)

  // ---- lights as chips, the film look, the plain ways of drawing, the figure ----
  await go('#a=enamel-mug')
  const chips = await page.$$eval('#lights button', bs => bs.map(b => b.textContent))
  t.ok('the lights are one click each, the plain one first', chips.join() === 'Studio,Hangar lamp,Hangar door,High sun' && await lit() === 'Hangar lamp', chips.join())
  const lamp = await picture()
  await page.click('#lights button[data-light=altitude-sun]'); await page.waitForTimeout(80)
  const sun = await picture()
  t.ok('a chip changes the light', (await state()).light === 'altitude-sun' && sun !== lamp && await lit() === 'High sun')
  await page.keyboard.press('1'); await page.waitForTimeout(80)
  t.ok('  and so do the keys 1 to 4', (await state()).light === 'neutral' && (await page.$eval('#lights button', b => b.title)).endsWith('(1)'))
  await page.click('#lights button[data-light=altitude-sun]'); await page.waitForTimeout(80); await tab('settings')
  await page.uncheck('#film'); await page.waitForTimeout(80)
  t.ok('the film look can be turned off', (await state()).film === false && await picture() !== sun)
  await page.click('#mode button[data-mode=silhouette]'); await page.waitForTimeout(80)
  t.ok('silhouette, wireframe and flat are one click', (await state()).mode === 'silhouette' && await page.$eval('#mode .on', e => e.dataset.mode) === 'silhouette')
  await page.selectOption('#man', 'seated-small'); await settled()
  t.ok('the scale figure can be shown', (await state()).man === 'seated-small')
  await page.keyboard.press('s'); await page.waitForTimeout(80)
  t.ok('the address holds all of it', await hash() === '#a=enamel-mug&l=altitude-sun&f=0&m=silhouette&man=seated-small&view=side&fit=1', await hash())

  // ---- turning the model in every way of drawing, under every light ----
  // The plain ways of drawing (flat, wireframe, silhouette) once kept the depth of the last lit picture under the
  // two lights that are not the hangar's: from where that picture was taken all was well, and the moment the model
  // was turned most of it went missing. So each is turned by hand here, and the picture in the window is held to
  // where the model really is: points across the picture, each asked of the shape itself (hit()), against whether
  // the picture shows something there. A lit picture has no plain background to tell the model from; it is held to
  // the command line's picture of the same view instead.
  await go('#a=enamel-mug&l=neutral&fit=1'); await tab('settings'); await unfold('Display')
  const cli = await labPage(), nextFrame = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))))
  // how the window's own picture differs from the shape: of the points looked at, how many the shape covers, and at
  // how many of them the picture disagrees (shows background on the model, or something beside it)
  const agrees = () => page.evaluate(() => {
    const V = LABVIEW, c = V.canvas, d = document.createElement('canvas'), g = d.getContext('2d', { willReadFrequently: true })
    LABUI.draw(false); d.width = c.width; d.height = c.height; g.drawImage(c, 0, 0)
    const px = g.getImageData(0, 0, c.width, c.height).data, at = (x, y) => { const k = (Math.min(c.height - 1, Math.floor((1 - y) / 2 * c.height)) * c.width + Math.min(c.width - 1, Math.floor((x + 1) / 2 * c.width))) * 4; return [px[k], px[k + 1], px[k + 2]] }
    const ground = at(-0.99, 0.99), st = LABUI.live(), cam = LABUI.info().through, a = LABUI.aspect()
    let on = 0, wrong = 0, all = 0
    for (let y = -0.9; y < 0.91; y += 0.1) for (let x = -0.95; x < 0.951; x += 0.05) {
      const there = !!V.hit(st, x, y, a, cam), p = at(x, y), shown = p[0] !== ground[0] || p[1] !== ground[1] || p[2] !== ground[2]
      all++; if (there) on++; if (there !== shown) wrong++
    }
    return { on, wrong, all, corner: !!V.hit(st, -0.99, 0.99, a, cam) }
  })
  const sameAsCli = async () => {
    const st = await state(), mine = await page.evaluate(() => { const was = LABVIEW.quality().level; LABVIEW.quality('high'); const png = LABVIEW.png(LABVIEW.tile(LABUI.state(), 320, 200)); LABVIEW.quality(was); return png })
    return mine === await cli.run((V, st) => V.png(V.tile(st, 320, 200)), st)
  }
  const turnBox = await page.$eval('#gl', e => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2] })
  const turns = []
  for (const light of await page.$$eval('#lights button', bs => bs.map(b => b.dataset.light))) for (const mode of ['lit', 'flat', 'wire', 'silhouette']) {
    await page.click('#lights button[data-light=' + light + ']'); await page.click('#mode button[data-mode=' + mode + ']'); await page.keyboard.press('q'); await settled()
    const from = (await state()).cam
    await page.mouse.move(turnBox[0] - 60, turnBox[1]); await page.mouse.down()
    for (const k of [1, 2, 3]) { await page.mouse.move(turnBox[0] - 60 + 45 * k, turnBox[1] + 12 * k); await nextFrame() }
    const during = mode === 'lit' ? await sameAsCli() : await agrees()
    await page.mouse.up(); await settled()
    const after = mode === 'lit' ? await sameAsCli() : await agrees(), to = (await state()).cam
    // the model fills a good part of the picture, and no more than a point or two on its very outline may disagree
    const right = r => r === true || (r && !r.corner && r.on > r.all * 0.08 && r.wrong <= 2 + r.on * 0.04)
    turns.push({ light, mode, turned: !from && !!to && Math.abs(to.yaw - 35) > 30, during, after, ok: right(during) && right(after) })
  }
  t.ok('turned by hand, the picture is right in every way of drawing under every light: while it turns and after (' + turns.length + ' turns)',
    turns.length === 16 && turns.every(x => x.turned && x.ok), JSON.stringify(turns.filter(x => !x.turned || !x.ok)))
  // the command line's own pictures: a plain picture drawn after a lit one from elsewhere is whole too
  const plainCli = await cli.run(V => {
    const st = { asset: 'enamel-mug', light: 'altitude-sun', fit: true }, mask = s => { const d = V.tile(s, 96, 96).getContext('2d').getImageData(0, 0, 96, 96).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (d[k] < 128) n++; return n }
    const alone = mask(Object.assign({}, st, { mode: 'silhouette', view: 'side' }))
    V.tile(Object.assign({}, st, { view: 'top' }), 96, 96)
    return [alone, mask(Object.assign({}, st, { mode: 'silhouette', view: 'side' }))]
  })
  t.ok('  and on the command line a silhouette is the same whatever was drawn before it', plainCli[0] > 500 && plainCli[0] === plainCli[1], plainCli.join())

  // ---- comparing: the older one left of a line, the real thing beside, as the game shows it ----
  await go('#a=oil-drum&l=neutral&fit=1'); await tab('compare')
  await page.click('#older button[data-with=hangar-drum]'); await settled()
  const split = await page.evaluate(() => { const b = document.getElementById('before'), d = document.getElementById('divider'); return [b.hidden, b.width === LABVIEW.canvas.width, b.style.clipPath, d.style.left, document.getElementById('before-name').textContent] })
  t.ok('"In the game today" lays the game\'s own prop over the left half, under the same camera', split[0] === false && split[1] && /inset\(0(px)? 50% 0(px)? 0(px)?\)/.test(split[2]) && split[3] === '50%' && split[4] === 'In the game today', split.join(' | '))
  // the older picture against this asset's own, drawn again at the same size
  const two = await page.evaluate(() => { const b = document.getElementById('before'), n = b.getContext('2d').getImageData(0, 0, b.width, b.height).data, m = LABVIEW.tile(LABUI.state(), b.width, b.height).getContext('2d').getImageData(0, 0, b.width, b.height).data; let d = 0; for (let k = 0; k < n.length; k += 4) if (Math.abs(n[k] - m[k]) > 24) d++; LABUI.soon(false); return d / (n.length / 4) })
  t.ok('  the two halves are different things', two > 0.02, String(two))
  await page.focus('#divider'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(40)
  t.ok('  the line can be moved', /^55(\.0+\d)?%$/.test(await page.$eval('#divider', d => d.style.left)), await page.$eval('#divider', d => d.style.left))
  await page.click('#panel button:has-text("Show what changed")'); await settled()
  const over = await page.$eval('#over', c => [c.width, c.height]), shown = !(await page.$eval('#sheet', e => e.hidden))
  t.ok('"Show what changed" is both, and what differs', shown && over[0] === 3 * 360 && over[1] > 3 * 360, over.join())
  await page.click('#close-over'); await page.waitForTimeout(40)
  t.ok('  and back to the model', await page.$eval('#sheet', e => e.hidden))
  await page.keyboard.press('Escape'); await settled()
  t.ok('Esc ends the comparison', await page.$eval('#before', e => e.hidden) && await page.evaluate(() => LABUI.ui.split === null))
  const hasOld = await page.evaluate(() => !!LABVIEW.DATA.previous['oil-drum'])
  t.ok('the previous version is offered when there is one', hasOld === !!(await page.$('#older button[data-with=previous]')))
  const real = await page.$$eval('#real button', bs => bs.length)
  await page.click('#real button >> nth=0'); await settled()
  const beside = await page.evaluate(() => { const b = document.getElementById('beside'), i = b.querySelector('img'); return i.decode().then(() => [b.hidden, i.naturalWidth > 100, b.querySelector('figcaption').textContent]) })
  t.ok('a photo of the real thing is shown beside the model, with who took it', real === 4 && beside[0] === false && beside[1] && /19\d\d/.test(beside[2]) && /no known restrictions/i.test(beside[2]), real + ' ' + beside.join(' | '))
  await page.mouse.move(cx + 200, cy + 120); await page.mouse.down(); await page.mouse.move(cx + 260, cy + 130, { steps: 3 }); await page.mouse.up(); await page.waitForTimeout(600)
  const turned = (await state()).cam
  await page.click('#beside button:has-text("Close")'); await settled(); await page.keyboard.press('q'); await page.waitForTimeout(80)
  await page.click('#real button >> nth=0'); await settled()
  t.ok('  the angle the model was turned to is kept with that photo', JSON.stringify((await state()).cam) === JSON.stringify(turned), JSON.stringify(turned))
  await page.keyboard.press('Escape'); await settled()
  await page.check('#game'); await page.waitForTimeout(200)
  t.ok('"As the game shows it" is the game\'s own frame, under the game\'s own light', (await state()).game === true && (await state()).film !== false && await lit() === 'Hangar lamp' && /cannot be turned/.test(await text('#hint')))
  await page.keyboard.press('g'); await page.waitForTimeout(200)
  t.ok('  G turns it on and off', (await state()).game === false && !(await page.$eval('#game', e => e.checked)))
  await page.click('#panel button:has-text("Show the contact sheet")'); await settled()
  t.ok('the contact sheet is one click', !(await page.$eval('#sheet', e => e.hidden)) && (await page.$eval('#over', c => c.width)) === 4 * 320)
  await page.keyboard.press('Escape')

  // ---- info ----
  await tab('info')
  const facts = await text('#panel dl.facts') + await text('#panel')
  t.ok('the info tab says what it is, how big and how heavy', /Draft: not reviewed yet/.test(facts) && /0\.\d\d × 0\.\d\d × 0\.\d\d m/.test(facts) && /Triangles/.test(facts))
  await page.click('#check-now'); await settled()
  const marks = await page.$$eval('#checked tr', rs => rs.map(r => r.firstChild.textContent + ' ' + r.querySelector('strong').textContent))
  t.ok('  "Check it" runs the checks that need no picture', marks.join() === 'Pass Attached,Pass Floor,Pass Poke through,Pass Dimensions,Pass Triangles', marks.join())
  await unfold('Measured against the real thing')
  const dims = await page.$$eval('#measured tr', rs => rs.slice(1).map(r => r.lastChild.textContent))
  t.ok('  the real thing\'s dimensions, each with pass or fail', dims.filter(d => d === 'Pass').length === 3 && !dims.includes('Fail') && dims.length === 6, dims.join())
  await unfold('About the real thing')
  const about = await text('#panel')
  t.ok('  and what to look for, what differs on purpose, what is not confirmed, and the sources', ['What to look for', 'Different on purpose', 'Not confirmed', 'Sources'].every(h => about.includes(h)))
  await go('#a=folding-chair'); await page.click('#check-now'); await settled()
  t.ok('  a deviation that is allowed is shown as allowed', /Allowed: bolts goes right through frame/.test(await text('#checked')))
  await go('#a=hangar-drum')
  t.ok('a prop of the game says so everywhere', await text('#status') === 'In the game today' && /one piece/.test(await text('#parts')) && /built by the game/.test(await text('#panel')))
  await unfold('Its code')
  t.ok('  and shows the game\'s own function, read only', /function propDrum/.test(await text('#panel pre.code')))
  await tab('compare')
  await page.click('#panel button:has-text("Open Oil drum")'); await settled()
  t.ok('  with one button to its rebuilt counterpart', (await state()).asset === 'oil-drum')

  // ---- an asset with groups and poses: the B-17G ----
  await go('#a=b17g&l=neutral&fit=1')
  t.ok('a big asset\'s parts are in its own few groups, folded', (await parts()).join() === '*Whole asset,Outside,Turrets and guns,Inside,Moving parts' && await text('#name') === 'B-17G', (await parts()).join())
  await page.click('#parts button.group:has-text("Moving parts")')
  t.ok('  a group opens to its parts', (await parts()).slice(-9).join() === 'Propellers,Main gear,Tail wheel,Flaps,Ailerons,Elevators,Rudder,Bomb doors,Entry door', (await parts()).join())
  await page.click('#parts button[data-part=flaps]'); await settled()
  const both = await page.evaluate(() => { const sc = LABVIEW.scene(LABVIEW.fill(LABUI.state())); return [sc.part, sc.items.filter(i => !i.ghost).length, sc.items.length] })
  t.ok('  a part made of several pieces is selected whole: both flaps', both[0] === 'flaps' && both[1] === 2 && both[2] > 40, both.join())
  await page.keyboard.press('Escape'); await settled(); await page.keyboard.press('q'); await page.waitForTimeout(80)
  // somewhere on her there is a piece with a name of its own (a wing tip, an outer wing panel): click it
  const piece = await page.evaluate(() => { for (let y = -0.8; y < 0.8; y += 0.05) for (let x = -0.9; x < 0.9; x += 0.05) { const h = LABVIEW.hit(LABUI.state(), x, y, LABUI.aspect()); if (h && h.piece !== h.part) return { x, y, piece: h.piece, part: h.part } } return null })
  await page.mouse.click(box[0] + (piece.x + 1) / 2 * box[2], box[1] + (1 - piece.y) / 2 * box[3]); await settled()
  t.ok('  a click on a piece selects the part it belongs to', (await state()).part === piece.part && (await parts()).includes('*' + piece.part[0].toUpperCase() + piece.part.slice(1)), JSON.stringify(piece) + ' ' + (await state()).part)
  await page.keyboard.press('Escape'); await settled()
  await tab('settings')
  const secs = await page.$$eval('#panel details.sec', ds => ds.map(d => d.dataset.sec + (d.open ? '' : ' (folded)')))
  t.ok('its settings are grouped into Look, Pose and Guns', secs.join() === 'Look,Pose,Guns (folded),Display', secs.join())
  const poses = await page.$$eval('#poses button', bs => bs.map(b => (b.classList.contains('on') ? '*' : '') + b.textContent))
  t.ok('  poses are buttons, and the one it stands in is lit', poses.join() === '*Parked,In flight,Landing,Bombs away', poses.join())
  t.ok('  the sliders are folded under "Fine-tune"', !(await page.$eval('#fine-tune', d => d.open)) && (await page.$$eval('#fine-tune [data-setting]', es => es.length)) === 14)
  t.ok('  labels are short and in plain words', (await page.$$eval('#fine-tune label', ls => ls.map(l => l.textContent))).slice(0, 3).join() === 'Tail down,Landing gear,Flaps')
  await page.click('#poses button:has-text("Bombs away")'); await settled()
  s = await state()
  t.ok('  a pose button sets what poses her, and the link says so', s.set.parked === false && s.set.gear === 0 && s.set.bombDoors === 90 && /s=parked:false;gear:0;bombDoors:90/.test(await hash()) && (await page.$eval('#poses .on', b => b.textContent)) === 'Bombs away', await hash())
  await page.keyboard.press('2'); await page.waitForTimeout(300); await page.keyboard.press('t'); await page.waitForTimeout(300)
  t.ok('under a hangar light, a view she cannot all be seen from says so', /does not all fit/.test(await text('#hint')) && /Studio/.test(await text('#hint')), await text('#hint'))
  // a camera a hand has put far off: free under the plain light, brought inside the walls under a hangar light
  await page.evaluate(() => LABUI.change({ light: 'neutral', cam: { yaw: 60, pitch: 15, zoom: 1, pan: [0, 0, 0] } })); await settled(); await page.waitForTimeout(200)
  const free = await page.$eval('#hint', h => h.hidden)
  await page.keyboard.press('2'); await page.waitForFunction(() => !document.getElementById('hint').hidden, null, { timeout: 60000 })
  t.ok('  and a camera a hand put far off is brought in, and the page says it stands nearer', free && /nearer than you put it/.test(await text('#hint')) && /Studio/.test(await text('#hint')), await text('#hint'))

  // ---- the gizmos: the axis ball in a corner of the picture, and a handle on the hinge of a part a setting moves ----
  await go('#a=oil-drum&l=neutral&fit=1')
  const camNow = () => page.evaluate(() => { const c = LABVIEW.camOf(LABUI.live(), LABUI.aspect()); return { yaw: c.yaw, pitch: c.pitch, zoom: c.zoom, pan: c.pan } })
  const middle = sel => page.$eval(sel, e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] })
  const press = async sel => { await page.mouse.click(...await middle(sel)); await settled() }
  const pull = async (from, to) => { await page.mouse.move(...from); await page.mouse.down(); for (let k = 1; k <= 8; k++) await page.mouse.move(from[0] + (to[0] - from[0]) * k / 8, from[1] + (to[1] - from[1]) * k / 8); await page.mouse.up(); await settled() }
  const named = () => page.$$eval('#ball text', ts => ts.map(t => t.textContent).sort().join())
  const hinged = () => page.$$eval('#hinges .hinge', hs => hs.map(h => h.dataset.move + ':' + h.dataset.setting).join())
  t.ok('an axis ball in a corner of the picture names the asset\'s three directions', !(await page.$eval('#nav', n => n.hidden)) && await named() === 'Front,Right,Up', await named())
  const ends = await page.$$eval('#ball .end', es => es.map(e => e.dataset.side + ' ' + e.getAttribute('stroke')).sort().join())
  t.ok('  one colour for each: red across, green up, blue fore and aft, on both ends', ends === 'back #4a86d6,down #74b04c,front #4a86d6,left #d2504a,right #d2504a,up #74b04c', ends)
  const opened = await camNow(), openedAs = await picture()
  await press('#ball .end[data-side=right]')
  let c = await camNow()
  t.ok('a click on an end looks from that side, from as far off as before', c.yaw === 90 && c.pitch === 0 && Math.abs(c.zoom - opened.zoom) < 1e-9 && /cam=90,0,/.test(await hash()) && await picture() !== openedAs, JSON.stringify(c))
  await press('#ball .end[data-side=right]'); c = await camNow()
  t.ok('  and a second click on the end that faces you goes round to the other side', c.yaw === -90 && c.pitch === 0, JSON.stringify(c))
  await press('#ball .end[data-side=down]'); c = await camNow()
  t.ok('  from below too, under a light that has no floor', c.pitch === -89 && !(await page.$eval('#ball .end[data-side=down]', e => e.classList.contains('off'))), JSON.stringify(c))
  await page.keyboard.press('2'); await settled()
  t.ok('  under a hangar light the camera comes up from under the floor, and the end for below is off', (await state()).cam.pitch === -15 && await page.$eval('#ball .end[data-side=down]', e => e.classList.contains('off')), JSON.stringify((await state()).cam))
  await press('#ball .end[data-side=down]')
  t.ok('    and a click on it does nothing', (await state()).cam.pitch === -15)
  await page.keyboard.press('1'); await settled()
  await press('#ball .end[data-side=front]')
  const pad = await middle('#ball .pad')
  await pull([pad[0] + 18, pad[1] + 22], [pad[0] + 58, pad[1] + 2]); c = await camNow()
  t.ok('a drag on the ball turns the model', Math.abs(c.yaw - 32) < 1e-6 && Math.abs(c.pitch + 12) < 1e-6 && Math.abs(c.zoom - opened.zoom) < 1e-9, JSON.stringify(c))
  await page.click('#nav-nearer'); await settled()
  const nearer = (await camNow()).zoom
  await page.click('#nav-further'); await settled(); await page.click('#nav-further'); await settled()
  t.ok('the small buttons beside it come nearer and go further', Math.abs(nearer / opened.zoom - 1.25) < 1e-6 && Math.abs((await camNow()).zoom / opened.zoom - 0.8) < 1e-6, nearer + ' ' + (await camNow()).zoom)
  const slide = await middle('#nav-slide')
  await pull(slide, [slide[0] - 60, slide[1] - 30]); const slid = await camNow()
  t.ok('  and one slides the view when it is dragged', Math.abs(slid.yaw - c.yaw) < 1e-9 && Math.abs(slid.pitch - c.pitch) < 1e-9 && Math.hypot(...slid.pan.map((v, k) => v - c.pan[k])) > 0.05 && slid.pan[1] < c.pan[1], JSON.stringify([c, slid]))
  t.ok('with no part selected there is no handle', await hinged() === '')

  await go('#a=b17g&l=neutral&fit=1&s=parked:false'); await tab('settings')
  t.ok('an asset names its own directions: a B-17\'s nose and right wing', await named() === 'Nose,Right wing,Up', await named())
  await page.evaluate(() => LABUI.choose('b17g', 'flaps')); await settled()
  t.ok('a part that a setting moves has a handle on each of its hinges', await hinged() === 'right flap:flaps,left flap:flaps', await hinged())
  // the handle stands on the flap's own hinge line: the asset's own move, where it is built
  const onHinge = await page.evaluate(() => { const st = LABUI.state(), h = LABVIEW.hinges(st)[0], m = LAB.buildAsset('b17g', { parked: false }).moves.find(m => m.name === 'right flap'), d = LAB.v3sub(h.at, m.pivot), a = LAB.v3norm(m.axis); return [LAB.v3len(LAB.v3mad(d, a, -LAB.v3dot(d, a))), h.min, h.max, h.value, h.per] })
  t.ok('  on the hinge the asset declares, with the setting\'s own limits', onHinge[0] < 1e-9 && onHinge.slice(1).join() === '0,45,0,-1', onHinge.join())
  // pull the handle along its arc, and on past the arc's end
  const along = k => page.$eval('#hinges .hinge .travel', (p, k) => { const b = document.getElementById('hinges'), r = b.getBoundingClientRect(), s = r.width / b.viewBox.baseVal.width, a = p.getPointAtLength(p.getTotalLength() * k); return [r.left + a.x * s, r.top + a.y * s] }, k)
  const flat = await picture(), start = await middle('#hinges .hinge .grip'), part = await along(0.6), end = await along(1)
  await page.mouse.move(...start); await page.mouse.down()
  for (let k = 1; k <= 12; k++) await page.mouse.move(start[0] + (part[0] - start[0]) * k / 12, start[1] + (part[1] - start[1]) * k / 12)
  const held = await page.evaluate(() => ({ flaps: LABUI.state().set.flaps, live: !LABUI.ready(), slider: +document.getElementById('set-flaps').value, shown: document.getElementById('set-flaps').parentElement.querySelector('.value').textContent, label: document.querySelector('#hinges .hinge text').textContent }))
  t.ok('dragging a handle moves the same setting the slider does, as it is dragged', held.flaps > 20 && held.flaps < 34 && held.slider === held.flaps && held.shown === held.flaps + ' degrees' && held.label === 'Flaps: ' + held.flaps + ' degrees', JSON.stringify(held))
  t.ok('  in the slider\'s own steps', Math.abs(held.flaps / 0.225 - Math.round(held.flaps / 0.225)) < 1e-6, held.flaps)
  for (let k = 1; k <= 12; k++) await page.mouse.move(part[0] + (end[0] - part[0]) * k / 12 + (end[0] - part[0]) * (k === 12 ? 0.6 : 0), part[1] + (end[1] - part[1]) * k / 12 + (end[1] - part[1]) * (k === 12 ? 0.6 : 0))
  await page.mouse.up(); await settled()
  s = await state()
  t.ok('  and never past its limits', s.set.flaps === 45 && +(await page.$eval('#set-flaps', e => e.value)) === 45, JSON.stringify(s.set))
  t.ok('  the link holds exactly the value shown, and the picture is the painted one', /s=parked:false;flaps:45/.test(await hash()) && await page.evaluate(() => JSON.stringify(LABVIEW.unlink(location.hash).set) === JSON.stringify(LABUI.state().set) && LABVIEW.has(LABUI.state())) && await picture() !== flat, await hash())
  await page.focus('#hinges .hinge .grip'); await page.keyboard.press('ArrowLeft'); await settled()
  t.ok('  the arrow keys move a handle that has the focus', Math.abs((await state()).set.flaps - (45 - 5 * 0.225)) < 1e-9, (await state()).set.flaps)
  await page.evaluate(() => LABUI.choose('b17g', 'chin turret guns')); await settled()
  t.ok('a gun has its own hinge and the turret\'s that carries it', /^chin turret: rise:\w+,chin turret: swing:\w+$/.test(await hinged()), await hinged())
  const hues = await page.evaluate(() => [...new Set([...document.querySelectorAll('#nav *, #hinges *')].flatMap(e => { const c = getComputedStyle(e); return [c.fill, c.stroke, c.color, c.backgroundColor, c.borderTopColor] }).filter(c => { const m = c.match(/\d+/g); return m && !(m[0] === m[1] && m[1] === m[2]) }))].sort().join(' '))
  t.ok('the three axis colours are the gizmos\' only colours', hues === 'rgb(116, 176, 76) rgb(210, 80, 74) rgb(74, 134, 214)', hues)
  await page.keyboard.press('x'); await page.waitForTimeout(80)
  t.ok('X hides both gizmos', await page.$eval('#nav', n => n.hidden) && await hinged() === '')
  await page.keyboard.press('x'); await page.waitForTimeout(80)
  t.ok('  and X shows them again', !(await page.$eval('#nav', n => n.hidden)) && /swing/.test(await hinged()), await hinged())
  await page.keyboard.press('?'); await page.waitForTimeout(80)
  t.ok('  the list of keys says so', /Hide the axis ball and the hinge handles/.test(await text('#keys')) && /Drag a hinge's handle/.test(await text('#keys')))
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await settled()

  // ---- reviewing: the questions, notes pinned on the model, the verdict, and the text handed over ----
  await go('#a=enamel-mug&l=neutral&fit=1')
  const review = () => page.evaluate(() => LABUI.review.of(LABUI.state().asset))
  const spotAt = (fx, fy) => page.$eval('#gl', (e, [fx, fy]) => { const r = e.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy] }, [fx, fy])
  const pinAt = () => page.$eval('#pins .pin', b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, b.textContent] })
  t.ok('the bar\'s main action is Review', await text('#review') === 'Review' && await page.$eval('#review', b => b.classList.contains('main') && /\(R\)$/.test(b.title)))
  await page.keyboard.press('r'); await settled()
  t.ok('R opens the review at its first question', await page.evaluate(() => LABUI.tab()) === 'review' && await text('#panel .count') === 'Question 1 of 8' && await text('#question') === 'First impression')
  t.ok('  with a step for each question and one for the verdict', (await page.$$eval('#steps button', bs => bs.map(b => b.textContent).join(' '))) === '1 2 3 4 5 6 7 8 Verdict')
  t.ok('  and with the review open, its own next step is the one main button', await page.$eval('#next', b => b.classList.contains('main')) && !(await page.$eval('#review', b => b.classList.contains('main'))))
  await page.click('#score button[data-score="4"]'); await page.fill('#comment', 'Reads as a mug at once.')
  let rv = await review()
  t.ok('a score from 1 to 5 and a comment are kept', rv.answers.first.score === 4 && rv.answers.first.comment === 'Reads as a mug at once.' && await page.$eval('#score .on', b => b.dataset.score) === '4' && await page.$eval('#steps button[data-step="0"]', b => b.classList.contains('done')), JSON.stringify(rv.answers))
  t.ok('  and the bar says there is a review to go on with', await text('#review') === 'Continue review')
  await page.click('#next'); await settled()
  await page.click('#panel .choices.three button:has-text("Side")'); await settled()
  t.ok('the second question puts front, side and top at hand', await text('#question') === 'Shape and proportions' && (await state()).view === 'side' && (await state()).fit === true)
  await page.click('#steps button[data-step="5"]'); await settled()
  t.ok('an asset with no poses is offered a skip of "Moving parts"', /no poses to try/.test(await text('#panel .look')) && await page.$eval('#skip', b => b.classList.contains('main')), await text('#panel .look'))
  await page.click('#skip'); await settled()
  rv = await review()
  t.ok('a skipped question is kept as skipped, and the next one opens', rv.answers.moving.skip === true && await text('#question') === 'Under each light' && await page.$eval('#steps button[data-step="5"]', b => b.classList.contains('skipped')))
  const lightWas = (await state()).light, lightCount = await page.evaluate(() => LABUI.lights.length)
  await page.click('#next-light button'); await settled()
  t.ok('"Next light" steps through the lights', (await state()).light !== lightWas && (await text('#next-light')).includes('(2 of ' + lightCount + ')'), await text('#next-light'))
  // a note pinned on the model
  await page.keyboard.press('1'); await page.keyboard.press('q'); await settled()
  const pinnedFrom = await hash()
  await page.keyboard.press('n')
  t.ok('N asks for a click on the model', !(await page.$eval('#asked', e => e.hidden)) && /Click the spot/.test(await text('#asked')) && await page.$eval('#view', v => v.classList.contains('pinning')))
  let at = await spotAt(0.03, 0.05); await page.mouse.click(at[0], at[1]); await page.waitForTimeout(60)
  t.ok('a click beside the model pins nothing and says why', (await review()).notes.length === 0 && /beside the model/.test(await text('#asked')))
  at = await spotAt(0.5, 0.5)
  const under = await page.evaluate(([x, y]) => { const b = document.getElementById('gl').getBoundingClientRect(); return LABVIEW.hit(LABUI.state(), (x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2, b.width / b.height) }, at)
  await page.mouse.click(at[0], at[1]); await settled()
  rv = await review()
  let note = rv.notes[0] || { point: [] }
  t.ok('a click on the model pins note 1 on the part under it', rv.notes.length === 1 && note.n === 1 && note.part === under.part && note.point.every((v, k) => Math.abs(v - under.point[k]) < 0.0001) && note.under === 'lights' && await page.$eval('#asked', e => e.hidden), JSON.stringify(note))
  t.ok('  its link is the exact view it was pinned from, with the spot', note.link === pinnedFrom + '&pin=' + note.point.join(','), note.link)
  let pin = await pinAt()
  t.ok('  and a numbered pin stands on the spot', pin[2] === '1' && Math.abs(pin[0] - at[0]) < 1.5 && Math.abs(pin[1] - at[1]) < 1.5, pin.join() + ' for ' + at.join())
  t.ok('  with its words open beside it, ready to be typed', !(await page.$eval('#note', e => e.hidden)) && await page.evaluate(() => document.activeElement === document.querySelector('#note textarea')) && (await text('#note strong')).startsWith('Note 1'))
  await page.keyboard.type('The rim is chipped here.')
  t.ok('what is typed is the note, and the panel lists it', (await review()).notes[0].text === 'The rim is chipped here.' && /The rim is chipped here\./.test(await text('#notes')) && /^1 note on the model/.test(await text('#panel h3:not(#question)')))
  t.ok('the review\'s own controls are neutral greys too', (await tinted('#panel, #panel *, #note, #note *, #pins .pin, #review, #mine, #asked')).length === 0, [...new Set(await tinted('#panel, #panel *, #note, #note *, #pins .pin, #review, #mine, #asked'))].join(' '))
  await page.keyboard.press('Escape'); await page.waitForTimeout(40)
  t.ok('Esc closes the words and leaves the pin', await page.$eval('#note', e => e.hidden) && (await page.$$('#pins .pin')).length === 1)
  await page.evaluate(() => LABUI.look('back')); await settled(); await page.waitForTimeout(500)
  const round = await page.evaluate(() => { const b = document.querySelector('#pins .pin'), v = document.getElementById('view').getBoundingClientRect(), r = b.getBoundingClientRect(), s = LABVIEW.spot(LABUI.state(), LABUI.review.of('enamel-mug').notes[0].point, v.width / v.height); return [(r.left + r.width / 2 - v.left) / v.width * 2 - 1, 1 - (r.top + r.height / 2 - v.top) / v.height * 2, s.x, s.y, b.classList.contains('behind')] })
  t.ok('the pin follows its spot when the model is turned', Math.abs(round[0] - round[2]) < 0.004 && Math.abs(round[1] - round[3]) < 0.004 && Math.hypot((await pinAt())[0] - pin[0], (await pinAt())[1] - pin[1]) > 4, round.join())
  t.ok('  and is drawn faint when its spot is on the far side', round[4] === true)
  await page.click('#pins .pin'); await page.waitForTimeout(40)
  t.ok('a click on a pin opens its words', !(await page.$eval('#note', e => e.hidden)) && await page.$eval('#note textarea', e => e.value) === 'The rim is chipped here.')
  await page.click('#see-note'); await settled()
  t.ok('"See it as pinned" puts the picture back exactly as it was', await hash() === pinnedFrom && Math.hypot((await pinAt())[0] - pin[0], (await pinAt())[1] - pin[1]) < 1.5 && !(await page.$eval('#pins .pin', b => b.classList.contains('behind'))), await hash())
  await page.click('#done-note'); await page.click('#add-note')
  at = await spotAt(0.5, 0.62); await page.mouse.click(at[0], at[1]); await settled()
  await page.keyboard.type('Second.'); await page.click('#done-note')
  t.ok('a second note is note 2', (await review()).notes.length === 2 && (await page.$$eval('#pins .pin', bs => bs.map(b => b.textContent).join())) === '1,2' && /^2 notes on the model/.test(await text('#panel h3:not(#question)')))
  await page.click('#notes li[data-note="1"] button.quiet'); await page.waitForTimeout(40)
  rv = await review(); note = rv.notes[0]
  t.ok('deleting a note numbers the rest again', rv.notes.length === 1 && note.n === 1 && note.text === 'Second.' && (await page.$$eval('#pins .pin', bs => bs.map(b => b.textContent).join())) === '1')
  // the verdict, and the review handed over
  await page.click('#steps button.end'); await settled()
  t.ok('the verdict page sums up the scores', (await page.$$eval('#scores tr', rs => rs.map(r => r.lastChild.textContent).join('|'))) === '4 of 5|Not answered|Not answered|Not answered|Not answered|Skipped|Not answered|Not answered' && await text('#average') === 'Average 4.0 of 5 over 1 question.', await text('#scores'))
  t.ok('  and its one main button hands the review over', (await page.$$eval('#panel button.main', bs => bs.map(b => b.textContent).join())) === 'Copy review for Fable')
  await page.fill('#summary', 'Fix the rim.'); await page.click('#verdict button[data-verdict=reject]'); await settled()
  rv = await review()
  t.ok('Reject goes into the review, and the bar says it waits there', rv.verdict === 'reject' && rv.summary === 'Fix the rim.' && await text('#mine') === 'Your review: rejected' && await text('#status') === 'Draft' && await page.$eval('#verdict .on', b => b.dataset.verdict) === 'reject')
  await page.waitForFunction(() => LABUI.review.idle(), null, { timeout: 5000 })
  t.ok('the review is kept as it goes (in the browser, where there is no app)', JSON.parse(await page.evaluate(() => localStorage.getItem('asset-lab.review.enamel-mug'))).verdict === 'reject')
  // what Ctrl+C would hold: the page's own way of copying, watched
  await page.evaluate(() => { window.copied = null; Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }); const real = document.execCommand.bind(document); document.execCommand = c => { if (c === 'copy') window.copied = document.activeElement.value; return real(c) } })
  const [kept] = await Promise.all([page.waitForEvent('download'), page.click('#copy-review')])
  await page.waitForSelector('#sent')
  const copied = await page.evaluate(() => window.copied), saved = fs.readFileSync(await kept.path(), 'utf8')
  t.ok('"Copy review for Fable" copies one block of plain text a session can act on', /^ASSET REVIEW: enamel-mug/.test(copied) && copied.includes('Verdict: REJECT') && copied.includes('node lab.js status enamel-mug rejected') && copied.includes('1. First impression: 4 of 5, good') && copied.includes('      > Reads as a mug at once.') && copied.includes('      > Second.') && copied.includes('      ' + note.link) && copied.includes('      > Fix the rim.'), copied)
  t.ok('  written by the same code the command line has', copied.replace(/^Reviewed: .*$/m, '') === (await page.evaluate(() => { const a = LABUI.assetOf('enamel-mug'); return LABREVIEW.text(LABUI.review.of('enamel-mug'), { name: a.name, status: a.status, lab: LABVIEW.DATA.lab.commit, game: LABUI.cat.game.commit.slice(0, 7) }) })).replace(/^Reviewed: .*$/m, ''))
  t.ok('  and saves the same text as a dated file', /^enamel-mug-\d{4}-\d\d-\d\d-\d{4}\.txt$/.test(kept.suggestedFilename()) && saved === copied.replace(/\n/g, '\r\n'), kept.suggestedFilename())
  t.ok('  and says where it went', /^Copied: paste it into a session/.test(await text('#sent')) && (await text('#sent')).includes(kept.suggestedFilename()) && await text('#review') === 'Review')
  await page.keyboard.press('l'); await page.waitForTimeout(80)
  t.ok('the library\'s card says a verdict waits', /Your review: rejected, not yet recorded/.test(await text('#cards .card[data-asset=enamel-mug]')), await text('#cards .card[data-asset=enamel-mug]'))
  await page.keyboard.press('Escape'); await settled()
  // opened again, the review is still there
  const here = await page.evaluate(() => location.href)
  await page.goto('about:blank'); await page.goto(here); await settled()
  rv = await review()
  t.ok('opened again, the review is where it was left, at its first open question', rv && rv.verdict === 'reject' && rv.answers.first.score === 4 && rv.notes.length === 1 && await page.evaluate(() => LABUI.tab()) === 'review' && await text('#question') === 'Shape and proportions' && (await page.$$('#pins .pin')).length === 1, JSON.stringify(rv))
  await page.evaluate(() => { LABUI.review.of('enamel-mug').stamp = 'an-older-one'; LABUI.panel() })
  t.ok('a review begun on an older version of the asset says so', /has changed since you began this review/.test(await text('#changed')))
  await page.click('#steps button.end'); await page.click('#start-again')
  t.ok('starting again asks first', /Clear every score and note\?/.test(await text('#really')) && (await review()).notes.length === 1)
  await page.click('#yes-again'); await settled()
  rv = await review()
  t.ok('  then the review is empty, and so is the picture', Object.keys(rv.answers).length === 0 && rv.notes.length === 0 && rv.verdict === null && (await page.$$('#pins .pin')).length === 0 && await page.$eval('#mine', e => e.hidden) && await text('#review') === 'Review' && await text('#question') === 'First impression')
  // a spot that comes in a link
  await go('#a=enamel-mug&l=neutral&view=front&fit=1&pin=0,0.05,0.04')
  t.ok('a link that pins a spot rings it', (await state()).pin.join() === '0,0.05,0.04' && (await page.$$('#pins .ring')).length === 1 && await hash() === '#a=enamel-mug&l=neutral&view=front&fit=1&pin=0,0.05,0.04', await hash())
  await page.keyboard.press('Escape'); await settled()
  t.ok('  and Esc takes the ring away', !(await state()).pin && (await page.$$('#pins .ring')).length === 0 && await hash() === '#a=enamel-mug&l=neutral&view=front&fit=1')
  // the app's window has no address bar: a link is pasted into the window itself
  const paste = words => page.evaluate(words => { const e = new ClipboardEvent('paste', { clipboardData: new DataTransfer(), bubbles: true, cancelable: true }); e.clipboardData.setData('text/plain', words); document.body.dispatchEvent(e) }, words)
  await paste('Note 1, on the part "body":\n      > Dented.\n      #a=oil-drum&l=neutral&view=side&fit=1&pin=0,0.4,0.29\n'); await settled()
  t.ok('a link pasted into the window opens its view, with whatever text came round it', await hash() === '#a=oil-drum&l=neutral&view=side&fit=1&pin=0,0.4,0.29' && (await state()).asset === 'oil-drum' && (await page.$$('#pins .ring')).length === 1, await hash())
  await paste('#a=no-such-thing&view=top'); await page.waitForTimeout(60)
  t.ok('  and one that leads nowhere changes nothing and says so', (await state()).asset === 'oil-drum' && /not a link to a view/.test(await text('#hint')), await text('#hint'))
  await page.keyboard.press('Escape'); await settled()
  await tab('settings')

  // ---- remembering, saving, keys ----
  await go('#a=oil-drum&l=altitude-sun&view=side&fit=1'); await page.waitForTimeout(100)
  t.ok('the page remembers where it was left', await page.evaluate(() => LABAPP.place().link) === '#a=oil-drum&l=altitude-sun&view=side&fit=1' && await page.evaluate(() => JSON.parse(localStorage.getItem('asset-lab.place')).link) === '#a=oil-drum&l=altitude-sun&view=side&fit=1')
  await page.click('#more')
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#menu button:has-text("Save this picture")')])
  t.ok('a picture can be saved', download.suggestedFilename() === 'asset-lab.oil-drum.png', download.suggestedFilename())
  await settled(); await page.click('#copy-link'); await page.waitForTimeout(100)
  t.ok('the link can be copied', ['Copied', 'Copy link'].includes(await text('#copy-link')))
  await page.keyboard.press('?'); await page.waitForTimeout(40)
  t.ok('? lists the keys', !(await page.$eval('#keys', e => e.hidden)) && /Three-quarter, front, side and top/.test(await text('#keys')))
  await page.keyboard.press('Escape')
  const grey = await tinted('#bar, #bar button, #parts, #parts button, #side, #tabs button, #tools, #tools button, #panel, #panel button, .status')
  t.ok('every colour of the interface is a neutral grey', grey.length === 0, [...new Set(grey)].join(' '))
  t.ok('nothing went wrong in the page', errors.length === 0, errors.join(' | '))
  // opened again with no link, it is where it was left
  const bare = await page.evaluate(() => location.href.split('#')[0])
  await page.goto('about:blank'); await page.goto(bare); await settled()
  t.ok('opened with no link, it is where it was left', await hash() === '#a=oil-drum&l=altitude-sun&view=side&fit=1', await hash())
  await page.close()

  // ---- the two window sizes it must work at ----
  for (const [w, h] of [[1366, 768], [1920, 1080]]) {
    const at = await personPage('#a=oil-drum&l=neutral&fit=1', { width: w, height: h })
    const fits = await at.page.evaluate(() => { const v = document.getElementById('view').getBoundingClientRect(), over = [...document.querySelectorAll('#bar > *, #tools > *, #tabs > *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > window.innerWidth + 0.5 || r.bottom > window.innerHeight + 0.5 || e.scrollWidth > e.clientWidth + 1 && e.id !== 'about') }).map(e => e.id || e.textContent)
      return { over, scroll: document.documentElement.scrollWidth > window.innerWidth || document.documentElement.scrollHeight > window.innerHeight, share: v.width * v.height / (window.innerWidth * window.innerHeight) } })
    t.ok('at ' + w + ' by ' + h + ' nothing is cut off and the picture has most of the window', fits.over.length === 0 && !fits.scroll && fits.share > 0.5, JSON.stringify(fits))
    await at.page.close()
  }
  // the command line's page has none of this
  const lab = await labPage()
  t.ok('the command line\'s page has no controls', await lab.page.evaluate(() => LABUI === null && document.body.classList.contains('cli')))
  t.ok('  and counts as started without a first picture', await lab.page.evaluate(() => LABSTART.started && !LABSTART.failed))

  // ---- a page that does not start says so (core/browser/start.js) ----
  {
  // The game moves on without the lab. Here one of its files that the others need as they load is left out of the
  // page, as models/b17g.js was at the game's round 19, when the window opened black.
  const P = require('../core/cli/files').plugin(), { pathToFileURL } = require('url'), broken = path.join(ROOT, 'out', 'broken.html')
  P.leaves.push('hangar/state.js')
  try { fs.writeFileSync(broken, require('../core/cli/build').build()) } finally { P.leaves.pop() }
  const open = async (more, before) => { const p = await lab.browser.newPage({ viewport: { width: 1366, height: 768 } }); if (before) await p.addInitScript(before); await p.goto(pathToFileURL(more.startsWith('?') || more === '' ? broken : lab.file).href + more.replace(/^good/, '')); return p }
  const failed = p => p.waitForFunction(() => LABSTART.failed, null, { timeout: 60000 }).then(h => h.jsonValue())
  let p = await open('')
  let f = await failed(p), box = await p.evaluate(() => ({ title: document.querySelector('#failed h1').textContent, text: document.getElementById('failed-text').textContent, more: document.getElementById('failed-more').textContent,
    buttons: [...document.querySelectorAll('#failed button:not([hidden])')].map(b => (b.classList.contains('main') ? '*' : '') + b.textContent), z: getComputedStyle(document.getElementById('failed')).backgroundColor }))
  t.ok('a page that does not start says so in plain words, not with a black window', box.title === 'Asset Lab could not start' && box.text === f.text && /^Asset Lab could not start\.\nWhat failed: .+\nWhere: the game's file src\/hangar\/[\w-]+\.js, line \d+\nVersions: asset-lab .+, the game [0-9a-f]{7}\nWhen: \d{4}-\d\d-\d\d \d\d:\d\d\nThen: \d+ more errors, which follow from the first$/.test(box.text), box.text)
  // the line it names is the line of the game's own file that threw
  const named = /src\/(hangar\/[\w-]+\.js), line (\d+)/.exec(f.where), thrown = /^(\w+) is not defined$/.exec(f.what)
  const theLine = named ? fs.readFileSync(path.join(P.gameDir(), 'src', named[1]), 'utf8').split('\n')[named[2] - 1] : ''
  t.ok('  the first error is the one told, with the file and the line it is in', !!thrown && theLine.includes(thrown[1]), f.what + ' / ' + f.where + ' / ' + theLine.slice(0, 120))
  t.ok('  opened as a plain file there is no log and no earlier version: one main action, to copy it', box.buttons.join() === '*Copy this for Fable' && box.more === 'Send the text above to Fable.', box.buttons.join() + ' / ' + box.more)
  t.ok('  the message is as grey as the rest', (m => m[0] === m[1] && m[1] === m[2])(box.z.match(/\d+/g)), box.z)
  await p.close()
  p = await open('?cli=1'); f = await failed(p)
  t.ok('the command line\'s page says the same to the command line, and shows nothing', /^the game's file src\/hangar\//.test(f.where) && await p.evaluate(() => !document.getElementById('failed') && !LABSTART.started))
  await p.close()
  const said = spawnSync(process.execPath, ['-e', "require('./plugins/forty-below/plugin.js').leaves.push('hangar/state.js'); require('./core/cli/page').labPage().then(() => console.log('it started'), e => console.log(e.message)).finally(() => process.exit(0))"], { cwd: ROOT, encoding: 'utf8', timeout: 120000 })
  fs.writeFileSync(lab.file, require('../core/cli/build').build())      // that command built its own page over the shared one: put the sound one back
  t.ok('  a command then fails in one plain line: what, and where', /^the lab page did not start: \w+ is not defined \(the game's file src\/hangar\/[\w-]+\.js, line \d+\)\n$/.test(said.stdout), said.stdout + said.stderr)
  // every script runs, but the first picture cannot be drawn
  p = await open('good#a=enamel-mug&l=neutral', () => document.addEventListener('DOMContentLoaded', () => { LABVIEW.frame = () => { throw new Error('the hangar\'s pass is gone') } }, { once: true }))
  f = await failed(p)
  t.ok('a first picture that cannot be drawn is a failed start too', f.what === 'the hangar\'s pass is gone' && await p.$eval('#failed-text', e => e.textContent) === f.text, f.text)
  await p.close()
  // an error after the start is not: the page stays as it is
  p = await open('good#a=enamel-mug&l=neutral'); await p.waitForFunction(() => LABSTART.started && LABUI.ready(), null, { timeout: 120000 })
  await p.evaluate(() => setTimeout(() => { throw new Error('later') }, 0)); await p.waitForTimeout(200)
  t.ok('an error after the start leaves the page as it is', await p.evaluate(() => LABSTART.started && !LABSTART.failed && !document.getElementById('failed') && LABUI.ready()))
  await p.close(); fs.rmSync(broken, { force: true })
  }
}
