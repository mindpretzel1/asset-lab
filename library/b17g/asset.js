// The Boeing B-17G Flying Fortress, block 100-BO: our ship, and every ship of the formation. Natural metal, chin
// turret, the Cheyenne tail turret. (Her waist windows are still opposite each other, as on earlier blocks: see
// the deviations in her reference.)
//
// Coordinates are the aircraft's own. z = 0 is the tip of the nose and the aircraft points along +z, so a place
// along it is a STATION: metres aft of the nose tip, at z = -station. y = 0 is the middle of the hull's largest
// circle (the belly is 1.143 m below it). +x is the aircraft's right.
// Every number is from docs/round-5/SPEC.md, which says how each was got and how far it can be trusted.

const _DEG = Math.PI / 180
const _HALF_SPAN = 31.633 / 2

// ---- the hull ----
// Its lines, [station, height]. The shell is a circle between `belly` and `crown`; from the windscreen to the back
// of the radio room a decking is built on top of it, up to `deck`.
const _belly = curveThrough([[0, 0.08], [0.18, -0.16], [0.36, -0.36], [0.55, -0.55], [0.73, -0.62], [1.8, -0.95], [2.55, -1.0], [3.65, -1.1], [5.0, -1.143], [12.4, -1.143], [13.5, -1.06], [14.6, -0.97], [15.7, -0.88], [17.9, -0.67], [19.0, -0.58], [20.2, -0.468], [21.0, -0.395], [21.6, -0.34], [21.9, -0.295], [22.07, -0.25]])
const _crown = curveThrough([[0, 0.08], [0.18, 0.37], [0.36, 0.48], [0.55, 0.59], [0.73, 0.67], [1.09, 0.81], [1.46, 0.9], [2.0, 1.02], [2.74, 1.065], [5.5, 1.143], [7.0, 1.143], [10.2, 1.04], [12.4, 0.946], [14.6, 0.837], [16.8, 0.718], [19.0, 0.55], [20.2, 0.505], [20.8, 0.42], [21.3, 0.4], [21.6, 0.38], [21.9, 0.326], [22.07, 0.28]])
const _deck = curveThrough([[2.78, 1.065], [3.1, 1.3], [3.5, 1.45], [3.65, 1.473], [7.0, 1.473], [8.0, 1.4], [9.1, 1.25], [10.2, 1.04]])
const _hull = {
  belly: _belly, crown: _crown,
  nose: 0.73,                                   // the Plexiglas nose bolts on here
  end: 22.07,                                   // the last frame: the flat face of the tail turret, where its guns come out
  decking: [2.78, 10.2],                        // foot of the windscreen to the back of the radio room
  metal: '#b3b7bb',                             // bare aluminium sheet
  // the top of the hull at a station: the decking where there is one
  top: s => s > 2.78 && s < 10.2 ? Math.max(_deck(s), _crown(s)) : _crown(s),
  middle: s => (_crown(s) + _belly(s)) / 2,     // the middle of the round shell
  radius: s => (_crown(s) - _belly(s)) / 2,
  // The frame at a station, as a ring for loft(): its points start at the top and go round toward the right.
  // shrink: metres inside the skin (a bulkhead, a lining).
  frame(s, sides, shrink = 0) {
    const r = this.radius(s) - shrink, mid = this.middle(s)
    return ovalRing({ at: [0, mid, -s], width: 2 * r, up: this.top(s) - mid - shrink, down: r, sides })
  },
  // a point of the skin: degrees round from the top, toward the right
  skin(s, degrees, off = 0) {
    const r = this.radius(s) + off, mid = this.middle(s), c = Math.cos(degrees * _DEG)
    return [r * Math.sin(degrees * _DEG), mid + (c >= 0 ? this.top(s) - mid + off : r) * c, -s]
  },
  // Openings in the skin: [from station, to station], and degrees round from the top on the right side. `both`:
  // the same on the left. glass: it is a pane; otherwise something closes it that moves (a door) or sits in it.
  // Degrees are whole numbers of the skin's 9 degree faces, and of the middle version's 18 where they can be.
  openings: [
    { name: 'windscreen', from: 2.87, to: 3.47, angles: [-36, 36], glass: true },
    { name: 'cockpit side windows', from: 3.52, to: 4.4, angles: [27, 54], both: true, glass: true },
    { name: 'left cheek window', from: 1.3, to: 1.9, angles: [-81, -54], glass: true },
    { name: 'right cheek window', from: 1.9, to: 2.5, angles: [54, 81], glass: true },
    // the nose's small windows: with the gun's window, three a side (the Boeing markings drawing). small: only the
    // hero version cuts them
    { name: 'left nose window, middle', from: 2.02, to: 2.3, angles: [-72, -54], glass: true, small: true },
    { name: 'left nose window, rear', from: 2.4, to: 2.66, angles: [-72, -54], glass: true, small: true },
    { name: 'right nose window, front', from: 1.2, to: 1.46, angles: [54, 72], glass: true, small: true },
    { name: 'right nose window, middle', from: 1.54, to: 1.8, angles: [54, 72], glass: true, small: true },
    { name: 'radio room windows', from: 8.7, to: 9.3, angles: [36, 63], both: true, glass: true },
    { name: 'radio room hatch', from: 9.6, to: 10.2, angles: [-18, 18] },                  // open on this block: the gun fires through it
    { name: 'waist windows', from: 12.8, to: 13.8, angles: [54, 99], both: true, glass: true },
    // the tail gunner's: a window low on each flank, under his canopy
    { name: 'tail gunner\'s side windows', from: 20.45, to: 21.05, angles: [36, 63], both: true, glass: true },
    { name: 'bomb doors', from: 5.3, to: 7.8, angles: [153, 207] },                         // from where the wing's underside meets the hull
    { name: 'entry door', from: 15.2, to: 15.9, angles: [63, 135] },
    { name: 'tail wheel well', from: 15.9, to: 17.0, angles: [162, 198] },
  ],
  // the hull as a version of that detail cuts it: only the hero has the small openings
  level(detail) { return detail > 1 ? this : Object.assign(Object.create(this), { openings: this.openings.filter(o => !o.small) }) },
  // the bomb doors' hinge, degrees round from the top: the bay's edge, at a face of the skin as that version has them
  doorHinge: detail => detail === 1 ? 162 : 153,
  // which opening the face between two stations and two angles lies in, if any
  opening(from, to, a0, a1) {
    const s = (from + to) / 2, a = (a0 + a1) / 2
    return this.openings.find(o => s > o.from && s < o.to && [a, a - 360].some(d => (d > o.angles[0] && d < o.angles[1]) || (o.both && -d > o.angles[0] && -d < o.angles[1])))
  },
  // the stations of the bulkheads: the skin has a frame at each, so that a bulkhead meets it all the way round
  frames: [2.78, 5.23, 7.84, 10.2, 14.3, 15.9, 19.9],
  // the stations the far version's skin is lofted through
  far: [0.73, 1.9, 3.47, 6, 10.2, 13.2, 16.2, 19.2, 22.07],
  // the stations a skin is lofted through: one every `step`, both ends of every opening, and every bulkhead
  stations(step, from = this.nose, to = this.end) {
    const edges = [...new Set([...this.openings.flatMap(o => [o.from, o.to]), ...this.frames])].filter(s => s > from && s < to), list = [from, to, ...edges]
    for (let s = Math.ceil(from / step) * step; s < to; s += step) if (!list.some(e => Math.abs(e - s) < step * 0.35)) list.push(s)
    return list.sort((a, b) => a - b)
  },
}

