// A hand fire extinguisher of the kind the British supplied to American air forces in England (a 1943 photograph shows
// them unloaded for the US air forces): a riveted sheet steel cylinder about 16 cm across and half a metre high, a
// domed shoulder, a brass neck and cap, a strap handle on one side and an instruction placard on the other. A
// two gallon soda-acid type, worked by turning it over. Painted red; used for years and kicked about.
const EXT = { radius: 0.0825, body: 0.42, neck: 0.5, height: 0.525, sides: 24 }
asset('fire-extinguisher-sonnet', {
  about: 'two gallon soda-acid hand extinguisher: riveted steel cylinder, domed shoulder, brass cap, strap handle',
  status: 'draft',
  settings: {
    finish: { default: 'red', options: { red: '#7e2a20', 'faded red': '#8d4a3c', 'olive drab': '#4d5338' }, note: 'service red, red faded by years in a hangar, or the olive drab an issue can be repainted in (unconfirmed: see the reference)' },
    dents: { default: 3, min: 0, max: 6, step: 1, note: 'how many knocks in its side' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how hard a life: chips, rust at the seams, grime near the floor' },
  },
  layout: { ext: EXT },
  // body and handle as one piece of steel, dented; the brass cap stays true
  assemble: (parts, { dents, seed }) => join(
    join(parts.body, parts.handle)
      .refine(0.08)
      .dent({ count: dents, depth: 0.006, size: 0.07, seed, from: 0.07, to: 0.38 })      // never the rims or the shoulder: it must still stand
      .warp({ amount: 0.0008, scale: 0.3, seed }),
    parts.cap),
  wear: ({ wear }) => {
    // the rivets of the foot band and of the shoulder band: one on each flat of the 24 sides, at its middle
    const ring = (y, r) => Array.from({ length: EXT.sides }, (_, i) => { const a = (i + 0.5) / EXT.sides * TAU; return [r * Math.cos(Math.PI / EXT.sides) * Math.cos(a), y, r * Math.cos(Math.PI / EXT.sides) * Math.sin(a)] })
    return [
      lettering({ text: 'TO WORK\nINVERT\nAND\nDIRECT JET\nAT BASE\nOF FIRE\nSODA ACID\n2 GALLONS', at: [0, 0.255, EXT.radius - 0.0007], across: [-1, 0, 0], up: [0, 1, 0], height: 0.0042, colour: [0.03, 0.03, 0.03], plate: { colour: [0.5, 0.44, 0.32], margin: 0.005 }, part: 'body' }),
      rivets({ at: [...ring(0.02, 0.088), ...ring(0.405, 0.0855), ...ring(0.435, 0.0775)], radius: 0.0035, part: 'body' }),
      chips({ amount: 0.2 + 0.55 * wear, size: 0.005 }),
      rust({ amount: 0.2 + 0.6 * wear }),
      streaks({ amount: 0.2 + 0.4 * wear, length: 0.12 }),
      scuffs({ amount: 0.3 + 0.5 * wear }),
      polish({ amount: 0.5 * wear, reach: 0.01, part: 'handle' }),         // the hand that lifts it wears the strap bright
      stains({ amount: 0.2 + 0.3 * wear, size: 0.06 }),
      dust({ amount: 0.45 }),
      grime({ amount: 0.3 + 0.4 * wear, floor: 0.1 }),
    ]
  },
})
