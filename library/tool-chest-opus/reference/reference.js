// What the tool chest is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('tool-chest-opus', {
  sources: [
    { name: 'eBay listing of a US Army steel tool chest dated 1942 (Metal Box and Cabinet Corp., Chicago): about 560 x 225 x 232 mm', url: 'https://www.ebay.com/itm/397682869366', kind: 'one dealer listing, read from a search summary; the page itself was not reachable' },
    { name: 'Kennedy Manufacturing catalogue: the 1018 and 1022 portable chests, 18 and 22 in long, 20 gauge body and 22 gauge drawers', url: 'https://hallaweb.jlab.org/tech/Detectors/public_html/manuals/data_sheets-manuals/J-L/K/kennedy/Kencat.pdf', kind: 'maker\'s catalogue, post-war, the same sizes' },
    { name: 'Garage Journal forum, hip roof tool box threads: makers of hip roof boxes kept leather handles through the war and went to steel from about late 1945', url: 'https://www.garagejournal.com/forum/posts/11745511/', kind: 'collectors\' forum' },
  ],
  dimensions: [
    { name: 'length', measure: 'width', value: 0.56, source: 1, set: { lid: 0 }, note: 'built 0.535: 21 in, between the 1942 chest and the 18 and 22 in catalogue sizes' },
    { name: 'depth', measure: 'depth', value: 0.225, source: 1, set: { lid: 0 }, note: 'built 0.215' },
    { name: 'height, lid shut, to the flat of the lid', measure: { what: 'top', part: 'lid' }, value: 0.232, source: 1, set: { lid: 0 }, note: 'the strap lies 22 mm higher' },
  ],
  figure: 'Beside the 1.74 m figure it stands well below the knee band (0.50 m): a box carried in one hand, at the side.',
  photos: [
    { file: 'mechanics-tool-boxes-air-ferry-base-detroit-1942.jpg', by: 'Arthur S. Siegel, Office of War Information', date: 'September 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017837552/',
      shows: 'Wayne County Airport, an Army Air Forces ferry base: a mechanic lifts his tool box by its top handle; others stand in a row along the wall. Steel boxes about half a metre long, with peaked lids.' },
    { file: 'material-tool-boxes-in-a-row-closeup-1942.jpg', material: true, by: 'Arthur S. Siegel, Office of War Information', date: 'September 1942', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017837552/',
      shows: 'Crop of the same picture: the roofs slope on all sides to a narrow flat top; the paint is dark and satin; the edges are rubbed pale; one box has its catch shut, one is a different shape. No two alike.' },
    { file: 'tool-boxes-aircraft-school-san-diego-1941.jpg', by: 'Russell Lee, Farm Security Administration', date: 'May 1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017789670/',
      shows: 'Tool boxes of aircraft workers piled under a time clock at a vocational school: steel boxes of many sizes, flat lids and peaked ones, with chalked numbers and handles on top.' },
  ],
  checklist: [
    { ask: 'Shut, does it read as the boxes along the wall in the 1942 photo: a peaked lid, a handle on top, catches on the front?', answer: 'Yes (sheet with lid 0): three-quarter and front tiles.' },
    { ask: 'Open, does the inside read: a lid with a real wall, a tray, tools?', answer: 'The open lid shows its sloped inside and the tray\'s divider stands up; the tools show from above only (top tile).' },
    { ask: 'Is the wear where it would be?', answer: 'Chips along every edge, scuffs on the sides, dust on the lid, grime at the foot. The tray is not visibly oily from the usual views.' },
    { ask: 'Is the leather handle leather?', answer: 'It is dark brown and dull, but reads as a stiff strap more than as leather.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is a dark olive box with a lighter lid: a tool box by its shape, no more.' },
  ],
  deviations: [
    { what: 'The roof is a little lower than on the boxes of the 1942 photo, which rise to a narrower ridge, so that the strap handle has room on the flat.' },
    { what: 'The end walls have a dark line where the tray\'s ledges are behind them; it reads as the pressed rib that carries the tray on such boxes, and is kept.' },
    { what: 'No chalked number or name on it, though the 1941 photo has one on nearly every box: left for the game to decide.' },
    { what: 'Seeds differ by less than 1% of the three-quarter picture (0.9%). A seed changes the paint\'s tone, the dents, every chip and stain, and where the tools lie, but on a dark olive box a change of tone stays under the check\'s step of 16 levels. Bigger dents would reach the tray through the thin wall.', allows: ['seeds: 1 2', 'seeds: 1 3'] },
  ],
  unconfirmed: [
    'Which box an Eighth Air Force mechanic had: no issue box was identified. The 1942 photo shows peaked boxes at an Army Air Forces base, of no known make.',
    'Measurements: source 1 was read from a search summary of a dealer listing, not from the page; the catalogue (source 2) is post-war.',
    'The leather handle through the war rests on a collectors\' forum (source 3).',
    'Its colour: olive drab is assumed; the photos are black and white and the boxes in them are dark.',
  ],
})
