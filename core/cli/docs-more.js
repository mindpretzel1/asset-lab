// The generated docs that describe the kit and the assets (docs.js holds the check itself).
const fs = require('fs'), path = require('path')
const { ROOT, read, exists, BANNER } = require('./files')

// ---- docs/KIT.md: every building block, from the comment above it in the source ----
// A block is a top-level function, a Shape method or a constant that has a comment directly above it.
function kitDoc() {
  const { orderedFiles } = require('./scope')
  let out = BANNER('the comments in the files of core/load-order.txt') + '# The kit\n\nThe building blocks an asset file can use. Metres; y is up; the floor is y = 0; an asset faces +z\n(seen from the front, +x is on your left, as in the game). Angles are in degrees.\nEvery step returns a new Shape, so one building step is one line.\n'
  for (const f of orderedFiles()) {
    const lines = read(f).split('\n'), entries = []
    let head = [], i = 0
    while (i < lines.length && lines[i].startsWith('//')) head.push(lines[i++].replace(/^\/\/ ?/, ''))
    let comment = [], inBlock = false
    for (; i < lines.length; i++) {
      const line = lines[i]
      // a comment of several lines between /* and */: every line of it belongs to the block that follows
      if (inBlock) { comment.push(line.replace(/^ {0,3}/, '').replace(/\s*\*\/\s*$/, '')); if (line.includes('*/')) inBlock = false; continue }
      if (/^\s*\/\/ /.test(line) || /^\s*\/\*/.test(line)) { comment.push(line.replace(/^\s*(\/\/|\/\*) ?/, '').replace(/\s*\*\/\s*$/, '')); inBlock = /^\s*\/\*/.test(line) && !line.includes('*/'); continue }
      const m = /^(?:function ([A-Za-z]\w*)\s*\((.*)\)\s*\{|Shape\.prototype\.([A-Za-z]\w*) = function\s*\((.*)\)\s*\{|  ([a-z]\w*)\((.*)\) \{|const ([A-Z][A-Z_0-9]*) = )/.exec(line)
      if (m && comment.length) {
        const name = m[1] || m[3] || m[5] || m[7], args = m[2] !== undefined ? m[2] : m[4] !== undefined ? m[4] : m[6]
        entries.push('### `' + (m[3] || m[5] ? 'shape.' : '') + name + (args === undefined ? '' : '(' + args + ')') + '`\n\n' + comment.join('\n') + '\n')
      }
      comment = []
    }
    if (entries.length) out += '\n## ' + f + '\n\n' + head.join('\n') + '\n\n' + entries.join('\n')
  }
  return out
}

// ---- docs/SIZES.md: the everyday sizes and the scale figure's landmarks ----
function sizesDoc() {
  const K = require('./scope').loadLab(), m = v => v.toFixed(v < 0.2 ? 3 : 2)
  let out = BANNER('core/scale/everyday.js and core/scale/mannequin.js') + '# Sizes\n\nHow big ordinary things of the 1940s are, and where the scale figure\'s bands sit. Metres.\nA reference dimension can cite a row by its key: `like: \'drum-height\'`.\n\n## Everyday sizes\n\n| key | size | usual range | trust | what was read | source |\n| --- | --- | --- | --- | --- | --- |\n'
  for (const [k, e] of Object.entries(K.EVERYDAY)) out += '| ' + [k, m(e.value), e.range ? m(e.range[0]) + ' to ' + m(e.range[1]) : '', e.trust, e.note, e.source.join(', ')].join(' | ') + ' |\n'
  out += '\n## The scale figure\n\nShares of stature, bare and barefoot (boots add 25 to 30 mm). The reasons for 1.74 m and 1.65 m are at the top of\n`core/scale/mannequin.js`.\n\n| landmark | share of stature | at ' + K.SOLDIER_HEIGHT + ' m | at ' + K.TURRET_GUNNER_HEIGHT + ' m |\n| --- | --- | --- | --- |\n'
  for (const [k, v] of Object.entries(K.LANDMARKS)) out += '| ' + [k, v.toFixed(3), (v * K.SOLDIER_HEIGHT).toFixed(2), (v * K.TURRET_GUNNER_HEIGHT).toFixed(2)].join(' | ') + ' |\n'
  out += '\n## Sources\n\n' + Object.entries(K.SIZE_SOURCES).map(([k, v]) => '- **' + k + '**: ' + v).join('\n') + '\n'
  return out
}

// ---- docs/ASSETS.md: what is in the library, from the asset files and their references ----
function assetsDoc() {
  const K = require('./scope').loadLab(), m = v => v.toFixed(3)
  let out = BANNER('the asset files in library/ and their reference/reference.js') + '# The library\n\nEvery asset, its settings, and how it measures against its reference. Metres.\n`node lab.js check` runs the checks; `node lab.js render <asset>` draws its contact sheet.\n\n| asset | status | what it is | size (w h d) | triangles |\n| --- | --- | --- | --- | --- |\n'
  const ids = K.REGISTRY.list(), built = Object.fromEntries(ids.map(id => [id, K.buildAsset(id, { seed: 1 }).shape]))
  for (const id of ids) { const b = built[id].bounds().size; out += '| `' + id + '` | ' + K.REGISTRY.assets[id].status + ' | ' + K.REGISTRY.assets[id].about + ' | ' + b.map(m).join(' x ') + ' | ' + built[id].triangles + ' |\n' }
  for (const id of ids) {
    const a = K.REGISTRY.assets[id], r = a.reference || {}
    out += '\n## ' + id + '\n\n' + a.about + '. Parts: ' + Object.keys(a.parts).sort().join(', ') + '.\n\n| setting | default | choices | note |\n| --- | --- | --- | --- |\n'
    for (const [k, s] of Object.entries(a.settings)) out += '| ' + [k, s.default + (s.unit ? ' ' + s.unit : ''), s.options ? Object.keys(s.options).join(', ') : typeof s.default === 'number' ? s.min + ' to ' + s.max : 'on, off', s.note].join(' | ') + ' |\n'
    const rows = K.checkDimensions(built[id], r).rows
    out += '\n| dimension | reference | model | off by | source |\n| --- | --- | --- | --- | --- |\n'
    for (const d of rows) out += '| ' + [d.name, d.expected === undefined ? '' : m(d.expected), d.measured === undefined ? 'not measured' : m(d.measured), d.measured === undefined ? '' : (d.off > 0 ? '+' : '') + (d.off * 100).toFixed(1) + '%', d.basis || (d.source ? String(d.source) : '')].join(' | ') + ' |\n'
    if ((r.sources || []).length) out += '\nSources:\n\n' + r.sources.map((s, i) => (i + 1) + '. ' + s.name + ' (' + s.kind + '): ' + s.url).join('\n') + '\n'
    if ((r.deviations || []).length) out += '\nDeviations, on purpose:\n\n' + r.deviations.map(d => '- ' + d.what).join('\n') + '\n'
    if ((r.unconfirmed || []).length) out += '\nNot confirmed:\n\n' + r.unconfirmed.map(d => '- ' + d).join('\n') + '\n'
    if ((r.photos || []).length) out += '\nReference photos (' + r.photos.length + ', in `library/' + id + '/reference/`): ' + r.photos.map(p => p.date + ', ' + p.by).filter((v, i, l) => l.indexOf(v) === i).join('; ') + '.\n'
  }
  return out
}

// ---- node lab.js status <asset> <status>: the review status, kept in the asset's own asset.js ----
function status(a) {
  const K = require('./scope').loadLab(), [id, to] = a._
  if (!id || !K.REGISTRY.assets[id] || !K.REGISTRY.assets[id].declared) { console.log('usage: node lab.js status <asset> <' + K.STATUSES.join('|') + '>   (assets: ' + K.REGISTRY.list().join(', ') + ')'); return 1 }
  if (!to) { console.log(id + ' is ' + K.REGISTRY.assets[id].status); return 0 }
  if (!K.STATUSES.includes(to)) { console.log('status must be one of ' + K.STATUSES.join(', ')); return 1 }
  const file = 'library/' + id + '/asset.js', text = read(file), line = /^(\s*status:\s*)'[a-z]+'/m
  if (!line.test(text)) { console.log(file + ' has no line  status: \'...\''); return 1 }
  fs.writeFileSync(path.join(ROOT, file), text.replace(line, "$1'" + to + "'"))
  console.log(id + ' is now ' + to + ' (run  node lab.js docs  to update docs/ASSETS.md)')
  return 0
}

const GENERATED = [['docs/KIT.md', kitDoc], ['docs/SIZES.md', sizesDoc], ['docs/ASSETS.md', assetsDoc]]
module.exports = { GENERATED, status }
