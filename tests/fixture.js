// A small asset for the picture tests: a dented block with a handle. It is given to the page by the tests and is
// not in the library. `finish` paints the block with any of the plugin's materials. `fixture-plain` ignores its
// seed, `fixture-black` and `fixture-white` are the wrong brightness: for testing the checks that look at pictures.
module.exports = `
asset('fixture', {
  about: 'a block with a handle, for the tests',
  status: 'draft',
  skin: 256,
  wear: ({ wear }) => [chips({ amount: wear }), rust({ amount: wear }), dust({ amount: wear }), grime({ amount: wear })],
  settings: {
    wear: { default: 0.5, min: 0, max: 1, note: 'how worn' },
    height: { default: 0.3, min: 0.1, max: 0.6, unit: 'm', note: 'how tall the block is' },
    tone: { default: 'wood', options: { wood: '#6f5a3c', black: '#020202', white: '#ffffff' }, note: 'the colour of the block' },
    finish: { default: 'paint', options: { paint: 'paint', wood: 'wood', enamel: 'enamel', steel: 'steel', 'painted steel': 'painted steel', flame: 'flame' }, note: 'the material of the block' },
  },
})
part('fixture/block', ({ height, tone, finish, seed }) => {
  const body = box({ size: [0.4, height, 0.3], bevel: 0.01, colour: colour(tone), material: finish })
  return body.refine(0.06).dent({ count: 5, depth: 0.03, size: 0.12, seed }).marks({ count: 12, size: 0.02, on: 'edges', seed })
})
part('fixture/handle', ({ height }) => rod({ path: [[-0.1, height, 0], [-0.1, height + 0.08, 0], [0.1, height + 0.08, 0], [0.1, height, 0]], bends: 2, radius: 0.008, colour: colour('#b9a98a') }))
for (const [id, tone] of [['fixture-plain', '#6f5a3c'], ['fixture-black', '#020202'], ['fixture-white', '#ffffff']]) {
  asset(id, { about: 'a plain block', status: 'draft', skin: 256, settings: {} })
  part(id + '/block', () => box({ size: [0.4, 0.3, 0.3], bevel: 0.01, colour: colour(tone) }))
}
// no painted skin: plain colours, as the hangar's own props are
asset('fixture-bare', { about: 'a grey block with no skin', status: 'draft', skin: false, settings: { finish: { default: 'paint', options: { paint: 'paint', steel: 'steel', enamel: 'enamel' }, note: 'the material' } } })
part('fixture-bare/block', ({ finish }) => box({ size: [0.4, 0.3, 0.3], bevel: 0.01, colour: colour('#8a8a8a'), material: finish }))
// something seen from inside: a small room hung clear of the floor, with a window ahead of the eye and a red post
// to its right. For the views from the eye.
// It is also the tests' hero asset: it has a far version, and a lever that must clear the post wherever it is set.
asset('fixture-cabin', { about: 'a room with a window, seen from inside', status: 'draft', skin: { size: 512, unseen: 0.4 }, rests: false, tier: 'hero',
  settings: { lever: { default: 0, min: -60, max: 60, unit: 'degrees', note: 'how far the lever is pushed over' } },
  poses: [{ name: 'lever left', set: { lever: -60 } }, { name: 'lever right', set: { lever: 60 } }],
  eye: { at: [0, 0, -0.3], ahead: [0, 0, 1] }, eyes: { back: { right: 0.1, up: 0.05, back: 0.2, fov: 64 }, lean: { back: -0.1, near: 0.05, set: { lever: 30 } } },
  sheet: [{ label: 'the post, from the eye', view: 'eye-close', part: 'post', show: 'alone' }, { label: 'without its walls', view: 'three-quarter', hide: ['walls'] }] })
part('fixture-cabin/walls', () => join([[-0.5, 0, 0, 0.02, 1, 1.2], [0.5, 0, 0, 0.02, 1, 1.2], [0, 0.5, 0, 1, 0.02, 1.2], [0, -0.5, 0, 1, 0.02, 1.2], [0, 0, -0.6, 1, 1, 0.02]]
  .map(([x, y, z, w, h, d]) => box({ size: [w, h, d], at: [x, y, z], colour: colour('#59604f') }))))
part('fixture-cabin/pane', () => box({ size: [1, 1, 0.01], at: [0, 0, 0.6], colour: colour('#8a9a94'), material: 'glass' }))
part('fixture-cabin/lever', ({ lever }) => box({ size: [0.03, 0.3, 0.03], base: [0, 0, 0], colour: colour('#2a2a2a') }).turn({ z: lever }).move([-0.2, -0.49, 0.3]))
far('fixture-cabin', () => join(box({ size: [1.02, 1.02, 1.22], at: [0, 0, 0], colour: colour('#59604f') }).named('walls')))
part('fixture-cabin/post', () => box({ size: [0.06, 0.5, 0.06], base: [0.25, -0.49, 0.3], bevel: 0.005, colour: colour('#a02818') }))
// plain strong colour, painted skin: for showing that colour does not shine
asset('fixture-red', { about: 'a red block', status: 'draft', skin: 256, settings: {} })
part('fixture-red/block', () => box({ size: [0.4, 0.3, 0.3], bevel: 0.01, colour: colour('#a02818') }))
asset('fixture-fan', { about: 'a block with a propeller on its nose', status: 'draft', skin: 256,
  settings: { running: { default: false, note: 'the propeller turning' } },
  hooks: ({ running }) => [{ name: 'propeller', kind: 'propeller', at: [0, 0.15, 0.16], aim: [0, 0, 1], radius: 0.4, blades: 3, tipped: true, turning: running, on: 'block' }] })
part('fixture-fan/block', () => box({ size: [0.2, 0.3, 0.3], bevel: 0.01, colour: colour('#a02818') }))
`
