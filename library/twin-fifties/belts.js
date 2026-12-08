// The ammunition: .50 calibre cartridges in M2 links, entering each gun from its outboard side.
// A cartridge is 5.45 in long: a brass case 3.91 in long and 0.804 in across its base, and a bullet with a painted
// tip that says what it is. The belt lies with its bullets forward.
// where the middle of each round is: [outboard of the bore, above it]. The rounds are one pitch apart in a straight
// line, so that round a bend they do not crowd: the walk goes along the path a fifth of a millimetre at a time.
const beltRounds = (path, pitch, count) => {
  const out = [path[0].slice()]
  let i = 0, t = 0
  while (out.length < count && i < path.length - 1) {
    const a = path[i], b = path[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), last = out[out.length - 1]
    t += 0.0002 / len
    if (t > 1) { i++; t = 0; continue }
    const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= pitch) out.push(p)
  }
  return out
}
// the case's radius at a height above its base: it tapers from 10.2 mm to 9.05 mm at the shoulder
const caseAt = y => 0.0102 - 0.00115 * Math.max(0, Math.min(1, (y - 0.0062) / 0.0703))

part('twin-fifties/belts', ({ spacing, forward, feedway, beltPath, pitch, rounds }) => {
  const brass = { colour: colour('#8a6a2c'), material: 'brass' }, jacket = { colour: colour('#7a4a2a'), material: 'brass' }
  const shell = lathe({ profile: [[0, 0], [0.0094, 0], [0.0102, 0.0008], [0.0102, 0.003], [0.0088, 0.0036], [0.0088, 0.0052], [0.0102, 0.0062], [0.00905, 0.0765], [0.0071, 0.0835], [0.0071, 0.0993], [0, 0.0993]], sides: 10, ...brass })
  const bullet = lathe({ profile: [[0, 0.098], [0.0065, 0.098], [0.0064, 0.112], [0.0052, 0.1274], [0, 0.1274]], sides: 10, ...jacket })
  // the tips: two armour piercing (black), two incendiary (light blue), one tracer (red), over and over
  const tips = ['#101010', '#101010', '#7aa7c7', '#7aa7c7', '#a3271c']
  const tip = n => lathe({ profile: [[0, 0.1272], [0.0052, 0.1272], [0.0034, 0.134], [0.0013, 0.1376], [0, 0.1384]], sides: 10, colour: colour(tips[n % 5]), material: 'paint' })
  const one = s => { const out = []
    for (const [n, [dx, y]] of beltRounds(beltPath, pitch, Math.round(rounds)).entries()) { out.push(join(shell, bullet, tip(n)).turn({ x: 90 }).move([s * (spacing / 2 + dx), y, forward + feedway[0] + 0.001])) }
    return out }
  return join(one(-1), one(1))
})

// The links: black steel, each with two loops round one cartridge and a third round the next, so that pulling a
// cartridge forward out of the belt lets its link fall away.
part('twin-fifties/links', ({ spacing, forward, feedway, beltPath, pitch, rounds }) => {
  const black = { colour: colour('#161617'), material: 'parkerized' }
  // a loop round the case between two heights above its base, standing 0.3 mm off the brass
  const loop = (y0, y1) => { const r = caseAt(y0) + 0.0003; return lathe({ profile: [[r, y0], [r + 0.0009, y0], [r + 0.0009, y1], [r, y1], [r, y0]], sides: 10, open: true, ...black }) }
  const pair = join(loop(0.022, 0.034), loop(0.056, 0.068)).turn({ x: 90 }), third = loop(0.0385, 0.0515).turn({ x: 90 })
  const one = s => { const out = [], z = forward + feedway[0] + 0.001, where = beltRounds(beltPath, pitch, Math.round(rounds)).map(([dx, y]) => [s * (spacing / 2 + dx), y, z])
    for (const [n, at] of where.entries()) {
      out.push(pair.move(at))
      const next = where[n + 1]
      if (!next) continue
      out.push(third.move(next))
      // the web that joins them lies along the outside of the bend (under the belt in the feedway), standing on both rounds' loops, square to the line
      // between them. It stops short of the next link's web: each link is its own piece of steel.
      const run = Math.hypot(next[0] - at[0], next[1] - at[1]), off = [(next[1] - at[1]) / run * 0.0118 * s, -(next[0] - at[0]) / run * 0.0118 * s]
      const along = f => [at[0] + (next[0] - at[0]) * f + off[0], at[1] + (next[1] - at[1]) * f + off[1], z + 0.045]
      out.push(rod({ path: [along(0.12), along(0.88)], section: [0.046, 0.0012], across: [0, 0, 1], ...black }))
    }
    return out }
  return join(one(-1), one(1))
})
