// A small asset for the picture tests: a dented block with a handle. It is given to the page by the tests and is
// not in the library. `finish` paints the block with any of the plugin's materials.
module.exports = `
asset('fixture', {
  about: 'a block with a handle, for the tests',
  status: 'draft',
  settings: {
    height: { default: 0.3, min: 0.1, max: 0.6, unit: 'm', note: 'how tall the block is' },
    finish: { default: 'paint', options: { paint: 'paint', enamel: 'enamel', steel: 'steel', brass: 'brass', flame: 'flame' }, note: 'the material of the block' },
  },
})
part('fixture/block', ({ height, finish, seed }) => {
  const body = box({ size: [0.4, height, 0.3], bevel: 0.01, colour: colour('#6f5a3c'), material: finish })
  return body.refine(0.06).dent({ count: 3, depth: 0.02, size: 0.1, seed }).marks({ count: 12, size: 0.02, on: 'edges', seed })
})
part('fixture/handle', ({ height }) => rod({ path: [[-0.1, height, 0], [-0.1, height + 0.08, 0], [0.1, height + 0.08, 0], [0.1, height, 0]], bends: 2, radius: 0.008, colour: colour('#b9a98a') }))
`