// ---- wings, tailplane, fin ----
// A symmetric aerofoil carried along a span. at(u): where the section u metres along the span has its leading
// edge, how long its chord is and how thick it is as a share of the chord. back, up: the directions its chord and
// its thickness run in.
function _surface({ at, back, up }) {
  const place = (o, b, h) => v3mad(v3mad(o.le, back, b), up, h)
  // shares of the chord, closer together toward the leading edge
  const spread = (to, n) => Array.from({ length: n + 1 }, (v, k) => k === n ? to : to * (1 - Math.cos(k / n * Math.PI / 2)))
  const half = (o, f) => Math.max(aerofoil(o.thick, f) * o.chord, 0.003)      // a trailing edge is 6 mm thick, not a knife
  // the roof of the recess a split flap lies in
  const roof = (o, f) => Math.min(-half(o, f) + 0.06, half(o, f) - 0.008)
  const turn = (o, hinge, degrees, p) => {
    const c = Math.cos(degrees * _DEG), s = Math.sin(degrees * _DEG), b = p[0] - hinge[0], h = p[1] - hinge[1]
    return place(o, hinge[0] + b * c + h * s, hinge[1] - b * s + h * c)
  }
  return {
    at, back, up,
    // A point of the surface: f is the share of the chord back from the leading edge; side +1 is the `up` face,
    // -1 the other, 0 the chord itself; off: metres proud of it.
    point(u, f, side = 0, off = 0) { const o = at(u); return place(o, f * o.chord, side * (half(o, f) + off)) },
    // The fixed structure's section, as a ring for loft(): from the back over the top, round the leading edge and
    // back underneath. to: where it stops (a share of the chord), for a section that has a control surface behind
    // it. cove: the share of the chord at which a split flap is hinged; behind it the underside is recessed.
    // hollow: the skin has a hinged surface somewhere along it, so every ring of it carries five more points:
    // where it stops at a hinge line, the hollow the surface's round nose turns in; elsewhere, its trailing edge.
    ring(u, { to = 1, points = 10, cove = null, hollow = false } = {}) {
      const o = at(u), hinge = to * o.chord, room = 1.07 * half(o, to) + 0.002, stop = hollow && to < 1 ? to - room * Math.sin(15 * _DEG) / o.chord : to
      const f = cove === null ? spread(stop, points) : [...spread(cove, points - 3), cove + 0.004 / o.chord, (cove + 1) / 2, 1]
      const upper = f.map(x => place(o, x * o.chord, half(o, x))).reverse()
      const lower = f.slice(1).map(x => place(o, x * o.chord, cove !== null && x > cove ? roof(o, x) : -half(o, x)))
      const ring = upper.concat(lower), first = ring[0], last = ring[ring.length - 1]
      if (!hollow) return ring
      return ring.concat([150, 120, 90, 60, 30].map((a, k) => to < 1 ? place(o, hinge - room * Math.sin(a * _DEG), room * Math.cos(a * _DEG)) : v3lerp(last, first, (k + 1) / 6)))
    },
    // A control surface cut from it (aileron, elevator, rudder): from its hinge line at `from` to the trailing
    // edge, with a round nose about the hinge that turns in the structure's hollow. turned: degrees, trailing
    // edge toward `-up`.
    hinged(u, { from, points = 4, turned = 0 }) {
      const o = at(u), hinge = [from * o.chord, 0], r = half(o, from), f = Array.from({ length: points + 1 }, (v, k) => from + (1 - from) * k / points)
      const upper = f.map(x => [x * o.chord, half(o, x)]).reverse(), lower = f.map(x => [x * o.chord, -half(o, x)])
      const nose = [30, 60, 90, 120, 150].map(a => [hinge[0] - r * Math.sin(a * _DEG) * 0.999, r * Math.cos(a * _DEG)])
      return upper.concat(nose, lower).map(p => turn(o, hinge, turned, p))
    },
    // A hinge arm: from inside the structure, across the hollow, to just short of the hinge line inside the
    // surface's nose. It is what carries the surface. -> the two ends, for rod().
    arm(u, from) {
      const o = at(u), hinge = from * o.chord, r = half(o, from)
      return [place(o, hinge - 1.07 * r - 0.06, 0.004), place(o, hinge - 0.35 * r, 0.004)]
    },
    // A split flap: a plate that is the underside of the section behind `from`, hinged at its front edge. That
    // edge stands half a millimetre behind the recess's own edge: on the same line, the skin's edge would run
    // exactly through the corner of the plate's end, and a check could read that either way.
    flap(u, { from, turned = 0 }) {
      const o = at(u), f = [from, (from + 1) / 2, 1], thick = [0.045, 0.026, 0.006]
      const under = f.map((x, k) => [x * o.chord + (k ? 0 : 0.0005), -Math.max(half(o, x), 0.014)]), hinge = under[0]
      const over = f.map((x, k) => [x * o.chord + (k ? 0 : 0.006), Math.min(under[k][1] + thick[k], roof(o, x) - 0.004)])
      return over.concat(under.slice().reverse()).map(p => turn(o, hinge, turned, p))
    },
  }
}
// Rounds a surface's tip: over the last `length` of the span the chord closes, most of it from the front.
const _tipped = (span, length, at) => u => {
  const o = at(Math.min(u, span)), t = Math.max(0, (u - (span - length)) / length), chord = o.chord * Math.sqrt(1 - 0.96 * t * t)
  return { le: v3add(at(u).le, [0, 0, -(o.chord - chord) * 0.6]), chord, thick: o.thick }
}

