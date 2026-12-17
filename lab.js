#!/usr/bin/env node
// The lab's command line. Run `node lab.js` for the list of commands.
// Output is terse on purpose: one line when something passes, details only when it fails.
const COMMANDS = {
  list: { args: '', does: 'the assets: status, parts, triangles, size', run: () => require('./core/cli/commands').list() },
  render: { args: '<asset>[/<part>] [--light L] [--no-film] [--set k=v,k=v] [--seed n] [--small] [--link "#..."]', does: 'a labelled contact sheet in out/sheets/', run: a => require('./core/cli/commands').render(a) },
  view: { args: '"<link>" [--size WxH]', does: "one picture of exactly the view a link names (the app's Copy link, or a note in a review), with a ring on the spot it pins, in out/views/", run: a => require('./core/cli/commands').view(a) },
  compare: { args: '<asset> [--with <other asset or hangar prop>] [--light L] [--small]', does: 'side by side with the previous version (or another asset) and a difference image, in out/compare/', run: a => require('./core/cli/commands').compare(a) },
  overlay: { args: '<asset> [--set k=v]', does: "the asset's outline over each drawing of the real thing in its reference, in out/overlay/", run: a => require('./core/cli/commands').overlay(a) },
  eye: { args: '<asset> [--set k=v] [--all]', does: "what the asset's eye sees through the game's lens, in numbers: each part's share of the frame and of its middle, how sharp, what the near plane cuts; the same from each of its named eyes, and what the game's own view covers", run: a => require('./core/cli/commands').eye(a) },
  inplay: { args: '<asset> [--mission n] [--seconds s] [--az deg] [--el deg] [--set k=v] [--with-painting] [--with-guns] [--bare] [--eyes-only] [--columns n] [--small]', does: "the game's own frame in play, and the same moment with the asset at the gunner's eye (from each of its named eyes, if it has any), with what each covers, in out/inplay/. An aircraft with a ball turret and no eye is flown as the gunner's own ship instead, in place of the game's (--eyes-only: without the game's own frame; --columns: pictures to a row; --bare: without the game's painted interior, to see the whole frame)", run: a => require('./core/cli/commands').inplay(a) },
  budget: { args: '[--check]', does: "measure what the game's own view in play covers and keep it as the budget for a view to play from (--check: only say whether it is up to date)", run: a => require('./core/cli/commands').budget(a) },
  bake: { args: '<asset> [--sheet n] [--only version,...] [--out folder] [--check]', does: "the asset as data the game can carry, in the game's own baked format: its versions' meshes and painted sheets, and its hooks and moves, in out/bake/ (--sheet: the largest sheet's size; --check: only say whether the files are up to date)", run: a => require('./core/cli/commands').bake(a) },
  check: { args: '[<asset> ...] [--geometry]', does: 'the checks: one line per asset, details on failure', run: a => require('./core/cli/commands').check(a) },
  build: { args: '[--check]', does: 'write asset-lab.html, the page (--check: only say whether it is up to date)', run: a => require('./core/cli/commands').build(a) },
  app: { args: '[--serve] [--setup] [--port n] [--no-pull] [--no-window]', does: 'the lab as an app on this computer: starts a small local server in the background and opens its window (--serve: be the server here, until the window is closed; --setup: once after cloning, fetch the game\'s checkout and make the shortcuts)', run: a => require('./core/app/launch').command(a) },
  docs: { args: '[--check]', does: 'write the generated docs (--check: only say whether they are up to date)', run: a => require('./core/cli/docs').command(a) },
  status: { args: '<asset> <draft|approved|rejected>', does: "set an asset's review status in its asset.js", run: a => require('./core/cli/docs-more').status(a) },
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
