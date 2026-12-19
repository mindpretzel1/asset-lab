// What the pile of fuel cans is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('jerry-cans-opus', {
  sources: [
    { name: 'International Military Antiques, a German 20 litre fuel can dated 1944 (the pattern the US and British cans copied): about 18 in high, 14 in wide, 6 1/2 in deep', url: 'https://ima-usa.com/products/original-german-wwii-wehrmacht-20-liter-petrol-jerry-can-by-wko-dated-1944', kind: 'one dealer listing, measured by the dealer, "approximate"' },
    { name: 'Wikipedia, "Jerrycan": the German design of the 1930s, its British and US copies, and that the US can had a screw cap on a narrower spout', url: 'https://en.wikipedia.org/wiki/Jerrycan', kind: 'general' },
    { name: 'QuestMasters, "WWII Crates, Boxes and Containers", page 4: US 5 gallon cans by maker and year, 1943 to 1945', url: 'https://questmasters.us/Crates_Page_4.html', kind: 'collector site' },
    { name: 'US Army TM 10-7200-200-13 (later manual, MIL-C-1283): the 5 gallon steel military fuel can, 10.5 lb empty, 41 lb full', url: 'https://fuelpumps.tpub.com/TM-10-7200-200-13/TM-10-7200-200-130013.htm', kind: 'manual, post-war, same can' },
  ],
  dimensions: [
    { name: 'one can standing: height over the handles', measure: 'height', value: 0.472, source: 1, set: { cans: 0, standing: 1 }, note: 'built 0.440 of body and 0.032 of handle; 18 in is 0.457' },
    { name: 'one can standing: width', measure: 'width', value: 0.356, source: 1, set: { cans: 0, standing: 1 } },
    { name: 'one can standing: depth', measure: 'depth', value: 0.165, source: 1, set: { cans: 0, standing: 1 } },
    { name: 'one can standing, against the table of everyday sizes', measure: 'height', like: 'jerrycan-height', set: { cans: 0, standing: 1 } },
  ],
  figure: 'Beside the 1.74 m figure a can standing reaches just below the knee band (0.50 m); the pile of three rows comes a little above it. Full, a can weighed about 41 lb (18.6 kg, source 4): one in each hand.',
  photos: [
    { file: 'us-army-five-gallon-can-1942.jpg', by: 'William Perlitch, Office of War Information', date: 'September 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017693894/',
      shows: 'The new US Army five gallon "blitz" can, on a table: one plain X pressed corner to corner in the broad face, G above it and QMC below, three handles, the screw cap at the front corner on a short upright neck.' },
    { file: 'material-can-x-and-letters-closeup-1942.jpg', material: true, by: 'William Perlitch, Office of War Information', date: 'September 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017693894/',
      shows: 'Crop of the same picture: the X is a pair of rounded ridges that catch a line of light along one side; the letters are pressed out, low; the paint is smooth and a little glossy when new; the bottom edge is rounded.' },
    { file: 'five-gallon-cans-in-rows-louisiana-1942.jpg', by: 'US Army Signal Corps', date: '1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on images made by the U.S. government', source: 'https://www.loc.gov/pictures/item/2017871450/',
      shows: 'Third Army maneuvers in Louisiana: long rows of five gallon cans standing on end beside tank cars, being filled. How cans stand in a dump, and that no two stand quite square.' },
    { file: 'cans-along-hangar-wall-air-ferry-base-detroit-1942.jpg', by: 'Arthur S. Siegel, Office of War Information', date: 'September 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017837552/',
      shows: 'Wayne County Airport, an Army Air Forces ferry base: fuel cans and tool boxes standing in a row along the wall under a status board. Cans standing on end inside a building, used and not displayed.' },
  ],
  checklist: [
    { ask: 'Does each can read as a US five gallon can of the 1942 photo: the X, three handles, the cap at a corner?', answer: 'Yes in the single-can sheet (cans 0, standing 1): front, three-quarter and close-up tiles. G and QMC show faintly in the front tile, as low as in the photo.' },
    { ask: 'Does the X show under the hangar lamps, or only from the side?', answer: 'It shows on the standing can in every tile; on the cans lying flat it shows where the lamp rakes across the top faces (upper-edge tile) and fades where the light is square on.' },
    { ask: 'Are the cans unalike?', answer: 'Their tones differ a little; the top can lies askew and one in four lies the other way round. The bottom row is still tidier than the 1942 rows of cans.' },
    { ask: 'Is the wear where it would be?', answer: 'Chips and rust along the edges and handles; dust on the top faces; dark grime where cans rest on each other. Fuel stains round the caps are faint.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m the pile reads as a block of olive cans with handles; the X and the letters do not survive.' },
  ],
  deviations: [
    { what: 'The handles stand 32 mm proud of a flat top. On the 1942 can the top is raised round them, so that their bars are about level with the top of the front and back walls. The silhouette is the same at a few metres.' },
    { what: 'The X, the seam and the letters are relief painted on the sheet, not shape: they show in the light, not in the outline.' },
    { what: 'No chain or wire on the cap, and no spanner or funnel with the pile.' },
  ],
  unconfirmed: [
    'The US can\'s own measurements: the only dimensions found are a dealer\'s for a German can (source 1) and the lab\'s table (a dealer\'s US water can). Wikipedia (source 2) says the US redesign kept the German size and shape.',
    'Whether every US fuel can carried G and QMC on both faces: the photo shows one face.',
    'The colour of cans on a US station in England in 1944: olive drab is assumed; photos found are black and white.',
    'How cans were piled inside a hangar: the photos show them standing in rows; the pile of cans lying flat is the lab\'s composition.',
  ],
})
