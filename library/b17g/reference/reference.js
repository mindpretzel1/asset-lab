// What the B-17G is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
// docs/round-5/SPEC.md is the spec sheet behind it: every number, how it was got, and what was not found.
reference('b17g', {
  sources: [
    { name: 'Wellwood Beall (Boeing), "Design Analysis of the Boeing B-17 Flying Fortress", Aviation, January 1945, pp. 121 to 144', url: 'https://archive.org/details/sim_aviation-week-space-technology_1945-01_44_1', kind: 'the manufacturer\'s engineering data, read as machine-read text' },
    { name: 'AN 01-20EF-1, Pilot\'s Flight Operating Instructions, B-17F and G, 1943', url: 'https://archive.org/details/AN_01-20EF-1', kind: 'wartime manual, US government' },
    { name: 'Freeman and Watanabe, B-17 Flying Fortress', url: 'https://archive.org/details/b-17-flying-fortress', kind: 'book' },
    { name: 'Douglas, Boeing B-17 Flying Fortress Owners\' Workshop Manual (Haynes), which reprints Air Force drawings', url: 'https://archive.org/details/boeing-b-17-flying-fortress-1935-0nwards-all-marks-owners-workshop-manual', kind: 'book, read as machine-read labels' },
    { name: 'Kaboldy, "Boeing B-17 Flying Fortress", three-view drawing, Wikimedia Commons, 2011', url: 'https://commons.wikimedia.org/wiki/File:Boeing_B-17_Flying_Fortress.svg', kind: 'a modern drawing, not dimensioned' },
    { name: 'Joe Baugher, USAAF serial numbers 1908 to present, the index and the 1943 pages, as copied after his death: the 1943 series ends at 43-52437 (43-5109 to 43-52437 on one copy, 43-37674 to 43-52438 on a later split)', url: 'https://www.aircraftinformation.info/JB_AIF/usaf_serials/usafserials.html', kind: 'a list of every serial allotted, compiled from USAAF records' },
    { name: 'b17flyingfortress.de, the B-17 production blocks: Boeing built the B-17G of the 1943 series as 43-37509 to 43-39508 (B-17G-65-BO to B-17G-110-BO)', url: 'https://b17flyingfortress.de/en/production-block/b-17g-105-bo-43-39074-43-39273/', kind: 'a list of individual aircraft, compiled from books' },
  ],
  // The serial: 43-60417, tail number 360417, invented on purpose. The 1943 series ends at 43-52437 or 43-52438
  // (source 6), so no aircraft of any kind carried it; the B-17Gs of that series are 43-37509 to 43-39508 (source 7).
  // The two serials used before were real aircraft: 42-97163 ("Snow White", 379th Bomb Group, lost on 13 September
  // 1944) and 43-38936 (a B-17G-100-BO of the 324th Squadron). A game's aircraft wears none of theirs.
  dimensions: [
    { name: 'span', measure: 'width', value: 31.633, source: 1, note: '103 ft 9.38 in.' },
    { name: 'length, nose to the muzzles of the tail guns', measure: 'depth', set: { parked: false }, value: 22.654, source: 5, note: 'With the Cheyenne tail turret: on the three-view the muzzles stand 22.66 m from the nose. 74 ft 3.9 in is the length usually printed for a late B-17G; the stinger tail she had before made her 74 ft 8.9 in.' },
    { name: 'height to the top of the fin, standing tail down', measure: 'height', value: 5.817, source: 1, note: '19 ft 1 in. Two books give 19 ft 2.5 in.' },
    { name: 'height to the top of the fin, tail up', measure: 'height', set: { parked: false }, value: 7.491, source: 3, note: '24 ft 6.91 in.' },
    { name: 'hull, greatest width', measure: { what: 'width', part: 'fuselage' }, value: 2.286, source: 1, note: '90 in.' },
    { name: 'hull, greatest height', measure: { what: 'height', part: 'fuselage' }, set: { parked: false }, value: 2.616, source: 1, note: '103 in, with the decking.' },
    { name: 'tailplane span', measure: { what: 'width', part: 'tailplane' }, value: 13.106, source: 1, note: '43 ft.' },
    { name: 'across the main tyres: the track and one tyre', measure: { what: 'width', part: 'main gear' }, value: 6.919, source: 1, note: 'track 21 ft 1.5 in, tyre 19 in wide.' },
    { name: 'ball turret, across', measure: { what: 'width', part: 'ball turret' }, value: 1.118, source: 4, note: '44 in.' },
    { name: 'propeller', value: 3.531, source: 1, note: '11 ft 7 in; built so.' },
    { name: 'wing: root chord, tip chord', value: 5.791, source: 1, note: '228 in and 107 in; built so, with 8.25 degrees of sweep on the leading edge, 4.5 of dihedral and 3.5 of incidence.' },
  ],
  figure: 'A man standing under the nose can just touch the chin turret. The ball turret clears the ground by 0.4 m.',
  photos: [
    { file: 'three-view-kaboldy.png', by: 'Kaboldy (Wikimedia Commons)', date: '1 October 2011', rights: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Boeing_B-17_Flying_Fortress.svg',
      shows: 'A late B-17G from the left, from above and from the front. Its Cheyenne tail turret is ours; its right waist window stands further forward than ours. It is at two scales: 109.6 points to the metre along the aircraft, 101.8 across.' },
  ],
  // the three-view, registered: the nose tip and the height datum are the model's origin (docs/round-5/SPEC.md)
  drawings: [
    { file: 'three-view-kaboldy.png', set: { parked: false },
      views: [
        { name: 'from the left', right: [0, 0, -1], up: [0, 1, 0], origin: [60, 596.7], scale: [109.6, 109.6], crop: [0, 40, 2620, 880] },
        { name: 'from above', right: [0, 0, -1], up: [1, 0, 0], origin: [60, 2531], scale: [109.6, 101.8], crop: [0, 900, 2620, 3260] },
      ] },
  ],
  checklist: [
    { ask: 'Is every part of the aircraft there, at its place and size?', answer: 'Yes, against the three-view (node lab.js overlay b17g): hull, nose, wings, nacelles, tail, turrets and guns lie on the drawing, the tail turret and its canopy included. The tailplane\'s trailing edge and the wing\'s outer trailing edge stand a little outside it.' },
    { ask: 'Does the nose read through its glass?', answer: 'The bombsight, the seat, the table and the chin turret\'s controller show, in a dark compartment. The Plexiglas has its joint ring and the sighting panel\'s outline, and no other frame.' },
    { ask: 'Do the engines read close up?', answer: 'Cylinders and push rods behind three paddle blades with yellow tips, cowl flaps as separate plates, the turbos\' wheels underneath, each fed by an exhaust pipe along its nacelle. The cylinders\' fins are paint.' },
    { ask: 'Does she read as bare metal that has flown?', answer: 'Sheets differ from one to the next, the anti-glare panels are olive, the boots black, and there are stains behind the engines. Close up, the markings and the anti-glare panel\'s edge show steps at a 2048 sheet.' },
    { ask: 'Does a ship of the formation read at the game\'s distance?', answer: 'Beside the game\'s own at the same size (docs/round-5/before-after-formation.jpg) the shape is truer and the engines are where they belong; her panel lines are fainter than the game\'s.' },
  ],
  deviations: [
    { what: 'Stations are measured from the nose tip on a three-view drawing, not from a Boeing station diagram: none was found. docs/round-5/SPEC.md says why the drawing is believed.' },
    { what: 'The waist and cheek guns go through the panes of their windows. The real guns sat on mounts set into the window; the hole in the pane is not cut.', allows: ['poke: left waist gun > glazing', 'poke: right cheek gun > glazing', 'poke: left cheek gun > glazing'] },
    { what: 'The top turret\'s guns turn inside its dome, and are deeper in it at some angles than at others. The slots they move in are not cut in the Plexiglas.', allows: ['clip: top turret dome + top turret guns'] },
    { what: 'The hero\'s wheel wells are troughs in the nacelle\'s own underside, a deep one for the folded tyre and a shallower one for the leg, painted dark. They do not open into the wing: on the real aircraft the well takes the wing\'s leading edge ahead of the front spar, and here the top of the folded tyre is some 12 cm inside the wing\'s skin, out of sight in the trough\'s roof. Half the tyre shows below, as it should. The wing\'s leading edge shows in the trough, as the rear of its roof, in the well\'s paint. The middle and far versions have no triangles for a trough: their wells are painted on a solid nacelle.', allows: ['clip: main gear + wings', 'poke: wings > nacelles'] },
    { what: 'The wings\' roots run on inside the hull through the radio room, where the real wing has ended at the bomb bay\'s rear wall. There they are painted as the room\'s lining and read as shelves along its sides.' },
    { what: 'Our own ship looks nearly the same on every seed. Her seed only chooses which sheets are a shade brighter or duller and where the wear falls, and the sheets were toned to differ half as much as at first, when close up she read as a quilt. A ship of the formation differs by her seed in finish, code, letter and number.', allows: ['seeds: 1 2', 'seeds: 1 3'] },
    { what: 'Each exhaust pipe is one plain pipe lying a third sunk in its nacelle\'s skin, from under the cowl flaps to the turbo: no collector ring, joints, clamps or trough.' },
    { what: 'A running propeller has no blades and no blur: the game draws its own whirling disc where the propeller\'s hook says.' },
    { what: 'The inside is painted darker than its paint, so that a cabin seen through clear glass in sunlight reads dark, as it does.' },
    { what: 'Small fittings are paint, not shape: trim tabs, fuel caps, the dials, the cylinders\' fins, the ball turret\'s window and door.' },
    { what: 'A main leg is an oleo with its torque links and a wheel: no drag strut and no retraction links, which fold as the leg swings and cannot be given to a game as one turn each.' },
    { what: 'A formation ship\'s tail number is made up from its seed, in the same invented range as the player\'s aircraft: 43-60500 to 43-60999, above the end of the 1943 series, so that none is a real aircraft\'s.' },
    { what: 'The B-17G has a late ship\'s tail turret (the Cheyenne) and an earlier ship\'s waist: its two waist windows are opposite each other. From block 50 on the right one stood further forward, as the three-view has it. That stagger is not built.' },
    { what: 'The serial, 43-60417, is invented on purpose: it lies above the last serial of the 1943 series (source 6), so it matches no aircraft. It has the form of a 1943 serial, the year the late B-17Gs were ordered in (source 7). The call letter A and the 91st\'s markings are the game\'s.' },
    { what: 'The hull\'s tail end is round in section. The three-view has it some 7% taller than wide from the tail gunner\'s place aft.' },
    { what: 'The wing tips\' lamps are lenses of glossy coloured paint, not of glass: the game draws everything that is glass in one colour.' },
    { what: 'The sheets of her skin are laid out by rule (rows of 40 degrees round the hull, four frames to a sheet, each row\'s joints shifted from the next row\'s), not from Boeing\'s skin diagram: none was found.' },
  ],
  unconfirmed: [
    'How many cowl flaps an engine has: eleven are built.',
    'What stands in the radio room, the waist and the tail gunner\'s place, and where: a floor, seats, a table and radio sets, ammunition boxes, an armour plate, the ball turret\'s hanger, placed from memory of photographs.',
    'Which side of a main leg its torque links are on (built behind it), and the outline of the wheel well\'s opening.',
    'Which flank of a nacelle its exhaust pipe runs along: built on the outer flank of the inboard nacelles and the inner flank of the outboard ones, from memory of photographs, not from a drawing.',
    'The colours inside: green forward of the bomb bay, bare metal aft.',
    'The size and place of everything in the nose and the cockpit: judged from photographs.',
    'The tail turret: its outline, its canopy\'s windows and where the guns sit are from the three-view. How far its guns swing, and everything inside it, are not from a source.',
    'Where on a wing tip the lamps sit, and their size: one lens above and one below, built from memory of photographs.',
    'Which aerials a block-100 ship carried under her belly, and where: a marker beacon rod aft of the ball turret, the trailing aerial\'s fairlead under the radio room and a whip aft of the tail wheel are placed from memory of photographs.',
    'Everything docs/round-5/SPEC.md lists as a guess or as not found: the wing\'s height on the hull, cowling and nacelle sizes, the fin\'s outline, turret and window sizes, where the main legs are hinged.',
  ],
})
