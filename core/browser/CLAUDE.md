# core/browser: the page

`page.html` is the shell of the built page. `build()` in `core/cli/build.js`
fills it: the game's files, the plugin, the lab's scope, every asset's source
as text, then the viewer.

The built page is `asset-lab.html` at the root, written by
`node lab.js build`. It is not committed. The command line builds its own
copy under `out/` whenever it renders.
