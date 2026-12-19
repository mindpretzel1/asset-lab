// The driver unit bolted to the back: a cast pot with the magnet and the diaphragm in it, its front 5 mm into the
// back plate, and the gland the cable leaves by. Black, as the makers finished them.
part('pa-speaker-opus/driver', s => s.hornAt(join(
  lathe({ profile: [[0, -0.018], [0.052, -0.018], [0.060, -0.012], [0.064, 0.030], [0.074, 0.040], [0.074, 0.105], [0, 0.105]], sides: 16, colour: colour('#1e1e1d'), material: 'painted steel' }),
  lathe({ profile: [[0, -0.040], [0.010, -0.040], [0.012, -0.034], [0.012, -0.012], [0, -0.012]], sides: 8, bevel: 0.001, colour: colour('#2a2a28'), material: 'painted steel' }),
), s))
