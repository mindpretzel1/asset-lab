// Triangle budgets by size: the largest dimension of the asset decides its class. First guesses for round 1, not
// yet agreed with the game. For scale: tests/plugin.test.js prints how many triangles the hangar's whole floor
// clutter has now.
const BUDGETS = [
  { name: 'tiny',   under: 0.2,      triangles: 1500, eg: 'a mug, a bottle' },
  { name: 'small',  under: 0.6,      triangles: 3000, eg: 'a lamp, an ammunition box' },
  { name: 'medium', under: 1.5,      triangles: 5000, eg: 'a drum, a chair, a crate' },
  { name: 'large',  under: Infinity, triangles: 12000, eg: 'a trolley, a bench with its tools' },
]

// Hero assets: what the player sees close for the whole of play. Each has a budget of its own, by name:
// triangles for the full version, triangles for the far version, and the size of its painted sheet (points square).
// The game's whole frame in play is the scale to judge them by: tests/plugin.test.js prints its triangle count.
// First figures for round 2, not yet agreed with the game. docs/round-2/INTEGRATION.md says what they cost.
const HERO_BUDGETS = {
  'turret-interior': { triangles: 60000, far: 1500, sheet: 4096 },
  'twin-fifties': { triangles: 40000, far: 800, sheet: 2048 },
  // The bomber is seen at every distance: the hero in the hangar and the cinematics, `mid` for each ship of the
  // formation (ten or more on screen), `far` for one a long way off. docs/round-5 says how they were set.
  b17g: { triangles: 150000, mid: 9000, far: 1500, sheet: 4096 },
}
