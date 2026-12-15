// node lab.js app --setup: what the Windows setup file runs once the lab itself is cloned. It fetches the game's
// checkout beside the lab, draws the icon, and makes the "Asset Lab" shortcuts on the desktop and in the Start
// menu. Safe to run again: it only adds what is missing and rewrites the shortcuts.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process')
const { ROOT } = require('../cli/scope'), files = require('../cli/files'), { dataDir } = require('./server')

const NAME = 'Asset Lab'
// The shortcuts are made by Windows' own scripting, asked through PowerShell as one command (not a script file,
// which the execution policy of many PCs forbids). The paths come in through the environment, so that a space or
// a quote in one cannot break the command; the command itself is one line with no double quotes, for the same reason.
// A shortcut runs the .cmd wrapper through cmd.exe, minimised: its window is gone again in a second.
const SHORTCUTS = [
  "$ErrorActionPreference = 'Stop';",
  '$shell = New-Object -ComObject WScript.Shell;',
  '$q = [char]34;',
  "foreach ($place in @('Desktop', 'Programs')) {",
  "$link = $shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath($place)) ($env:LAB_NAME + '.lnk')));",
  '$link.TargetPath = $env:ComSpec;',
  "$link.Arguments = '/c ' + $q + $q + $env:LAB_CMD + $q + $q;",
  '$link.WorkingDirectory = $env:LAB_ROOT;',
  "$link.IconLocation = $env:LAB_ICON + ',0';",
  '$link.WindowStyle = 7;',
  "$link.Description = 'Look at and review the 3D assets';",
  '$link.Save();',
  'Write-Output $link.FullName',
  '}',
].join(' ')
// -> the shortcut files made, or throws with what PowerShell said
function makeShortcuts(icon, run = spawnSync) {
  const env = Object.assign({}, process.env, { LAB_NAME: NAME, LAB_CMD: path.join(ROOT, 'windows', 'asset-lab.cmd'), LAB_ROOT: ROOT, LAB_ICON: icon })
  const r = run('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', SHORTCUTS], { env, encoding: 'utf8', windowsHide: true })
  if (r.error || r.status !== 0) throw new Error('the shortcuts could not be made: ' + ((r.error && r.error.message) || String(r.stderr).trim() || 'PowerShell gave code ' + r.status))
  return String(r.stdout).trim().split(/\r?\n/).filter(Boolean)
}

function setup() {
  const plugin = files.plugin(), data = dataDir(), say = t => console.log(t)
  // 1. the game's checkout, beside this one
  if (plugin.hasGame()) say('The game\'s files are here: ' + plugin.gameDir())
  else {
    say('Getting the game\'s files. They are private: if a browser window opens, sign in to GitHub there.')
    const r = spawnSync('git', ['clone', plugin.gameRepo, plugin.gameDir()], { stdio: 'inherit' })
    if (r.error || r.status !== 0 || !plugin.hasGame()) {
      say('\nThe game\'s files could not be fetched. Check that you are signed in to the GitHub account that can see\n  ' + plugin.gameRepo + '\nthen run this setup again.')
      return 1
    }
  }
  // 2. the data folder: reviews and the app's own files, outside both checkouts
  fs.mkdirSync(path.join(data, 'reviews'), { recursive: true })
  const icon = path.join(data, 'asset-lab.ico')
  fs.writeFileSync(icon, require('./icon').ico())
  // 3. the page builds: better to hear now than at the first double click
  try { require('../cli/build').build() } catch (e) { say('\nThe page could not be built: ' + e.message + '\nSend that line to Fable.'); return 1 }
  // 4. the shortcuts
  if (process.platform === 'win32') {
    try { for (const made of makeShortcuts(icon)) say('Shortcut: ' + made) } catch (e) { say('\n' + e.message + '\nYou can still start the app by double-clicking\n  ' + path.join(ROOT, 'windows', 'asset-lab.cmd')); return 1 }
    say('\nAll set. Double-click "' + NAME + '" on your desktop.')
  } else say('\nAll set. Start it with:  node lab.js app')
  say('Your reviews will be kept in: ' + path.join(data, 'reviews'))
  return 0
}
module.exports = { setup, makeShortcuts, SHORTCUTS, NAME }
