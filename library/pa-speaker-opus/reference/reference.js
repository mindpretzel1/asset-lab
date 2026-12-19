// What the loudspeaker is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('pa-speaker-opus', {
  sources: [
    { name: 'Reverb listing: a 1940s steel horn of the kind made for wartime public address, 15.5 in across the mouth (with a 6 in driver)', url: 'https://reverb.com/item/95311906-jensen-15-5-metal-horn-6-6-5-driver-wwii-horn-guitar-speaker-effects-1940s', kind: 'one dealer listing' },
    { name: 'University Loudspeakers data sheet (hosted by Electro-Voice): re-entrant trumpets of 16.25 and 20.4 in across', url: 'https://products.electrovoice.com/download/971867', kind: 'maker\'s data sheet, post-war, the same kind of horn' },
    { name: 'Ingenium (Canada Science and Technology Museum): a Western Electric re-entrant horn, on Bell Laboratories patents of 1929 and 1935', url: 'https://collections.ingeniumcanada.org/item/2004.1736.001', kind: 'museum record: the kind and its date' },
    { name: 'PPRuNe forum, a man who served on an RAF station: "massive steel horns" on the buildings and hangars, heard a mile off with the wind behind them', url: 'https://www.pprune.org/10250404-post12280.html', kind: 'recollection' },
  ],
  dimensions: [
    { name: 'mouth of the horn, across the rim', measure: { what: 'width', part: 'bell' }, value: 0.394, source: 1, set: { tilt: 0, aim: 0 }, note: 'built 0.40 over the rolled rim' },
  ],
  figure: 'It hangs on a wall or a column, usually well above head height, so the figure stands beside it only for size: the mouth (0.40 m) is a little under the figure\'s knee height (0.50 m).',
  photos: [
    { file: 're-entrant-horns-on-a-car-oregon-1941.jpg', by: 'Russell Lee, Farm Security Administration', date: 'November 1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017816333/',
      shows: 'The public address system at a cornhusking contest in Ontario, Oregon: two re-entrant horns strapped to a car\'s roof on a bracket. The wide rear body, the flare and the rolled rim.' },
    { file: 'material-re-entrant-horn-closeup-1941.jpg', material: true, by: 'Russell Lee, Farm Security Administration', date: 'November 1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017816333/',
      shows: 'Crop of the same picture: the horn is spun metal with a soft sheen, the rim rolled; its body is a plain drum behind the flare; it sits on a small bracket. A maker\'s name is painted on it, which is left off here.' },
    { file: 'horns-on-a-sound-truck-vermont-1941.jpg', by: 'Jack Delano, Farm Security Administration', date: 'August 1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017750167/',
      shows: 'A loudspeaker truck near Brattleboro, Vermont, with a row of horns on its roof, each in a yoke that lets it be aimed.' },
    { file: 'horn-on-a-roof-new-mexico-1943.jpg', by: 'John Collier Jr., Office of War Information', date: 'February 1943', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/pictures/item/2017847148/',
      shows: 'A priest in Questa, New Mexico, aiming a horn loudspeaker on the ridge of a roof: a horn on a post, aimed by hand, out in the weather.' },
  ],
  checklist: [
    { ask: 'Does it read as the horns of the 1941 photos: a wide drum at the back, a flare, a rolled rim?', answer: 'Yes in the side and three-quarter tiles. The centre cone shows in the mouth from the front.' },
    { ask: 'Does it read as hung on a wall, not as a thing on the floor?', answer: 'The plate and arm say so in the side tile; under the hangar lights the lab stands its lowest point on the floor, so in the other tiles it seems to float.' },
    { ask: 'Is the wear where it would be?', answer: 'Rust at the rim and on the plate, dust on the bell. Streaks down the bell from the rim are faint.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is a pale trumpet shape; mounted high, as it would be, its outline is what counts, and the outline holds.' },
  ],
  deviations: [
    { what: 'A hangar horn would hang far higher than the lab shows it. Its origin is the back of the wall plate, so the game places it on a wall or column at any height.' },
    { what: 'The bell is a single turned shape with a 3 mm wall; the real fold has an inner passage that cannot be seen and is not built.' },
    { what: 'No maker\'s name or plate on it (the 1941 horn has one painted on).' },
    { what: 'Seeds 1 and 3 differ by a little less than 1% of the three-quarter picture (0.8%; seeds 1 and 2 pass). A seed changes the paint\'s tone, four dents in the bell and all the wear, but the bell\'s faces are large, so a dent moves few points, and a change of tone on dark grey stays under the check\'s step of 16 levels. Refining the bell for the dents would cost about a thousand triangles.', allows: ['seeds: 1 3'] },
  ],
  unconfirmed: [
    'Which horn hung in an Eighth Air Force hangar: the stations\' public address was British (Tannoy systems are recalled on RAF stations, source 4), and no photo of a horn in such a hangar was found. The horns in the photos are American.',
    'Its size: one dealer listing (source 1) and a post-war data sheet (source 2). The depth from the rim to the back and the driver\'s size are read from photos, not measured.',
    'The colour: the photos are black and white; grey is assumed.',
    'How it was mounted in a hangar: the wall arm and yoke are the lab\'s, from how horns are carried in the photos.',
  ],
})