const _wing = _surface({
  // root chord 228 in on the centre line, tip chord 107 in; leading edge swept 8.25 degrees; dihedral 4.5
  at: _tipped(_HALF_SPAN, 1.0, u => ({ le: [u, -0.47 + u * Math.tan(4.5 * _DEG), -(4.365 + u * Math.tan(8.25 * _DEG))], chord: 5.791 - (5.791 - 2.718) * u / _HALF_SPAN, thick: 0.18 - 0.08 * u / _HALF_SPAN })),
  // incidence 3.5 degrees: the chord runs back and a little down
  back: [0, -Math.sin(3.5 * _DEG), -Math.cos(3.5 * _DEG)], up: [0, Math.cos(3.5 * _DEG), -Math.sin(3.5 * _DEG)],
})
Object.assign(_wing, {
  span: _HALF_SPAN,
  root: 0.56,                                   // where the wing's skin starts, inside the hull: its end rib is the bomb bay's side wall
  flaps: [1.2, 8.58],                           // split flaps, from the hull's side: 24 ft 5 in each
  flapChord: 0.874,
  ailerons: [8.92, 14.76],                      // 229.87 in each
  lamp: [_HALF_SPAN - 0.12, 0.3],               // the tip's position lamps: [metres out, share of the chord back]
})
Object.assign(_wing, {
  // the aileron's hinge line, as a share of the chord: 72.7% at its inboard end, 78.6% at its outboard end, and
  // straight between them, as a hinge must be
  aileronHinge: u => v3dot(v3sub(v3lerp(_wing.point(8.92, 0.727), _wing.point(14.76, 0.786), (u - 8.92) / (14.76 - 8.92)), _wing.at(u).le), _wing.back) / _wing.at(u).chord,
  // the flap's hinge: the front edge of its underside, a flap's chord ahead of the trailing edge
  flapHinge: u => _wing.flap(u, { from: 1 - _wing.flapChord / _wing.at(u).chord })[5],
})

const _tailplane = _surface({
  // 43 ft span, 125 in chord on the centre line, about 60 in at the tip; no dihedral, set at 0 degrees
  at: _tipped(6.553, 0.6, u => ({ le: [u, 0.46, -(16.25 + u * 1.5 / 6.553)], chord: 3.175 - (3.175 - 1.52) * u / 6.553, thick: 0.11 })),
  back: [0, 0, -1], up: [0, 1, 0],
})
Object.assign(_tailplane, {
  span: 6.553,
  root: 0.25,
  elevators: [0.5, 6.2],
  // the elevators' hinge line is square to the aircraft, at station 18.4: both turn about one line
  elevatorHinge: u => (18.4 + _tailplane.at(u).le[2]) / _tailplane.at(u).chord,
})

// The fin's outline, [height, station]: its leading edge, the rudder's hinge line and the trailing edge.
const _finFront = curveThrough([[0.5, 15.9], [1.5, 16.15], [1.97, 16.3], [2.36, 16.79], [3.07, 17.34], [3.8, 17.68], [4.28, 17.9], [4.55, 18.2], [4.66, 18.5], [4.7, 18.8]])
const _finBack = curveThrough([[0.92, 20.57], [3.62, 20.04], [4.26, 19.8], [4.53, 19.43], [4.66, 19.15], [4.7, 18.9]])
// It is a thin blade: 21 cm thick at its foot and 11 at its top, whatever its chord (the three-view's front view).
const _fin = _surface({
  at: u => { const chord = _finBack(u) - _finFront(u); return { le: [0, u, -_finFront(u)], chord, thick: (0.224 - 0.024 * u) / chord } },
  back: [0, 0, -1], up: [1, 0, 0],
})
Object.assign(_fin, {
  foot: 0.45, top: 4.7,
  rudder: [0.95, 4.3],
  rudderHinge: u => (19.07 + (19.5 - 19.07) * (u - 0.92) / (4.22 - 0.92) - _finFront(u)) / (_finBack(u) - _finFront(u)),
  // the dorsal fin's top edge, [station, height], from where it leaves the hull to where it meets the fin
  dorsal: curveThrough([[10.8, 1.0], [11.3, 1.106], [13.5, 1.4], [15.7, 1.73], [16.24, 1.97]]),
  // half its width where it stands on the hull, [station, metres]: a point at its front, the fin's own thickness
  // from the waist aft (the three-view's plan)
  dorsalWidth: curveThrough([[10.8, 0.012], [11.5, 0.054], [12.0, 0.074], [12.5, 0.088], [13.0, 0.098], [14.0, 0.1], [16.24, 0.1]]),
})

