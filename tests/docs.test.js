// The docs check: CLAUDE.md files name only what exists, every folder has notes, every asset has its settings and
// reference, and every generated file is what the code would generate now.
const { checkDocs } = require('../core/cli/docs')
module.exports = async t => {
  const r = checkDocs()
  for (const n of r.notes) t.note(n)
  t.ok('docs are in order', r.problems.length === 0, '\n    ' + r.problems.join('\n    '))
}
