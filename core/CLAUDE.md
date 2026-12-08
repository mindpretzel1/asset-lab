# core: the lab itself

Nothing in here knows about a particular game. The one exception is one line
in `cli/files.js` that says where the game plugin is.

- `kit/`: the modelling kit asset files build with.
- `scale/`: the scale figure and the table of everyday sizes.
- `checks/`: the automated checks.
- `viewer/`: turns a view into a picture; runs in the page.
- `browser/`: the page's shell.
- `cli/`: the command line's own code (`lab.js` at the root is the entry).
- `load-order.txt`: the files that make up the lab's scope, in order. The
  same list is used in Node and in the built page.