// ---- the tail gunner's canopy ----
// The Cheyenne tail turret's: the fairing at the fin's foot runs on aft under the rudder as a narrow flat-topped
// ridge, and its last metre is glazed, where the gunner's head is. It ends in a pane that slopes down to the
// hull, through which he sights. Every number is read from the three-view (station, height or half-width).
const _canopy = {
  from: 17.9, glazed: 19.06, roofEnd: 20.89, to: 21.07,
  // each side's windows, [from station, to station]: two tall ones and a small one under the eaves
  windows: [[20.04, 20.34], [20.41, 20.71]], small: [20.75, 20.89],
  // Its section at a station: each side has a foot inside the hull's skin, a sill just above the hull's crown, a
  // middle (the small window's sill), the eaves, and the edge of the flat roof. -> each as [half-width, height].
  // inside: metres inside its own skin (a pane, a lining).
  section(s, inside = 0) {
    const k = Math.min(1, Math.max(0, (s - this.from) / (19.05 - this.from))), grown = k * k * (3 - 2 * k)      // it grows out of the fin's foot
    const drop = Math.max(0, (s - this.roofEnd) / (this.to - this.roofEnd))                                     // and falls with the sloping pane
    const base = 0.1 + 0.155 * grown - inside, eaves = 0.08 + 0.116 * grown - inside, roof = 0.05 + 0.11 * grown - inside
    const sill = _crown(s) + 0.01, top = 0.84 + 0.06 * grown - 0.27 * drop - inside, edge = top - 0.06 + 0.03 * drop, middle = Math.min(0.68, edge - 0.05)
    const foot = _hull.middle(s) + Math.sqrt(Math.max(0, _hull.radius(s) ** 2 - base ** 2)) - 0.05
    return { foot: [base, foot], sill: [base, sill], middle: [base + (eaves - base) * (middle - sill) / (edge - sill), middle], eaves: [eaves, edge], roof: [roof, top] }
  },
  // A ring for loft() through the named points of the section, up the left side and down the right:
  // ring(s, ['foot', 'sill']) is the base's four corners. lift: metres higher (what stands on the base).
  ring(s, names, inside = 0, lift = 0) {
    const c = this.section(s, inside), side = x => names.map(n => [x * c[n][0], c[n][1] + (n === 'sill' ? lift : 0), -s])
    return [...side(-1), ...side(1).reverse()]
  },
  // the stations a version of that detail lofts it through: the fairing forward of the glazed length, and that length
  // (the middle version has one long window a side in place of the three)
  fairing: detail => detail > 1 ? [17.9, 18.2, 18.6, 18.9, 19.06] : [17.9, 19.06],
  stations: detail => detail > 1 ? [19.06, 20.04, 20.34, 20.41, 20.71, 20.75, 20.89, 21.07] : [19.06, 20.04, 20.71, 20.89, 21.07],
  // Is the face of the glazed length between two stations a pane? side: which of its sides, counted up the left
  // (0 sill to middle, 1 middle to eaves, 2 eaves to roof), 3 the roof, and down the right (4, 5, 6).
  pane(from, to, side) {
    const s = (from + to) / 2
    if (s > this.roofEnd) return side === 3                                                    // the sloping pane he sights through
    if ([0, 1, 5, 6].includes(side) && s > this.windows[0][0] && s < this.windows[1][1] && (to - from > 0.5 || this.windows.some(w => s > w[0] && s < w[1]))) return true
    return (side === 1 || side === 5) && s > this.small[0] && s < this.small[1]
  },
}

// ---- engines ----
// Four Wright R-1820-97 Cyclones, numbered from the left. x: the thrust line from the centre line; y: its height;
// disc: the station of the propeller's plane.
// turbo: how far behind the propeller the turbo-supercharger's wheel is, under the nacelle: behind the main
// wheel's well under an inboard nacelle, further forward under an outboard one
const _engines = [-6.539, -3.039, 3.039, 6.539].map((x, k) => ({ number: k + 1, x, inboard: Math.abs(x) < 4, y: Math.abs(x) < 4 ? -0.2 : 0.07, disc: Math.abs(x) < 4 ? 2.77 : 3.28, turbo: Math.abs(x) < 4 ? 4.25 : 2.55 }))
const _PROPELLER = 3.531                               // across the blades' tips: 11 ft 7 in

// ---- landing gear and stance ----
const _gear = {
  angle: 7.25,                                  // how far tail down the hull stands on its wheels, degrees
  ground: -2.79,                                // the lowest point of the main tyres, hull level
  track: 6.439,
  // leg: its distance from the centre line. trunnion: [station, height] of the pin it swings on, at the wing's
  // lower skin. swing: degrees it turns forward to retract; the tyre then lies just behind the cowl flaps, half of
  // it below the nacelle
  main: { station: 5.75, radius: 0.711, width: 0.48, leg: 2.95, trunnion: [6.21, -0.75], swing: 60 },
  tail: { station: 16.3, radius: 0.33, pivot: [16.0, -0.55], swing: 75 },
  wellPaint: '#23261f',                         // inside a main wheel's well: dark and dull
}
// the tail wheel's axle is where the ground is when the hull is tail down by that angle
_gear.tail.axle = _gear.ground + (_gear.tail.station - _gear.main.station) * Math.tan(_gear.angle * _DEG) + _gear.tail.radius
// the strut's foot, where the fork's crown is: just above the tyre, 40% of the way from the pivot to the axle
_gear.tail.foot = v3lerp([0, _gear.tail.pivot[1], -_gear.tail.pivot[0]], [0, _gear.tail.axle, -_gear.tail.station], 0.4)
// Tail down, she turns about the point where her main wheels touch the ground. -> what that does to a point.
const _stance = ({ parked, gear }) => parked && gear === 1 ? { turn: { x: -_gear.angle }, about: [0, _gear.ground, -_gear.main.station] } : null

// One .50 calibre M2 gun as it shows outside: the pierced jacket and the barrel's end. at: where it leaves its
// mount; aim: the way it points; out: metres of it that show.
function _fifty({ at, aim, out = 0.6, sides = 8 }) {
  const d = v3norm(aim), steel = colour('#3a3b3e'), jacket = Math.min(out - 0.02, 0.62)
  return join(
    rod({ path: [at, v3mad(at, d, jacket)], radius: 0.024, sides, colour: steel, material: 'parkerized' }),
    rod({ path: [v3mad(at, d, jacket - 0.02), v3mad(at, d, out)], radius: 0.0125, sides, colour: steel, material: 'parkerized' }),
  )
}

