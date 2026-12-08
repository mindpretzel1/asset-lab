// Everyday sizes: how big ordinary things of the 1940s are, in metres, each with where the number was read.
// The checks use them (a reference dimension can say  like: 'chair-seat-height'), and they are the first thing to
// look at when an asset feels the wrong size. docs/SIZES.md is generated from this file and from the scale figure.
// trust: 'good' is a standard, a maker's or a museum's measurement; 'weak' is one dealer's listing or an uncited figure.

const SIZE_SOURCES = {
  'wiki-drum': 'Wikipedia, Drum (container): en.wikipedia.org/wiki/Drum_(container)',
  'wiki-chair': 'Wikipedia, Chair: en.wikipedia.org/wiki/Chair',
  'wiki-door': 'Wikipedia, Door: en.wikipedia.org/wiki/Door',
  'wiki-brick': 'Wikipedia, Brick: en.wikipedia.org/wiki/Brick',
  'wiki-garand': 'Wikipedia, M1 Garand: en.wikipedia.org/wiki/M1_Garand',
  'wiki-enfield': 'Wikipedia, Lee-Enfield: en.wikipedia.org/wiki/Lee-Enfield',
  'wiki-ball-turret': 'Wikipedia, Ball turret: en.wikipedia.org/wiki/Ball_turret',
  'dealers': 'Chairish dealer listings of single period objects, measured by the dealer: chairish.com/product/ 10293211, 12554483, 32087362, 36707940, 37816535 (chairs); 36539709, 36735817, 23410487 (desks); 23134141, 35797678, 38193089, 38444479 (benches); 28084811 (water can); 36104336 (crate)',
  'museum-wales': 'Museum Wales, Collections Online (museum.wales/collections/online): military enamel mug 1952; Wedgwood pint mug c.1945; roadster bicycles 1930s-50s; beer bottle',
  'dietz': 'W.T. Kirkman Lanterns, Dietz lantern specifications: lanternnet.com',
  'tm-5-226': 'War Department TM 5-226, Carpentry, 1943, fig. 154: archive.org/details/TM5-226',
  'time-saver': 'Time-Saver Standards, Residential Spaces (stairs): archive.org/details/time-saving-standards-residential-spaces',
  'questmasters': 'QuestMasters, WWII crates, with TM 9-1990 Small-Arms Ammunition (1942) packing table: questmasters.us/Crates_Page_2.html',
  'youths-1926': "The Youth's Companion, 9 Sep 1926, workbench article: archive.org/details/sim_youths-companion_1926-09-09_100_36",
  'army-times-1943': 'Army Times, 9 Oct 1943, and The Bayonet, 8 Oct 1942, quoting Quartermaster Corps records: archive.org/details/sim_army-times_1943-10-09_4_9',
  'aaf-1946': 'Randall, Damon, Benton, Patt: Human Body Size in Military Aircraft and Personal Equipment, AAF TR 5501, 1946: archive.org/details/101708835.nlm.nih.gov',
  'wadc-1950': 'Hertzberg, Daniels, Churchill: Anthropometry of Flying Personnel 1950, WADC TR 52-321 (4,000 USAF flyers): archive.org/details/DTIC_AD0047953',
  'army-1988': 'Gordon et al.: 1988 Anthropometric Survey of U.S. Army Personnel: archive.org/details/DTIC_ADA225094',
}

