// Triangle budgets by size: the largest dimension of the asset decides its class. First guesses for round 1, not
// yet agreed with the game. For scale: tests/plugin.test.js prints how many triangles the hangar's whole floor
// clutter has now.
const BUDGETS = [
  { name: 'tiny',   under: 0.2,      triangles: 1500, eg: 'a mug, a bottle' },
  { name: 'small',  under: 0.6,      triangles: 3000, eg: 'a lamp, an ammunition box' },
  { name: 'medium', under: 1.5,      triangles: 5000, eg: 'a drum, a chair, a crate' },
  { name: 'large',  under: Infinity, triangles: 12000, eg: 'a trolley, a bench with its tools' },
]
