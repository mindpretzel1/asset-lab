// Vectors: plain [x, y, z] arrays, metres. Angles given to the kit are in degrees.
const TAU = Math.PI * 2
const DEG = Math.PI / 180

function v3add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
function v3sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
function v3scale(a, s) { return [a[0] * s, a[1] * s, a[2] * s] }
function v3mad(a, b, s) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s] }
function v3dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] }
function v3cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] }
function v3len(a) { return Math.hypot(a[0], a[1], a[2]) }
function v3dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
function v3norm(a) { const l = v3len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
function v3lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] }
function v3mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] }

function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
function mix(a, b, t) { return a + (b - a) * t }
function smooth01(a, b, x) { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t) }

// any unit vector square to n
function v3perp(n) { return v3norm(v3cross(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n)) }

// turn p by degrees about x, then y, then z, about a centre
function v3turn(p, deg, about) {
  let x = p[0] - about[0], y = p[1] - about[1], z = p[2] - about[2]
  if (deg.x) { const c = Math.cos(deg.x * DEG), s = Math.sin(deg.x * DEG); [y, z] = [y * c - z * s, y * s + z * c] }
  if (deg.y) { const c = Math.cos(deg.y * DEG), s = Math.sin(deg.y * DEG); [x, z] = [x * c + z * s, -x * s + z * c] }
  if (deg.z) { const c = Math.cos(deg.z * DEG), s = Math.sin(deg.z * DEG); [x, y] = [x * c - y * s, x * s + y * c] }
  return [x + about[0], y + about[1], z + about[2]]
}

// turn p by degrees about the line through `pivot` along `axis` (a hinge line that is not square to anything).
// Right-handed: about [0, 1, 0], what faces +z comes to face +x.
function v3about(p, pivot, axis, degrees) {
  const a = v3norm(axis), r = v3sub(p, pivot), c = Math.cos(degrees * DEG), s = Math.sin(degrees * DEG), d = v3dot(a, r) * (1 - c), x = v3cross(a, r)
  return [pivot[0] + r[0] * c + x[0] * s + a[0] * d, pivot[1] + r[1] * c + x[1] * s + a[1] * d, pivot[2] + r[2] * c + x[2] * s + a[2] * d]
}
