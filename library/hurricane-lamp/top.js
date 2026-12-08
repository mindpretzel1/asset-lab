// Above the globe: the plate that holds it down, the chimney, and the cap that keeps rain out.
part('hurricane-lamp/top', ({ finish }) => {
  const material = finish === '#8c8c8c' ? 'steel' : 'painted steel'
  return lathe({
    profile: [
      [0, 0.223],
      [0.042, 0.223],                              // the globe plate
      [0.042, 0.229],
      [0.030, 0.235],
      [0.030, 0.287],                              // the chimney
      [0.050, 0.297],                              // the cap flares out over it
      [0.050, 0.303],
      [0.022, 0.328],
      [0.010, 0.343],                              // 13 1/2 in to the top
      [0, 0.343],
    ],
    sides: 18, bevel: 0.001, colour: colour(finish), material,
  })
})
