// A 55 US gallon steel drum, the kind fuel and oil reached an airfield in. A "tight head" drum: the top does not
// come off, it has two bungs, and two hoops are rolled into the wall so that one man can roll it.
asset('oil-drum', {
  about: '55 US gallon steel drum: tight head, two bungs, two rolling hoops',
  status: 'draft',
  settings: {
    paint: { default: 'olive drab', options: { 'olive drab': '#4a5135', 'oxide red': '#6e2f22', black: '#1d1d1b', grey: '#5e6468' }, note: 'the colour it was painted' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life it has had: chips, rust, streaks' },
    dents: { default: 3, min: 0, max: 8, step: 1, note: 'how many knocks in its side' },
  },
  // the body and bungs as one piece of steel: knocked about, and not quite round
  assemble: (parts, { dents, seed }) => join(parts.body, parts.bungs)
    .refine(0.09)
    .dent({ count: dents, depth: 0.022, size: 0.2, seed, from: 0.07, to: 0.8 })    // never the rims: it must still stand
    .warp({ amount: 0.0015, scale: 0.35, seed }),
  wear: ({ wear }) => [
    chips({ amount: 0.25 + 0.6 * wear, size: 0.005 }),          // rims and hoops take the knocks
    rust({ amount: 0.2 + 0.7 * wear }),
    streaks({ amount: 0.3 + 0.6 * wear, length: 0.24 }),        // rain and spilt oil run down from the hoops
    scuffs({ amount: 0.3 + 0.6 * wear }),                       // dragged and rolled across concrete
    polish({ amount: 0.6 * wear, reach: 0.012 }),               // the hoops it is rolled on wear bright
    dust({ amount: 0.5 }),
    grime({ amount: 0.35 + 0.35 * wear, floor: 0.12 }),
  ],
})
