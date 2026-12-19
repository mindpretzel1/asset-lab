// The centre cone in the mouth: the inner wall of the fold, standing in the throat with its foot 5 mm down in the
// throat's floor and its tip just inside the mouth. Sound comes out of the ring between it and the bell.
part('pa-speaker-opus/cone', s => s.hornAt(lathe({
  profile: [[0, 0.185], [0.060, 0.185], [0.060, 0.200], [0.050, 0.270], [0.034, 0.340], [0.018, 0.378], [0.006, 0.392], [0, 0.394]],
  sides: 16,
  colour: s.tint(s.paint, s.seed),
  material: 'painted steel',
}), s))
