// What the folding chair is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('folding-chair', {
  sources: [
    { name: 'International Military Antiques, a Charlotte Chair Co. folding chair stamped "PROPERTY AIR FORCE / UNITED STATES ARMY"', url: 'https://www.ima-usa.com/products/original-wwii-u-s-army-air-forces-marked-wooden-folding-chair-by-charlotte-chair-co', kind: 'one dealer listing (a second listing of the same model agrees): "approximately 35 1/2 x 19 1/2 x 20 in", axes not labelled' },
    { name: 'Wikipedia, "Folding chair"', url: 'https://en.wikipedia.org/wiki/Folding_chair', kind: 'general' },
  ],
  dimensions: [
    { name: 'height to the top of the back', measure: 'height', value: 0.902, source: 1 },
    { name: 'width', measure: 'width', value: 0.495, source: 1, note: 'the folded size (31 x 19 1/2 x 6 in) keeps this figure, so it is the width' },
    { name: 'depth, standing open', measure: 'depth', value: 0.508, source: 1 },
    { name: 'height of the seat, against the table of everyday sizes', measure: { what: 'top', part: 'seat' }, like: 'chair-seat-height' },
    { name: 'height of the seat, against the seated figure', measure: { what: 'top', part: 'seat' }, landmark: 'seat' },
  ],
  figure: 'The seated figure\'s seat height is 0.43 m; the chair\'s seat is 0.45 m. Standing beside it, the top of the back is below the waist band (1.06 m).',
  photos: [
    { file: 'grange-meeting-schoolhouse-virginia-1940.jpg', by: 'Arthur Rothstein, Farm Security Administration', date: 'January 1940', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017779535/',
      shows: 'A hall in Virginia set out with rows of wooden folding chairs, some empty and seen side-on: proportions, the crossing legs, slatted seats, two-slat backs, how rows are laid out.' },
    { file: 'material-chair-side-on-closeup-1940.jpg', material: true, by: 'John Vachon, Farm Security Administration', date: 'April 1940', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017810353/',
      shows: 'Crop of a club meeting in Iowa: a nearly new chair side-on. Flat rectangular rails in a pale finish with fine straight grain; the long rail runs from the front foot to the top of the back and the short one crosses it under the seat. Edges still sharp. Low sheen.' },
    { file: 'material-chair-back-in-use-closeup-1941.jpg', material: true, by: 'Marion Post Wolcott, Farm Security Administration', date: 'January 1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017806342/',
      shows: 'Crop of a bingo hall in Sarasota: an older dark chair. Dull finish, rubbed through to lighter wood along the top edge of the back; grain standing up as fine ridges; edges rounded and a little ragged.' },
  ],
  checklist: [
    { ask: 'Does it read as a folding chair at a glance?', answer: 'Yes: the side tile shows the two bars of each side crossing on a bolt, as in the Iowa photo.' },
    { ask: 'Are the rails flat, not round?', answer: 'Yes: 45 x 22 mm bars. Only the three rungs are round.' },
    { ask: 'Does the wood read as wood?', answer: 'Grain runs along every bar and slat, and slats differ in tone (close-up tile). It is soft: the bars lie on a slant, which wastes the sheet, so the chair has about 2 mm to a painted point.' },
    { ask: 'Is the finish worn where hands and backs go?', answer: 'Barely. The edges are a little paler; the rubbed-through top rail of the 1941 photo is not there.' },
    { ask: 'Is the seat at a height the seated figure can use?', answer: 'Yes: 0.45 m against the figure\'s 0.43 m.' },
  ],
  deviations: [
    { what: 'It does not fold. It stands open.' },
    { what: 'The bolts pass through the bars, as real bolts do.', allows: ['poke: bolts > frame'] },
    { what: 'The seat is slats on two rails. The Army Air Forces chair found may have a board seat: the listing does not say.' },
    { what: 'Varnish is the default. The one Army Air Forces chair found was "most likely originally painted black" (source 1): set finish to black paint for that.' },
  ],
  unconfirmed: [
    'Seat height, seat depth and slat widths of the Charlotte chair: not given. The seat height is from the table of everyday sizes.',
    'No photo of these chairs on an Army or RAF station was found. The photos are American civilian halls, 1940 and 1941.',
  ],
})
