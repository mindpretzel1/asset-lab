// The app's icon, drawn by code: a pale cube on a dark tile. No picture file is kept in the repo; the setup writes
// the icon into the data folder, and the server gives the same drawing to the window as its own icon.
const zlib = require('zlib')

const TILE = [43, 47, 54], FACES = [[236, 232, 220], [168, 164, 153], [106, 103, 96]]     // the tile; the cube's top, left and right
// the cube's three faces, in a square 1 across: four corners each
const CX = 0.5, CY = 0.52, S = 0.3, W = S * 0.866
const CUBE = [
  [[CX, CY - S], [CX + W, CY - S / 2], [CX, CY], [CX - W, CY - S / 2]],
  [[CX - W, CY - S / 2], [CX, CY], [CX, CY + S], [CX - W, CY + S / 2]],
  [[CX, CY], [CX + W, CY - S / 2], [CX + W, CY + S / 2], [CX, CY + S]],
]
// is the point in the four-cornered face? (its corners go one way round)
const within = (q, x, y) => { let side = 0; for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c !== 0) { if (side && Math.sign(c) !== side) return false; side = Math.sign(c) } } return true }
// is the point on the tile? A square with rounded corners, a little in from the edge
const onTile = (x, y) => { const r = 0.2, e = 0.04, dx = Math.max(Math.abs(x - 0.5) - (0.5 - e - r), 0), dy = Math.max(Math.abs(y - 0.5) - (0.5 - e - r), 0); return dx * dx + dy * dy <= r * r }
// -> the icon n points square, as RGBA bytes. Each point is the mean of 16 samples, so edges are smooth.
function pixels(n) {
  const out = Buffer.alloc(n * n * 4)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let r = 0, g = 0, b = 0, a = 0
    for (let sj = 0; sj < 4; sj++) for (let si = 0; si < 4; si++) {
      const x = (i + (si + 0.5) / 4) / n, y = (j + (sj + 0.5) / 4) / n
      if (!onTile(x, y)) continue
      const face = CUBE.findIndex(q => within(q, x, y)), c = face < 0 ? TILE : FACES[face]
      r += c[0]; g += c[1]; b += c[2]; a++
    }
    const o = (j * n + i) * 4
    if (a) { out[o] = Math.round(r / a); out[o + 1] = Math.round(g / a); out[o + 2] = Math.round(b / a); out[o + 3] = Math.round(a * 255 / 16) }
  }
  return out
}

// ---- the two file formats: PNG (the window's icon) and ICO (the shortcut's) ----
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = buf => { let c = 0xffffffff; for (const v of buf) c = CRC[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => { const head = Buffer.alloc(8), tail = Buffer.alloc(4); head.writeUInt32BE(data.length, 0); head.write(type, 4, 'latin1'); tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), data])), 0); return Buffer.concat([head, data, tail]) }
function png(n) {
  const rgba = pixels(n), rows = Buffer.alloc(n * (n * 4 + 1)), head = Buffer.alloc(13)
  for (let j = 0; j < n; j++) rgba.copy(rows, j * (n * 4 + 1) + 1, j * n * 4, (j + 1) * n * 4)     // each row starts with a 0: no filter
  head.writeUInt32BE(n, 0); head.writeUInt32BE(n, 4); head[8] = 8; head[9] = 6                      // 8 bits, RGBA
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}
// one size as Windows' own bitmap: a header, the rows from the bottom up as BGRA, then a mask of zeros
function bitmap(n) {
  const rgba = pixels(n), head = Buffer.alloc(40), rows = Buffer.alloc(n * n * 4), mask = Buffer.alloc(Math.ceil(n / 32) * 4 * n)
  head.writeUInt32LE(40, 0); head.writeInt32LE(n, 4); head.writeInt32LE(2 * n, 8); head.writeUInt16LE(1, 12); head.writeUInt16LE(32, 14); head.writeUInt32LE(rows.length + mask.length, 20)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = ((n - 1 - j) * n + i) * 4, d = (j * n + i) * 4; rows[d] = rgba[s + 2]; rows[d + 1] = rgba[s + 1]; rows[d + 2] = rgba[s]; rows[d + 3] = rgba[s + 3] }
  return Buffer.concat([head, rows, mask])
}
// the shortcut's icon: the small sizes as bitmaps, the large one as a PNG (what Windows expects of each)
function ico(sizes = [16, 24, 32, 48, 64, 256]) {
  const images = sizes.map(n => n >= 256 ? png(n) : bitmap(n)), head = Buffer.alloc(6 + 16 * sizes.length)
  head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4)
  let at = head.length
  sizes.forEach((n, k) => {
    const e = 6 + 16 * k
    head[e] = n >= 256 ? 0 : n; head[e + 1] = n >= 256 ? 0 : n; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(images[k].length, e + 8); head.writeUInt32LE(at, e + 12)
    at += images[k].length
  })
  return Buffer.concat([head, ...images])
}
module.exports = { pixels, png, ico }
