// Where this computer's browser is. The lab needs one twice: the app's window (Edge in app mode: a window of its
// own, no address bar) and, on a computer without Playwright, the page the command line renders in.
// Edge is on every Windows PC but never on its PATH, so it is looked for where it is installed.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process')

// every place a browser may be, best first. env: the environment; platform: process.platform
function candidates(env = process.env, platform = process.platform) {
  const list = []
  // LAB_BROWSER: the path of the browser to use, whatever else is installed
  if (env.LAB_BROWSER) list.push(env.LAB_BROWSER)
  if (platform === 'win32') {
    const roots = [env['ProgramFiles(x86)'], env.ProgramFiles, env.ProgramW6432, env.LOCALAPPDATA].filter(Boolean)
    for (const exe of ['Microsoft\\Edge\\Application\\msedge.exe', 'Google\\Chrome\\Application\\chrome.exe'])
      for (const root of roots) list.push(path.win32.join(root, exe))
  } else if (platform === 'darwin') {
    list.push('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
  } else {
    for (const dir of (env.PATH || '').split(':').filter(Boolean))
      for (const name of ['microsoft-edge', 'google-chrome', 'chromium', 'chromium-browser']) list.push(path.posix.join(dir, name))
  }
  return [...new Set(list)]
}
// Windows keeps the path of an installed program under "App Paths": asked only if Edge is in none of the usual places
function fromRegistry(run = execFileSync) {
  for (const hive of ['HKLM', 'HKCU']) for (const exe of ['msedge.exe', 'chrome.exe']) {
    try {
      const out = run('reg', ['query', hive + '\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\' + exe, '/ve'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
      const found = /REG_SZ\s+(.+?)\s*$/m.exec(out)
      if (found) return found[1].replace(/^"|"$/g, '')
    } catch (e) { /* not there: try the next */ }
  }
  return null
}
// -> the browser's path, or null. o.exists and o.registry are swapped by the tests.
function findBrowser(o = {}) {
  const env = o.env || process.env, platform = o.platform || process.platform, exists = o.exists || fs.existsSync
  const found = candidates(env, platform).find(exists)
  if (found) return found
  if (platform !== 'win32') return null
  const asked = (o.registry || fromRegistry)()
  return asked && exists(asked) ? asked : null
}
// The app's window: one page in a window of its own. profile: a folder for the browser's own files, kept apart
// from the person's everyday browser, so that its extensions and settings cannot change how the page looks.
function windowArgs(url, profile) {
  return ['--app=' + url, '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--window-size=1500,920']
}
// The command line's page: no window, and Chromium's software renderer, so that a picture is the same on every
// computer (the same flags Playwright is given in page.js)
const SOFTWARE = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
function headlessArgs(profile) {
  const root = process.platform === 'linux' && process.getuid && process.getuid() === 0
  return ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--hide-scrollbars',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps',   // it has one page to draw and nobody to call
    ...SOFTWARE, ...(root ? ['--no-sandbox'] : []), 'about:blank']
}
module.exports = { candidates, findBrowser, fromRegistry, windowArgs, headlessArgs, SOFTWARE }
