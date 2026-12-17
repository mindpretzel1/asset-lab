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
  const metal = c => is(c, 'fuselage', 'wings', 'flap', 'tailplane', 'fin', 'dorsal fin', 'nacelles', 'cowling', 'bomb door', 'chin turret', 'tail canopy')
  // paint over metal: the colour, dull, and no longer a mirror
  const coat = (c, col, rough = 0.85) => { c.col[0] = col[0]; c.col[1] = col[1]; c.col[2] = col[2]; c.metal = 0; c.rough = rough }
  // a number 0..1 that is the same all over one sheet of metal and differs from the next
  const sheetTone = (a, b, d, e) => { const v = Math.sin(a * 127.1 + b * 311.7 + d * 74.7 + e * 19.3) * 43758.5453; return v - Math.floor(v) }
  const bump = t => 4 * t * (1 - t)                                             // 0 at a sheet's edges, 1 in its middle
  const darken = (c, k) => { c.col[0] *= k; c.col[1] *= k; c.col[2] *= k }
  const toward = (c, col, m) => { c.col[0] += (col[0] - c.col[0]) * m; c.col[1] += (col[1] - c.col[1]) * m; c.col[2] += (col[2] - c.col[2]) * m }
  // How much of one point of the sheet a line covers: the line is `half` metres wide each side of its middle, and
  // the point's own middle is `d` metres from it. A line thinner than a point darkens it by its share and no more.
  const covers = (c, d, half) => { const dot = c.dot || 0.02; return Math.max(0, Math.min(1, 2 * half / dot, (half - d) / dot + 0.5)) }
  // ---- whose markings ----
  // The player's aircraft wears the 91st's markings as the game's docs/MARKINGS.md has them, whatever its seed, on
  // serial 43-60417: invented, above the last serial of the 1943 series, so that it matches no real aircraft
  // (reference.js says where that is from). A ship of the formation is another of the 91st: its squadron (322nd LG,
  // 323rd OR, 324th DF, 401st LL), letter and tail number go by its seed, and one in four is an older ship still in
  // olive drab over grey. Its number is from the same invented range, 43-60500 to 43-60999.
  const formation = settings.ship === 1, chance = salt => sheetTone(settings.seed, salt, 0, 9), pick = (list, salt) => list[Math.floor(chance(salt) * list.length)]
  const ship = formation
    ? { code: pick(['LG', 'OR', 'DF', 'LL'], 1), letter: pick('BCDEFGHJKLMNOPQRSTUVWXYZ'.split(''), 2), tail: '36' + String(500 + Math.floor(chance(3) * 500)).padStart(4, '0'), group: 'A' }
    : { code: 'DF', letter: 'A', tail: '360417', group: 'A' }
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
  // The hull is skinned in long sheets laid in rows along it. A row is 40 degrees of the hull's round, counted from
  // the keel up; a sheet is four frames long, and one row's joints do not fall where its neighbours' do. A wing's
  // sheets lie along the span between its spars, four ribs long. Every frame, rib and stringer under a sheet shows
  // as a row of rivets. Each sheet has its own tone and polish, as it came from the mill.
  // A joint between two sheets is a hairline: a few millimetres of shadow where one laps the other. One point of
  // the hero's sheet covers 19 mm of her, so a line is painted by how much of each point it covers (`covers()`):
  // drawn as whole points it was a fat line and a regular grid, and thinner than a point it was a row of dashes.
  const frames = [0.73, 1.3, 1.9, 2.5, 2.78, 3.47, 3.95, 4.4, 5.23, 5.9, 6.55, 7.2, 7.84, 8.7, 9.3, 10.2, 11, 11.9, 12.8, 13.8, 14.3, 15.2, 16.2, 17.2, 18.2, 19.05, 19.9, 20.6, 21.3]
  const ROW = 40                                                                // degrees of the hull's round to a row of sheets
  const LONG = 4                                                                // frames, or ribs, to a sheet's length
  const STAGGER = [0, 2, 1, 3, 1]                                               // where each row's joints fall, in frames: the keel's row first
  const joints = STAGGER.map(shift => frames.filter((f, i) => (i + shift) % LONG === 0))
  const spars = [0.12, 0.42, 0.8]                                               // a wing's joints along the span, as shares of its chord
  const stringers = [0.26, 0.6]                                                 // and the rows of rivets between them
  const bay = hull.openings.find(o => o.name === 'bomb doors')
  const METAL = 0.47                                                            // how light clean Alclad is
  const SEAM = 0.003                                                            // half the width of a joint's shadow, m
  const RIVETS = 0.006                                                          // half the width of a row of rivets, m
  // How much one sheet differs from the next: 0 is one sheet all over, 1 the first pass, which read as a quilt.
  // TONE is how light it is, POLISH how sharply it mirrors. Range 0 to 1.
  const TONE = 0.35, POLISH = 0.25
  // seam, rivets: metres to the nearest joint, and to the nearest row of rivets. pillow: 0 on a frame or a
  // stringer, 1 in the middle of the bay between them, where the sheet is drawn in a little.
  const sheet = (c, i, j, k, seam, rivets, pillow) => {
    // which sheets are bright and which dull is the ship's own: it goes by her seed
    const tone = sheetTone(i, j, k, 1 + c.seed * 7.7), polish = sheetTone(i, j, k, 2 + c.seed * 7.7), warm = sheetTone(i, j, k, 3 + c.seed * 7.7)
    // one sheet in ten is from another batch, or has been replaced: duller and darker than its neighbours
    const odd = sheetTone(i, j, k, 4 + c.seed * 7.7) < 0.1, lit = METAL * (0.97 + 0.34 * TONE * (tone - 0.5)) * (odd ? 1 - 0.2 * TONE : 1)
    c.col[0] = lit * (1 + 0.03 * (warm - 0.5)); c.col[1] = lit; c.col[2] = lit * (1.015 - 0.03 * (warm - 0.5))
    c.metal = 1; c.rough = 0.38 + 0.24 * POLISH * (polish - 0.5) + (odd ? 0.2 * POLISH : 0)
    // camouflage: olive drab above, grey below, each sheet faded a little differently
    if (drab) { const paint = c.m[1] < -0.35 ? GREY : OLIVE, fade = 1.05 + 0.4 * TONE * (tone - 0.5); c.col[0] = paint[0] * fade; c.col[1] = paint[1] * fade; c.col[2] = paint[2] * fade; c.metal = 0; c.rough = 0.8 + 0.1 * polish }
    c.high -= 0.15 * pillow
    const joint = covers(c, seam, SEAM), row = joint ? 0 : covers(c, rivets, RIVETS)
    if (joint) { darken(c, 1 - 0.7 * joint); c.high -= 0.3 * joint; c.rough += (0.75 - c.rough) * joint }
    else if (row) { darken(c, 1 - 0.14 * row); c.high -= 0.12 * row }             // each rivet draws the sheet in round it, and holds dirt
  }
  const between = (list, v) => { let k = 0; while (k < list.length && list[k] < v) k++; const a = k ? list[k - 1] : list[0] - 1, b = k < list.length ? list[k] : list[list.length - 1] + 1; return { k, lo: v - a, hi: b - v, f: (v - a) / (b - a) } }
  const part01 = v => v - Math.floor(v)
  const sheets = { kind: 'sheets of metal', paint(c) {
    if (c.mat !== 'aluminium' || !metal(c)) return
    if (is(c, 'fuselage', 'bomb door', 'dorsal fin', 'chin turret', 'tail canopy')) {
      const r = hull.radius(c.station), round = Math.abs(Math.atan2(c.q[0], hull.middle(c.station) - c.q[1])) / DEG       // degrees round from the keel, 0 to 180
      const frame = between(frames, c.station), arc = DEG * r
      // a bomb door is one sheet, with a stiffener across it every foot and one along its middle
      if (kind(c) === 'bomb door') { const across = (c.station - bay.from) / 0.3; return sheet(c, 0, 9, c.q[0] > 0 ? 1 : 0, 9, Math.min(Math.abs(across - Math.round(across)) * 0.3, Math.abs(round - 22) * arc), bump(part01(across))) }
      const at = (round + ROW / 2) / ROW, row = Math.min(STAGGER.length - 1, Math.floor(at)), f = at - row, s = between(joints[row], c.station)
      sheet(c, s.k, row, row && c.q[0] > 0 ? 1 : 0, Math.min(s.lo, s.hi, Math.min(f, 1 - f) * ROW * arc), Math.min(frame.lo, frame.hi, Math.abs(f - 0.5) * ROW * arc), bump(frame.f) * bump(part01(f * 2)))
    } else if (is(c, 'nacelles', 'cowling')) {
      // rings 0.7 m long, each of four sheets, and each ring's joints half a sheet round from the last ring's
      const e = engineAt(c), back = c.station - e.disc, a = Math.atan2(c.q[0] - e.x, c.q[1] - e.y) / DEG + 180
      const i = Math.floor(back / 0.7), fi = back / 0.7 - i, turned = a / 90 + (i & 1) / 2, j = Math.floor(turned), fa = turned - j, arc = 90 * DEG * 0.7
      sheet(c, i, j % 4, 10 + e.number, Math.min(Math.min(fi, 1 - fi) * 0.7, Math.min(fa, 1 - fa) * arc), Math.abs(fa - 0.5) * arc, bump(fi) * bump(part01(fa * 2)))
    } else {
      const w = where(c)
      if (!w) return
      const rib = kind(c) === 'fin' ? 0.55 : c.part === 'tailplane' ? 0.5 : 0.76, s = between(spars, w.f), u = w.out / rib, along = (u + STAGGER[s.k]) / LONG, i = Math.floor(along), fi = along - i
      const seam = Math.min(Math.min(fi, 1 - fi) * LONG * rib, Math.min(s.lo, s.hi) * w.chord)
      const rivets = Math.min(Math.abs(u - Math.round(u)) * rib, ...stringers.map(x => Math.abs(w.f - x) * w.chord))
      sheet(c, i, s.k, (w.top ? 20 : 30) + (c.q[0] > 0 ? 1 : 0) + (kind(c) === 'fin' ? 4 : c.part === 'tailplane' ? 8 : 0), seam, rivets, bump(part01(u)) * bump(s.f > 1 ? 0 : Math.max(0, Math.min(1, s.f))))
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
  // Under it the tail number, and under that the call letter, standing clear of the tail gunner's canopy, whose top
  // is 0.9 m up at the fin's foot: set lower, the canopy hid a fifth of the letter.
  const finLines = { number: finMark.foot - 0.48, call: finMark.foot - 1.15 }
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
      if (lettered && (written(c, ship.tail, NUMBER, start, finLines.number) || written(c, ship.letter, CALL, finMark.station - widthOf(ship.letter, CALL) / 2, finLines.call))) coat(c, drab ? YELLOW : BLACK, 0.8)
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

  // The main wheels' wells, under the inboard nacelles. The hero's are built: troughs in the nacelle, whose walls
  // and roof come in their own dull paint, and are in the nacelle's shade. The middle and far versions have no
  // triangles for that: theirs are painted. A dark opening the shape of the tyre and the leg folded forward of
  // its pin, with a bright edge round it, so that the folded tyre sits in a hole.
  const main = landing.main, WELL = { tyre: [4.02, 5.66, 0.3], leg: [5.6, main.trunnion[0] + 0.14, 0.15] }        // [from station, to station, half its width]
  const wells = { kind: 'wheel wells', paint(c) {
    // the wing's leading edge crosses the hero's tyre trough and is its roof there: the well's paint, not bare metal
    if (settings.detail > 1 && kind(c) === 'wings') { const e = engineAt(c); if (e.inboard && Math.abs(c.q[0] - e.x) < 0.6 && c.station < e.disc + 2.95) { coat(c, colour(landing.wellPaint), 0.6); darken(c, 0.5) } return }
    if (c.part !== 'nacelles') return
    if (c.mat !== 'aluminium') return darken(c, 0.5)
    if (settings.detail > 1 || c.m[1] > -0.35) return
    const side = Math.abs(c.q[0]), deep = (from, to, mid, half) => Math.min(c.station - from, to - c.station, half - Math.abs(side - mid))
    // how far inside the opening's edge this point is: the tyre's part, or the leg's
    const d = Math.max(deep(WELL.tyre[0], WELL.tyre[1], landing.track / 2, WELL.tyre[2]), deep(WELL.leg[0], WELL.leg[1], main.leg, WELL.leg[2]))
    if (d > 0) { coat(c, BLACK, 0.95); c.high -= 2 } else if (d > -0.02) { c.high += 0.6; darken(c, 0.75) }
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
  // Trim tabs (a hairline round each), fuel filler caps on top of the wing, and the ball turret's round window and
  // the door in its back, which turn with the ball. The wing tips' lamps are built (wings.js): small lenses of
  // coloured glass. The game draws everything that is glass in its one glass colour, so they are a deep glossy
  // paint here: red on the left, green on the right, and not lit.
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
    if (kind(c) === 'wing tip lamp') { c.rough = 0.08; c.metal = 0; return }
    const surface = ['elevator', 'rudder', 'aileron'].find(k => is(c, k)), tab = surface && TABS[surface]
    if (tab && (surface !== 'aileron' || c.part === 'left aileron')) {
      const w = where(c)
      const front = (tab[2] - w.f) * w.chord, line = w.out > tab[0] - 0.03 && w.out < tab[1] + 0.03 && front < 0.03 ? covers(c, Math.min(Math.abs(w.out - tab[0]), Math.abs(w.out - tab[1]), Math.abs(front)), SEAM) : 0
      if (line) { darken(c, 1 - 0.7 * line); c.high -= 0.4 * line }
    }
    if (kind(c) === 'wings') {
      const w = where(c)
      if (w.top) for (const [out, f] of CAPS) { const r = Math.hypot(w.out - out, (w.f - f) * w.chord); if (r < 0.075) { if (r < 0.05) coat(c, RED, 0.5); else { c.col[0] *= 0.5; c.col[1] *= 0.5; c.col[2] *= 0.5 } c.high += r < 0.05 ? 0.6 : -0.4 } }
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
  // where fluid leaves the belly, and how far back it shows: [from station, metres it runs, half its width at the start]
  const DRIPS = [[bay.to, 4.5, 0.3], [ballGuns.pivot[2] * -1 + 0.5, 3.5, 0.25], [17.0, 2.5, 0.15]]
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
    if (!wear || c.mat === 'glass') return
    // What the slipstream carries back along the belly: oil and hydraulic fluid from the bomb bay, from the ball
    // turret's ring and from the tail wheel's well, in thin lanes that fade as they go.
    if (is(c, 'fuselage', 'bomb door') && c.m[1] < -0.5 && Math.abs(c.q[0]) < 0.7) {
      let k = 0
      DRIPS.forEach(([from, length, half], n) => {
        const run = c.station - from
        if (run > 0 && run < length && Math.abs(c.q[0]) < half + 0.04 * run) k = Math.max(k, (1 - run / length) * Math.pow(wave(c.q[0] * 21 + n * 5.3, c.seed + 40 + n), 2) * Math.max(0, 1 - Math.abs(c.q[0]) / (half + 0.04 * run)))
      })
      const m = Math.min(0.7, k * (0.3 + 1.3 * wear))
      if (m > 0.02) { toward(c, [0.03, 0.026, 0.02], m); c.metal *= 1 - 0.7 * m; c.rough += (0.5 - c.rough) * m }
      return
    }
    if (!is(c, 'nacelles', 'wings', 'flap')) return
    const e = engineAt(c), side = c.q[0] - e.x, back = c.station - e.disc
    if (back < 1.1 || Math.abs(side) > 1.4) return
    const under = c.m[1] < -0.2
    // Exhaust: from the turbo back, on the underside, as far as the flap's trailing edge. The plume's edges leave
    // soot; its hot middle, for the first two metres, a pale ash.
    if (under && back > e.turbo) {
      const run = back - e.turbo, wide = 0.3 + 0.12 * run, off = Math.abs(side + 0.1 * Math.sign(e.x)) / wide
      const streak = wave(side * 14 + e.number * 9, c.seed + e.number), fade = Math.max(0, 1 - run / 7)
      const k = Math.max(0, 1 - off) * fade * (0.55 + 0.45 * streak) * (0.4 + 1.6 * wear)
      if (k > 0.02) {
        const m = Math.min(0.9, k), ash = Math.max(0, 1 - off * 2.4) * Math.max(0, 1 - run / 2.2) * 0.2
        toward(c, [0.045 + ash, 0.04 + ash * 0.95, 0.036 + ash * 0.85], m); c.metal *= 1 - m; c.rough += (0.9 - c.rough) * m
      }
    }
    // oil: streaks that start at the cowl flaps, each its own length
    // More of them underneath, and longer: that is where oil ends up.
    const a = Math.atan2(side, c.q[1] - e.y), lane = Math.floor(a * 9), low = Math.abs(a) > 2 ? 1 : 0, length = 0.6 + low + 2.6 * sheetTone(lane, e.number, c.seed, 7), start = 1.25 + 0.3 * sheetTone(lane, e.number, c.seed, 8)
    if (sheetTone(lane, e.number, c.seed, 9) < 0.25 + 0.25 * low + 0.45 * wear && back > start && back < start + length) {
      const across = Math.abs(a * 9 - lane - 0.5) * 2, k = Math.max(0, 1 - across * 1.6) * (1 - (back - start) / length) * wear * 1.3
      if (k > 0.02) { const m = Math.min(0.8, k); c.col[0] += (0.02 - c.col[0]) * m; c.col[1] += (0.017 - c.col[1]) * m; c.col[2] += (0.012 - c.col[2]) * m; c.metal *= 1 - 0.6 * m; c.rough += (0.3 - c.rough) * m }
    }
  } }

  return [own, sheets, fabric, antiGlare, boots, breathing, wells, insignia, markings, blades, fittings, dials, inside, turret, stained]
})