// ---- gun positions ----
// name: the part its guns are. pivot: the point they turn about. across: where each gun is, metres to the right of
// the pivot. from: how far ahead of the pivot a gun starts; out: how much of it there is. turn, aim: the settings
// that point it. Its heading is `ahead` degrees to the right of dead ahead when its `turn` is 0, and `way` degrees
// more for each degree of it. with: a part that swings with it but does not rise (a turret's drum, its dome).
const _guns = [
  { name: 'chin turret guns', pivot: [0, _belly(1.2) - 0.17, -1.2], across: [-0.13, 0.13], from: 0.15, out: 0.9, turn: 'chinTurn', aim: 'chinAim', ahead: 0, way: 1, with: 'chin turret' },
  { name: 'top turret guns', pivot: [0, _hull.top(5.02) + 0.12, -5.02], across: [-0.17, 0.17], from: 0.3, out: 0.9, turn: 'topTurn', aim: 'topAim', ahead: 0, way: 1, with: 'top turret dome' },
  { name: 'ball turret', pivot: [0, -1.19, -10.8], across: [-0.3555, 0.3555], from: 0.3, out: 0.741, turn: 'ballTurn', aim: 'ballAim', ahead: 0, way: 1 },
  // the two guns are 9 in apart, a little above the middle of the turret's face; their muzzles are the aircraft's end
  { name: 'tail guns', pivot: [0, 0.11, -_hull.end - 0.06], across: [-0.113, 0.113], from: 0, out: 0.524, turn: 'tailTurn', aim: 'tailAim', ahead: 180, way: -1 },
  { name: 'right waist gun', pivot: _hull.skin(13.3, 76, -0.04), across: [0], from: 0, out: 0.94, turn: 'waistTurn', aim: 'waistAim', ahead: 90, way: -1 },
  { name: 'left waist gun', pivot: _hull.skin(13.3, -76, -0.04), across: [0], from: 0, out: 0.94, turn: 'waistTurn', aim: 'waistAim', ahead: -90, way: 1 },
  // a cheek gun's middle position is half way between ahead and abeam; the two windows are not opposite each other
  { name: 'right cheek gun', pivot: _hull.skin(2.2, 67, -0.04), across: [0], from: 0, out: 0.74, turn: 'cheekTurn', aim: 'cheekAim', ahead: 45, way: -1 },
  { name: 'left cheek gun', pivot: _hull.skin(1.6, -67, -0.04), across: [0], from: 0, out: 0.74, turn: 'cheekTurn', aim: 'cheekAim', ahead: -45, way: 1 },
  { name: 'radio gun', pivot: _hull.skin(9.85, 0, -0.05), across: [0], from: 0, out: 0.95, turn: 'radioTurn', aim: 'radioAim', ahead: 180, way: -1 },
]
// which way a gun position points with these settings: [degrees to the right of dead ahead, degrees above level]
const _heading = (g, settings) => [g.ahead + g.way * settings[g.turn], settings[g.aim]]

