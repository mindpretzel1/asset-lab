// The two side tubes: up from the shoulder of the tank, over, and into the chimney. They are the frame of the lamp.
part('hurricane-lamp/tubes', ({ finish }) => {
  const material = finish === '#8c8c8c' ? 'steel' : 'painted steel'
  const tube = s => rod({
    path: [[s * 0.078, 0.05, 0], [s * 0.082, 0.085, 0], [s * 0.082, 0.248, 0], [s * 0.06, 0.280, 0], [s * 0.024, 0.278, 0]],
    bends: 2, radius: 0.009, sides: 8, colour: colour(finish), material,
  })
  return join(tube(-1), tube(1))
})
