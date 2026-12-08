// The two guns are the asset `twin-fifties`, set where the turret holds them (`gunsAt` in asset.js says where).
// A combat view draws them lower than they are (`gunsDown`, `gunsBack` of the composition), still pointing the
// same way: the eye is then above their covers and sees them run in from the lower corners of the frame.
part('turret-interior/guns', ({ radius, gunsAt, composition }) => buildAsset('twin-fifties', { ...gunsAt(radius), elevation: 0 }).shape.move([0, -composition.gunsDown, -composition.gunsBack]))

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