// ---- for the game ----
// Places the game hangs things from. Each is `on` the part whose surface it is on or `in` the part it is inside,
// and the check holds it there in every pose.
function _hooks(settings) {
  const stance = _stance(settings), list = []
  for (const g of _guns) {
    const [turn, aim] = _heading(g, settings), point = p => v3turn(p, { x: -aim, y: turn }, g.pivot)
    g.across.forEach(x => list.push({
      // of a pair, left and right are as the gunner sees them, looking along the barrels
      name: 'muzzle: ' + g.name.replace(/ guns?$/, '') + (g.across.length > 1 ? (x < 0 ? ', left' : ', right') : ''),
      kind: 'muzzle', at: point([g.pivot[0] + x, g.pivot[1], g.pivot[2] + g.from + g.out]), aim: v3turn([0, 0, 1], { x: -aim, y: turn }, [0, 0, 0]), on: g.name,
    }))
  }
  for (const e of _engines) {
    // the engine itself, for its sound; where it smokes and burns, at the cowl flaps on top of the nacelle; and its
    // turbo's exhaust under the nacelle
    list.push({ name: 'engine ' + e.number, kind: 'engine', at: [e.x, e.y, -(e.disc + 0.6)], aim: [0, 0, 1], in: 'engines' })
    list.push({ name: 'engine ' + e.number + ' fire', kind: 'fire', at: [e.x, e.y + 0.7, -(e.disc + 1.3)], aim: [0, 0.3, -1], on: 'nacelles' })
    // its propeller: where the game draws the whirling disc when the engine runs, how big, and of how many blades
    const turning = !!settings.running && settings.feathered !== e.number
    list.push({ name: 'propeller ' + e.number, kind: 'propeller', at: [e.x, e.y, -e.disc], aim: [0, 0, 1], radius: _PROPELLER / 2, blades: 3, tipped: true, turning, in: 'propeller ' + e.number })
  }
  // the fuel tanks between the spars: where a wing burns
  for (const [name, u] of [['left outer tanks', -8.0], ['left inner tanks', -4.9], ['right inner tanks', 4.9], ['right outer tanks', 8.0]]) {
    const at = _wing.point(Math.abs(u), 0.4, 1)
    list.push({ name: 'fire: ' + name, kind: 'fire', at: [Math.sign(u) * at[0], at[1], at[2]], aim: [0, 0.3, -1], on: 'wings' })
  }
  // lamps: red on the left tip, green on the right, white on the tail
  const tip = _wing.point(_wing.lamp[0], _wing.lamp[1], 1)
  const tipOf = side => settings.detail > 1 ? side + ' wing tip' : settings.detail ? side + ' outer wing' : 'wings'
  list.push({ name: 'lamp: left wing tip', kind: 'lamp', colour: '#ff2a1a', at: [-tip[0], tip[1], tip[2]], aim: [-1, 0, 0], on: tipOf('left') })
  list.push({ name: 'lamp: right wing tip', kind: 'lamp', colour: '#1aff5a', at: tip, aim: [1, 0, 0], on: tipOf('right') })
  // Where she comes apart when a length of wing or the fin's top is shot away: the joint, the way the lost piece
  // lay, and every part that goes with it. (Control surfaces, doors, cowlings, propellers and guns are parts of
  // their own already, and come off by name.)
  if (settings.detail) for (const [side, sign] of [['left', -1], ['right', 1]]) {
    const joint = _wing.point(_wing.flaps[1], 0.4, 1), end = _wing.point(_wing.ailerons[1], 0.4, 1), mine = name => side + ' ' + name
    list.push({ name: 'break: ' + mine('outer wing'), kind: 'break', at: [sign * joint[0], joint[1], joint[2]], aim: [sign, 0, 0], on: mine('outer wing'),
      takes: settings.detail > 1 ? [mine('outer wing'), mine('aileron'), mine('wing tip'), mine('wing tip lamp')] : [mine('outer wing'), mine('aileron')] })
    if (settings.detail > 1) list.push({ name: 'break: ' + mine('wing tip'), kind: 'break', at: [sign * end[0], end[1], end[2]], aim: [sign, 0, 0], on: mine('wing tip'), takes: [mine('wing tip'), mine('wing tip lamp')] })
  }
  if (settings.detail > 1) list.push({ name: 'break: fin top', kind: 'break', at: _fin.point(_fin.rudder[1], 0.4, 1), aim: [0, 1, 0], on: 'fin top', takes: ['fin top'] })
  list.push({ name: 'lamp: tail', kind: 'lamp', colour: '#ffffff', at: [0, _hull.top(21.9), -21.9], aim: [0, 0.3, -1], on: 'fuselage' })
  // where the bombs leave: the middle of the bay, at the belly
  list.push({ name: 'bombs away', kind: 'drop', at: [0, -1.0, -6.55], aim: [0, -1, 0], in: 'bulkheads' })
  return stance ? list.map(h => Object.assign({}, h, { at: v3turn(h.at, stance.turn, stance.about), aim: v3turn(h.aim, stance.turn, [0, 0, 0]) })) : list
}
// How each moving part moves, for the game to turn the parts itself: see `moves` in core/kit/registry.js. Level, as
// she flies. A part on the left is the right one's mirror image: its hinge line is mirrored and it turns the
// other way.
function _moves(settings) {
  const { detail } = settings, left = p => [-p[0], p[1], p[2]], along = (a, b) => v3sub(b, a), list = []
  const m = _gear.main, t = _gear.tail, bay = _hull.openings.find(o => o.name === 'bomb doors'), way = _hull.openings.find(o => o.name === 'entry door')
  list.push({ name: 'main gear', setting: 'gear', parts: ['main gear'], pivot: [0, m.trunnion[1], -m.trunnion[0]], axis: [1, 0, 0], per: m.swing })
  list.push({ name: 'tail wheel up', setting: 'gear', parts: ['tail wheel strut'], pivot: [0, t.pivot[1], -t.pivot[0]], axis: [1, 0, 0], per: -t.swing })
  // the castor's line goes up with the strut: it is given where the strut is with the wheels as built
  const stowed = p => v3turn(p, { x: -t.swing * (settings.gear - 1) }, [0, t.pivot[1], -t.pivot[0]])
  list.push({ name: 'tail wheel castor', setting: 'tailWheelTurn', parts: ['tail wheel'], pivot: stowed(t.foot), axis: along(stowed([0, t.axle, -t.station]), stowed(t.foot)), per: -1, after: 'tail wheel up' })
  const flap = _wing.flaps.map(u => _wing.flapHinge(u)), aileron = _wing.ailerons.map(u => _wing.point(u, _wing.aileronHinge(u)))
  list.push({ name: 'right flap', setting: 'flaps', parts: ['right flap'], pivot: flap[0], axis: along(flap[0], flap[1]), per: -1 })
  list.push({ name: 'left flap', setting: 'flaps', parts: ['left flap'], pivot: left(flap[0]), axis: left(along(flap[0], flap[1])), per: 1 })
  list.push({ name: 'right aileron', setting: 'ailerons', parts: ['right aileron'], pivot: aileron[0], axis: along(aileron[0], aileron[1]), per: 1 })
  list.push({ name: 'left aileron', setting: 'ailerons', parts: ['left aileron'], pivot: left(aileron[0]), axis: left(along(aileron[0], aileron[1])), per: 1 })
  list.push({ name: 'elevators', setting: 'elevators', parts: ['left elevator', 'right elevator'], pivot: _tailplane.point(0, _tailplane.elevatorHinge(0)), axis: [1, 0, 0], per: 1 })
  const rudder = _fin.rudder.map(u => _fin.point(u, _fin.rudderHinge(u)))
  list.push({ name: 'rudder', setting: 'rudder', parts: ['rudder'], pivot: rudder[0], axis: along(rudder[0], rudder[1]), per: -1 })
  const hinge = _hull.skin(bay.from, _hull.doorHinge(detail), -0.0005)
  list.push({ name: 'right bomb door', setting: 'bombDoors', parts: ['right bomb door'], pivot: hinge, axis: [0, 0, 1], per: 1 })
  list.push({ name: 'left bomb door', setting: 'bombDoors', parts: ['left bomb door'], pivot: left(hinge), axis: [0, 0, 1], per: -1 })
  list.push({ name: 'entry door', setting: 'entryDoor', parts: ['entry door'], pivot: _hull.skin(way.from, 90, -0.0005), axis: [0, 1, 0], per: -1 })
  // a gun position swings about an upright line through its pivot, and that carries its guns' rise and fall
  for (const g of _guns) {
    const swing = g.name.replace(/ guns?$/, '') + ': swing', [turn] = _heading(g, settings)
    list.push({ name: swing, setting: g.turn, parts: g.with ? [g.with] : [], pivot: g.pivot, axis: [0, 1, 0], per: g.way })
    list.push({ name: g.name.replace(/ guns?$/, '') + ': rise', setting: g.aim, parts: [g.name], pivot: g.pivot, axis: v3turn([-1, 0, 0], { y: turn }, [0, 0, 0]), per: 1, after: swing })
  }
  for (const e of _engines) list.push({ name: 'propeller ' + e.number, setting: 'propTurn', parts: ['propeller ' + e.number, 'propeller blades ' + e.number], pivot: [e.x, e.y, -e.disc], axis: [0, 0, 1], per: 1 })
  // standing tail down, every hinge stands as she does
  const stance = _stance(settings)
  return stance ? list.map(m => Object.assign({}, m, { pivot: v3turn(m.pivot, stance.turn, stance.about), axis: v3turn(m.axis, stance.turn, [0, 0, 0]) })) : list
}

