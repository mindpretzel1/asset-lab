// The frame: on each side a long bar (front foot to the top of the back) outside a short bar (back foot to the front
// of the seat), and three rungs across. Bars are 45 x 22 mm; the long ones are 22 mm further out, so the bars pass.
part('folding-chair/frame', ({ seat, width, back, finish }) => {
  const material = finish === '#6a4a2c' ? 'wood' : 'painted wood', tint = colour(finish)
  const BAR = [0.045, 0.022], outer = width / 2 - 0.011, inner = outer - 0.022
  // a bar from a foot on the floor to its top. It is made a little too long and its foot is then cut level with the floor.
  const bar = (x, foot, top) => {
    const below = [foot[0] - (top[0] - foot[0]) * 0.05, foot[1] - (top[1] - foot[1]) * 0.05]
    return rod({ path: [[x, below[0], below[1]], [x, top[0], top[1]]], section: BAR, across: [0, 0, 1], colour: tint, material }).trim({ below: 0 })
  }
  const rung = (x, y, z) => rod({ path: [[-x, y, z], [x, y, z]], radius: 0.011, sides: 8, colour: tint, material })
  // [height, depth] of each end; +z is the front
  const longFoot = [0, 0.235], longTop = [back, -0.215], shortFoot = [0, -0.245], shortTop = [seat - 0.03, 0.2]
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const low = along(longFoot, longTop, 0.16), rear = along(shortFoot, shortTop, 0.2)
  return join(
    [-1, 1].map(s => bar(s * outer, longFoot, longTop)),
    [-1, 1].map(s => bar(s * inner, shortFoot, shortTop)),
    rung(outer, low[0], low[1]),                   // front rung, between the long bars
    rung(inner, rear[0], rear[1]),                 // back rung, between the short bars
    rung(inner, shortTop[0] - 0.012, shortTop[1] - 0.008),      // the rung the front of the seat rests on
  )
})
