// The one place that starts another program. On Windows the app's server runs with no console of its own, so any
// console program it starts (git, node, reg) opens a console window of its own for as long as it runs, unless it is
// told not to (windowsHide). A build asks git a dozen things: a dozen windows flashing by. So every program is
// started through here, and none can forget. The docs test fails on any other file that reaches for child_process.
const cp = require('child_process')
const hidden = o => Object.assign({}, o, { windowsHide: true })
// node's own four, with the same arguments: (program, [arguments], { options }, [callback])
const withOptions = start => (cmd, args, o, done) => {
  if (!Array.isArray(args)) { done = o; o = args; args = [] }   // the arguments may be left out
  if (typeof o === 'function') { done = o; o = {} }             // and so may the options
  return done ? start(cmd, args, hidden(o), done) : start(cmd, args, hidden(o))
}
const execFile = withOptions(cp.execFile), execFileSync = withOptions(cp.execFileSync), spawn = withOptions(cp.spawn), spawnSync = withOptions(cp.spawnSync)
// A program whose window is the point: the app's own window, the file manager. Hiding it would hide that window.
// These have no console, so nothing flashes.
const spawnShown = (cmd, args, o) => cp.spawn(cmd, args, Object.assign({}, o, { windowsHide: false }))
module.exports = { execFile, execFileSync, spawn, spawnSync, spawnShown }
