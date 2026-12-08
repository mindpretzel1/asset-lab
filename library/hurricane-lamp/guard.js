// Two wire rings round the globe, sprung between the tubes: they keep the glass from knocks.
part('hurricane-lamp/guard', () => {
  const ring = y => {
    const path = []
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; path.push([0.0722 * Math.cos(a), y, 0.0722 * Math.sin(a)]) }
    return rod({ path, closed: true, radius: 0.0015, sides: 4, colour: colour('#6a6a6a'), material: 'steel' })
  }
  return join(ring(0.133), ring(0.197))
})
