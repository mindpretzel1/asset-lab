# core/browser: the page

One HTML file that opens with a double click and needs no server. It is for
a person looking at assets and reviewing them: nothing in it edits one.

- `page.html`: the shell. `build()` in `core/cli/build.js` fills it: the
  game's files, the plugin, the lab's scope, every asset's source and
  reference photos as text, the viewer, then the files below.
- `body.html`: the layout. The game's own canvas is put inside it.
- `ui.css`: the look. Every colour in it is a neutral grey, so that nothing
  round the picture tints how the asset's colours are seen; the page test
  fails on any other. The one exception is not in this file: the three
  axis colours of the gizmos, which lie over the picture and go away
  with one key.
- `start.js`: `LABSTART`, the first script of the page. It watches the
  page start and says so plainly when it does not, so that a page the
  game has moved on from is never a black window (see "When it does not
  start" below).
- `app.js`: `LABAPP`, the page's line to the app's server
  (`core/app/server.js`) when it is served by one: running the lab's
  commands, and what the page remembers between visits. Opened as a
  plain file there is no server, and it says so (`on` is false).
- `ui.js`: the frame, as `LABUI`. The bar, the parts, the picture with
  its lights and views, turning the model, the keyboard, the library,
  and the side panel that tabs hang in.
- `panels.js`: the side panel's tabs: Settings, Compare, Info. Each adds
  itself with `addTab()`.
- `review.js`: the Review tab, the "Review" button in the bar, and the
  notes pinned on the model. The questions and the text of a review are
  not here but in `core/review/review.js`, which the page loads first.
- `gizmos.js`: `LABGIZMO`, the two gizmos that lie over the picture: the
  axis ball in its corner, and a handle on the hinge of a selected part
  that a setting moves.

The built page is `asset-lab.html` at the root, written by
`node lab.js build`. It is not committed. The command line builds its own
copy under `out/` whenever it renders, and opens it with `?cli=1`, which
turns the controls off.

## How it is laid out

- **The bar**: Library, the asset's name and status, the quality this
  window draws at, Copy link, More (save a picture, the contact sheet,
  the painted skin, the list of keys), and Review, the page's one main
  action.
- **Parts**, down the left: the asset's own groups (`groups` where it
  declares itself; `layoutFor()` in `core/kit/registry.js` reads them),
  each folding. A small asset is one flat list.
- **The picture**, with one row under it: the lights as buttons, the
  plugin's plain one first, and the views (three-quarter, front, side,
  top; the rest in a list).
- **Over the picture**, top right: the axis ball. Red is the asset's
  right, green is up, blue is its front, each named in the asset's own
  words (`sides` where it declares itself). Beside it, three small
  buttons: nearer, further, and one that slides the view while dragged.
- **The side panel**: Settings is the asset's own panels (`panels`: Look,
  then what poses it), its poses as buttons (`presets`) with the sliders
  folded under "Fine-tune", and how the picture is made. Compare is the
  three ways of comparing. Info is what the asset is, its checks, how it
  measures against the real thing, and its code. Review is one question
  at a time, then the verdict.
- **The library** lies over the whole window: a card for each asset with
  a small picture and its status.

## How the controls work

Everything seen of the asset is one `state` object, the same one the command
line uses (described at the top of `core/viewer/view.js`). A control changes
the state and the picture is drawn again from it. The state is also the text
after `#` in the address, so "Copy link" gives a link to exactly this view,
and `node lab.js render` given that link draws the same.

What is shown but is not part of a view is kept in `ui` in `ui.js` and is in
no link: the older version laid over the left of the picture (`split`), a
photo or drawing beside the model (`beside`), which groups and sections are
open.

- An asset opens whole, under the plain light, filling the picture
  (`fit` in the state). With no link in the address the page opens where
  it was left (`LABAPP` remembers the link); the first time, on the first
  asset.
- A click on the model selects the part under it; a part made of several
  pieces (both flaps) is selected whole. Selecting never moves the
  camera (`camFor()` in the viewer): "Zoom to it" does.
- Comparing with the older version draws it first, keeps it as a picture
  laid over the left of the newer, and a line between them is dragged.
  Both are drawn by one camera.
- A drawing of the real thing poses the model as the drawing has it and
  stands the camera where it was drawn from (`angleOf()` in `panels.js`).
  A photo cannot say where it was taken from: the model is turned by
  hand, and the angle is remembered with the photo.
- "As the game shows it" is the game's own camera (`game` in the state);
  for an asset with an eye it is the view from that eye.
- A click on an end of the axis ball looks at the asset from that side,
  from as far off as before; a click on the end that already faces you
  goes round to the opposite side. A drag on the ball turns the camera
  as a drag on the picture does.
- A selected part that a setting turns (a flap, the gear, a turret) has
  a coloured arc on its real hinge, as long as the setting's travel,
  with a handle where the part stands (`hinges()` in the viewer). A drag
  on the handle changes that setting, in the slider's own steps and
  within its limits; the slider follows. While it is dragged the picture
  is the live stand-in; on release it is painted, as for a slider. So a
  handle can do nothing a link or the command line cannot say.
- `X` hides both gizmos and shows them again; the window remembers it.
  Neither is ever in a link or in a picture from the command line.
- A hand may turn the camera to straight above, and to straight below
  under a light with no floor (`tilt()` in `ui.js`). Under a hangar light
  it stops 15 degrees under level, and a camera already lower comes up
  when the light changes.
