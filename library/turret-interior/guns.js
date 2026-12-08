// The two guns are the asset `twin-fifties`, set where the turret holds them (`gunsAt` in asset.js says where).
// The stage set played from draws them lower than they are and further back (`gunsDown`, `gunsBack` of the
// composition), still pointing the same way: seen from the sight they then run in from the lower corners of the
// frame toward the aim point, and end behind the window's ring.
part('turret-interior/guns', ({ radius, gunsAt, composition }) => buildAsset('twin-fifties', { ...gunsAt(radius), elevation: 0 }).shape.move([0, -composition.gunsDown, -composition.gunsBack]))
