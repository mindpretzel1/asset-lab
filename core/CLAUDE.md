# core: the lab itself

Nothing in here knows about a particular game.

- `kit/`: the modelling kit asset files build with.
- `cli/`: the command line's own code (`lab.js` at the root is the entry).
- `load-order.txt`: the files that make up the lab's scope, in order. The
  same list is used in Node and in the built page.
