// A wooden folding chair, the kind stacked by the hundred in briefing rooms and mess halls. Each side is two bars
// that cross on a bolt: the long one runs from the front foot to the top of the back, the short one from the back
// foot to the front of the seat. Varnished hardwood, the varnish worn through wherever hands and backs have been.
asset('folding-chair', {
  about: 'wooden folding chair with a slatted seat and a two-slat back, standing open',
  status: 'draft',
  settings: {
    seat: { default: 0.45, min: 0.4, max: 0.5, unit: 'm', note: 'height of the seat above the floor' },
    width: { default: 0.48, min: 0.38, max: 0.52, unit: 'm', note: 'outside, across the legs' },
    back: { default: 0.89, min: 0.76, max: 0.94, unit: 'm', note: 'height of the top of the back' },
    finish: { default: 'varnish', options: { varnish: '#6a4a2c', 'black paint': '#1f1e1c' }, note: 'varnished, or the black paint of the one Army Air Forces chair found' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how much it has been sat in, stacked and dragged' },
  },
  assemble: (parts, { seed }) => join(parts.frame, parts.seat, parts.back, parts.bolts).warp({ amount: 0.0015, scale: 0.4, seed }),
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.5 * wear, size: 0.005 }),
    polish({ amount: 0.4 + 0.5 * wear, reach: 0.03 }),          // seat edges, the top of the back, where it is carried
    scuffs({ amount: 0.2 + 0.5 * wear }),
    rust({ amount: 0.5, part: 'bolts' }),
    dust({ amount: 0.35 }),
    grime({ amount: 0.3 + 0.3 * wear, floor: 0.06 }),
  ],
})
