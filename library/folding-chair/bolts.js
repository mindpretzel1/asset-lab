// The bolt each pair of bars turns on, where they cross, with a washer under its head.
part('folding-chair/bolts', ({ seat, width, back }) => {
  // where the long bar (front foot to top of back) and the short bar (back foot to seat front) cross, seen from the side
  const A = [0, 0.235], B = [back, -0.215], C = [0, -0.245], D = [seat - 0.03, 0.2]
  const d1 = [B[0] - A[0], B[1] - A[1]], d2 = [D[0] - C[0], D[1] - C[1]], den = d1[0] * d2[1] - d1[1] * d2[0]
  const t = ((C[0] - A[0]) * d2[1] - (C[1] - A[1]) * d2[0]) / den, y = A[0] + d1[0] * t, z = A[1] + d1[1] * t
  const outer = width / 2 - 0.011
  const bolt = s => rod({ path: [[s * (outer + 0.0135), y, z], [s * (outer - 0.022 - 0.0135), y, z]], radius: 0.0045, sides: 8, colour: colour('#555555'), material: 'steel' })
  const washer = s => rod({ path: [[s * (outer + 0.0105), y, z], [s * (outer + 0.0125), y, z]], radius: 0.01, sides: 10, colour: colour('#5a5a5a'), material: 'steel' })
  return join(bolt(-1), bolt(1), washer(-1), washer(1))
})
