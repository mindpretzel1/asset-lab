// The two guns are the asset `twin-fifties`, set where the turret holds them (`gunsAt` in asset.js says where).
part('turret-interior/guns', ({ radius, gunsAt }) => buildAsset('twin-fifties', { ...gunsAt(radius), elevation: 0 }).shape)
