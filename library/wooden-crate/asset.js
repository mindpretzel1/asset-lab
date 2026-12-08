// A nailed pine supply crate, the size of the US M1917 small-arms ammunition box: boards, a cleat down each side of
// both ends, a rope handle at each end. Used and re-used: knocked corners, dirty hands, a floor's worth of grime.
// It is a general crate, not a copy of that box (see the deviations in its reference).
asset('wooden-crate', {
  about: 'nailed pine supply crate with end cleats and rope handles',
  status: 'draft',
  settings: {
    length: { default: 0.468, min: 0.35, max: 0.9, unit: 'm', note: 'outside, over the cleats' },
    width: { default: 0.24, min: 0.18, max: 0.5, unit: 'm', note: 'outside' },
    height: { default: 0.376, min: 0.15, max: 0.5, unit: 'm', note: 'outside, lid on' },
    wood: { default: 'pine', options: { pine: '#a39274', 'old grey pine': '#857b68', 'brown stain': '#5a4230', 'olive drab paint': '#4d5238' }, note: 'bare pine, weathered, stained brown (ammunition boxes until about 1943), or painted over' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how much handling: bruised edges, dirt' },
  },
  // boards that are no longer quite flat or square to each other
  assemble: (parts, { seed }) => join(parts.boards, parts.cleats, parts.handles, parts.nails).warp({ amount: 0.0012, scale: 0.25, seed }),
  wear: ({ wear }) => [
    chips({ amount: 0.2 + 0.5 * wear, size: 0.006 }),           // bruised corners show paler wood
    polish({ amount: 0.3 + 0.5 * wear, reach: 0.025 }),         // edges rubbed smooth by hands and ropes
    rust({ amount: 0.6, part: 'nails' }),
    stains({ amount: 0.3 + 0.6 * wear, size: 0.09 }),           // oil, rain and whatever stood on it
    dust({ amount: 0.55 }),
    grime({ amount: 0.4 + 0.4 * wear, floor: 0.07 }),
  ],
})
