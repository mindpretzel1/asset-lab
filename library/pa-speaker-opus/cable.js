// The cable: from the gland on the back of the driver, down and back over the arm to the wall plate, where it
// goes through a bush into the conduit. Its two ends end inside what they leave. Rubber over cloth.
part('pa-speaker-opus/cable', s => {
  const at = v => {                                  // a point of the horn's own frame, where the horn hangs
    const { horn, mount, tilt, aim } = s
    let p = v3turn(v3turn([v[0], v[1] - horn.pivot, v[2]], { x: 90 }, [0, 0, 0]), { x: tilt }, [0, 0, 0])
    p = v3turn(p, { y: aim }, [0, 0, 0])
    return [p[0], p[1] + mount.swivel + mount.rise, p[2] + mount.reach]
  }
  const a = at([0, -0.036, 0]), b = at([0, -0.060, 0])
  // down from the gland behind the driver, then back over the top of the arm to the plate
  return rod({
    path: [a, b, [b[0], 0.07, b[2] - 0.012], [b[0] * 0.3, 0.052, b[2] * 0.5], [0, 0.050, 0.004]],
    radius: 0.006, sides: 6, bends: 2, colour: colour('#1a1a19'), material: 'rubber',
  })
})
