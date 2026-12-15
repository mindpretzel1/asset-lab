// The page as a person uses it: the tree, turning the model, the settings, the code panel, the reference tab, the
// checks, comparing, saving a picture, and a link that brings back exactly one view. Opened in the test browser
// without ?cli=1, so its controls are there.
const { labPage, personPage } = require('../core/cli/page')
module.exports = async t => {
  const link = '#a=enamel-mug&p=handle&show=alone&l=neutral&f=0&m=flat&man=standing&cam=120,10,2,0,0,0&s=wear:0.8;seed:4'
  const { page, errors } = await personPage(link)
  const state = () => page.evaluate(() => LABUI.state())
  const settled = async () => { await page.waitForTimeout(60); await page.waitForFunction(() => document.getElementById('busy').hidden) }
  const picture = () => page.evaluate(() => LABVIEW.png(LABVIEW.tile(LABUI.state(), 64, 64)))
  const tree = () => page.$$eval('#tree button', bs => bs.map(b => (b.classList.contains('on') ? '*' : '') + b.firstChild.textContent))
  const tab = async name => { await page.click('#tabs button[data-tab=' + name + ']'); await settled() }

  // ---- a link brings back a view ----
  let s = await state()
  t.ok('a link restores asset, part, light, film, mode, figure, camera and settings', s.asset === 'enamel-mug' && s.part === 'handle' && s.show === 'alone' && s.light === 'neutral' && s.film === false && s.mode === 'flat' && s.man === 'standing' && s.cam.yaw === 120 && s.set.wear === 0.8 && s.set.seed === 4, JSON.stringify(s))
  t.ok('the address still says the same', await page.evaluate(() => location.hash) === link, await page.evaluate(() => location.hash))
  t.ok('the controls show it', await page.$eval('#light', e => e.value) === 'neutral' && !(await page.$eval('#film', e => e.checked)) && await page.$eval('#view-name', e => e.value) === 'free' && await page.$eval('#mode .on', e => e.dataset.mode) === 'flat')
  // the first asset is the first in the alphabet, whichever that is
  const first = await page.evaluate(() => LAB.REGISTRY.list()[0])
  t.ok('a link to something that does not exist opens the first asset', await page.evaluate(() => { location.hash = '#a=no-such-thing'; return new Promise(r => setTimeout(() => r(LABUI.state().asset), 300)) }) === first)
  await settled()

  // ---- the tree comes from the folders ----
  const names = await tree()
  t.ok('the tree lists the library and the hangar\'s own props', ['folding-chair', 'hurricane-lamp', 'oil-drum', 'wooden-crate', 'hangar-drum', 'hangar-chair'].every(n => names.includes(n)) && names.includes('*' + first), names.join(' '))
  await page.click('#tree button:has-text("oil-drum")'); await settled()
  s = await state()
  t.ok('a click on a folder shows the assembly', s.asset === 'oil-drum' && s.part === null && (await tree()).join().includes('*oil-drum,body,bungs'), (await tree()).join())
  t.ok('  and the address follows', await page.evaluate(() => location.hash) === '#a=oil-drum')
  t.ok('  and the title says what it is and its status', /55 US gallon.*draft/.test(await page.$eval('#title', e => e.textContent)))

  // ---- a part, and its real source ----
  await page.click('#tree button.part:has-text("bungs")'); await settled(); await tab('source')
  t.ok('a click on a part selects it, with the rest ghosted', (await state()).part === 'bungs' && (await state()).show !== 'alone' && await page.$eval('#show', e => !e.hidden))
  t.ok('the code panel shows that part\'s own file', await page.$eval('#panel h3', e => e.textContent) === 'library/oil-drum/bungs.js' && (await page.$eval('#panel pre', e => e.textContent)).includes("part('oil-drum/bungs'"))
  const ghosted = await picture()
  await page.click('#show button[data-show=alone]'); await settled()
  t.ok('"Alone" leaves the rest out', (await state()).show === 'alone' && await picture() !== ghosted)
  await page.click('#tree button:has-text("oil-drum")'); await settled()
  t.ok('with no part selected the code panel shows the asset\'s file', await page.$eval('#panel h3', e => e.textContent) === 'library/oil-drum/asset.js')

  // ---- settings are made from the asset's named settings ----
  await tab('settings')
  const made = await page.$$eval('#panel .setting', ds => ds.map(d => d.querySelector('label').textContent + ':' + (d.querySelector('input,select').type || 'select')))
  t.ok('one control for each named setting, and the seed', made.join() === 'paint:select-one,wear:range,dents:range,seed:number', made.join())
  const before = await picture()
  await page.$eval('#panel input[aria-label=wear]', e => { e.value = 1; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')) }); await settled()
  t.ok('a slider changes the setting, the address and the picture', (await state()).set.wear === 1 && (await page.evaluate(() => location.hash)).includes('s=wear:1') && await picture() !== before)
  await page.selectOption('#panel select[aria-label=paint]', 'oxide red'); await settled()
  t.ok('a choice does too', (await state()).set.paint === 'oxide red')
  const seed1 = await picture()
  await page.click('#panel button:has-text("Next")'); await settled()
  t.ok('the seed is a setting like any other', (await state()).set.seed === 2 && await picture() !== seed1)
  await page.click('#panel button:has-text("Back to defaults")'); await settled()
  t.ok('"Back to defaults" clears them', Object.keys((await state()).set).length === 0 && await page.evaluate(() => location.hash) === '#a=oil-drum')

  // ---- turning, zooming, picking ----
  const box = await page.$eval('#gl', e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height] }), cx = box[0] + box[2] / 2, cy = box[1] + box[3] / 2
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 100, cy + 20, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(80)
  s = await state()
  t.ok('a drag turns the model', s.cam && Math.abs(s.cam.yaw - 75) < 1 && s.cam.pitch > 20 && (await page.evaluate(() => location.hash)).includes('cam='), JSON.stringify(s.cam))
  t.ok('  and picks nothing', s.part === null)
  await page.mouse.wheel(0, -300); await page.waitForTimeout(80)
  t.ok('the wheel zooms in', (await state()).cam.zoom > 1.3, String((await state()).cam.zoom))
  await page.selectOption('#view-name', 'front'); await page.waitForTimeout(80)
  t.ok('choosing a named view puts the camera back', (await state()).cam === null && (await state()).view === 'front')
  await page.selectOption('#view-name', 'three-quarter'); await page.waitForTimeout(80)
  await page.click('#tree button:has-text("enamel-mug")'); await settled()
  await page.mouse.click(cx, cy); await settled()
  t.ok('a click on the model selects that part in the tree', (await state()).part === 'cup' && (await tree()).includes('*cup'), (await tree()).join())
  await page.mouse.click(box[0] + 8, box[1] + 8); await settled()
  t.ok('a click beside it selects the whole asset again', (await state()).part === null)

  // ---- light, film, views, the figure ----
  const lit = await picture()
  await page.selectOption('#light', 'altitude-sun'); await page.waitForTimeout(80)
  const sun = await picture()
  t.ok('the light can be changed', (await state()).light === 'altitude-sun' && sun !== lit)
  await page.uncheck('#film'); await page.waitForTimeout(80)
  t.ok('the film look can be turned off', (await state()).film === false && await picture() !== sun)
  await page.click('#mode button[data-mode=silhouette]'); await page.waitForTimeout(80)
  t.ok('silhouette, wireframe and flat are one click', (await state()).mode === 'silhouette')
  await page.selectOption('#man', 'seated-small'); await settled()
  t.ok('the scale figure can be shown', (await state()).man === 'seated-small')
  await page.selectOption('#view-name', 'side'); await page.waitForTimeout(80)
  t.ok('a named view can be chosen', (await state()).view === 'side')
  t.ok('the address holds all of it', await page.evaluate(() => location.hash) === '#a=enamel-mug&l=altitude-sun&f=0&m=silhouette&man=seated-small&view=side', await page.evaluate(() => location.hash))
  await page.evaluate(() => { location.hash = '#a=oil-drum' }); await page.waitForTimeout(200); await settled()
  await page.check('#game'); await page.waitForTimeout(150)
  t.ok('game distance shows it in the hangar menu\'s own frame', (await state()).game === true && !/fail/.test(await page.$eval('#facts', e => e.className)))
  await page.uncheck('#game'); await page.waitForTimeout(80)

  // ---- reference ----
  await tab('reference')
  const dims = await page.$$eval('#panel table tr', rs => rs.slice(1).map(r => r.lastChild.textContent))
  t.ok('the reference tab holds the dimensions with pass or fail', dims.filter(d => d === 'pass').length === 3 && !dims.includes('FAIL') && dims.length === 6, dims.join())
  const photos = await page.$$eval('#panel figure img', is => Promise.all(is.map(i => i.decode().then(() => i.naturalWidth, () => 0))))
  t.ok('  and the period photos, each with its caption', photos.length === 4 && photos.every(w => w > 100) && (await page.$$eval('#panel figcaption', fs => fs.every(f => /19\d\d/.test(f.textContent) && /no known restrictions/.test(f.textContent)))), photos.join())
  const text = await page.$eval('#panel', e => e.textContent)
  t.ok('  and the checklist, deviations, what is not confirmed, and sources', ['Checklist', 'Deviations', 'Not confirmed', 'Sources', 'Beside the figure'].every(h => text.includes(h)))
  await page.$eval('#tabs button[data-tab=settings]', b => b.click()); await settled()
  await page.$eval('#panel input[aria-label=wear]', e => e.blur())
  await page.evaluate(() => LABUI.change({ set: { dents: 8 } }, { slow: true })); await settled(); await tab('reference')
  t.ok('  measured on the model as it is set now', (await page.$$eval('#panel table tr', rs => rs.length)) === 7)

  // ---- checks ----
  await tab('checks')
  const marks = await page.$$eval('#panel table tr', rs => rs.map(r => r.firstChild.textContent + ' ' + r.querySelector('b').textContent))
  t.ok('the checks tab runs the checks that need no picture', marks.join() === 'pass attached,pass floor,pass poke-through,pass dimensions,pass triangles', marks.join())
  await page.click('#tree button:has-text("folding-chair")'); await settled()
  t.ok('  and shows a deviation that is allowed', /allowed: bolts goes right through frame/.test(await page.$eval('#panel', e => e.textContent)))

  // ---- comparing ----
  await page.click('#tree button:has-text("oil-drum")'); await settled(); await tab('compare')
  await page.click('#panel button:has-text("Compare with hangar-drum")'); await settled()
  const over = await page.$eval('#over', c => [c.hidden, c.width, c.height])
  t.ok('compare with the hangar\'s own: both, and what differs', over[0] === false && over[1] === 3 * 360 && over[2] > 3 * 360, over.join())
  await page.click('#close-over')
  t.ok('  and back to the model', await page.$eval('#over', c => c.hidden))
  const hasOld = await page.evaluate(() => !!LABVIEW.DATA.previous['oil-drum'])
  t.ok('compare with the previous version is offered when there is one, and says so when not', hasOld ? !!(await page.$('#panel button:has-text("Compare with 20")')) : /There is none yet/.test(await page.$eval('#panel', e => e.textContent)))
  await page.click('#tree button:has-text("hangar-drum")'); await settled(); await tab('source')
  t.ok('a hangar prop shows the game\'s own function, read only', /function propDrum/.test(await page.$eval('#panel pre', e => e.textContent)))

  // ---- saving ----
  await page.click('#tree button:has-text("oil-drum")'); await settled()
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save-picture')])
  t.ok('a picture can be saved', download.suggestedFilename() === 'asset-lab.oil-drum.png', download.suggestedFilename())
  await page.click('#copy-link'); await page.waitForTimeout(100)
  t.ok('the link can be copied', ['Copied', 'Copy link'].includes(await page.$eval('#copy-link', b => b.textContent)))

  t.ok('nothing went wrong in the page', errors.length === 0, errors.join(' | '))
  // the command line's page has none of this
  const lab = await labPage()
  t.ok('the command line\'s page has no controls', await lab.page.evaluate(() => LABUI === null && document.body.classList.contains('cli')))
  await page.close()
}
