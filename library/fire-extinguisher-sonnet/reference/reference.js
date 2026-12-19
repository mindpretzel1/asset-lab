// What the fire extinguisher is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('fire-extinguisher-sonnet', {
  sources: [
    { name: 'Library of Congress, Office of War Information: "Reciprocal aid. Private Michael Fuller of New York City and Sergeant J.L. Schnider of Chicago unload British tables and fire extinguishers for use by the American air forces in Britain", official British photograph, 1943 (the extinguishers themselves)', url: 'https://www.loc.gov/item/2017696513/', kind: 'period photograph' },
    { name: 'Science Museum Group, "Conical fire extinguisher" (Minimax model 4B, two gallon, soda-acid water type, BS 138): shows that two gallon soda-acid extinguishers to a British standard existed; this one is conical, not cylindrical like the photographed ones. The record page could not be opened from the lab\'s network (the site refuses it): only a search summary of it was read', url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8056658/conical-fire-extinguisher', kind: 'museum record, not checked at source' },
    { name: 'Museum Wales, Collections Online, fire extinguishers: a British soda-acid extinguisher of 1933 is listed at 49 cm high (read in a search summary: which of the records it is, and its page, were not opened)', url: 'https://museum.wales/collections/online/', kind: 'museum records, not checked at source' },
    { name: 'Wikipedia, "Fire extinguisher": how a soda-acid extinguisher works (turned over, an acid vial mixes with soda solution and the gas drives the water out) and the Pyrene carbon tetrachloride pump type', url: 'https://en.wikipedia.org/wiki/Fire_extinguisher', kind: 'general' },
  ],
  dimensions: [
    { name: 'height to the top of the cap', measure: 'height', value: 0.525, source: 3, note: 'a 1933 British soda-acid extinguisher is 0.49; the photographed ones were scaled against the Private\'s glove at about 0.5 to 0.55 (the photo has no scale of its own), so 0.525' },
    { name: 'diameter over the foot ring', measure: { what: 'diameter', part: 'body' }, value: 0.176, source: 1, note: 'scaled from the photograph at about 0.16 to 0.18; built to 0.176 over the foot ring and 0.165 over the cylinder' },
    { name: 'height of the cap, against the figure\'s knee band', measure: 'height', landmark: 'knee', note: 'nothing in the table of everyday sizes is a fire extinguisher; the knee band (0.50 m) is the nearest landmark' },
  ],
  figure: 'Beside the 1.74 m figure the top of the cap comes just above the knee band (0.50 m), a little over a quarter of a man\'s height: the strap handle is at the height of a hand held down at the side.',
  photos: [
    { file: 'british-extinguishers-unloaded-for-us-air-forces-1943.jpg', by: 'Official British photograph, issued by the US Office of War Information', date: '1943', rights: 'Library of Congress FSA/OWI collection: public domain, free to use and reuse', source: 'https://www.loc.gov/item/2017696513/',
      shows: 'Two US servicemen lift two red-or-drab cylindrical extinguishers off a truck tailgate in England. Cylinder with a shallow dome, a short neck and a dark cap, a band of rivets at the shoulder and another round the foot, a strap handle on the side, a placard with a crest and instructions on the face.' },
    { file: 'material-extinguisher-body-closeup-1943.jpg', material: true, by: 'Official British photograph, issued by the US Office of War Information', date: '1943', rights: 'Library of Congress FSA/OWI collection: public domain, free to use and reuse', source: 'https://www.loc.gov/item/2017696513/',
      shows: 'Crop of the same picture, enlarged: matt, slightly grainy paint, no gloss anywhere except a faint line on the handle and the rivet heads; rivets as pale dots with a dark shadow; the placard a lighter patch with text too small to read, and a crest above it.' },
  ],
  checklist: [
    { ask: 'Does it read as a riveted cylinder with a domed shoulder, a neck and a cap, as in the photograph?', answer: 'Yes, in the silhouette, front and three-quarter tiles: shoulder, neck and cap read as a bottle-shaped top on a plain cylinder, with the handle standing off the side. The cap is a little large and its brass is brighter than the neck in the photo.' },
    { ask: 'Are the rivet bands there, at the shoulder and round the foot?', answer: 'Yes: rows of pale rivet heads with a dark shadow in the close-up and floor tiles; the shoulder band stands out as a ring.' },
    { ask: 'Is the placard on the face, with a plate and small dark text?', answer: 'Yes, a cream plate with eight short lines in the front and three-quarter tiles; the text does not read below about a metre, as in the photograph.' },
    { ask: 'Is it used, not displayed?', answer: 'Yes: knocks in the side show in the silhouette, chips at the foot ring and shoulder seam show grey steel and a little rust, and the paint is dusty. The gloss of the red is more than the matt paint of the photo.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is a small red cylinder by the engine stand with a dark band at the foot: it reads, as the only red thing among the drab props.' },
  ],
  deviations: [
    { what: 'The placard text is the lab\'s own wording of what a soda-acid placard said ("invert and direct jet at base of fire"). The text of the photographed placard cannot be read, and no crest is drawn.' },
    { what: 'The cap is a plain brass cap on the neck. The real fitting has a threaded cap and a strike plunger or a lever, which the photograph does not show.' },
  ],
  unconfirmed: [
    'The colour: the photograph is black and white, and the cylinders read as a mid grey like the olive drab uniform beside them. Red is the British practice for water-type extinguishers and is the default; olive drab is offered, not confirmed.',
    'The maker and the exact type: the labels cannot be read. Two gallon soda-acid is the lab\'s guess from the size, the cylinder and the placard; it is not confirmed that the photographed ones are soda-acid.',
    'The height: no source for the photographed type gives one. 0.525 is scaled from the picture and checked against a 49 cm British soda-acid extinguisher of 1933.',
    'Whether extinguishers like these stood in a hangar of an 8th Air Force base: the photograph says only "for use by the American air forces in Britain".',
  ],
})
