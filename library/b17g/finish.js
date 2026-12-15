// The B-17G's finish: what is painted on her before any wear. Bare aluminium in sheets that differ from one
// another, the olive drab anti-glare panels, black rubber de-icer boots and walkways, the national insignia, and
// the markings the game's docs/MARKINGS.md gives our ship. The places for nose art, both sides of the nose
// between the cockpit and the chin turret, are left bare: a human artist paints those.
// Every layer works in the aircraft's own frame (level, nose tip at zero), whatever her stance.
finish('b17g', settings => {
  const { hull, wing, tailplane, fin, engines, landing, parked, gear, wear, guns, heading } = settings
  const DEG = Math.PI / 180, tailDown = parked && gear === 1, pivot = [0, landing.ground, -landing.main.station]
  // the game's own marking colours (game:src/models/b17.js, USC)
  const BLUE = colour('#1b2b50'), WHITE = colour('#dfdfd8'), OLIVE = colour('#4c4e36'), RED = colour('#a3231a'), RUBBER = colour('#0f0f10'), BLACK = colour('#101011'), YELLOW = colour('#d9a514')
  // a part that is one of a pair, or one of four, by what it is: 'left flap' is a 'flap', 'cowling 3' a 'cowling'
  // and a length of a wing or of the fin that can be shot away is painted as the wing or the fin it is a length of
  const LENGTHS = { 'outer wing': 'wings', 'wing tip': 'wings', 'fin top': 'fin' }
  const kind = c => { const name = c.part.replace(/^(left|right) /, '').replace(/ \d$/, ''); return LENGTHS[name] || name }
  const is = (c, ...names) => names.includes(kind(c))
  const metal = c => is(c, 'fuselage', 'wings', 'flap', 'tailplane', 'fin', 'dorsal fin', 'nacelles', 'cowling', 'bomb door', 'chin turret')
  // paint over metal: the colour, dull, and no longer a mirror
  const coat = (c, col, rough = 0.85) => { c.col[0] = col[0]; c.col[1] = col[1]; c.col[2] = col[2]; c.metal = 0; c.rough = rough }
  // a number 0..1 that is the same all over one sheet of metal and differs from the next
  const sheetTone = (a, b, d, e) => { const v = Math.sin(a * 127.1 + b * 311.7 + d * 74.7 + e * 19.3) * 43758.5453; return v - Math.floor(v) }
  const bump = t => 4 * t * (1 - t)                                             // 0 at a sheet's edges, 1 in its middle
  // ---- whose ship ----
  // Ours is as the game's docs/MARKINGS.md has her, whatever her seed. A ship of the formation is another of the
  // 91st: her squadron (322nd LG, 323rd OR, 324th DF, 401st LL), her letter and her tail number go by her seed, and
  // one in four is an older ship still in olive drab over grey.
  const formation = settings.ship === 1, chance = salt => sheetTone(settings.seed, salt, 0, 9), pick = (list, salt) => list[Math.floor(chance(salt) * list.length)]
  const ship = formation
    ? { code: pick(['LG', 'OR', 'DF', 'LL'], 1), letter: pick('BCDEFGHJKLMNOPQRSTUVWXYZ'.split(''), 2), tail: '297' + String(58 + Math.floor(chance(3) * 350)).padStart(3, '0'), group: 'A' }
    : { code: 'DF', letter: 'A', tail: '297163', group: 'A' }
  // `finish` can say which instead of the seed, and `lettered: false` leaves her code, letter and number off: a
  // game that draws those on each ship itself then needs only two sheets, one bare and one olive.
  const drab = formation && (settings.finish === 2 || (settings.finish === 0 && chance(4) < 0.25)), lettered = settings.lettered, GREY = colour('#74777a'), PALE = colour('#b9b9b0')

  // ---- where a point is, in the terms each layer needs ----
  const own = { kind: 'her own frame', paint(c) {
    c.q = tailDown ? v3turn(c.p, { x: landing.angle }, pivot) : c.p
    c.m = tailDown ? v3turn(c.n, { x: landing.angle }, [0, 0, 0]) : c.n
    c.station = -c.q[2]
  } }
  // on a flying surface: how far out, the share of the chord back from the leading edge, and which face
  const onSurface = (surface, c, out, lift) => {
    const o = surface.at(Math.max(0, out)), le = surface === fin ? o.le : [Math.sign(c.q[0]) * o.le[0], o.le[1], o.le[2]]
    return { out, chord: o.chord, f: v3dot(v3sub(c.q, le), surface.back) / o.chord, top: lift > 0 }
  }
  const where = c => is(c, 'wings', 'flap', 'aileron') ? onSurface(wing, c, Math.abs(c.q[0]), v3dot(c.m, wing.up))
    : is(c, 'tailplane', 'elevator') ? onSurface(tailplane, c, Math.abs(c.q[0]), c.m[1])
      : kind(c) === 'fin' || c.part === 'rudder' ? onSurface(fin, c, c.q[1], c.m[0]) : null
  const engineAt = c => engines.reduce((best, e) => Math.abs(c.q[0] - e.x) < Math.abs(c.q[0] - best.x) ? e : best)

  // ---- bare metal, sheet by sheet ----
  // The hull's sheets run between its frames and its stringer lines; a wing's between ribs and spars. Each sheet
  // has its own tone and polish, a dark joint round it, and is dished a little between its supports.
  const frames = [0.73, 1.3, 1.9, 2.5, 2.78, 3.47, 3.95, 4.4, 5.23, 5.9, 6.55, 7.2, 7.84, 8.7, 9.3, 10.2, 11, 11.9, 12.8, 13.8, 14.3, 15.2, 16.2, 17.2, 18.2, 19.2, 20.2, 20.9, 21.5]
  const spars = [0.12, 0.26, 0.42, 0.6, 0.8]
  const METAL = 0.47                                                            // how light clean Alclad is
  const JOINT = 0.007                                                           // half the width of a painted joint, m
  // How much one sheet differs from the next, in tone and in polish: 0 is one sheet all over, 1 the first pass,
  // which read as a quilt close up. Range 0 to 1.
  const VARIETY = 0.5
  const sheet = (c, i, j, k, across, along, fu, fv) => {
    // which sheets are bright and which dull is the ship's own: it goes by her seed
    const tone = sheetTone(i, j, k, 1 + c.seed * 7.7), polish = sheetTone(i, j, k, 2 + c.seed * 7.7), warm = sheetTone(i, j, k, 3 + c.seed * 7.7)
    // one sheet in seven is from another batch, or has been replaced: duller and darker than its neighbours
    const odd = sheetTone(i, j, k, 4 + c.seed * 7.7) < 0.14, lit = METAL * (0.97 + 0.34 * VARIETY * (tone - 0.5)) * (odd ? 1 - 0.2 * VARIETY : 1)
    c.col[0] = lit * (1 + 0.03 * (warm - 0.5)); c.col[1] = lit; c.col[2] = lit * (1.015 - 0.03 * (warm - 0.5))
    c.metal = 1; c.rough = 0.38 + 0.24 * VARIETY * (polish - 0.5) + (odd ? 0.2 * VARIETY : 0)
    // camouflage: olive drab above, grey below, each sheet faded a little differently
    if (drab) { const paint = c.m[1] < -0.35 ? GREY : OLIVE, fade = 1.05 + 0.4 * VARIETY * (tone - 0.5); c.col[0] = paint[0] * fade; c.col[1] = paint[1] * fade; c.col[2] = paint[2] * fade; c.metal = 0; c.rough = 0.8 + 0.1 * polish }
    c.high -= 0.7 * bump(fu) * bump(fv)                                         // dished between its supports
    const d = Math.min(across, along)
    if (d < JOINT) { c.col[0] *= 0.5; c.col[1] *= 0.5; c.col[2] *= 0.5; c.high -= 0.4; c.rough = 0.75 }          // the joint
    else if (d < JOINT + 0.02) c.high += 0.25                                   // the row of rivets beside it
  }
  const between = (list, v) => { let k = 0; while (k < list.length && list[k] < v) k++; const a = k ? list[k - 1] : list[0] - 1, b = k < list.length ? list[k] : list[list.length - 1] + 1; return { k, lo: v - a, hi: b - v, f: (v - a) / (b - a) } }
  const sheets = { kind: 'sheets of metal', paint(c) {
    if (c.mat !== 'aluminium' || !metal(c)) return
    if (is(c, 'fuselage', 'bomb door', 'dorsal fin', 'chin turret')) {
      const s = between(frames, c.station), r = hull.radius(c.station), a = Math.atan2(c.q[0], c.q[1] - hull.middle(c.station)) / DEG + 180
      const j = Math.floor(a / 24), fa = a / 24 - j
      sheet(c, s.k, j, 0, Math.min(s.lo, s.hi), Math.min(fa, 1 - fa) * 24 * DEG * r, s.f, fa)
    } else if (is(c, 'nacelles', 'cowling')) {
      const e = engineAt(c), back = c.station - e.disc, a = Math.atan2(c.q[0] - e.x, c.q[1] - e.y) / DEG + 180
      const i = Math.floor(back / 0.7), fi = back / 0.7 - i, j = Math.floor(a / 45), fa = a / 45 - j
      sheet(c, i, j, 10 + e.number, Math.min(fi, 1 - fi) * 0.7, Math.min(fa, 1 - fa) * 45 * DEG * 0.7, fi, fa)
    } else {
      const w = where(c)
      if (!w) return
      const rib = kind(c) === 'fin' ? 0.55 : 0.76, i = Math.floor(w.out / rib), fi = w.out / rib - i, s = between(spars, w.f)
      sheet(c, i, s.k, (w.top ? 20 : 30) + (c.q[0] > 0 ? 1 : 0) + (kind(c) === 'fin' ? 4 : c.part === 'tailplane' ? 8 : 0), Math.min(fi, 1 - fi) * rib, Math.min(s.lo, s.hi) * w.chord, fi, s.f)
    }
  } }

  // ---- doped fabric: ailerons, elevators and rudder ----
  // Aluminium dope over fabric: duller than the metal round it, with a rib showing every foot or so.
  const fabric = { kind: 'doped fabric', paint(c) {
    if (!is(c, 'aileron', 'elevator', 'rudder')) return
    const w = where(c), t = w.out / 0.28, f = t - Math.floor(t)
    c.rough = 0.62; c.metal = 0.35
    if (drab) coat(c, c.m[1] < -0.35 ? GREY : OLIVE, 0.85)
    if (Math.min(f, 1 - f) * 0.28 < 0.012) { c.high += 0.6; c.col[0] *= 1.06; c.col[1] *= 1.06; c.col[2] *= 1.06 }   // the tape over a rib
    else c.high -= 0.5 * bump(f)                                                // the fabric sags between ribs
  } }

  // ---- olive drab against the glare ----
  // On top of the nose ahead of the windscreen, and on the half of every cowling and nacelle that faces the cockpit,
  // back to a foot ahead of the front spar.
  const antiGlare = { kind: 'anti-glare olive drab', paint(c) {
    if (c.mat !== 'aluminium') return
    if (c.part === 'fuselage') {
      const a = Math.abs(Math.atan2(c.q[0], c.q[1] - hull.middle(c.station))) / DEG
      if (c.station < 2.9 && a < 38) coat(c, OLIVE, 0.9)
    } else if (is(c, 'nacelles', 'cowling')) {
      const e = engineAt(c), out = Math.abs(e.x), o = wing.at(out), spar = -o.le[2] + 0.15 * o.chord
      const toCockpit = -(c.q[0] - e.x) * Math.sign(e.x)                       // metres toward the centre line from the thrust line
      if (toCockpit > 0.05 && c.q[1] - e.y > -0.45 && c.station < spar - 0.3) coat(c, OLIVE, 0.9)
    }
  } }

  // ---- black rubber: de-icer boots and walkways ----
  const boots = { kind: 'de-icer boots and walkways', paint(c) {
    if (c.mat !== 'aluminium') return
    const w = where(c)
    if (!w) return
    const back = w.f * w.chord                                                  // metres back from the leading edge
    if (kind(c) === 'wings') {
      const booted = (w.out > 1.35 && w.out < 2.2) || (w.out > 3.9 && w.out < 5.7) || (w.out > 7.4 && w.out < 14.9)
      if (booted && back < 0.3) { coat(c, RUBBER, 0.72); c.high += 1.2 }
      // a walkway on top beside the hull, from the front spar back to the flap
      if (w.top && w.out > 1.22 && w.out < 1.72 && w.f > 0.12 && w.f < 0.84) coat(c, RUBBER, 0.95)
    } else if (c.part === 'tailplane') { if (w.out > 0.55 && w.out < 5.9 && back < 0.2) { coat(c, RUBBER, 0.72); c.high += 1.2 } }
    else if (kind(c) === 'fin') { if (w.out > 2.2 && w.out < 4.2 && back < 0.2) { coat(c, RUBBER, 0.72); c.high += 1.2 } }
  } }

  // ---- the national insignia ----
  // Star in a blue disc, white bars, a blue outline: as from August 1943. x across and y up from its middle, in
  // metres; r the disc's radius. -> 0 not paint, 1 blue, 2 white
  const insigniaAt = (x, y, r) => {
    const d = Math.hypot(x, y), ax = Math.abs(x)
    if (d <= r) {
      const a = Math.atan2(ax, y) / DEG, t = Math.abs(((a + 36) % 72) - 36) * DEG, inner = r * 0.382
      return d <= r * inner * Math.sin(36 * DEG) / (r * Math.sin(t) + inner * Math.sin(36 * DEG - t)) ? 2 : 1
    }
    if (ax <= 2 * r && y <= 0.309 * r && y >= -0.191 * r) return 2              // a bar: one radius long, half a radius high, its top level with the star's arms
    return d <= 1.125 * r || (ax <= 2.125 * r && y <= 0.434 * r && y >= -0.316 * r) ? 1 : 0
  }
  const starOnHull = { station: 11.2, radius: 0.61 }                            // 48 in across, ahead of the waist window
  const starOnWing = { out: wing.span - 3.962, f: 0.45, radius: 0.762 }         // 60 in across, its middle 156 in from the tip
  const insignia = { kind: 'national insignia', paint(c) {
    if (c.mat === 'glass') return
    let k = 0
    if (c.part === 'fuselage' && Math.abs(c.m[0]) > 0.3) k = insigniaAt(c.station - starOnHull.station, c.q[1] - hull.middle(starOnHull.station) - 0.08, starOnHull.radius)
    else if (is(c, 'wings', 'flap', 'aileron')) {
      const w = where(c)
      // upper left and lower right; the star's point is toward the leading edge
      if ((c.q[0] < 0) === w.top) { const o = wing.at(starOnWing.out); k = insigniaAt(w.out - starOnWing.out, -(c.station - (-o.le[2] + starOnWing.f * o.chord)), starOnWing.radius) }
    }
    if (k) coat(c, k === 1 ? BLUE : WHITE, 0.7)
  } }

  // ---- group, squadron and ship ----
  // 91st Bomb Group: a black triangle with a white A on the fin and the upper right wing; 1st Combat Wing red on the
  // fin's top, the wing tips and the tailplane's tips. 324th Squadron: DF ahead of the star, the ship's letter aft
  // of the waist window. Her tail number under the triangle, her letter under that.
  const CODE = 1.0, NUMBER = 0.381, CALL = 0.61                                 // heights of the letters, m: codes, 15 in figures, a 24 in call letter
  const widthOf = (text, h) => (text.length * 5 - 1) / 6 * h
  // a line of block capitals on the hull's or the fin's side, read from outside: on the left side it runs aft
  const written = (c, text, h, start, foot) => blockInk(text, (c.m[0] < 0 ? c.station - start : start + widthOf(text, h) - c.station) / h, (c.q[1] - foot) / h)
  // an upright triangle, base `base` wide with its foot at y = 0 and its middle at x = 0
  const inTriangle = (x, y, base) => y >= 0 && y <= base * 0.866 && Math.abs(x) <= (base * 0.866 - y) / 1.732
  const finMark = { base: 1.45, foot: 2.1, station: 18.25 }                     // the triangle on the fin
  const wingMark = { base: 2.0, out: wing.span - 6.6, f: 0.62 }                 // and on the upper right wing, its point forward
  const markings = { kind: 'group, squadron and ship', paint(c) {
    if (c.mat === 'glass') return
    if (c.part === 'fuselage' && Math.abs(c.m[0]) > 0.3) {
      const foot = hull.middle(starOnHull.station) + 0.08 - CODE / 2
      if (lettered && (written(c, ship.code, CODE, starOnHull.station - 2.125 * starOnHull.radius - 0.3 - widthOf(ship.code, CODE), foot) || written(c, ship.letter, CODE, 14.0, foot + 0.12))) coat(c, drab ? PALE : BLACK, 0.8)
    } else if (kind(c) === 'fin' || c.part === 'rudder') {
      if (c.q[1] > fin.top - 1.15) return coat(c, RED, 0.75)
      if (Math.abs(c.m[0]) < 0.3) return
      const x = c.station - finMark.station, y = c.q[1] - finMark.foot
      if (inTriangle(x, y, finMark.base)) {
        const h = 0.5, lit = blockInk(ship.group, (c.m[0] < 0 ? x : -x) / h + 1 / 3, (y - 0.14) / h)
        return coat(c, lit ? WHITE : BLACK, 0.8)
      }
      const start = finMark.station - widthOf(ship.tail, NUMBER) / 2
      if (lettered && (written(c, ship.tail, NUMBER, start, finMark.foot - 0.62) || written(c, ship.letter, CALL, finMark.station - widthOf(ship.letter, CALL) / 2, finMark.foot - 1.42))) coat(c, drab ? YELLOW : BLACK, 0.8)
    } else if (is(c, 'wings', 'flap', 'aileron')) {
      const w = where(c)
      if (w.out > wing.span - 2.0) return coat(c, RED, 0.75)
      if (w.top && c.q[0] > 0) {
        const o = wing.at(wingMark.out), x = w.out - wingMark.out, y = (-o.le[2] + wingMark.f * o.chord) - c.station
        if (inTriangle(x, y, wingMark.base)) coat(c, blockInk(ship.group, x / 0.7 + 1 / 3, (y - 0.2) / 0.7) ? WHITE : BLACK, 0.8)
      }
    } else if (is(c, 'tailplane', 'elevator')) {
      if (Math.abs(c.q[0]) > tailplane.span - 1.4) coat(c, RED, 0.75)
    }
  } }

  // ---- propellers: black, the last four inches of each blade yellow ----
  const blades = { kind: 'propeller tips', paint(c) {
    if (!is(c, 'propeller blades')) return
    const e = engineAt(c)
    if (Math.hypot(c.q[0] - e.x, c.q[1] - e.y) > 3.531 / 2 - 0.102) coat(c, YELLOW, 0.6)
  } }
  // ---- the engines, and the air they breathe ----
  // A cylinder's cooling fins, as bands across it; and the intakes in the wing's leading edge between the
  // nacelles and outboard of them (oil cooler, intercooler, carburettor): dark mouths.
  const INTAKES = [4.2, 4.78, 5.36, 7.75]                                       // metres out along the wing
  const breathing = { kind: 'fins and intakes', paint(c) {
    if (c.part === 'engines') {
      const e = engineAt(c), r = Math.hypot(c.q[0] - e.x, c.q[1] - e.y)
      if (r > 0.31 && r < 0.72 && c.station > e.disc + 0.5 && c.station < e.disc + 0.75) { const f = r / 0.035 - Math.floor(r / 0.035); c.high += f < 0.5 ? 0.5 : -0.5; if (f >= 0.5) { c.col[0] *= 0.7; c.col[1] *= 0.7; c.col[2] *= 0.7 } }
    } else if (kind(c) === 'wings') {
      const w = where(c), out = INTAKES.find(u => Math.abs(w.out - u) < 0.2)
      if (out && w.f < 0.035 && Math.abs(c.m[2]) > 0.55 && Math.pow((w.out - out) / 0.2, 2) + Math.pow(w.f / 0.035, 2) < 1) { coat(c, BLACK, 0.9); c.high -= 1.5 }
    }
  } }

  // The main wheels' wells, under the inboard nacelles: not cut, painted. A dark opening the shape of the tyre and
  // the leg folded forward of its pin, with a bright edge round it, so that the folded tyre sits in a hole and
  // the leg of a ship on the ground comes out of one.
  const main = landing.main, WELL = { tyre: [4.02, 5.66, 0.3], leg: [5.6, main.trunnion[0] + 0.14, 0.15] }        // [from station, to station, half its width]
  const wells = { kind: 'wheel wells', paint(c) {
    if (c.part !== 'nacelles' || c.m[1] > -0.35) return
    const side = Math.abs(c.q[0]), deep = (from, to, mid, half) => Math.min(c.station - from, to - c.station, half - Math.abs(side - mid))
    // how far inside the opening's edge this point is: the tyre's part, or the leg's
    const d = Math.max(deep(WELL.tyre[0], WELL.tyre[1], landing.track / 2, WELL.tyre[2]), deep(WELL.leg[0], WELL.leg[1], main.leg, WELL.leg[2]))
    if (d > 0) { coat(c, BLACK, 0.95); c.high -= 2 } else if (d > -0.02) { c.high += 0.6; c.col[0] *= 0.75; c.col[1] *= 0.75; c.col[2] *= 0.75 }
  } }

  // ---- inside, and the chin turret ----
  // What is inside the hull is in the shade of it. Nothing in the picture casts that shade, so it is painted: the
  // nose compartment, under its Plexiglas, less than the rest.
  const inside = { kind: 'the shade inside', paint(c) {
    // the wings' roots come through the radio room, where the real wing has ended: there they are painted as the
    // room's lining, and read as the shelves along its sides
    if (kind(c) === 'wings' && c.station > 7.84 && c.station < 10.2 && Math.hypot(c.q[0], c.q[1] - hull.middle(c.station)) < hull.radius(c.station)) { coat(c, colour('#34453a'), 0.85); c.col[0] *= 0.55; c.col[1] *= 0.55; c.col[2] *= 0.55; return }
    if (!is(c, 'lining', 'bulkheads', 'cabin', 'nose compartment', 'aft compartments', 'bombs')) return
    // a bulkhead faces along the hull, into whatever light comes in at the nose: it is darkest
    const k = c.part === 'bulkheads' ? 0.45 : c.part === 'nose compartment' || c.station < 2.7 ? 0.8 : 0.55
    c.col[0] *= k; c.col[1] *= k; c.col[2] *= k
  } }
  // ---- small fittings, as paint ----
  // Trim tabs (a joint round each), fuel filler caps on top of the wing, the coloured lamps at the wing tips, and
  // the ball turret's round window and the door in its back, which turn with the ball.
  const ballGuns = guns.find(g => g.name === 'ball turret'), LENS = [0.02, 0.03, 0.04]
  const TABS = { elevator: [0.7, 2.3, 0.86], rudder: [1.35, 2.75, 0.88], aileron: [9.2, 10.9, 0.9] }       // from, to along the span; from this share of the chord back
  const CAPS = [[2.6, 0.3], [4.85, 0.3], [8.3, 0.28], [10.6, 0.3]]                                        // [metres out, share of the chord]
  const edgeOf = (v, a, b, w) => Math.abs(v - a) < w || Math.abs(v - b) < w
  const fittings = { kind: 'small fittings', paint(c) {
    if (c.part === 'ball turret' && c.mat === 'aluminium') {
      const [turn, aim] = heading(ballGuns, settings), q = v3turn(v3turn(c.q, { y: -turn }, ballGuns.pivot), { x: aim }, ballGuns.pivot)
      const d = v3scale(v3sub(q, ballGuns.pivot), 1 / 0.559)
      if (d[2] > 0.93) { coat(c, LENS, 0.12); c.high -= 0.3 }                                             // the gunner's window, between the guns
      else if (d[2] > 0.9) { c.high += 0.8; c.rough = 0.6 }                                               // its frame
      else if (d[2] < -0.35 && Math.abs(d[0]) < 0.5 && d[1] > -0.35 && d[1] < 0.8 && (edgeOf(Math.abs(d[0]), 0.5, 9, 0.03) || edgeOf(d[1], -0.35, 0.8, 0.03))) { c.col[0] *= 0.45; c.col[1] *= 0.45; c.col[2] *= 0.45; c.high -= 0.5 }   // the door
      return
    }
    const surface = ['elevator', 'rudder', 'aileron'].find(k => is(c, k)), tab = surface && TABS[surface]
    if (tab && (surface !== 'aileron' || c.part === 'left aileron')) {
      const w = where(c)
      if (w.out > tab[0] - 0.012 && w.out < tab[1] + 0.012 && w.f > tab[2] - 0.006 && (edgeOf(w.out, tab[0], tab[1], 0.012) || Math.abs(w.f - tab[2]) < 0.006)) { c.col[0] *= 0.4; c.col[1] *= 0.4; c.col[2] *= 0.4; c.high -= 0.5 }
    }
    if (kind(c) === 'wings') {
      const w = where(c)
      if (w.top) for (const [out, f] of CAPS) { const r = Math.hypot(w.out - out, (w.f - f) * w.chord); if (r < 0.075) { if (r < 0.05) coat(c, RED, 0.5); else { c.col[0] *= 0.5; c.col[1] *= 0.5; c.col[2] *= 0.5 } c.high += r < 0.05 ? 0.6 : -0.4 } }
      // the tip lamps: red on the left, green on the right, in the leading edge of the tip
      if (w.out > wing.span - 0.2 && w.f < 0.3) coat(c, c.q[0] < 0 ? colour('#c0180f') : colour('#0f9a3c'), 0.15)
    }
  } }

  // The instrument panel faces the pilots: rows of dials, pale rims and needles on black.
  const dials = { kind: 'the instrument panel', paint(c) {
    if (c.part !== 'cabin' || c.m[2] > -0.8 || Math.abs(c.station - 3.245) > 0.01 || c.q[1] < 0.72 || c.q[1] > 1.04) return
    const u = (c.q[0] + 0.605) / 0.11, v = (c.q[1] - 0.72) / 0.105, r = Math.hypot(u - Math.floor(u) - 0.5, v - Math.floor(v) - 0.5)
    if (r < 0.4 && r > 0.31) { coat(c, WHITE, 0.6); c.col[0] *= 0.5; c.col[1] *= 0.5; c.col[2] *= 0.5 }
    else if (r < 0.31) c.high -= 0.4
  } }
  // The chin turret's housing is moulded phenolic painted aluminium, duller than the Alclad round it; the two slots
  // its guns rise and fall in are closed by dark canvas. The slots turn with the housing.
  const chin = guns.find(g => g.name === 'chin turret guns'), CANVAS = colour('#2b2a26')
  const turret = { kind: 'the chin turret', paint(c) {
    if (c.part !== 'chin turret') return
    c.metal = 0.5; c.rough = 0.55
    const q = v3turn(c.q, { y: -heading(chin, settings)[0] }, chin.pivot), x = Math.abs(q[0] - chin.pivot[0]) - chin.across[1], ahead = q[2] - chin.pivot[2], up = q[1] - chin.pivot[1]
    if (ahead > 0.1 && Math.abs(x) < 0.045 && up < 0.2) { coat(c, CANVAS, 0.9); c.high -= 0.6 }
    else if (ahead > 0.1 && Math.abs(x) < 0.055 && up < 0.21) c.high += 0.5      // the slot's raised edge
  } }

  // ---- what flying has done to her ----
  // smooth noise 0..1 along a line
  const wave = (v, e) => { const i = Math.floor(v), f = v - i, a = sheetTone(i, e, 0, 5), b = sheetTone(i + 1, e, 0, 5), t = f * f * (3 - 2 * f); return a + (b - a) * t }
  // Exhaust from the turbo-supercharger under each nacelle: a brown-grey stain down the nacelle's belly and the
  // wing's underside behind it, widening as it goes. Oil thrown back from the cowl flaps: thin dark streaks along
  // the nacelle and over the wing behind it. The pipes and the turbos themselves are steel the heat has
  // coloured: dull, brown and blue-grey in bands along the pipe, whatever the ship's wear.
  const stained = { kind: 'exhaust and oil', paint(c) {
    if (c.part === 'turbos') {
      const heat = wave(c.station * 7, c.seed + 5), brown = colour('#57402f'), blue = colour('#3d4148')
      coat(c, [0, 1, 2].map(k => brown[k] + (blue[k] - brown[k]) * heat), 0.72)
      c.metal = 0.4
      return
    }
    if (!wear || c.mat === 'glass' || !is(c, 'nacelles', 'wings', 'flap')) return
    const e = engineAt(c), side = c.q[0] - e.x, back = c.station - e.disc
    if (back < 1.1 || Math.abs(side) > 1.1) return
    const under = c.m[1] < -0.2
    // exhaust: from the turbo, on the underside
    if (under && back > e.turbo) {
      const run = back - e.turbo, wide = 0.2 + 0.09 * run, streak = wave(side * 14 + e.number * 9, c.seed + e.number), fade = Math.max(0, 1 - run / 5.5)
      const k = Math.max(0, 1 - Math.abs(side + 0.1 * Math.sign(e.x)) / wide) * fade * (0.55 + 0.45 * streak) * wear * 1.5
      if (k > 0.02) { const m = Math.min(0.85, k); c.col[0] += (0.045 - c.col[0]) * m; c.col[1] += (0.04 - c.col[1]) * m; c.col[2] += (0.036 - c.col[2]) * m; c.metal *= 1 - m; c.rough += (0.9 - c.rough) * m }
    }
    // oil: streaks that start at the cowl flaps, each its own length
    const a = Math.atan2(side, c.q[1] - e.y), lane = Math.floor(a * 9), length = 0.6 + 2.6 * sheetTone(lane, e.number, c.seed, 7), start = 1.25 + 0.3 * sheetTone(lane, e.number, c.seed, 8)
    if (sheetTone(lane, e.number, c.seed, 9) < 0.25 + 0.45 * wear && back > start && back < start + length) {
      const across = Math.abs(a * 9 - lane - 0.5) * 2, k = Math.max(0, 1 - across * 1.6) * (1 - (back - start) / length) * wear * 1.3
      if (k > 0.02) { const m = Math.min(0.8, k); c.col[0] += (0.02 - c.col[0]) * m; c.col[1] += (0.017 - c.col[1]) * m; c.col[2] += (0.012 - c.col[2]) * m; c.metal *= 1 - 0.6 * m; c.rough += (0.3 - c.rough) * m }
    }
  } }

  return [own, sheets, fabric, antiGlare, boots, breathing, wells, insignia, markings, blades, fittings, dials, inside, turret, stained]
})