- Every key is named in the tooltip of the control it stands for, and
  `?` lists them all. Keys are ignored while typing.
- A link pasted into the window (Ctrl+V, not into a text box) opens its
  view: the app's own window has no address bar. Any text with a link in
  it will do, a line of a review included.

## When it does not start

The app fetches the newest game every time it starts, and the game moves
on without the lab. A file of the game's that throws as it loads takes
every script after it down with it.

- The page has started when its first picture is drawn (`ui.js` tells
  `LABSTART`). With `?cli=1` there is no picture to wait for: it has
  started when every script has run and the viewer is there.
- An error before that is a failed start. The first one is the cause;
  the rest follow from it. The message lies over the whole window: what
  failed, in which file and on which line, the two versions, and one
  main action. `build()` leaves a table of the line each file begins on
  (`fileLines()`), so the file named is the game's or the lab's own, not
  a line of the built page.
- Served by the app, the same words go into its log, the message says
  where the log is, and it offers the last version that worked
  (`core/app/server.js` keeps the last page that started). That version
  opens with a line under the bar saying which it is (`note` of `LABAPP`,
  which also carries "could not get the latest version").
- A first picture that cannot be drawn is a failed start too. A picture
  that fails later is a line under the picture, as before.
- After the start, an error nobody caught changes nothing in the window
  and is a line in the app's log.

## Reviewing

- A review is eight questions, each scored 1 to 5 with room for a
  comment, or skipped where it does not fit the asset. One question is
  shown at a time, with what it needs at hand (the views, the asset's
  poses, the lights in turn). The last step is the verdict.
- "Add a note on the model" (`N`) takes the next click on the model and
  pins a numbered note there. The note keeps the spot (in the asset's
  own metres), the part, and a link to the whole view as it was at that
  click, with the spot in it (`pin` in the state). Pins are drawn over
  the picture after every draw and so follow the model; one whose spot
  is behind something is drawn faint (`covered()` in the viewer, which
  is slow, so it waits until the model rests).
- Approve and Reject go into the review and nowhere else. The asset's
  status is still the repo's; the bar says "Your review: approved"
  beside it until the two agree.
- "Copy review for Fable" puts `text()` of `core/review/review.js` on
  the clipboard and keeps it as a dated file: in the person's reviews
  folder through the app's server, or as a download when the page is a
  plain file.
- A review is kept as it is typed: a file in the data folder through
  the server, the browser's storage without one. It also keeps a mark of
  the asset's source (`stamp`), and the tab says when the asset has
  changed under it.

## Pitfalls

- The page cannot write files. Status is shown, and changed with
  `node lab.js status`; a picture is saved as a download.
- Painting a skin takes seconds, and the window never waits for it
  (`paintAside()` in `ui.js`; the how is in `core/viewer/CLAUDE.md`). A
  change is drawn at once as a stand-in: parts that only moved are moved
  as painted. The skin is painted on the other cores and the picture is
  drawn again when it arrives; "Painting" shows quietly in a corner
  meanwhile, and the view can be turned. While a slider is dragged
  nothing is painted, except a small skin when paint is all that changes
  (wear). `ready()` is true only when the painted picture is on screen.
- Everything the page asks of the viewer for the current view goes
  through `live()`, the state with `live: true`. A call with the plain
  state would paint on the page's own thread and stop the window.
- Where workers cannot be started the page paints as it used to, with
  "Working" over the picture.
- A click on the model picks a part; a drag turns it. A drag of less than
  4 points counts as a click.
- The views from the eye and the game's own view cannot be turned: those
  are the game's cameras. A click still picks. The axis ball is not
  shown in them.
- A handle follows the pointer to the nearest value of its setting as
  the camera sees the arc, but only a fifth of the travel either way
  from where it is (`take()` in `gizmos.js`): an arc seen edge on lies
  over itself in the picture, and the handle must not jump across.
- A hinge handle is drawn where the asset's move says the hinge is. If a
  handle floats beside its part, the asset's `moves` are wrong for that
  pose, and the game's would be too.
- "Hide" beside a part leaves it out of the picture; the state's
  `hide` holds the list, and so does the link.
- The library's small pictures are drawn in the model's own canvas, one
  at a time, and kept in the browser's storage until the asset's source
  changes. The model is drawn again when the library closes.
- The quality the window draws at (low, medium, high) is not part of a
  view: it is about the computer, is remembered there, and is never in a
  link. It is how many points of picture are drawn to a point of the
  screen (`points()` in `ui.js`); the host says what each level asks
  for, and each button's tooltip says it. A picture that is saved, a
  contact sheet and a comparison are drawn as the command line draws,
  whatever the window is set to (`kept()` in the viewer).
- Close up, the painted skin is the limit, not the quality: one point of
  a large asset's sheet covers a centimetre or two, and no level draws
  finer than the sheet. The levels show most on the whole asset: thin
  lines, lettering, edges.
- Buttons that run the lab's own commands (`ran()` in `ui.js`) exist only
  when the app's server serves the page.
- The tabs add themselves when their script runs, so the first picture
  waits until every script of the page has run.
- A section of the panel that is costly to fill (the code, the table of
  measurements) is filled when it is first opened (`sec()` given a
  function).

Test: `node lab.js test page` drives the page as a person would.
