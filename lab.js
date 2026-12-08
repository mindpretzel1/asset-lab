#!/usr/bin/env node
// The lab's command line. Run `node lab.js` for the list of commands.
// Output is terse on purpose: one line when something passes, details only when it fails.
const COMMANDS = {
  docs: { args: '[--check]', does: 'write the generated docs (--check: only say whether they are up to date)', run: a => require('./core/cli/docs').command(a) },
  test: { args: '[<name> ...]', does: 'the tests in tests/ (all of them without a name)', run: a => require('./tests/run').run(a) },
}

// --flag value pairs and bare words
function parse(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) { out._.push(a); continue }
    const k = a.slice(2), next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) out[k] = true; else { out[k] = next; i++ }
  }
  return out
}
module.exports = { COMMANDS, parse }
if (require.main === module) {
  const [name, ...rest] = process.argv.slice(2), cmd = COMMANDS[name]
  if (!cmd) {
    console.log('usage: node lab.js <command>\n' + Object.entries(COMMANDS).map(([k, c]) => '  ' + (k + ' ' + c.args).padEnd(44) + ' ' + c.does).join('\n'))
    process.exit(name ? 1 : 0)
  }
  Promise.resolve(cmd.run(parse(rest))).then(code => process.exit(code || 0), e => { console.error('FAILED ' + name + ': ' + (process.env.LAB_TRACE ? e.stack : e.message)); process.exit(1) })
}
