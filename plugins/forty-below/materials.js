// Material names an asset may use, and the game's material code each stands for (the code is the fourth colour
// channel of a vertex; the game's mesh shader decodes it: src/models/CLAUDE.md in the game).
// As the game stands, the codes between 0.05 and 0.9 change nothing on a prop: its shader lets only a mesh with a
// mid-grey painted skin shine as metal, and props have no skin. tests/plugin.test.js proves that this is still so;
// when the game learns to make props shine, that test fails and this note goes.
const MATERIALS = {
  paint:  { code: 0,    note: 'matt paint, wood, cloth, rope, rubber' },
  enamel: { code: 0.15, note: 'vitreous enamel or gloss paint (the hangar mug uses 0.15)' },
  steel:  { code: 0.3,  note: 'worn or tinned steel (the hangar lamp and drum fittings use 0.3)' },
  brass:  { code: 0.4,  note: 'brass and bright fittings (the hangar uses 0.4)' },
  glass:  { code: 0.3,  note: 'lamp glass when unlit: there is no glass in the hangar pass, so it is dark, smooth steel' },
  flame:  { code: 1,    note: 'gives off its own light; the asset says how strongly (light.glow)' },
}
