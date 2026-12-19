// What the PA loudspeaker is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('pa-speaker-sonnet', {
  sources: [
    { name: 'Library of Congress, FSA: "Loud speaker unit, near Brattleboro, Vermont", Jack Delano, 1941 (a row of aluminium horns, each with its driver, on a truck roof)', url: 'https://www.loc.gov/item/2017750167/', kind: 'period photograph' },
    { name: 'Library of Congress, FSA: "Removing covers from megaphones of public address system, National Rice Festival, Crowley, Louisiana", Russell Lee, 1938 (horns close up: the rolled rim, the clamp collar and the dome-capped driver)', url: 'https://www.loc.gov/item/2017737804/', kind: 'period photograph' },
    { name: 'Library of Congress, FSA: "Public address system at the cornhusking contest, Ontario, Oregon", Russell Lee, 1941 (a pair of horns on a swivel bracket)', url: 'https://www.loc.gov/item/2017816333/', kind: 'period photograph' },
    { name: 'Reverb listing of a 1940s Jensen metal horn with its driver: total length 15.5 in (the page itself refused the lab; the figure is from a search summary of it)', url: 'https://reverb.com/item/95311906-jensen-15-5-metal-horn-6-6-5-driver-wwii-horn-guitar-speaker-effects-1940s', kind: 'dealer listing, one horn, not checked at source' },
    { name: 'Radiomuseum.org, "Horn Speaker 14" Bell" (Durometal): a horn speaker with a 14 in bell (only the page title was read; the page refused the lab)', url: 'https://radiomuseum.org/r/durometal_horn_speaker_14_bell.html', kind: 'museum catalogue title, not checked at source' },
    { name: 'Aero Vintage, "Original RAF Tannoy speaker": Tannoy speakers were "found across all wartime RAF airfield buildings" (a wooden-cased one, from Appledram Advanced Landing Ground, Sussex)', url: 'https://aerovintage.co.uk/product/original-raf-tannoy-speaker/', kind: 'dealer listing' },
  ],
  dimensions: [
    { name: 'length of the horn without its driver', measure: { what: 'depth', part: 'horn' }, set: { tilt: 0, swing: 0 }, value: 0.293, source: 4, note: 'a horn with its driver is 0.394 (15.5 in); the lab\'s driver is 0.10 long and overlaps the horn\'s collar by half a millimetre, which leaves 0.293 for the horn. The driver\'s length is the lab\'s guess' },
    { name: 'mouth of the horn', measure: { what: 'diameter', part: 'horn' }, set: { tilt: 0, swing: 0 }, value: 0.36, source: 5, note: 'a 14 in bell is 0.356; built to 0.37 over the rolled rim' },
  ],
  figure: 'Beside the 1.74 m figure the horn is about a head wide. It hangs with its middle about 2.4 m up in a hangar: the figure\'s hand reaches the bottom of the plate on tiptoe. The asset is built with the plate\'s lower edge at the floor and the game hangs it.',
  photos: [
    { file: 'loudspeaker-unit-truck-roof-vermont-1941.jpg', by: 'Jack Delano, Farm Security Administration', date: '1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/item/2017750167/',
      shows: 'Five pairs of horns, each pair a trumpet bell with a dome-capped driver on its back, set on swivel stands on a truck roof. The bells are spun aluminium with a rolled rim, bright where the light catches them and soft grey elsewhere; the driver cans are dark.' },
    { file: 'megaphone-horns-uncovered-louisiana-1938.jpg', by: 'Russell Lee, Farm Security Administration', date: '1938', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/item/2017737804/',
      shows: 'Two horns laid on a roof for their covers to be taken off. The horn is a short neck and a wide bell with a stiffening ring at the join, a dark dome-capped driver behind it, and a strap. The metal is dull and creased along the flare.' },
    { file: 'material-horn-rim-and-driver-closeup-1938.jpg', material: true, by: 'Russell Lee, Farm Security Administration', date: '1938', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/item/2017737804/',
      shows: 'Crop of the same picture: the rolled rim and the creases along the flare, a satin sheen, the join ring bright, the driver can matt dark with a few pale scrapes.' },
    { file: 'horn-speaker-on-car-roof-oregon-1941.jpg', by: 'Russell Lee, Farm Security Administration', date: '1941', rights: 'Library of Congress FSA/OWI collection: no known restrictions on publication', source: 'https://www.loc.gov/item/2017816333/',
      shows: 'A horn and its driver on a short bracket: the horn is a trumpet of two or three diameters, mouth about a forearm across, with a ring at the join of bell and driver.' },
  ],
  checklist: [
    { ask: 'Does it read as a horn loudspeaker on a wall bracket?', answer: 'Yes: the side and three-quarter tiles show the flared bell with a dark driver can on its back, held in a strap yoke on a swivel post, on a braced arm from a bolted plate. The yoke is thin and shows best from above.' },
    { ask: 'Does the metal read as spun aluminium, as in the 1938 close-up?', answer: 'Yes in the close-up tiles: a satin silver with a long highlight down the flare and a bright rolled rim. It is cleaner than the photographed horns, which are creased; the rim is a little wavy, the flare is not creased.' },
    { ask: 'Is the driver a dark dome-capped can with a ring at the join, as photographed?', answer: 'The can is dark and domed; the clamp ring at the join is only a collar of the horn, not a separate bright ring. The terminal box on its underside cannot be seen from the views of the sheet.' },
    { ask: 'Is it used, not displayed?', answer: 'Partly: the bracket is rusty at its welds and corners and the plate is stained, the horn is dusty and scuffed. Nothing is dented or crooked: a horn that has been hit in 1944 would be.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is a small pale bell with a dark tail on a dark plate: it reads as a horn only when the camera is close; at the scale of a hangar it would hang above head height, where it matters less.' },
  ],
  deviations: [
    { what: 'It does not stand on the floor (`rests: false`): it hangs on a wall. Its plate\'s lower edge is at y = 0; the game places it. The floor check is not run.' },
    { what: 'The bracket is the lab\'s invention from the Oregon photograph and from how wall brackets were made (a flat arm, a strut, a swivel post and a yoke). No photograph of a bracket in a hangar was found.' },
    { what: 'The horn is a straight flare with a bullet in the throat; a true reflex (re-entrant) horn is folded back on itself. The photographs show simple trumpets and the lab drew those.' },
    { what: 'No cable, no maker\'s plate and no markings: the game bans real company names, and the cable would need its own route to the wall.' },
  ],
  unconfirmed: [
    'The make and size of the horns in a wartime hangar: the one source found for airfield speakers (a Tannoy) is a wooden-cased speaker, not a horn. Horns were used on airfields (outdoors, on masts and roofs), but no photograph of a hangar horn was found.',
    'The sizes: the lab\'s numbers come from a dealer\'s horn of the 1940s (total length 15.5 in) and the title of a 14 in bell; neither page could be read. The driver\'s size and the bracket\'s are guesses.',
    'Finish: bare spun aluminium is what the photographs show; the grey and drab paints are offered, not seen.',
  ],
})
