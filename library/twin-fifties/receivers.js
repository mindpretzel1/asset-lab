// The receivers: a riveted steel box each, 25 in long. The back plate closes its rear, with the buffer tube
// standing out of it; the top cover lies over the feedway at the front, and the belt crosses the gun under it.
// `s` is the gun's side: -1 the left gun, +1 the right. Outboard is s, inboard is -s.
part('twin-fifties/receivers', ({ spacing, forward, width, top, bottom, back, cover, feedway, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }, floor = 0.004             // the floor of the feedway, above the bore
  // a block of the receiver between two stations along the gun and two heights
  const one = s => {
    const x = s * spacing / 2, block = (z0, z1, y0, y1, w = width, bevel = 0.002) => box({ size: [w, y1 - y0, z1 - z0], at: [x, (y0 + y1) / 2, forward + (z0 + z1) / 2], bevel, ...dark })
    const body = block(back + 0.012, -0.002, bottom, floor)                                // side plates and bottom plate, up to the feedway's floor; it ends inside the trunnion block
    // what stands on it: these sit on the body, not in it (sunk in, two blocks side by side count as one going through it)
    const rear = block(back + 0.012, cover[0], floor, top)                                // the top plate behind the cover
    const behindFeed = block(cover[0] + 0.0005, feedway[0], floor, top - 0.015)          // under the cover, behind the feedway
    const trunnion = block(feedway[1], 0, bottom - 0.003, top - 0.015, width + 0.006, 0.003)   // the trunnion block at the front: the barrel and the jacket screw into it
    const backPlate = block(back, back + 0.012, bottom - 0.002, top + 0.002, width + 0.003, 0.003)
    // the buffer tube: fibre disks inside, the adjusting screw in its end
    const buffer = rod({ path: [[x, 0.028, forward + back + 0.006], [x, 0.028, forward + back - 0.072]], radius: 0.019, sides: 14, ...dark })
    const screw = rod({ path: [[x, 0.028, forward + back - 0.07], [x, 0.028, forward + back - 0.079]], radius: 0.011, sides: 8, ...dark })
    const latch = box({ size: [0.022, 0.012, 0.012], at: [x, bottom + 0.012, forward + back - 0.005], bevel: 0.002, ...dark })
    // on the inboard side plate: the bolt stud's slot, a long dark groove (it is cut right through on the real gun)
    const slot = box({ size: [0.002, 0.012, 0.19], at: [x - s * (width / 2 + 0.0005), -0.012, forward + back + 0.36], colour: colour('#0b0b0c'), material: 'paint' })
    return join(body, rear, behindFeed, trunnion, backPlate, buffer, screw, latch, slot)
  }
  return join(one(-1), one(1))
})

// The top covers: hinged at the front, latched at the rear, the belt feed lever's hump along the top.
// The latch lever is on the inboard side, where the gunner can reach it.
part('twin-fifties/covers', ({ spacing, forward, width, top, cover, steel }) => {
  const dark = { colour: colour(steel), material: 'parkerized' }
  const one = s => {
    const x = s * spacing / 2, z = d => forward + d
    const lid = box({ size: [width + 0.004, 0.02, cover[1] - cover[0]], at: [x, top - 0.005, z((cover[0] + cover[1]) / 2)], bevel: 0.004, ...dark })
    const hump = box({ size: [0.03, 0.006, 0.11], at: [x, top + 0.007, z(cover[1] - 0.1)], bevel: 0.002, ...dark })
    const hinge = rod({ path: [[x - width / 2 - 0.005, top - 0.005, z(cover[1] - 0.004)], [x + width / 2 + 0.005, top - 0.005, z(cover[1] - 0.004)]], radius: 0.005, sides: 8, ...dark })
    const latch = box({ size: [0.03, 0.012, 0.022], at: [x, top + 0.006, z(cover[0] + 0.012)], bevel: 0.002, ...dark })
    const lever = rod({ path: [[x - s * (width / 2 - 0.004), top + 0.006, z(cover[0] + 0.012)], [x - s * (width / 2 + 0.016), top - 0.008, z(cover[0] + 0.03)]], radius: 0.004, sides: 6, ...dark })
    return join(lid, hump, hinge, latch, lever)
  }
  return join(one(-1), one(1))
})
