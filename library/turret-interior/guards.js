// The guards: a sloping sheet under each gun, inboard, between the gunner's shins and the link and case chutes.
// The right one carries a placard.
part('turret-interior/guards', ({ radius }) => {
  const sheet = { colour: colour('#8e9192'), material: 'aluminium' }, shell = radius - 0.008
  const one = s => {
    const plate = box({ size: [0.12, 0.003, 0.28], at: [0, 0, 0], ...sheet }).turn({ z: s * 65.6 }).move([s * 0.26, -0.175, 0.16])
    const lip = box({ size: [0.02, 0.003, 0.28], at: [0, 0, 0], ...sheet }).turn({ z: s * -20 }).move([s * 0.2935, -0.124, 0.16])           // its upper edge, turned over
    // two stays from its lower edge straight out to the shell
    const stays = [0.2, 0.28].map(z => { const p = [s * 0.2355, -0.229, z], k = shell / v3len(p); return rod({ path: [p, v3scale(p, k)], radius: 0.005, sides: 6, colour: colour('#6b6e70'), material: 'steel' }) })
    return join(plate, lip, stays)
  }
  return join(one(-1), one(1))
})
