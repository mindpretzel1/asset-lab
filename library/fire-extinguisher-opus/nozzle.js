// The nozzle: a short brass cone out of the shoulder on the right, tipped up 20 degrees, its root inside the body.
part('fire-extinguisher-opus/nozzle', ({ body }) => lathe({
  profile: [[0, -0.012], [0.013, -0.012], [0.013, 0.008], [0.011, 0.012], [0.008, 0.045], [0.006, 0.050], [0, 0.050]],
  sides: 12,
  bevel: 0.0008,
  colour: colour('#8a7340'),
  material: 'brass',
}).turn({ z: -70 }).move([body.radius - 0.018, body.wall + 0.012, 0]))
