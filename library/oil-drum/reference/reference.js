// What the oil drum is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('oil-drum', {
  sources: [
    { name: 'Wikipedia, "Drum (container)": the 55 US gallon drum (modern standard figures; the size has not changed)', url: 'https://en.wikipedia.org/wiki/Drum_(container)', kind: 'general' },
    { name: 'QuestMasters, "WWII Crates, Boxes and Containers", page 4: a 1942 Army Air Forces drum', url: 'https://questmasters.us/Crates_Page_4.html', kind: 'collector site, one surviving drum' },
  ],
  dimensions: [
    { name: 'height', measure: 'height', value: 0.876, source: 1 },
    { name: 'diameter over the rolling hoops', measure: 'diameter', value: 0.597, source: 1 },
    { name: 'diameter at the rims', value: 0.584, source: 1, note: 'built to this (radius 0.292); the model has no way to measure it apart from the hoops' },
    { name: 'large bung', value: 0.051, source: 1, note: 'built to this' },
    { name: 'small bung', value: 0.019, source: 1, note: 'built to this' },
    { name: 'height, against the table of everyday sizes', measure: 'height', like: 'drum-height' },
  ],
  figure: 'Beside the 1.74 m figure the top of the drum comes between the knuckles (0.76 m) and the waist band (1.06 m): about hip height, as a man rolling one finds it.',
  photos: [
    { file: 'pile-of-oil-drums-philadelphia-1936.jpg', by: 'Paul Vanderbilt, Farm Security Administration', date: 'spring 1936', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017868511/',
      shows: 'A yard of steel drums in Philadelphia, upright and on their sides: proportions, the two hoops, stencilled heads.' },
    { file: 'material-drum-heads-sides-closeup-1936.jpg', material: true, by: 'Paul Vanderbilt, Farm Security Administration', date: 'spring 1936', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017868511/',
      shows: 'Crop of the same picture. Paint off in ragged flakes, most at the rims and on the heads near the rim. Hoop crests rubbed brighter than the valleys beside them, which hold dirt. Side bungs with a stained halo. Matt everywhere but the hoop crests.' },
    { file: 'oil-drums-chipped-paint-philadelphia-1936.jpg', material: true, by: 'Paul Vanderbilt, Farm Security Administration', date: 'spring 1936', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017868561/',
      shows: 'Rows of drums on their sides with paint flaked in patches all over, and scrapes that run round the body from rolling.' },
    { file: 'trailer-loaded-with-oil-drums-oklahoma-1939.jpg', by: 'Russell Lee, Farm Security Administration', date: 'June 1939', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017783721/',
      shows: 'Drums standing and lying on a wagon in Oklahoma, seen side-on: the clean profile, hoops a third and two thirds up, dark weathered sides.' },
  ],
  checklist: [
    { ask: 'Does it read as painted steel that has had a hard life, not as a toy?', answer: 'Yes in the close-up and the upper-edge tile: the rim is chipped to rust and bright metal, rust runs down from the rim, the head is dusty.' },
    { ask: 'Do the hoops split the body into thirds, as in the wagon photo?', answer: 'Yes: silhouette and front tiles.' },
    { ask: 'Is the wear where the photos put it: rims and hoops first?', answer: 'Rims: yes. Hoops: chipped and rusty, less than the rims; the bright rubbed crests of the photo do not show. The flaking all over the body that the 1936 photo shows is not there; the body has scrapes only.' },
    { ask: 'Do scrapes run round the body?', answer: 'Yes, short and broken, in patches (three-quarter tile at wear 1).' },
    { ask: 'Does it hold up at game distance?', answer: 'It reads as an olive drum with a lighter rim. None of the surface detail survives at 18 m; the silhouette and colour carry it.' },
  ],
  deviations: [
    { what: 'No stencils. The 1942 Army Air Forces drum is marked "PROPERTY AIR FORCE, U.S. Army" on the head (source 2). The kit cannot letter yet.' },
    { what: 'No side seam weld, and no side bung.' },
    { what: 'Dents are shallow (22 mm at most) so that it always stands.' },
  ],
  unconfirmed: [
    'Where exactly the hoops sit, and how high the rim stands above the head. Read from photos, not from a drawing.',
    'Drum colours on a US station in England other than olive drab (one example, source 2).',
    'Rust and paint colours: every close-up found is black and white.',
  ],
})
