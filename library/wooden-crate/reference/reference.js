// What the wooden crate is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('wooden-crate', {
  sources: [
    { name: 'QuestMasters, "WWII Crates, Boxes and Containers", page 2: the US M1917 packing box, large size', url: 'https://questmasters.us/Crates_Page_2.html', kind: 'collector site, stated as the standard size' },
    { name: 'International Military Antiques, a .50 cal M1917 wooden ammunition crate', url: 'https://www.ima-usa.com/products/original-u-s-wwii-small-arms-50cal-m2-ball-cartridge-model-1917-wooden-ammunition-crate', kind: 'one dealer listing: about 0.470 x 0.343 x 0.241 m' },
  ],
  dimensions: [
    { name: 'length, over the cleats', measure: { what: 'width', part: 'cleats' }, value: 0.468, source: 1 },
    { name: 'width', measure: 'depth', value: 0.240, source: 1 },
    { name: 'height', measure: 'height', value: 0.376, source: 1, note: 'the one dealer listing (source 2) gives 0.343' },
    { name: 'length, against the table of everyday sizes', measure: { what: 'width', part: 'cleats' }, like: 'ammo-box-length' },
  ],
  figure: 'Beside the 1.74 m figure it stands below the knee band (0.50 m): a box one man lifts with two hands. Loaded with .50 cal it weighed 39 to 50 kg (sources 1 and 2).',
  photos: [
    { file: 'cal50-ammunition-crates-in-truck-baltimore-1943.jpg', by: 'John Vachon, Office of War Information', date: 'March 1943', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017848165/',
      shows: 'A trailer in Baltimore: natural-wood .50 cal ammunition boxes with stencils and a diagonal stripe, beside larger cleated supply crates. Proportions, how they stack, and that the cleated crates have no handles.' },
    { file: 'material-ammo-box-stencil-wood-closeup-1943.jpg', material: true, by: 'John Vachon, Office of War Information', date: 'March 1943', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017848165/',
      shows: 'Crop of the same picture: a new box. Planed pale board with fine straight grain, crisp black stencil, a thin dark stripe the grain shows through, small nail heads a finger in from the edge, a wing nut on top. Almost no dirt. Matt.' },
    { file: 'material-cleated-crate-boards-nails-closeup-1943.jpg', material: true, by: 'John Vachon, Office of War Information', date: 'March 1943', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017848165/',
      shows: 'Crop of the same picture: a cleated supply crate. Rougher sawn boards butted with thin dark gaps, a knot with a dark ring, nail heads in lines where the boards cross the cleat, dark handling smears that run with the grain.' },
    { file: 'material-colour-weathered-crates-peaches-1940.jpg', material: true, by: 'Russell Lee, Farm Security Administration', date: 'September 1940', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017877605/',
      shows: 'Used field crates of peaches, in colour: old crate wood is grey-brown and dull, darker at ends and corners. The colour for "old grey pine".' },
  ],
  checklist: [
    { ask: 'Does it read as sawn wood, not brown plastic?', answer: 'Yes in every near tile: grain runs along each board and each board has its own tone. At 18 m it reads as a pale wooden box; the grain does not survive.' },
    { ask: 'Are the gaps between boards thin and dark, as in the cleated crate photo?', answer: 'Yes: front and upper-edge tiles.' },
    { ask: 'Are the nails in lines where boards cross a cleat?', answer: 'Yes: two to a board end, dark heads (front tile).' },
    { ask: 'Is the dirt where hands and floors put it?', answer: 'Soft stains on the faces and a darker band near the floor: yes. The handling smears along the grain of the photo are not there.' },
    { ask: 'Does it have knots?', answer: 'No. The grain wanders but there is no knot; the photo has one on every second board.' },
  ],
  deviations: [
    { what: 'It is a general cleated crate at the M1917 box\'s size, not that box. The M1917 box has finger-jointed corners, a lid held by wing nuts, a zinc liner and hand-holds cut in the ends (source 1).' },
    { what: 'Rope handles. No source read this round shows them on a US crate; the cleated crates in the 1943 photo have none. They are kept because they tell the eye which way the crate is carried.' },
    { what: 'No stencils or stripes. US ammunition boxes carried both (source 1, photo). The kit cannot letter yet.' },
    { what: 'No steel strapping.' },
  ],
  unconfirmed: [
    'Board thickness (19 mm) and cleat size (19 x 45 mm): no source gave them. They are ordinary 3/4 inch stock.',
    'The brown stain colour. TM 9-1901 as quoted by source 1 says boxes were "painted or stained brown" until about 1943; no colour picture was found.',
  ],
})
