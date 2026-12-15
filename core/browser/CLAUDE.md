# core/browser: the page

One HTML file that opens with a double click and needs no server.

- `page.html`: the shell. `build()` in `core/cli/build.js` fills it: the
  game's files, the plugin, the lab's scope, every asset's source and
  reference photos as text, the viewer, then the files below.
- `body.html`: the layout. The game's own canvas is put inside it.
- `ui.css`: the look.
- `app.js`: `LABAPP`, the page's line to the app's server
  (`core/app/server.js`) when it is served by one: running the lab's
  commands, and what the page remembers between visits. Opened as a
  plain file there is no server, and it says so (`on` is false).
- `ui.js`: the controls, as `LABUI`. Tree, turning the model, the row of
  lights and views, and the five tabs: settings, source, reference, checks,
  compare.

The built page is `asset-lab.html` at the root, written by
`node lab.js build`. It is not committed. The command line builds its own
copy under `out/` whenever it renders, and opens it with `?cli=1`, which
turns the controls off.

## How the controls work

Everything seen is one `state` object, the same one the command line uses
(described at the top of `core/viewer/view.js`). A control changes the state
and the picture is drawn again from it. The state is also the text after `#`
in the address, so "Copy link" gives a link to exactly this view.

- The tree is made from the folders of `library/`; nothing is listed by hand.
- The settings tab is made from the asset's named settings, plus the seed.
- The source tab shows the selected part's own file, as it is on disk at
  build time.
- The reference and checks tabs measure the model as it is set now.

## Pitfalls

- The page cannot write files. Status is shown, and changed with
  `node lab.js status`; a picture is saved as a download.
- A new shape takes a second or two (its skin is painted). While a slider is
  dragged the page asks the viewer for a small skin (`quick`), and for the
  full one when the slider is let go.
- A click on the model picks a part; a drag turns it. A drag of less than
  4 points counts as a click.
- The views from the eye and the game-distance view cannot be turned: those
  are the game's cameras. A click still picks.
- "hide" beside a part in the tree leaves it out of the picture; the state's
  `hide` holds the list, and so does the link.
- The quality the window draws at (low, medium, high) is not part of a
  view: it is about the computer, is remembered there, and is never in a
  link. The command line always draws at high.
- Buttons that run the lab's own commands (`ran()` in `ui.js`) exist only
  when the app's server serves the page.

Test: `node lab.js test page` drives the page as a person would.
