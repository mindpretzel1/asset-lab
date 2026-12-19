// A two gallon soda-acid fire extinguisher of the British pattern that stood in RAF hangars, and that Britain
// supplied to the American air forces there (the 1943 photo in its reference): a red steel cylinder on a foot ring, a brass cap with a strike knob that breaks
// the acid bottle inside, a short brass nozzle at the shoulder, and a handle on the side to carry it by.
asset('fire-extinguisher-opus', {
  about: 'two gallon soda-acid fire extinguisher: red steel body, brass cap, strike knob, nozzle',
  status: 'draft',
  settings: {
    paint: { default: 'signal red', options: { 'signal red': '#6a1812', 'faded red': '#7a3326' }, note: 'the red it was painted, new or after years by a hangar door' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life: chips, rust at the foot, a dull brass cap' },
  },
  layout: {
    // the body, in metres: 7 in across, the top of the knob 0.49 m up (reference: source 1, and the note on volume)
    body: { radius: 0.089, wall: 0.400, shoulder: 0.447 },
  },
  assemble: (parts, { seed }) => join(parts.body, parts.cap, parts.nozzle, parts.handle, parts.lug)
    .warp({ amount: 0.0006, scale: 0.15, seed }),
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.6 * wear, size: 0.004 }),            // the foot ring and the shoulder take the knocks
    rust({ amount: 0.15 + 0.5 * wear }),
    streaks({ amount: 0.2 + 0.4 * wear, length: 0.12 }),           // drips from the nozzle and the cap
    rubbed({ at: [[0, 0.495, 0], [-0.118, 0.35, 0]], reach: 0.03, amount: 0.4 + 0.4 * wear }),   // the knob and the handle, handled
    scuffs({ amount: 0.2 + 0.5 * wear }),
    dust({ amount: 0.5 }),
    grime({ amount: 0.35 + 0.35 * wear, floor: 0.06 }),
  ],
})
