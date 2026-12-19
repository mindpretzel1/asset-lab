// What the fire extinguisher is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('fire-extinguisher-opus', {
  sources: [
    { name: 'Amgueddfa Cymru (Museum Wales), Collections Online: a fire extinguisher by the British Dominion Fire Engine Co. Ltd, Neath, 1933, metal and brass: height 49 cm', url: 'https://museum.wales/collections/online/object/5f849c4c-7309-31f8-b5cc-44d76807a659', kind: 'museum record, one object; diameter not given' },
    { name: 'Science Museum Group, a Minimax two gallon soda-acid extinguisher with its bracket (model 4B, to BSS 138): the two gallon size and the soda-acid kind', url: 'https://collection.sciencemuseumgroup.org.uk/objects/co8056658/conical-fire-extinguisher', kind: 'museum record, no dimensions' },
    { name: 'BS 138, portable fire extinguishers of the water type (soda acid): the British standard the type was made to', url: 'https://knowledge.bsigroup.com/products/portable-fire-extinguishers-of-the-water-type-soda-acid', kind: 'standard, title only (the 1948 edition; earlier text not seen)' },
  ],
  dimensions: [
    { name: 'height to the top of the knob', measure: 'height', value: 0.49, source: 1 },
  ],
  figure: 'Beside the 1.74 m figure the knob comes just below the knee band (0.50 m): a thing one man picks up by its handle with one hand. Full, about 13 kg (two gallons of water is 9.1 kg).',
  photos: [
    { file: 'british-extinguishers-for-american-air-forces-1943.jpg', by: 'Official British photograph, distributed by the Office of War Information', date: 'February 1943', rights: 'Library of Congress FSA/OWI collection: no rights restriction recorded; a British Crown photograph of 1943, whose copyright ran 50 years from when it was taken', source: 'https://www.loc.gov/pictures/item/2017696513/',
      shows: 'Two American airmen unload British fire extinguishers and tables for the American air forces in Britain, under the Reciprocal Aid Program: tall cylinders with a band of rivets near the top and the bottom, a printed label, a domed top with a cap and knob, and a loop handle on the side.' },
    { file: 'material-extinguishers-rivets-label-closeup-1943.jpg', material: true, by: 'Official British photograph, distributed by the Office of War Information', date: 'February 1943', rights: 'Library of Congress FSA/OWI collection: no rights restriction recorded; a British Crown photograph of 1943, whose copyright ran 50 years from when it was taken', source: 'https://www.loc.gov/pictures/item/2017696513/',
      shows: 'Crop of the same picture: rivet heads in a close row round each end of the wall, a pale paper label with several lines of print, the paint smooth and satin, the knob on the cap, the handle a bent bar standing out from the side.' },
  ],
  checklist: [
    { ask: 'Does it read as the extinguishers of the 1943 photo: a tall cylinder, rivet bands top and bottom, a label, a cap and knob, a side handle?', answer: 'Yes in the front and three-quarter tiles; the rivets show in the close-up and by-the-floor tiles.' },
    { ask: 'Is the red a worn service red, not a toy\'s?', answer: 'Mostly: dark and dulled, chipped at the foot ring. Under the lamp the shoulder still catches a pink highlight.' },
    { ask: 'Is the wear where it would be?', answer: 'Chips and rust round the foot ring, scuffs on the wall, dust on the shoulder, the brass cap dulled. The knob is not polished brighter than the cap.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is a red cylinder with a pale label: it reads as an extinguisher by colour and shape alone.' },
  ],
  deviations: [
    { what: 'The type is the lab\'s choice: a British two gallon soda-acid extinguisher, because the stations were RAF stations and the 1943 photo shows Britain supplying extinguishers to the American air forces. No photo inside an Eighth Air Force hangar showing one was found.' },
    { what: 'The label has no words: lines stand for the print. No period wording for this label was found.' },
    { what: 'Stood on the floor: in a hangar it would more often hang from a wall bracket by its lug, or stand on a fire point beside buckets.' },
  ],
  unconfirmed: [
    'Its diameter, 7 in (0.178 m): no source; it is what holds two gallons (9.1 litres) with room for the gas in a body 0.40 m high.',
    'The maker and model in the 1943 photo: the labels cannot be read at that size.',
    'Whether the nozzle was a short brass cone, as built, or a short hose: neither shows in the photo.',
    'The red: the photo is black and white; British extinguishers of the period are said to be red, which was not confirmed from a period source.',
  ],
})