const EVERYDAY = {
  'chair-seat-height': { value: 0.45, range: [0.43, 0.47], source: ['wiki-chair', 'dealers'], trust: 'weak', note: 'four period wooden chairs measure 17.5 to 18.5 in; "typically 17 in" is uncited' },
  'chair-seat-width': { value: 0.41, range: [0.39, 0.43], source: ['dealers'], trust: 'weak', note: 'armless chairs, overall width 15.4 to 16.9 in' },
  'chair-seat-depth': { value: 0.41, range: [0.38, 0.43], source: ['wiki-chair'], trust: 'weak', note: '"typically 15 to 17 in deep", uncited' },
  'chair-back-top': { value: 0.85, range: [0.79, 0.90], source: ['dealers'], trust: 'weak', note: 'floor to the top of the back: 31 to 35.5 in on five chairs' },
  'desk-height': { value: 0.75, range: [0.74, 0.76], source: ['dealers'], trust: 'weak', note: 'three 1940s oak desks, all 29.5 in' },
  'workbench-height': { value: 0.90, range: [0.80, 0.96], source: ['youths-1926', 'dealers'], trust: 'weak', note: '"the height of the bench was 36 inches" (1926); four industrial benches 31.5 to 37.8 in' },
  'door-height': { value: 2.03, range: [1.98, 2.13], source: ['wiki-door', 'tm-5-226'], trust: 'good', note: 'US 80 in and UK 1981 mm are current standards; the Army batten door of 1943 is 7 ft' },
  'door-width': { value: 0.76, range: [0.71, 0.91], source: ['wiki-door', 'tm-5-226'], trust: 'good', note: 'most passage doors 30 in; the Army batten door of 1943 is 3 ft' },
  'stair-riser': { value: 0.18, range: [0.17, 0.19], source: ['time-saver'], trust: 'weak', note: '"a rise of 7 to 7 1/2 in" is average; a later US handbook, not period' },
  'stair-tread': { value: 0.25, range: [0.25, 0.28], source: ['time-saver'], trust: 'weak', note: '"a tread of 10 in" is average' },
  'mug-height': { value: 0.092, range: [0.08, 0.10], source: ['museum-wales'], trust: 'good', note: 'a military enamel mug of 1952 is 92 mm high, 135 mm over the handle' },
  'pint-mug-height': { value: 0.124, range: [0.10, 0.14], source: ['museum-wales'], trust: 'good', note: 'Wedgwood pint mug c.1945: 124 mm high, 87 mm across' },
  'drum-height': { value: 0.876, range: [0.85, 0.88], source: ['wiki-drum'], trust: 'good', note: '55 US gallon drum, outside: 34.5 in' },
  'drum-diameter': { value: 0.584, range: [0.57, 0.60], source: ['wiki-drum'], trust: 'good', note: '23 in at the rim, 23.5 in at the rolling hoops' },
  'jerrycan-height': { value: 0.48, source: ['dealers'], trust: 'weak', note: 'one dealer listing of a 1940s US water can: 19 in high, 14 wide, 6 deep' },
  'brick-length': { value: 0.229, source: ['wiki-brick'], trust: 'good', note: 'British imperial brick, 9 x 4 1/2 x 3 in by statute, about 2 1/2 in deep later' },
  'brick-height': { value: 0.065, range: [0.064, 0.076], source: ['wiki-brick'], trust: 'good', note: 'see brick-length' },
  'rifle-length': { value: 1.105, range: [1.10, 1.13], source: ['wiki-garand', 'wiki-enfield'], trust: 'good', note: 'M1 Garand 43.5 in; Lee-Enfield No. 4 44.45 in' },
  'bicycle-length': { value: 1.80, range: [1.74, 1.82], source: ['museum-wales'], trust: 'good', note: 'four roadsters of the 1930s to 50s' },
  'bicycle-wheel': { value: 0.69, range: [0.61, 0.71], source: ['museum-wales'], trust: 'good', note: 'over the tyre; roadster wheels are 26 or 28 in' },
  'lantern-height': { value: 0.34, range: [0.30, 0.38], source: ['dietz', 'museum-wales'], trust: 'good', note: 'Dietz hurricane lanterns, to the top of the body, bail down: 12 to 15 in' },
  'lantern-base': { value: 0.197, range: [0.13, 0.20], source: ['dietz'], trust: 'good', note: 'base 7 3/4 in on the full-size Dietz models, 5 1/4 in on the Junior' },
  'beer-bottle-height': { value: 0.25, source: ['museum-wales'], trust: 'weak', note: 'one museum bottle, 250 mm' },
  'ammo-box-length': { value: 0.468, source: ['questmasters'], trust: 'good', note: 'M1917 wooden box for .30 and .50 cal: 18 7/16 x 9 7/16 x 14 13/16 in' },
  'ammo-box-height': { value: 0.376, source: ['questmasters'], trust: 'good', note: 'see ammo-box-length' },
  'storage-crate-length': { value: 0.84, source: ['dealers'], trust: 'weak', note: 'one 1943 US military wooden storage crate: 33 x 16 x 13 in' },
}
