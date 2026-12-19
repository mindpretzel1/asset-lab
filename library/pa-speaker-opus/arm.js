// The arm: a length of square tube out from the wall plate to the swivel, and the swivel itself, a short round
// post the yoke's foot turns on. The tube's root ends inside the plate.
part('pa-speaker-opus/arm', ({ mount, paint, tint, seed }) => join(
  box({ size: [0.032, 0.032, mount.reach + 0.012], at: [0, 0, (mount.reach + 0.012) / 2 + 0.004], bevel: 0.002, colour: tint(paint, seed), material: 'painted steel' }),
  lathe({ profile: [[0, 0.012], [0.020, 0.012], [0.020, mount.swivel - 0.006], [0.016, mount.swivel], [0, mount.swivel]], sides: 12, bevel: 0.001, at: [0, 0, mount.reach], colour: tint(paint, seed), material: 'painted steel' }),
))
