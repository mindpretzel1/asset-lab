// An enamelled steel mug with a rolled rim and a strap handle: white with a dark rim, the common enamelware of the
// time, or the plain brown of the British issue mug. Used by the thousand and never washed properly. Enamel does not wear thin, it chips: dark craters down to the iron, with rust round them.
asset('enamel-mug', {
  about: 'enamelled steel mug with a dark rolled rim and a strap handle',
  status: 'draft',
  settings: {
    height: { default: 0.092, min: 0.07, max: 0.12, unit: 'm', note: 'to the rim' },
    diameter: { default: 0.088, min: 0.07, max: 0.11, unit: 'm', note: 'across the body, not counting the handle' },
    body: { default: 'white', options: { white: '#e6e3da', brown: '#4a2f1d' }, note: 'white, or the brown of the British issue mug' },
    rim: { default: 'navy', options: { navy: '#141d3a', black: '#101010', red: '#6d1a14', brown: '#4a2f1d' }, note: 'the colour of the rolled rim' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how chipped' },
  },
  assemble: parts => join(parts.cup, parts.handle),
  wear: ({ wear }) => [
    chips({ amount: 0.05 + 0.5 * wear, size: 0.0035 }),        // the rim, the base and the handle edges chip first
    rust({ amount: 0.1 + 0.4 * wear }),
    grime({ amount: 0.25 + 0.3 * wear, floor: 0.012 }),         // a ring of dirt where it has stood
  ],
})
