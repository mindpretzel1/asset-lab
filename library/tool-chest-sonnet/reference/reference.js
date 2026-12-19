// What the tool chest is held to. Dimensions are checked by `node lab.js check`; the rest is for the eye.
reference('tool-chest-sonnet', {
  sources: [
    { name: 'Laurel Leaf Farm, "machinist\'s toolbox": a vintage Craftsman (Sears) steel machinist\'s chest, about 25 in wide, 14.5 in high and 13 in deep, with three full-width drawers, a portable tool tray and a carrying handle at each end (undated; the chest is of the 1930s to 50s kind)', url: 'https://laurelleaffarm.com/item-pages/antique-tools/machinist-toolbox.htm', kind: 'dealer listing, one surviving chest' },
    { name: 'Hessen Antique, "Original WWII U.S. Army M6 tool box, NOS": the Army\'s armorer\'s chest, 22 x 8.9 x 9.1 in, 12 lb, steel painted OD green, lift-out top tray and a key lock (dated 1942)', url: 'https://hessenantique.com/original-wwii-u-s-army-m6-tool-box-nos', kind: 'dealer listing, new old stock' },
    { name: 'Library of Congress, Office of War Information: "Wayne County Airport, a United States Army Air Corps air ferry command base ... A mechanic is lifting a tool box", Arthur S. Siegel, 1942', url: 'https://www.loc.gov/item/2017837552/', kind: 'period photograph' },
    { name: 'Travers Tool, Kennedy 520B machinists\' chest (a long-running model, made today): 20 1/8 x 8 1/2 x 13 5/8 in, seven drawers', url: 'https://www.travers.com/7-drawer-machinists-chest/p/99-010-520/', kind: 'maker\'s dimensions, modern' },
  ],
  dimensions: [
    { name: 'width of the case', measure: { what: 'width', part: 'case' }, value: 0.635, source: 1, note: '25 in; the handles at the ends add 0.07 m' },
    { name: 'depth of the case', measure: { what: 'depth', part: 'case' }, value: 0.33, source: 1, note: '13 in' },
    { name: 'height to the top of the lid', measure: 'height', value: 0.368, source: 1, note: '14.5 in. Source 4 gives 0.346 for a smaller Kennedy chest, source 2 0.231 for the Army\'s armorer\'s chest' },
  ],
  figure: 'Beside the 1.74 m figure the lid comes to just under the knee band (0.50 m): the chest is on the floor, and a man bends to the second drawer; on a bench of 0.90 m the lid would be at the elbow band (1.09 m less a little).',
  photos: [
    { file: 'mechanics-tool-boxes-wayne-county-airport-1942.jpg', by: 'Arthur S. Siegel, Office of War Information', date: '1942', rights: 'Library of Congress FSA/OWI collection: public domain, free to use and reuse', source: 'https://www.loc.gov/item/2017837552/',
      shows: 'A line of a dozen dark, drab steel tool boxes with a ridged lid, a hasp and a carrying handle, set out on the floor of an Army Air Corps hangar in front of the status board, and a mechanic in dirty overalls lifting one. They are portable boxes, not drawer chests, and all are of one kind; the lab\'s chest is the drawered chest of the same kind of owner (source 1).' },
    { file: 'material-tool-box-row-closeup-1942.jpg', material: true, by: 'Arthur S. Siegel, Office of War Information', date: '1942', rights: 'Library of Congress FSA/OWI collection: public domain, free to use and reuse', source: 'https://www.loc.gov/item/2017837552/',
      shows: 'Crop and enlargement of the same picture: flat dark paint with no gloss, a pale scuff or rubbed patch on a face or two, a bright line on the lock and the handle, stencilled marks on one face, a little dirt along the foot.' },
  ],
  checklist: [
    { ask: 'Is it a drawered steel chest with a lid, end handles and a lock, in the proportions of source 1?', answer: 'Yes: three-quarter and front tiles show a lid over three full-width drawers, a lock plate, bar pulls and a bail handle on each end (side tile). It is 25 in wide and a little under 15 in high, as the source.' },
    { ask: 'Does the steel read as painted, worn drab steel, as in the Wayne County photograph?', answer: 'Yes: flat paint with no gloss, chips and rust along the lid and foot edges, scrapes on the faces, a pale dust on the lid. The paint is greener and cleaner than the photographed boxes, which are nearly black.' },
    { ask: 'Does it look used, not displayed?', answer: 'Yes: a spanner and a rag lie on the lid, the drawer cards are hand-lettered, the pulls are worn bright. The knocks in the sides are shallow (7 mm at most) and hardly show in the silhouette.' },
    { ask: 'Is the stencil readable and right way round?', answer: 'Yes, "NO 14" on the lid front reads from the front (close-up tile). A first version was mirrored: see the notes on the lab.' },
    { ask: 'Does it hold up at game distance?', answer: 'At 18 m it is a drab box near the engine stand, with a darker plinth and a lighter lid; the drawers do not read, but the shape does.' },
  ],
  deviations: [
    { what: 'The drawers are closed fronts, a plate each, on a solid case. No drawer stands open and nothing is inside: the lift-out tray and the drawers\' insides are not drawn.' },
    { what: 'The drawer insides, the lift-out tray and the contents are not drawn. The photographed Army boxes are portable boxes with a hasp, not drawer chests. The lab\'s chest is the commercial machinist\'s chest of source 1, which is not shown in a photograph of a base; the colour, olive drab, is the Army\'s (source 2). A spanner and a rag lie on the lid for use.' },
    { what: 'The pulls, handles and lock are simplified: bar pulls on two posts, a plain bail, a brass plate with a keyhole.' },
  ],
  unconfirmed: [
    'Whether ground crews of an 8th Air Force base kept chests of this kind: the one period photograph found shows portable boxes.',
    'Colour: olive drab from the Army\'s own chest; red, grey and brown are commercial colours of the kind seen on later chests, and none of them is confirmed for the 1940s.',
    'All dimensions are from one dealer\'s chest, undated; a different maker\'s would differ by a few centimetres.',
  ],
})
