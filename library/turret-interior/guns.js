// The two guns are the asset `twin-fifties`, set where the turret holds them (`gunsAt` in asset.js says where).
// A combat view draws them lower than they are (`gunsDown`, `gunsBack` of the composition), still pointing the
// same way: the eye is then above their covers and sees them run in from the lower corners of the frame.
part('turret-interior/guns', ({ radius, gunsAt, composition }) => buildAsset('twin-fifties', { ...gunsAt(radius), rounds: composition.rounds, elevation: 0 }).shape.move([0, -composition.gunsDown, -composition.gunsBack]))

// What carries the guns in a combat view, where the front of the ball is open: an arm from the shell's rim forward
// to the outboard trunnion pin of each gun's recoil adapter. (As built, the pins end in the casting itself.)
part('turret-interior/gun mounts', ({ radius, wall, castings, gunsAt, composition: { gunsDown, gunsBack, panels } }) => {
  const cast = { colour: colour(castings), material: 'painted aluminium' }, guns = gunsAt(radius)
  const open = Math.max(...panels.map(p => p.out[1])) + 2                    // just behind the edge of the openings, degrees from the gun axis
  const one = s => {
    const pin = [s * (guns.spacing / 2 + 0.058), -gunsDown, guns.forward + 0.044 - gunsBack]
    // where the arm leaves the shell: straight outboard of the pin, as seen along the gun axis
    const round = Math.atan2(gunsDown, guns.spacing / 2 + 0.058), across = (radius - wall / 2) * Math.sin(open * DEG)
    const root = [s * across * Math.cos(round), -across * Math.sin(round), (radius - wall / 2) * Math.cos(open * DEG)]
    return join(rod({ path: [root, pin], radius: [0.016, 0.012], sides: 8, ...cast }), rod({ path: [[pin[0] - s * 0.012, pin[1], pin[2]], [pin[0] + s * 0.006, pin[1], pin[2]]], radius: 0.018, sides: 10, ...cast }))
  }
  return join(one(-1), one(1))
})

// Where the belts come from in a combat view: a flat duct over the outboard side of each gun, which takes the belt
// in above the cover and leads it up and outboard to the shell. (As built, the chutes come down from the boxes
// overhead; they are not in a combat view.) The belt's top rounds are inside its mouth.
part('turret-interior/feed ducts', ({ radius, wall, gunsAt, composition: { gunsDown, gunsBack } }) => {
  const sheet = { colour: colour('#84878a'), material: 'aluminium' }, guns = gunsAt(radius), inside = radius - wall
  const z = guns.forward - 0.1375 - gunsBack                                // the middle of the belt's width, along the gun
  const one = s => {
    const x = s * (guns.spacing / 2 + 0.062), mouth = 0.07 - gunsDown
    // a short way up, then out to the shell at the same station along the gun, nearly level: it leaves the frame at once
    // it ends where its forward edge meets the shell's wall (or, where the shell is open, the place the wall would be)
    const up = mouth + 0.05, out = Math.sqrt((inside + 0.004) ** 2 - (z + 0.073) ** 2 - up ** 2)
    return rod({ path: [[x, mouth, z], [x, mouth + 0.025, z], [s * out, up, z]], section: [0.146, 0.03], across: [0, 0, 1], bends: 2, ...sheet })
  }
  return join(one(-1), one(1))
})
