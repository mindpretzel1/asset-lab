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
    let comment = []
    for (; i < lines.length; i++) {
      const line = lines[i]
      if (/^\s*\/\/ /.test(line) || /^\s*\/\*/.test(line)) { comment.push(line.replace(/^\s*(\/\/|\/\*) ?/, '').replace(/\*\/\s*$/, '')); continue }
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

const GENERATED = [['docs/KIT.md', kitDoc]]
module.exports = { GENERATED }
