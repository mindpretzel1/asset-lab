// Measuring a shape, in metres. Used by assets while building and by the checks afterwards.
// what: 'height', 'width' (along x), 'depth' (along z), 'diameter' (the larger of width and depth),
// 'top' and 'bottom' (heights above the floor), 'triangles'. part: measure only that part.
function measure(shape, what, part) {
  const s = part ? shape.only(part) : shape
  if (what === 'triangles') return s.triangles
  const b = s.bounds()
  if (!b) throw new Error('measure: nothing to measure' + (part ? ' in part "' + part + '"' : ''))
  const answers = { height: b.size[1], width: b.size[0], depth: b.size[2], diameter: Math.max(b.size[0], b.size[2]), top: b.max[1], bottom: b.min[1] }
  if (!(what in answers)) throw new Error('measure: unknown measurement "' + what + '" (use ' + Object.keys(answers).join(', ') + ', triangles)')
  return answers[what]
}
