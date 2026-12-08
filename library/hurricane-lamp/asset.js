// A kerosene hurricane lantern of the Dietz kind, the size of the No. 2 D-Lite: a tank, a burner, a glass globe, and
// two tubes up the sides that feed air back down to the flame. Stamped tinplate, left bare until 1943 and painted
// grey after; it rusts at every seam and soots up at the top.
asset('hurricane-lamp', {
  about: 'kerosene hurricane lantern: tank, globe, two side tubes, wire bail',
  status: 'draft',
  settings: {
    lit: { default: true, note: 'burning: the globe glows and it lights what stands near' },
    finish: { default: 'tin', options: { tin: '#8c8c8c', 'machine grey': '#5f6366' }, note: 'bare tinplate (made before 1943), or the grey paint Dietz used from 1943' },
    bail: { default: 70, min: 0, max: 85, unit: 'degrees', note: 'how far the carrying handle has fallen back: 0 is straight up' },
    wear: { default: 0.5, min: 0, max: 1, note: 'chips, rust and soot' },
  },
  assemble: parts => join(parts.tank, parts.burner, parts.globe, parts.top, parts.tubes, parts.guard, parts.bail),
  // what it gives off when lit, as the hangar's own lamp does: a warm light a little over a metre across
  light: ({ lit }) => lit ? { at: [0, 0.165, 0], colour: [3.4, 1.25, 0.3], reach: 1.25, glow: 5 } : null,
  closeup: { yaw: 30, pitch: 18, zoom: 1.7, rise: 0.45 },
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.6 * wear, size: 0.003 }),
    rust({ amount: 0.3 + 0.6 * wear }),                          // tinplate rusts from every seam and crimp
    streaks({ amount: 0.2 + 0.4 * wear, length: 0.05 }),
    soot({ from: 0.22, to: 0.34, amount: 0.3 + 0.5 * wear }),      // the chimney and cap, above the flame
    dust({ amount: 0.4 }),
    grime({ amount: 0.3 + 0.3 * wear, floor: 0.02 }),
  ],
})
