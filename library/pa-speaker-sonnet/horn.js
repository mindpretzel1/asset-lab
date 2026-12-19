// The horn: spun aluminium, a short neck that flares to a mouth 0.38 m across with a rolled rim, and a bullet in the
// throat. Built along +y from its rear and then turned to point along +z. The rim is not quite round.
part('pa-speaker-sonnet/horn', ({ pa: P, finish, seed }) => lathe({
  profile: ([
    [0, 0.0995], [0.073, 0.0995], [0.080, 0.12], [0.083, 0.15], [0.083, 0.2],         // clamp collar and the neck
    [0.095, 0.24], [0.125, 0.29], [0.16, 0.338], [0.188, 0.38],                         // the flare
    [0.193, 0.386], [0.19, 0.392], [0.185, 0.389],                                      // the rolled rim
    [0.157, 0.34], [0.122, 0.288], [0.092, 0.238], [0.077, 0.2], [0.075, 0.16],        // back down the inside
    [0.055, 0.15], [0.03, 0.14], [0, 0.136],                                            // the bullet in the throat
  ]).map(([r, y]) => [y > 0.23 ? r * 0.955 : r, y]),         // the flare is 4.5% narrower than first drawn, to a 0.37 m mouth
  sides: 24, bevel: 0.0008, colour: colour(finish), material: finish === '#a9adae' ? 'aluminium' : 'painted aluminium',
}).warp({ amount: 0.0014, scale: 0.15, seed }).turn({ x: 90 }).move([0, P.axis, P.post - P.pivot]))
