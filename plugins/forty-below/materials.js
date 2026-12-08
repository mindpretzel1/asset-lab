// The game's material code for each of the kit's materials (core/kit/materials.js has their looks). The code is the
// fourth colour channel of a vertex: how readily the surface shines, 0 never, 0.5 like bare metal, above 0.9 self-lit.
//
// How the game's mesh shader uses it (src/shaders/mesh.js in the game), and what follows for the lab:
//   - it shines only where the painted sheet is neutral grey, neither very dark nor very light. Colour, black and
//     white are taken for paint, rubber or dirt and stay matt. So the code says how much a grey point may shine.
//   - a mesh with no sheet of its own gets a white one, and white never shines: on the hangar's own props, which
//     have no sheet, these codes change nothing. The lab's assets carry a painted sheet, so theirs do.
// tests/plugin.test.js proves both, so this note fails loudly if the game changes.
const MATERIALS = {
  paint:           { code: 0 },
  wood:            { code: 0 },
  'painted wood':  { code: 0 },
  cloth:           { code: 0 },
  rubber:          { code: 0 },
  brass:           { code: 0.4 },
  enamel:          { code: 0.12 },
  'painted steel': { code: 0.5 },
  'painted aluminium': { code: 0.5 },
  aluminium:       { code: 0.5 },
  parkerized:      { code: 0.3 },
  steel:           { code: 0.5 },
  glass:           { code: 0.5 },
  flame:           { code: 1 },
}
