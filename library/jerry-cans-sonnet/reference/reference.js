// What the stack of jerry cans is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('jerry-cans-sonnet', {
  sources: [
    { name: 'Wikipedia, "Jerrycan": the US can kept the German can\'s handles, size and shape, with an X pressed in the sides and rolled seams; it stacks with German and British cans; 10 lb', url: 'https://en.wikipedia.org/wiki/Jerrycan', kind: 'general' },
    { name: 'QuestMasters, "WWII Crates, Boxes and Containers", page 4: three-piece construction, "G" on both sides, "U.S.A." on one face and "Q.M.C." on the other, olive drab, 20 gauge, 5 1/4 gallon (1941 and 1942 Wheeling cans)', url: 'https://questmasters.us/Crates_Page_4.html', kind: 'collector site, surviving cans' },
    { name: 'Library of Congress, Office of War Information: "Substitute materials containers. New army \'blitz\' can", William Perlitch, 1942 (the can itself, one corner to the camera)', url: 'https://www.loc.gov/item/2017693894/', kind: 'period photograph' },
    { name: 'Sportsman\'s Guide, "U.S. Military Style Steel Jerry Can, 20 Liter, Reproduction": 14 x 6.5 x 18 in, 9 lb', url: 'https://www.sportsmansguide.com/product/index/us-military-style-steel-jerry-can-20-liter-reproduction?a=984598', kind: 'dealer listing of a modern copy of the US can' },
    { name: 'A 20 litre steel jerrycan listed at 345 x 165 x 470 mm, empty weight 4.30 kg (a parts supplier\'s datasheet, found by web search; the page itself could not be opened from the lab\'s network, so only the search summary of it was read)', url: 'https://nonprod.docs.rs-online.com/c1cb/0900766b815852b6.pdf', kind: 'dealer datasheet, modern, not checked at source' },
  ],
  dimensions: [
    { name: 'height of the pile: two cans, the upper standing on the handle plates of the lower, on 45 mm battens', measure: 'height', value: 0.98, source: 5, note: 'derived: 0.045 + 0.4655 + 0.470 for a can with its handles (source 5). Source 4 gives 0.457 for a modern copy of the US can; the lab\'s table of everyday sizes 0.48 (one dealer, 19 in)' },
    { name: 'width of the lowest tier: three cans abreast', measure: { what: 'width', part: 'bodies' }, value: 1.06, source: 5, note: 'three cans of 0.345 and 9 mm between them; source 4 says a can is 0.356 wide' },
    { name: 'depth of the pile: two cans back to back', measure: { what: 'depth', part: 'bodies' }, value: 0.35, source: 5, note: 'two cans of 0.165 thick and a 12 mm gap, each turned a little' },
    { name: 'thickness of one can', value: 0.165, source: 5, note: 'built to this, and source 4 gives 0.165 as well. Not measured on its own: the pile has two rows' },
    { name: 'height of one can with its handles, against the table of everyday sizes', value: 0.470, like: 'jerrycan-height', note: 'built to 0.470 (source 5); the table gives 0.48 from one dealer. Not measured on its own' },
  ],
  figure: 'Beside the 1.74 m figure a pile of two tiers comes to about the waist band (1.06 m) less a hand: a single can reaches the knee band (0.50 m).',
  photos: [
    { file: 'us-blitz-can-qmc-1942.jpg', by: 'William Perlitch, Office of War Information', date: '1942', rights: 'Library of Congress FSA/OWI collection: public domain, free to use and reuse', source: 'https://www.loc.gov/item/2017693894/',
      shows: 'The US can on a table: the three-bar carrying handle at one end of the top, the spout with its thread ring and a hinged catch at the other, the pressed X, "G" and "Q.M.C." in the wide face, the rolled seams at the shoulder and the foot. Painted a flat drab.' },
    { file: 'material-can-face-x-and-letters-1942.jpg', material: true, by: 'William Perlitch, Office of War Information', date: '1942', rights: 'Library of Congress FSA/OWI collection: public domain, free to use and reuse', source: 'https://www.loc.gov/item/2017693894/',
      shows: 'Crop of the same picture, the wide face: flat, matt paint, a soft highlight only along the ridges of the X and the seam, the letters pressed (raised) in the paint and no different in colour.' },
    { file: 'cans-filled-from-tank-cars-louisiana-1942.jpg', by: 'US Army Signal Corps (OWI file print)', date: '1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/item/2017871450/',
      shows: 'Hundreds of cans laid in rows on their faces on bare earth, their handles to one side, being filled from a tank car: how they lie when they are piled, and how alike and how dented a lot of them are.' },
  ],
  checklist: [
    { ask: 'Does a can read as the US can at a glance: flat-topped handle at one end of the top, spout at the other, X in the face?', answer: 'Yes in the front and three-quarter tiles: the X is a soft ridge, the handle a flat-topped block of bars, the spout a cap on a neck. The two end plates of the handle stand out as thin fins and the bars are thinner than the real stamped grips.' },
    { ask: 'Are the seams there: a rolled seam under the shoulder and above the foot?', answer: 'Yes, as a 3 mm step in the close-up and floor tiles; it is a step, not a rolled bead.' },
    { ask: 'Are the letters (G, Q.M.C., U.S.A.) there?', answer: 'Only just: they are a slightly paler patch in the paint and do not read below 1 m. As pressed letters in the 1942 photo they are meant to be quiet.' },
    { ask: 'Is it used, not displayed: no two cans alike, no clean grid?', answer: 'Partly. Paint tone, turn and slide differ from can to can and the upper cans lean off the lower ones, but the lowest tier is still a tidy row. Wear is rust at the seams and edges, scuffs on the faces, a dirt line at the floor.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is an olive block with a lighter band at each tier and the battens under it; the X is gone, the handles are a notch in the outline.' },
  ],
  deviations: [
    { what: 'The pressed X is painted into the surface relief, not built: a built X would stand 4 mm out of the face and pass through the X of the can above it. It shows only as light and shade, not in the silhouette.' },
    { what: 'The spout is a plain screw cap on a short neck. The 1942 can has a hinged catch and an open spout ring (photo 1); the lab\'s kit has no cheap way to draw a hinge that small.' },
    { what: 'The pile is cans standing two high and two deep on battens. The Louisiana photo shows cans lying in long single rows, spouts all one way; no photograph of a pile at a base in England was found.' },
  ],
  unconfirmed: [
    'Exact US can dimensions: every figure found is a modern copy or a dealer\'s. They agree to within 3%, and the can was made "the same size and shape" as the German one (source 1).',
    'Whether cans at an 8th Air Force base in England were laid on battens, or what colour they were: olive drab is from the surviving 1942 can (source 2) only.',
    'Where exactly the seams and ridges sit on the can: read from one photograph.',
  ],
})
