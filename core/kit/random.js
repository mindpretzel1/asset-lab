// Seeded randomness. The same seed always gives the same numbers, so the same settings give the same asset.
// Never call Math.random in an asset or in the kit.

// rng = seeded(7); rng() is 0..1; rng.between(a, b); rng.around(1, 0.1) is 0.9..1.1; rng.pick(list)
function seeded(seed) {
  let s = (Math.round(seed) * 2654435761) >>> 0
  const next = () => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  next.between = (a, b) => a + (b - a) * next()
  next.around = (value, share) => value * (1 + (next() * 2 - 1) * share)
  next.pick = list => list[Math.floor(next() * list.length)]
  next.int = (a, b) => a + Math.floor(next() * (b - a + 1))
  return next
}

// a repeatable number 0..1 for a lattice point
function _hash3(x, y, z, seed) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// smooth noise 0..1 at a point; features are about one unit across
function noise3(p, seed) {
  const xi = Math.floor(p[0]), yi = Math.floor(p[1]), zi = Math.floor(p[2])
  const f = [p[0] - xi, p[1] - yi, p[2] - zi].map(t => t * t * (3 - 2 * t))
  let sum = 0
  for (let c = 0; c < 8; c++) {
    const dx = c & 1, dy = (c >> 1) & 1, dz = (c >> 2) & 1
    sum += _hash3(xi + dx, yi + dy, zi + dz, seed) * (dx ? f[0] : 1 - f[0]) * (dy ? f[1] : 1 - f[1]) * (dz ? f[2] : 1 - f[2])
  }
  return sum
}

// cloudy noise 0..1: three layers, each half the size and strength of the one before
function cloud3(p, seed) {
  return (noise3(p, seed) * 4 + noise3(v3scale(p, 2.03), seed + 17) * 2 + noise3(v3scale(p, 4.1), seed + 31)) / 7
}
