// The game's material code for each of the kit's materials (core/kit/materials.js has their looks). The code is the
// fourth colour channel of a vertex: how readily the surface shines, 0 never, 0.5 like bare metal, above 0.9 self-lit.
//
// How the game's mesh shader uses it (src/shaders/mesh.js in the game), at the high effects level the lab draws at:
//   - a mesh with a surface sheet (every lab asset with a skin, see pack.js) is not asked for its code: how rough
//     a point is and how much of it is metal come from that sheet, point by point. Only "above 0.9 is self-lit"
//     is still read from the code.
//   - a mesh with no sheet at all (the hangar's own props, an asset with skin: false) is what its code says:
//     0.5 on a brass colour is brass.
// At the game's low level (its renderer before round 15) there is no surface sheet, and a point shines only where
// the painted sheet is neutral grey, as much as the code says. That is why bare metal is still painted grey.
// tests/plugin.test.js proves the first two, so this note fails loudly if the game changes.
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
