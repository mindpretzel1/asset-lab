// The body: one turned profile, [radius, height] from the middle of the bottom up the outside to the middle of the top.
part('oil-drum/body', ({ paint }) => lathe({
  profile: [
    [0, 0.016],                                   // the bottom head sits up inside the rim
    [0.270, 0.016],
    [0.276, 0],                                   // bottom chime: the rolled rim it stands on
    [0.292, 0],                                   // 23 in across the rim
    [0.292, 0.013],
    [0.286, 0.022],
    [0.286, 0.270],
    [0.2985, 0.292],                              // lower rolling hoop: 23.5 in across
    [0.286, 0.314],
    [0.286, 0.562],
    [0.2985, 0.584],                              // upper rolling hoop
    [0.286, 0.606],
    [0.286, 0.854],
    [0.292, 0.863],                               // top chime
    [0.292, 0.876],                               // 34.5 in high
    [0.276, 0.876],
    [0.270, 0.858],                               // the top head, set down inside the rim
    [0, 0.858],
  ],
  sides: 28,
  bevel: 0.003,
  colour: colour(paint),
  material: 'painted steel',
}))
