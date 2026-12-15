// The Forty Below plugin: how the lab reaches the game. Everything game-specific is in this folder.
// The lab never copies the game's code: the build reads these files from the game's own checkout, in the game's own
// order, and the page runs them unchanged. What the lab leaves out (the aircraft, the audio, play) is stubbed by the
// seams, each a few lines run just before one of the game's files.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process')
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

  // the game's files the lab runs: its renderer, shaders, film look, modelling kit and hangar. Order is the game's own
  // (src/build-order.txt); a name here that the game no longer lists stops the build.
  gameFiles: [
    'core/math.js', 'baked/sheets.js', 'baked/shade.js', 'settings/store.js',
    'rendering/gl.js', 'shaders/background.js', 'shaders/bloom.js', 'shaders/post.js',
    'rendering/targets.js', 'rendering/state.js', 'rendering/cracks.js', 'rendering/frame.js',
    'models/kit.js', 'models/skin.js', 'models/b17.js', 'models/plane.js',
    'shaders/hangar.js', 'shaders/mesh.js', 'shaders/particles.js', 'shaders/ribbons.js',
    'rendering/drawlists.js', 'rendering/particles.js', 'rendering/ribbons.js', 'rendering/scene-pass.js',
    'cinema/state.js',
    'hangar/state.js', 'hangar/models.js', 'hangar/dressing.js', 'hangar/scene.js',
  ],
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
  play: { module: 'plugins/forty-below/play.js', budget: 'plugins/forty-below/play-budget.js', files: ['plugins/forty-below/play.js', 'plugins/forty-below/in-play.js', 'plugins/forty-below/baked-model.js', 'plugins/forty-below/pack.js'] },
  // an asset as data the game carries, in the format of the game's own src/baked files (node lab.js bake)
  bake: { module: 'plugins/forty-below/bake.js' },
  page: ['plugins/forty-below/baked-model.js', 'plugins/forty-below/pack.js', 'plugins/forty-below/adapter.js', 'plugins/forty-below/lights.js', 'plugins/forty-below/legacy.js'],
}
