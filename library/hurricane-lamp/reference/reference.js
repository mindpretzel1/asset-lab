// What the hurricane lamp is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('hurricane-lamp', {
  sources: [
    { name: 'W.T. Kirkman Lanterns, "Dietz #90 D-Lite Cold Blast Lantern" (made today on the original tooling)', url: 'https://lanternnet.com/?p=553', kind: 'maker and dealer specification' },
    { name: 'W.T. Kirkman Lanterns catalogue: No. 1 size 12 in, No. 2 size 15 in, 16 1/4 to 20 1/2 in with the bail up', url: 'https://lanternnet.com/catalog', kind: 'maker specification' },
    { name: 'W.T. Kirkman Lanterns, frequently asked questions: finishes by year', url: 'https://lanternnet.com/frequently-asked-questions/', kind: 'maker text' },
  ],
  dimensions: [
    { name: 'height, bail down', measure: { what: 'top', part: 'top' }, value: 0.343, source: 1 },
    { name: 'diameter of the base', measure: { what: 'diameter', part: 'tank' }, value: 0.197, source: 1 },
    { name: 'height with the bail straight up', value: 0.41, source: 2, note: 'built to 0.410; sources give 0.413 for a 12 in lantern and 0.521 for a 15 in one. Not measured: the bail lies fallen.' },
    { name: 'height, against the table of everyday sizes', measure: { what: 'top', part: 'top' }, like: 'lantern-height' },
  ],
  figure: 'Beside the 1.74 m figure it stands well below the knee band (0.50 m), about two thirds of the way up the shin: carried at arm\'s length it clears the ground by a hand or two.',
  photos: [
    { file: 'two-lanterns-salvage-warehouse-1942.jpg', by: 'Marjory Collins, Office of War Information', date: 'May 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017825355/',
      shows: 'Two old tubular lanterns on a bench in a salvage warehouse, bails up: the shape, the side tubes, the wire guard crossing the globe, the filler cap, how one sits.' },
    { file: 'material-lantern-rust-dust-closeup-1942.jpg', material: true, by: 'Marjory Collins, Office of War Information', date: 'May 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017825355/',
      shows: 'Crop of the same picture: neglected lanterns. Every up-facing surface (tank top, hood, cap) under an even coat of dust; shoulders and hood blotched and pitted with rust; the globe filmed grey. Only the wire guard and bail glint. Nothing is glossy.' },
    { file: 'material-lantern-on-wall-closeup-1939.jpg', material: true, by: 'Russell Lee, Farm Security Administration', date: 'March 1939', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017782448/',
      shows: 'Crop of a kitchen corner in San Antonio: a lantern in daily use hanging from a nail. Clean, clear glass with sharp highlights; smooth dark tubes with a long thin highlight; the hood above the vents is the darkest, dullest part.' },
  ],
  checklist: [
    { ask: 'Does it read as a tubular hurricane lantern at a glance?', answer: 'Yes: silhouette tile. Tank, globe, hood and the two side tubes are all there.' },
    { ask: 'Does the tin read as metal?', answer: 'Yes: the hood and tubes take long highlights (upper-edge tile). Bare tin is grey, which is what this game lets shine.' },
    { ask: 'Is the rust where the neglected lanterns have it?', answer: 'Yes: blotched over the tank shoulder and the hood, and along the crimp at the base (floor tile).' },
    { ask: 'Is the hood darkened by heat and soot?', answer: 'A little. It is darker than the tank but not the dull black of the 1939 photo.' },
    { ask: 'Does the lit globe look like glass with a flame in it?', answer: 'No. The whole globe glows: there is no flame, no wick and no clear glass to see them through. At a few metres and at 18 m it reads as a lit lamp, which is its job.' },
    { ask: 'Does it light the floor round it?', answer: 'Yes, a warm pool about a metre across (three-quarter and game-distance tiles).' },
  ],
  deviations: [
    { what: 'The globe is not clear glass. The game\'s hangar pass draws no see-through surfaces: lit, the globe is a shape that gives off light; unlit, a dark grey mirror.' },
    { what: 'The guard is two wire rings. The lanterns in the photos have wires that cross the globe on a slant.' },
    { what: 'Bare tin is the default because Dietz painted no hand lanterns before 1943, and then machine grey (source 3). No olive drab lantern was found, so none is offered.' },
    { what: 'The bail lies fallen to one side or the other by the seed. In the photos lanterns standing on a bench have the bail up.' },
  ],
  unconfirmed: [
    'British lantern makers and sizes (Chalwyn, Veritas): nothing with a number was reached.',
    'Whether lanterns of this kind stood in an Eighth Air Force hangar at all.',
    'The proportions between tank, globe and hood are from photos, not from a drawing. Only the height and the base are sourced.',
  ],
})
