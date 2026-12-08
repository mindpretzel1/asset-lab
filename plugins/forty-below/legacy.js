// The hangar's current props, straight from the game's src/hangar/dressing.js, read-only: for comparing with the
// library's rebuilt ones under the same light. `like` names the library asset each is compared with; `call` is the
// call the hangar's own buildClutter or buildSigns makes.
LAB_HOST.legacy.push(
  { id: 'hangar-mug', like: 'enamel-mug', fn: () => propMug, call: 'propMug(HGC.white)', build: () => propMug(HGC.white) },
  { id: 'hangar-drum', like: 'oil-drum', fn: () => propDrum, call: 'propDrum(HGC.od, 0, 3)', build: () => propDrum(HGC.od, 0, 3) },
  { id: 'hangar-crate', like: 'wooden-crate', fn: () => propCrate, call: "propCrate(.62, .46, .42, HGK.crate, 0)", build: () => propCrate(.62, .46, .42, HGK.crate, 0) },
  { id: 'hangar-lamp', like: 'hurricane-lamp', fn: () => propLamp, call: 'propLamp()', build: () => propLamp(), glow: 5 },
  // not like for like: the hangar has a plain wooden chair, not a folding one
  { id: 'hangar-chair', like: 'folding-chair', fn: () => propChair, call: 'propChair(0)', build: () => propChair(0) },
)
