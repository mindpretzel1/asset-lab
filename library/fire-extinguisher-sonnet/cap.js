// The cap on the neck: brass, with a collar. It stands on the neck's end; the real one screws in.
part('fire-extinguisher-sonnet/cap', ({ ext: E }) => lathe({
  profile: [[0, E.neck], [0.035, E.neck], [0.038, E.neck + 0.004], [0.038, E.neck + 0.017], [0.031, E.neck + 0.022], [0.031, E.height], [0, E.height]],
  sides: 14, bevel: 0.001, colour: colour('#8a6a2c'), material: 'brass',
}))
