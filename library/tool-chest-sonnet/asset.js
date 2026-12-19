// A mechanic's steel tool chest of the kind a flight line's ground crew kept their own tools in: a case with three
// full-width drawers, a hinged lid over a lift-out tray, a key lock at the front of the lid and a folding handle at
// each end. 25 in wide, 14.5 in high and 13 in deep, after a surviving Craftsman chest of the period. Painted drab
// (as the Army's own chests were), knocked about, its pulls and handles worn bright by hands.
const CHEST = { width: 0.635, depth: 0.33, plinth: 0.0205, case: 0.30, top: 0.368, lid: 0.003 }
asset('tool-chest-sonnet', {
  about: 'steel mechanic\'s tool chest: three drawers, hinged lid, key lock, end handles',
  status: 'draft',
  settings: {
    paint: { default: 'olive drab', options: { 'olive drab': '#4a5036', 'machinist red': '#6e2a20', grey: '#5b6064', 'brown wrinkle': '#4f3a2a' }, note: 'the colour it was painted: drab as the Army had its chests, or the red, grey or brown of a commercial one' },
    dents: { default: 3, min: 0, max: 6, step: 1, note: 'how many knocks in its sides and lid' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life: chips, rust, scrapes, grease' },
  },
  layout: { chest: CHEST },
  // the steel shell is one piece, dented and not quite flat; the hardware is not
  assemble: (parts, { dents, seed }) => join(
    join(parts.case, parts.lid, parts.drawers, parts.plinth)
      .refine(0.16)
      .dent({ count: dents, depth: 0.007, size: 0.1, seed, from: 0.05, to: 0.35 })
      .warp({ amount: 0.0012, scale: 0.3, seed }),
    parts.pulls, parts.hardware, parts.spanner, parts.rag),
  wear: ({ wear }) => [
    lettering({ text: 'NO 14', at: [0.2, 0.335, CHEST.depth / 2 + 0.003], across: [-1, 0, 0], up: [0, 1, 0], height: 0.024, colour: [0.34, 0.33, 0.27], part: 'lid' }),
    // a card in a holder on each drawer, in a hand's capitals
    ...['SOCKETS', 'WRENCHES', 'DRILLS'].map((text, i) => lettering({ text, at: [-0.2, 0.0325 + CHEST.plinth + 0.041 + (2 - i) * 0.086 + 0.0, CHEST.depth / 2 + 0.009], across: [-1, 0, 0], up: [0, 1, 0], height: 0.0075, colour: [0.1, 0.09, 0.07], plate: { colour: [0.62, 0.58, 0.46], margin: 0.007 }, part: 'drawers' })),
    rubbed({ at: [0.0, 0.19, 0.3], reach: 0.06, amount: 0.3 + 0.4 * wear }),
    chips({ amount: 0.25 + 0.55 * wear, size: 0.005 }),
    rust({ amount: 0.15 + 0.5 * wear }),
    streaks({ amount: 0.2 + 0.4 * wear, length: 0.12 }),
    scuffs({ amount: 0.3 + 0.5 * wear }),
    polish({ amount: 0.7 * wear, reach: 0.012, part: 'pulls' }),
    polish({ amount: 0.6 * wear, reach: 0.01, part: 'hardware' }),
    oil({ at: [[0.0, 0.2, 0.17], [-0.2, 0.2, 0.17]], reach: 0.05, amount: 0.3 + 0.4 * wear }),      // grease off the hands that open the drawers
    stains({ amount: 0.25 + 0.4 * wear, size: 0.07 }),
    dust({ amount: 0.5 }),
    grime({ amount: 0.3 + 0.4 * wear, floor: 0.1 }),
  ],
})
