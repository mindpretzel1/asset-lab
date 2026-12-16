// The Forty Below plugin: how the lab reaches the game. Everything game-specific is in this folder.
// The lab never copies the game's code: the build reads these files from the game's own checkout, in the game's own
// order, and the page runs them unchanged. What the lab leaves out (the aircraft, the audio, play) is stubbed by the
// seams, each a few lines run just before one of the game's files.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('../../core/cli/quiet')
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..')

// FORTY_BELOW_DIR, or a checkout beside this repo
const gameDir = () => path.resolve(process.env.FORTY_BELOW_DIR || path.join(ROOT, '..', 'ball-turret-test'))

module.exports = {
  id: 'forty-below',
  dir: 'plugins/forty-below',
  gameDir,
  // where the game's checkout comes from, for the app's setup on a person's own computer. It is private: the first
  // clone asks them to sign in to GitHub.
  gameRepo: 'https://github.com/mindpretzel1/ball-turret-test.git',
  hasGame: () => fs.existsSync(path.join(gameDir(), 'src', 'build-order.txt')),
  gameCommit: () => execFileSync('git', ['-C', gameDir(), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  // the game as it stands in its checkout: its commit and whatever is changed and not yet committed there. A picture
  // is kept by this, so that one made before the game's developer changed a file is made again.
  gameStamp: () => {
    const git = a => execFileSync('git', ['-C', gameDir()].concat(a), { encoding: 'utf8', maxBuffer: 1 << 28 })
    return crypto.createHash('sha1').update(git(['rev-parse', 'HEAD'])).update(git(['status', '--porcelain'])).update(git(['diff', 'HEAD'])).digest('hex')
  },

  // The game's files the lab runs: its renderer, shaders, film look, modelling kit and hangar. The rule is by folder,
  // so that a file the game adds to a folder the lab draws with is run without a change here. (The game's round 19
  // added models/b17g.js, which its hangar calls as it loads. A list of single files left it out, and the app opened
  // on a black page.)
  //   takes   what the lab draws with: a folder whole (a name ending in /), or one file
  //   leaves  the files of those folders that the lab does not run, and why
  takes: ['core/', 'baked/', 'settings/store.js', 'rendering/', 'shaders/', 'models/', 'cinema/state.js', 'hangar/'],
  leaves: [
    'core/font.js',                                   // the letters of the game's own screens
    // the aircraft: the lab builds none (seam-no-aircraft.js stands in for their registry)
    'models/pilot.js', 'models/parts.js', 'models/guns.js', 'models/luftwaffe.js', 'models/bf109.js', 'models/fw190.js',
    'models/bf110.js', 'models/me262.js', 'models/p51.js', 'models/ball.js', 'models/registry.js',
    'shaders/film.js',                                // the recognition films
    'rendering/collect.js',                           // the scene in play, which wants the simulation
    'hangar/paint.js', 'hangar/sound.js',             // the marks thrown onto our own ship, and the hangar's sounds
  ],
  // the names in the game's own order (src/build-order.txt), one for each file it joins into its page
  gameOrder: () => fs.readFileSync(path.join(gameDir(), 'src', 'build-order.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#')),
  // -> the files the lab runs, in the game's order. Something in takes that the game no longer has stops the build,
  // and so does a seam whose file is gone: the page could not work without them. A name in leaves that is gone is
  // harmless here; the plugin test says so, so that the list is kept true.
  gameFiles() {
    const order = this.gameOrder(), under = (f, n) => n.endsWith('/') ? f.startsWith(n) : f === n
    const files = order.filter(f => this.takes.some(n => under(f, n)) && !this.leaves.includes(f))
    const gone = this.takes.filter(n => !order.some(f => under(f, n))).concat(Object.keys(this.seams).filter(f => !files.includes(f)))
    if (gone.length) throw new Error('the game no longer lists ' + gone.join(', ') + ' in src/build-order.txt: update plugins/forty-below/plugin.js')
    return files
  },
  // game file -> the seam run just before it
  seams: {
    'rendering/scene-pass.js': 'seam-no-aircraft.js',
    'cinema/state.js': 'seam-no-missions.js',
    'hangar/scene.js': 'seam-keep-clutter.js',
  },
  // the elements the game's renderer looks for when it starts
  stage: 'stage.html',
  // joined into the lab's own scope (Node and page): what asset files and checks may use
  scope: ['plugins/forty-below/materials.js', 'plugins/forty-below/budgets.js', 'plugins/forty-below/play-budget.js'],
  // run in the page after the game's files, in the game's scope
  // the game itself in play, for before and after: the module that opens it, and the files a picture of it depends on
  // budget: where what the game's own view covers is kept (written by  node lab.js budget)
  play: { module: 'plugins/forty-below/play.js', budget: 'plugins/forty-below/play-budget.js', files: ['plugins/forty-below/play.js', 'plugins/forty-below/in-play.js', 'plugins/forty-below/pack.js'] },
  // an asset as data the game carries, in the format of the game's own src/baked files (node lab.js bake)
  bake: { module: 'plugins/forty-below/bake.js' },
  page: ['plugins/forty-below/pack.js', 'plugins/forty-below/adapter.js', 'plugins/forty-below/lights.js', 'plugins/forty-below/legacy.js'],
}
