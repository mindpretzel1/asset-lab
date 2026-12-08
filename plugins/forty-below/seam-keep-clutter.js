// Seam, run before hangar/scene.js, whose last lines build the hangar. The lab keeps hold of the clutter's triangles
// as they go into the floor's shade (hgPlan), so that it can shade the floor again with an asset standing among them.
let LAB_CLUTTER = null
{
  const plan = hgPlan
  hgPlan = function (b) { if (!LAB_CLUTTER) LAB_CLUTTER = b.d.slice(); return plan(b) }
}
