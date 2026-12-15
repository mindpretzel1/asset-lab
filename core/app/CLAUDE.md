# core/app: the lab as an app on a person's own computer

`node lab.js app` is what the desktop shortcut runs. Plain Node, no
packages. `docs/SETUP.md` is the guide for the person; `windows/` holds the
two files Windows runs.

- `launch.js`: the command. It starts the server as a background process
  of its own (or finds the one already running), waits until it answers,
  opens the window and goes. `--serve` is the server itself, in the
  terminal. `--setup` hands over to `setup.js`.
- `server.js`: `startServer()`. Serves the built page to the window, runs
  the lab's own commands for its buttons, keeps reviews and where the
  person left off as files, and stops when the window is closed. `pull()`
  is the one thing that changes a checkout: a fast-forward of main.
- `loading.html`: the first screen, shown while the server fetches the
  latest version and builds the page. It asks the server for its status
  twice a second.
- `setup.js`: `setup()` fetches the game's checkout beside the lab (the
  address is the plugin's), draws the icon into the data folder and makes
  the desktop and Start menu shortcuts (`makeShortcuts()`).
- `icon.js`: the icon, drawn by code as a PNG and an ICO. No picture file
  is committed.

## What the server will and will not do

- It listens on 127.0.0.1 only. A request must name that address
  (`Host`), must not come from another site's page (`Origin`), and for
  anything but the page, its icon, the status and a picture under `out/`
  must carry the token the page was served with.
- A button can run only the commands in `COMMANDS` in `server.js`
  (contact sheet, checks, compare, overlay). Each argument is checked: an
  asset must be a folder of `library/`, a link must look like one. They
  are run by Node on `lab.js` with an argument list, never through a
  shell. One runs at a time.
- It writes under the data folder and, through the commands, under
  `out/`. Nothing else. `node lab.js status` is not offered: a review's
  verdict goes into the review, and a session applies it.
- It never commits and never pushes.

## The data folder

A folder named asset-lab-data beside the two checkouts, in neither (the
environment variable ASSET_LAB_DATA names another). The server refuses a
data folder inside a checkout. In it: the reviews folder (a draft for each
asset, and each finished review as a dated text file), place.json (where
the person left off), app.log, the icon, and the browser's own profile.

## How it starts and stops

1. The launcher looks for the lab's server on port 4517 (`PORT`), then the
   nine after it. Found: it only opens another window.
2. Otherwise it starts `node lab.js app --serve` detached, with no window
   of its own, and opens the browser window as soon as the server answers.
   The window shows the loading screen.
3. The server fast-forwards both checkouts (30 s each at most; a checkout
   that is not on main is left as it is), builds the page, and the loading
   screen reloads into it. Offline, or if the newest version does not
   build, it serves the last build that worked and says so.
4. If the pull changed the lab itself, the server starts a fresh copy of
   itself on the same port with the same token and stops; the waiting
   window does not notice.
5. Each window holds one connection open. Ten seconds after
   the last one goes, the server stops. A server no window ever opens on
   stops after five minutes.

## Pitfalls

- The window is Edge in app mode with a profile of its own in the data
  folder, so the person's extensions and settings cannot change how the
  page looks. Edge is found where Windows installs it, then in the
  registry (`findBrowser()` in `core/cli/browser.js`); it is never on
  the PATH.
- The port is the same every time on purpose: the browser keeps what a
  page stores by its address.
- PowerShell is asked for one command, never a script file: many PCs
  forbid script files. The command has no double quotes and takes its
  paths from the environment, so a space in a path cannot break it.
- The shortcut runs the `.cmd` through cmd.exe, minimised. A shortcut
  straight to a `.cmd` cannot be pinned.
- The server's log is the thing to ask for when something fails on a
  person's computer: every start, update, build, command and stop is a
  line in app.log.

Test: `node lab.js test app`. It starts the real launcher, opens the page
from the server, runs commands from its buttons and closes the window; a
Chromium with no window stands in for Edge. What only Windows can show is
the checklist in `docs/SETUP.md`.
