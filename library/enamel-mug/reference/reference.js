// What the enamel mug is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('enamel-mug', {
  sources: [
    { name: 'Amgueddfa Cymru (Museum Wales), "Military enamel mug", item 2005.42/1, dated 1952', url: 'https://museum.wales/collections/online/object/3f7d2b66-e0c2-3663-b67d-91c4e9ac3165', kind: 'museum record' },
    { name: 'Auckland Museum 2007.78.7, enamel mug of a New Zealand gunner, Second World War', url: 'https://commons.wikimedia.org/wiki/File:Mug_(AM_2007.78.7-1).jpg', kind: 'museum record; its units are garbled (prints 780 mm for 78 mm)' },
    { name: 'International Military Antiques, "British Military Enamel Tea Mug"', url: 'https://www.ima-usa.com/products/british-military-enamel-tea-mug', kind: 'dealer text' },
  ],
  dimensions: [
    { name: 'height', measure: 'height', value: 0.092, source: 1 },
    { name: 'across the body and the handle', measure: 'width', value: 0.127, source: 1, note: 'two museum mugs: 0.135 m (source 1) and 0.119 m (source 2); this is the middle' },
    { name: 'height, against the table of everyday sizes', measure: 'height', like: 'mug-height' },
  ],
  figure: 'Beside the figure it is a speck by the foot: smaller than a hand, a twentieth of the height. Judge it in the close-up tiles.',
  photos: [
    { file: 'material-enamel-bucket-cup-closeup-1939.jpg', material: true, by: 'Russell Lee, Farm Security Administration', date: 'March 1939', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017782448/',
      shows: 'Crop of a kitchen corner in San Antonio. White enamel pail with a dark rolled rim; a white mug with a dark rim behind it. Chips are small dark nicks strung along the rim, so the dark line is broken into dashes. The body has grey scuffs, not chips.' },
    { file: 'material-enamel-basin-chipped-closeup-1939.jpg', material: true, by: 'Russell Lee, Farm Security Administration', date: 'March 1939', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017782448/',
      shows: 'Crop of the same picture: a basin with one thumb-sized chip, sharp-edged, dark steel inside it, pinhead chips near it, and grey wear in bands that follow the round of the basin.' },
    { file: 'enamelware-stock-hardware-store-lititz-1942.jpg', by: 'Marjory Collins, Office of War Information', date: 'November 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017840152/',
      shows: 'Shelves of new enamel ware in a hardware store in Lititz, Pennsylvania: white with dark rims and lids. What sound enamel looks like, and how common the white-and-dark pattern was.' },
  ],
  checklist: [
    { ask: 'Does it read as enamel on steel, not as china or plastic?', answer: 'Yes in the close-up tiles: dark sharp-edged chips with rust round them, at the rim, the base and the handle edges. At game distance (18 m) it is two or three picture points and reads as nothing.' },
    { ask: 'Are the chips where knocks land, as in the pail photo?', answer: 'Yes: along the rolled rim and round the foot. The body is clean but for a few pinheads.' },
    { ask: 'Is the rim line broken into dashes by chips?', answer: 'Partly. Rust shows in spots along it; the rim is still mostly whole. The photo shows more dashes.' },
    { ask: 'Does the handle look like a strap, and is it joined to the wall?', answer: 'Yes: flat, 17 mm wide, and both ends end inside the wall with a dark joint.' },
    { ask: 'Does the white shine and the dirt not?', answer: 'The white takes a soft highlight (side tile). The navy rim does not shine: the game lets only grey shine.' },
  ],
  deviations: [
    { what: 'White with a navy rim is the common civilian enamelware of the photos. The British issue mug of the war was plain brown (sources 1 and 3): set body and rim to brown for that.' },
    { what: 'The rim colour cannot be read from black and white photos. Navy is a guess; black and red are offered.' },
    { what: 'The dark rim and the brown mug are matt. Real enamel is glossy whatever its colour; the game\'s shader lets only neutral grey reflect.' },
    { what: 'No maker\'s marks or date under the base. The kit cannot letter yet.' },
  ],
  unconfirmed: [
    'The diameter of the body (0.088 m) is what the two widths leave once a handle is allowed for. No source gives it.',
    'Capacity. A one-pint mug would be taller (see pint-mug-height in docs/SIZES.md).',
    'What mugs an American bomber station in England actually used. US Army mess halls in the photos found use thick white china.',
  ],
})
