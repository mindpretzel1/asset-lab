# Round 6: the lab as an app, redesigned for reviewing

15 December 2026. The asset lab is now a program that opens from an icon
on a Windows PC, its page is redesigned for a person who looks at assets
and judges them, and it has a review mode. It views and reviews only:
nothing in it edits an asset, and nothing on the PC commits or pushes.
The game's repo and the B-17 itself were not changed.

## What changed

Three pieces of work, each its own pull request:

1. **The app on a PC** ([asset-lab#29](https://github.com/mindpretzel1/asset-lab/pull/29)).
   One setup file puts both repos side by side and makes an "Asset Lab"
   icon on the desktop and in the Start menu. A double click fetches the
   latest version of both (when online), builds the page, starts a small
   server on the PC itself and opens the page in a window of its own,
   with a loading screen while it builds. Closing the window stops the
   server. Buttons in the app run the lab's own commands (the contact
   sheet, the checks, the comparison) and show what they made. A Quality
   switch (Low, Medium, High) is at the top; it starts at Medium.
2. **The redesign** ([asset-lab#30](https://github.com/mindpretzel1/asset-lab/pull/30)).
   The page opens on the asset, large and under a plain studio light,
   and reopens where it was left. The interface is neutral grey so that
   it does not tint the asset's colours. A library shows a small picture
   and the status of each asset. Parts are in a few plain groups, and a
   click on the model selects a part. Lights and views are one-click
   buttons. Settings are grouped into Look, Pose and Guns, with poses as
   buttons and the sliders folded away. Comparing has three ways: a line
   dragged between the previous version and this one, a photo or drawing
   beside the model at the same angle, and the game's own view. Every
   key is named in its control's tooltip; `?` lists them.
3. **Review mode** ([asset-lab#31](https://github.com/mindpretzel1/asset-lab/pull/31)).
   "Review" goes through eight questions one at a time, each scored 1 to
   5 with room for a comment, or skipped. "Add a note on the model" pins
   a numbered note on the spot that is clicked and keeps the exact view
   as a link. Approve and Reject go into the review. "Copy review for
   Fable" copies the whole review as one block of plain text and saves
   the same text as a dated file.

The command line still does everything it did, and the two share one
link format. One key was added to it (`pin`, the spot a note points at),
and one command: `node lab.js view "<link>"` draws exactly the view a
link names, with a ring on the pinned spot. That is how a session sees
what you saw.

## Before and after

How it opens, at the two screen sizes it has to work at.

![Before and after at 1366 by 768](before-after-1366.jpg)

![Before and after at 1920 by 1080](before-after-1920.jpg)

Before: the aircraft small and dark under the rafters, thirty internal
part names down the left, settings with their long notes always open,
gold highlights round the picture. After: the aircraft large under a
plain light, four groups of parts, short labels, one bright button.

The review, in three steps:

![The review: a question, a pinned note, the verdict](review.jpg)

And the rest of the page:

![The library, a selected part, and two ways of comparing](tour.jpg)

![Review mode at 1920 by 1080](review-1920.jpg)

These pictures were taken in a plain browser, so the line under "Copy
review for Fable" says the file went to the downloads folder. In the app
it says your reviews folder. The third review picture is under the
Hangar lamp because the walk-through had just tried each light.

## Setting it up, in plain words

The full guide is `docs/SETUP.md`. In short:

1. Install Git for Windows and Node (the LTS version) from their own
   sites, pressing Next on every screen.
2. Download `windows/setup.cmd` from the asset-lab repo on GitHub and
   double-click it. If Windows says "Windows protected your PC", press
   "More info", then "Run anyway".
3. A browser window asks you to sign in to GitHub once, because the
   game's repo is private.
4. When the black window says "All set", there is an Asset Lab icon on
   the desktop and in the Start menu. Double-click it.

Everything lives in one folder, `Asset Lab`, in your user folder: the
two repos, and `asset-lab-data`, which is yours (your reviews, and a
short log of what the app did).

## The checklist for you

None of this could be run on Windows from here, so these are the steps
to try. If one fails, send what the last column asks for. (The copy
that is kept up to date is in `docs/SETUP.md`.)

| # | Do this | What should happen | If not, send |
| --- | --- | --- | --- |
| 1 | Run `setup.cmd` | It ends with "All set" | a photo of the black window |
| 2 | Look at the desktop and the Start menu | An "Asset Lab" icon (a pale cube) in both | which one is missing |
| 3 | Double-click the icon | Within a few seconds a window named Asset Lab opens with no address bar, shows "Getting the latest version", then the asset | `app.log`. If it opened as a normal browser tab instead, say so |
| 4 | Drag the model round; roll the mouse wheel | It turns and zooms without stutter | which Quality you were on |
| 5 | Try Quality: Low, Medium, High | The picture changes a little each time; one of them is smooth | which are smooth and which are not |
| 6 | Open the Compare tab and press "Make the contact sheet" | After a minute or so a sheet of twelve pictures appears | the text that appeared instead |
| 7 | Press Review, score the first question, press "Add a note on the model", click the aircraft and type a few words | A numbered pin stays on the spot and follows it as you turn the model | what happened instead |
| 8 | Go to Verdict, press Approve or Reject, then "Copy review for Fable", and paste into Notepad | The whole review appears as text, and a line says it was saved in your reviews folder | whether nothing pasted, or the line said the file could not be saved |
| 9 | Press More, then "Open the reviews folder" | A folder opens with one `.txt` file named after the asset and today's date | what opened instead, if anything |
| 10 | Close the window, wait 15 seconds, double-click the icon again | It opens where you left it; Review now reads "Continue review", and your scores are still there | `app.log` |
| 11 | Turn Wi-Fi off, open it, turn Wi-Fi on again | It opens the version you already had | `app.log` |

`app.log` is in `Asset Lab\asset-lab-data` in your user folder. It is a
short text file; drag it into the chat.

## What was tested here, and what could not be

Tested on Linux, in headless Chromium, on every commit before it was
merged (`node lab.js test`; the counts are for the last one):

- the server: what it serves and refuses, the commands it will run,
  reviews and the last place as files, stopping when its window closes;
- the launcher: finding Edge, the shortcut command, the icon, fetching
  the latest version (fast-forward only, and carrying on offline),
  against git repos of its own;
- the real launcher with the real page: quality, commands from buttons,
  a review kept and handed over as files, closing the window;
- the page driven as a person would at 1366 by 768 and 1920 by 1080:
  124 checks, review mode among them;
- the review's text, line by line, and a damaged review file read back;
- rendering without Playwright, through a plain browser, as the PC does.

The last full run, on the commit that was merged: docs 1, kit 162,
checks 118, review 38, plugin 64, bake 43, render 72, assets 217,
page 124, app 78. All passed.

Not tested, because it needs Windows: `setup.cmd` and `asset-lab.cmd`
themselves, making the shortcuts, the GitHub sign-in window, Edge's app
window and its closing, paths with spaces on a real disk, and how smooth
each Quality is on Intel Arc. The checklist above covers each.

## Known limits

- **Windows is untried.** The code avoids the known traps (`.cmd` files
  that call Node rather than PowerShell scripts, quoted paths, Edge
  found by its install folders rather than by PATH), but only your PC
  can show it.
- **The first start is slow.** Setup clones two repos, and the first
  open of the B-17 paints her skin, which took several seconds here
  and may take longer on a laptop.
- **The library's pictures are drawn one at a time** the first time it
  is opened, then kept until an asset changes.
- **Under the two hangar lights the whole B-17 does not fit** from the
  side or from above: the camera stays inside the hangar and under the
  rafters. The page says so and points to the Studio light. From the
  door end a roof brace crosses the picture; it is the game's own
  ironwork.
- **A note is pinned to a spot in space.** If the pose changes (gear
  up), a pin on the gear stays where the gear was. "See it as pinned"
  puts the pose back.
- **A verdict is not recorded until a session is given the review.**
  Until then the asset still says Draft, with "Your review: approved"
  beside it.
- **Reviews stay on the PC they were made on.** The text you copy is
  the hand-over; nothing syncs.
- **Quality changes the window only.** Saved pictures and the command
  line are always at High.
- **"Open a copied link" in the menu may ask Edge for permission** to
  read the clipboard. Ctrl+V in the window does the same and asks
  nothing.
- **A photo cannot say where it was taken from.** The model is turned
  by hand to match it and the angle is remembered; a drawing sets the
  angle itself.
- **The turret interior's parts are still one flat list** of 26: that
  asset is parked, so its file was left alone.
- **The review tools named in the brief** (Sketchfab, Blender's asset
  browser, Unity Look Dev, Frame.io, Figma) could not be opened from
  this session's network. The design draws on them from memory:
  Sketchfab's open-on-the-model and numbered annotations, Frame.io's
  and Figma's pins with a comment beside them, Look Dev's side-by-side
  with a line to drag, the asset browser's grid of small pictures.

## Decisions

Logged in `docs/DECISIONS.md` under 15 December 2026: "The lab is an app
on a PC", "The page is redesigned for a person who reviews", and "Review
mode".
