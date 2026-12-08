// Seam, run before rendering/scene-pass.js. The game's last line there builds every aircraft and paints its skin
// (most of its start-up time, about 160 MB of textures). The lab draws props, so no aircraft is built: the hangar
// stands empty of her, though her shadow still falls (it is a formula in the hangar shader, not her mesh).
function buildModels() {}
const MODELS = { b17own: {}, b17far: [{}, {}], ball: {}, guns: null }
// the simulation's state: the last pass asks it whether there are bullet strikes in the turret glass to draw
const G = { state: 'title' }