asset('b17g', {
  about: 'the B-17G Flying Fortress: our ship and the formation\'s',
  status: 'draft',
  tier: 'hero',
  rests: false,
  // For a person looking at her in the app: what she is called, her parts in four plain groups, which settings pose
  // her and which point her guns (the rest are her look), and the poses that get a button. Nothing in these five
  // changes what is built.
  name: 'B-17G',
  groups: {
    'Outside': ['fuselage', 'nose', 'nose frame', 'glazing', 'window frames', 'astrodome', 'wings', 'nacelles', 'cowlings', 'engines', 'turbos', 'tailplane', 'fin', 'dorsal fin', 'tail canopy', 'aerials'],
    'Turrets and guns': ['chin turret', 'top turret', 'ball turret', 'tail guns', 'hand guns'],
    'Inside': ['cabin', 'nose compartment', 'aft compartments', 'bulkheads', 'lining', 'bombs'],
    'Moving parts': ['propellers', 'main gear', 'tail wheel', 'flaps', 'ailerons', 'elevators', 'rudder', 'bomb doors', 'entry door'],
  },
  panels: {
    Pose: ['parked', 'gear', 'flaps', 'ailerons', 'elevators', 'rudder', 'bombDoors', 'cowlFlaps', 'entryDoor', 'tailWheelTurn', 'pitch', 'feathered', 'propTurn', 'running'],
    Guns: ['chinTurn', 'chinAim', 'topTurn', 'topAim', 'ballTurn', 'ballAim', 'tailTurn', 'tailAim', 'waistTurn', 'waistAim', 'cheekTurn', 'cheekAim', 'radioTurn', 'radioAim'],
  },
  sides: { front: 'Nose', back: 'Tail', right: 'Right wing', left: 'Left wing' },
  labels: { detail: 'Level of detail', ship: 'Markings', lettered: 'Squadron letters', parked: 'Tail down', gear: 'Landing gear', pitch: 'Blade pitch', feathered: 'Feathered engine', propTurn: 'Propellers turned', running: 'Engines running' },
  presets: {
    'Parked': {},
    'In flight': { parked: false, gear: 0 },
    'Landing': { parked: false, flaps: 45 },
    'Bombs away': { parked: false, gear: 0, bombDoors: 90 },
  },
  // the inside takes less of the sheet than the skin: it is seen through glass, from metres away
  skin: { size: 2048, mid: 1024, far: 256, fine: { bulkheads: 0.4, lining: 0.3, bombs: 0.4, cabin: 0.5, 'nose compartment': 0.6, 'aft compartments': 0.4, engines: 0.6, turbos: 0.6, 'main gear': 0.7, 'tail wheel': 0.7, 'chin turret': 2 } },
  settings: {
    detail: { default: 'hero', options: { hero: 2, mid: 1, far: 0 }, note: 'how finely it is built: hero for the hangar and the cinematics, mid for a ship in the formation, far for one a long way off' },
    ship: { default: 'ours', options: { ours: 0, formation: 1 }, note: 'whose markings she wears: ours, or a ship of the formation, whose squadron, letter, tail number and finish go by her seed' },
    finish: { default: 'by her seed', options: { 'by her seed': 0, 'bare metal': 1, 'olive drab': 2 }, note: 'a formation ship\'s finish: bare metal, olive drab over grey, or as her seed has it (one in four olive). Ours is bare metal' },
    lettered: { default: true, note: 'her squadron\'s code, her letter and her tail number painted on her; off: left off, for a game that draws them on each ship itself' },
    parked: { default: true, note: 'standing on its wheels, tail down; off: level, as it flies' },
    gear: { default: 1, min: 0, max: 1, note: 'landing gear: 1 down, 0 up in its nacelles' },
    flaps: { default: 0, min: 0, max: 45, unit: 'degrees', note: 'wing flaps: 0 up, 45 full' },
    ailerons: { default: 0, min: -12, max: 12, unit: 'degrees', note: 'the wheel turned right: right aileron up, left one down' },
    elevators: { default: 0, min: -14, max: 23, unit: 'degrees', note: 'the column pulled back: elevators up (23); pushed: down (14)' },
    rudder: { default: 0, min: -22, max: 22, unit: 'degrees', note: 'right pedal: the rudder\'s trailing edge to the right' },
    bombDoors: { default: 0, min: 0, max: 90, unit: 'degrees', note: 'bomb bay doors: 0 shut, 90 hanging straight down' },
    cowlFlaps: { default: 0, min: 0, max: 28, unit: 'degrees', note: 'cowl flaps: 0 shut, 28 full open, as for running on the ground' },
    entryDoor: { default: 0, min: 0, max: 110, unit: 'degrees', note: 'the main entry door, right rear: 0 shut; it swings out and forward' },
    chinTurn: { default: 0, min: -86, max: 86, unit: 'degrees', note: 'chin turret: to the right of dead ahead' },
    chinAim: { default: 0, min: -46, max: 26, unit: 'degrees', note: 'chin turret guns: above level' },
    topTurn: { default: 0, min: -180, max: 180, unit: 'degrees', note: 'top turret: to the right of dead ahead' },
    topAim: { default: 10, min: 0, max: 85, unit: 'degrees', note: 'top turret guns: above level' },
    ballTurn: { default: 180, min: -180, max: 180, unit: 'degrees', note: 'ball turret: to the right of dead ahead. Stowed, its guns point aft' },
    ballAim: { default: 0, min: -90, max: 0, unit: 'degrees', note: 'ball turret guns: 0 level, -90 straight down' },
    tailTurn: { default: 0, min: -15, max: 15, unit: 'degrees', note: 'tail guns: to the aircraft\'s right of dead astern' },
    tailAim: { default: 0, min: -15, max: 15, unit: 'degrees', note: 'tail guns: above level' },
    waistTurn: { default: -17, min: -60, max: 60, unit: 'degrees', note: 'waist guns: forward of straight out to the side' },
    waistAim: { default: -6, min: -50, max: 30, unit: 'degrees', note: 'waist guns: above level. The window\'s sill stops them at 50 down' },
    cheekTurn: { default: -4, min: -25, max: 25, unit: 'degrees', note: 'cheek guns: forward of their middle position, which is half way between ahead and abeam' },
    cheekAim: { default: -4, min: -30, max: 30, unit: 'degrees', note: 'cheek guns: above level' },
    radioTurn: { default: 0, min: -30, max: 30, unit: 'degrees', note: 'radio room gun: to the right of dead astern' },
    radioAim: { default: 37, min: 20, max: 85, unit: 'degrees', note: 'radio room gun: above the hull\'s line. It fires up and back' },
    pitch: { default: 24, min: 20, max: 80, unit: 'degrees', note: 'propeller blades, at three quarters of their length: 20 fine, 80 coarse' },
    feathered: { default: 'none', options: { none: 0, 'number 1': 1, 'number 2': 2, 'number 3': 3, 'number 4': 4 }, note: 'an engine stopped with its blades edge on to the air (88 degrees). Engines are numbered from the left' },
    propTurn: { default: 0, min: 0, max: 120, unit: 'degrees', note: 'how far round the propellers stand' },
    running: { default: false, note: 'engines running: each propeller a whirling disc, which the game draws at the propeller\'s hook; a feathered one stands still' },
    tailWheelTurn: { default: 0, min: -180, max: 180, unit: 'degrees', note: 'tail wheel: castored to the right. It is locked at 0 to take off and land' },
    wear: { default: 0.5, min: 0, max: 1, note: 'how much flying shows on her: exhaust stains, oil streaks, grime. 0 is the day she left Seattle' },
  },
  layout: { hull: _hull, wing: _wing, tailplane: _tailplane, fin: _fin, canopy: _canopy, engines: _engines, propeller: _PROPELLER, landing: _gear, fifty: _fifty, guns: _guns, heading: _heading },
  hooks: _hooks,
  // The settings the game does not turn a part for: each needs a shape of its own (a level of detail, a blade's
  // pitch, a feathered or a running propeller, cowl flaps open) or is paint (whose ship, wear).
  moves: { set: { parked: false }, rebuilt: ['detail', 'ship', 'finish', 'lettered', 'pitch', 'feathered', 'running', 'cowlFlaps', 'wear'], list: _moves },
  // Every moving part at both ends of its travel, in the company it keeps there. Each pose is checked for what
  // comes apart, what pokes through, and what clips into its neighbours.
  poses: [
    { name: 'in flight', set: { parked: false, gear: 0 } },
    { name: 'gear half way', set: { parked: false, gear: 0.5 } },
    { name: 'landing', set: { parked: false, flaps: 45, elevators: 23, ailerons: 12, rudder: 22, cowlFlaps: 28, tailWheelTurn: 90 } },
    { name: 'bombs away', set: { parked: false, gear: 0, bombDoors: 90, ballAim: -90, elevators: -14, ailerons: -12, rudder: -22 } },
    { name: 'guns to the right', set: { parked: false, gear: 0, chinTurn: 86, chinAim: -46, topTurn: 90, topAim: 0, ballTurn: 90, ballAim: -45, tailTurn: 15, tailAim: 15, waistTurn: 60, waistAim: 30, cheekTurn: 25, cheekAim: 30, radioTurn: 30, radioAim: 20 } },
    { name: 'guns to the left', set: { parked: false, gear: 0, chinTurn: -86, chinAim: 26, topTurn: -135, topAim: 85, ballTurn: -90, tailTurn: -15, tailAim: -15, waistTurn: -60, waistAim: -50, cheekTurn: -25, cheekAim: -30, radioTurn: -30, radioAim: 85 } },
    { name: 'guns ahead, doors open, wheels down', set: { parked: false, bombDoors: 90, flaps: 45, chinAim: 26, topTurn: 0, topAim: 0, ballTurn: 0, ballAim: 0, waistTurn: 60, waistAim: -50, cheekTurn: 25, cheekAim: -30 } },
    { name: 'guns astern', set: { parked: false, gear: 0, topTurn: 180, topAim: 0, ballTurn: 180, ballAim: -90, waistTurn: -60, waistAim: 30, cheekTurn: -25, cheekAim: 30, radioAim: 20 } },
    { name: 'opened up on the ground', set: { bombDoors: 90, entryDoor: 110, cowlFlaps: 28, flaps: 45, tailWheelTurn: -90 } },
    { name: 'number 3 feathered', set: { parked: false, gear: 0, feathered: 'number 3', pitch: 80, propTurn: 60 } },
    { name: 'engines running', set: { parked: false, gear: 0, running: true, feathered: 'number 2', cowlFlaps: 28 } },
  ],
  // Tail down, she turns about the point where her main wheels touch the ground.
  assemble: (parts, settings) => {
    const whole = join(Object.values(parts)), stance = _stance(settings)
    return stance ? whole.turn(stance.turn, stance.about) : whole
  },
  // her paint and her stains are in finish.js; over them, the dirt every surface gathers
  wear: ({ wear }) => [
    grime({ amount: 0.5 * wear, floor: -99 }),
    dust({ amount: 0.3 * wear }),
  ],
  // The close view the picture checks use: the nose from off its left bow, from where a man would stand.
  closeup: { at: [0, 0.2, -2.2], yaw: -38, pitch: 3, dist: 8.5 },
  // Whole-aircraft pictures are taken in the open: no camera inside the hangar is far enough off to hold her.
  sheet: [
    { label: 'from the left, level', cam: { yaw: -90, pitch: 2, zoom: 1.65 }, light: 'neutral', set: { parked: false } },
    { label: 'from above', cam: { yaw: 0, pitch: 89, zoom: 1.2 }, light: 'neutral', set: { parked: false } },
    { label: 'from the front', cam: { yaw: 0, pitch: 2, zoom: 1.2 }, light: 'neutral', set: { parked: false } },
    { label: 'three-quarter, in the sun, wheels up', view: 'three-quarter', light: 'altitude-sun', set: { parked: false, gear: 0 } },
    { label: 'from below, wheels up', cam: { yaw: 20, pitch: -50, zoom: 1.25 }, light: 'neutral', set: { parked: false, gear: 0 } },
    { label: 'the tail turret', cam: { at: [0, 0.6, -20.9], yaw: 140, pitch: 14, dist: 7 }, light: 'neutral', set: { parked: false } },
    { label: 'the nose, in the hangar', view: 'close-up' },
    { label: 'wireframe', view: 'three-quarter', mode: 'wire' },
    { label: 'the middle version', view: 'three-quarter', light: 'neutral', set: { detail: 'mid' } },
    { label: 'the far version', view: 'three-quarter', light: 'neutral', far: true },
    { label: 'the hangar menu', game: true },
  ],
})
