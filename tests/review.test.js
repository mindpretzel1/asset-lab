// The review as data and as text: the questions, how far a review has got, a file read back whatever is in it, and
// the block of text a session is handed. No browser: the page's own half is in page.test.js.
const R = require('../core/review/review')

module.exports = async t => {
  const Q = R.QUESTIONS, ids = Q.map(q => q.id)
  // ---- the questions ----
  t.ok('eight questions, in the order a person looks', ids.join(' ') === 'first shape detail surfaces markings moving lights broken', ids.join(' '))
  t.ok('each says what to look at, and what 1 and 5 mean', Q.every(q => q.ask && q.look.length > 20 && q.low && q.high))
  t.ok('each is in sentence case, and each id is unique', new Set(ids).size === Q.length && Q.every(q => /^[A-Z][^A-Z]*$/.test(q.ask)), Q.map(q => q.ask).join(' | '))
  t.ok('only "Moving parts" depends on the asset', Q.filter(q => q.needs).map(q => q.id + ':' + q.needs).join() === 'moving:moves')
  t.ok('a verdict names the status the status command takes', R.STATUS.approve === 'approved' && R.STATUS.reject === 'rejected')

  // ---- a review as it grows ----
  const at = new Date(2026, 11, 15, 14, 2), r = R.fresh('b17g', 'mark1', at)
  t.ok('a fresh review is empty and says when it began', r.asset === 'b17g' && r.began === '2026-12-15 14:02' && !R.begun(r) && r.stamp === 'mark1')
  t.ok('  and every question is still open', R.tally(r).left.length === 8 && R.tally(r).average === null && R.tally(r).lowest.length === 0)
  r.answers.first = { comment: '' }
  t.ok('an answer with nothing in it does not begin a review', !R.begun(r))
  r.answers.first = { score: 4, comment: 'Reads as a Fortress at once.' }
  r.answers.shape = { score: 3, comment: 'Tail looks short.\nFin too upright.' }
  r.answers.surfaces = { score: 2 }
  r.answers.markings = { score: 2, comment: '' }
  r.answers.moving = { skip: true }
  const tally = R.tally(r)
  t.ok('scored, skipped and left are counted', R.begun(r) && tally.scored === 4 && tally.skipped === 1 && tally.left.map(q => q.id).join() === 'detail,lights,broken', JSON.stringify(tally.left.map(q => q.id)))
  t.near('the average is over the scored ones only', tally.average, 2.75, 1e-9)
  t.ok('the lowest are all that share the lowest score', tally.lowest.map(q => q.id).join() === 'surfaces,markings')

  // ---- the text ----
  const link = '#a=b17g&l=neutral&cam=35,20,1,0,0,0&pin=0.12,-1.05,9.87'
  r.notes.push({ n: 1, part: 'chin-turret', point: [0.12, -1.05, 9.87], text: 'Barrels float off the mount', link, under: 'detail' })
  r.notes.push({ n: 2, part: 'wing', point: [5, 0.2, 1], text: '', link: '#a=b17g&pin=5,0.2,1', under: '' })
  r.verdict = 'reject'; r.summary = 'Close.\nFix the tail.'
  const about = { name: 'B-17G', status: 'draft', lab: 'd6d2cce', game: 'abc1234', when: '2026-12-15 14:32' }, text = R.text(r, about), lines = text.split('\n')
  t.ok('it opens with the asset and the verdict', lines[0] === 'ASSET REVIEW: b17g (B-17G)' && lines.includes('Verdict: REJECT'), lines[0])
  t.ok('it says when, and on which commits', lines.includes('Reviewed: 2026-12-15 14:32 (begun 2026-12-15 14:02)') && lines.includes('Reviewed at: asset-lab d6d2cce, the game abc1234'))
  t.ok('the first thing to do is the command that records the verdict', lines.includes('1. Record the verdict:  node lab.js status b17g rejected'))
  t.ok('  then how to see a note where it was pinned', /^2\. See each note where it was pinned:  node lab\.js view "<its link>"/m.test(text))
  t.ok('  then what to fix first: the lowest scores, by name', /^3\. Fix what the notes say, and what scored lowest \(Surfaces \(metal, wear, stains\); Markings and paint\)/m.test(text))
  t.ok('every question has its line, in order', Q.every((q, i) => lines.some(l => l.startsWith((i + 1) + '. ' + q.ask + ': '))))
  t.ok('a score is a number with its word', lines.includes('1. First impression: 4 of 5, good') && lines.includes('4. Surfaces (metal, wear, stains): 2 of 5, weak'))
  t.ok('a skipped question and an open one say so', lines.includes('6. Moving parts: skipped (does not fit this asset)') && lines.includes('3. Close-up detail: not answered'))
  t.ok('a comment is quoted under its question, every line of it', lines[lines.indexOf('2. Shape and proportions: 3 of 5, fair') + 1] === '      > Tail looks short.' && lines.includes('      > Fin too upright.'))
  t.ok('the average and the lowest are summed up', lines.includes('Average of the 4 scored: 2.8. Lowest: Surfaces (metal, wear, stains); Markings and paint (2).'))
  const n1 = lines.indexOf('Note 1, on the part "chin-turret", at 0.120, -1.050, 9.870 m in the asset\'s own frame, made under "Close-up detail":')
  t.ok('a note says its part, its spot and its question', n1 > 0, text)
  t.ok('  then its words, then its link on a line of its own', lines[n1 + 1] === '      > Barrels float off the mount' && lines[n1 + 2] === '      ' + link)
  t.ok('a note with no words still has its spot and link', lines.includes('      (no words: see the spot)') && lines.includes('      #a=b17g&pin=5,0.2,1'))
  t.ok('the closing comment ends it', lines.slice(-4).join('|') === 'CLOSING COMMENT|      > Close.|      > Fix the tail.|', JSON.stringify(lines.slice(-4)))
  t.ok('it is plain text: no tabs, no markup, nothing but ASCII of its own', !/[\t*`]|[^\x20-\x7e\n]/.test(text), (text.match(/[\t*`]|[^\x20-\x7e\n]/) || [])[0])
  t.ok('the same review gives the same text', R.text(r, about) === text)

  // approving, and no verdict at all
  const yes = R.text(Object.assign({}, r, { verdict: 'approve' }), about)
  t.ok('an approval records "approved" and makes the notes suggestions', /node lab\.js status b17g approved/.test(yes) && /approved as it stands\. The notes and the lower scores are what to improve next, not conditions\./.test(yes) && !/Fix what the notes say/.test(yes))
  const clean = R.fresh('crate', '', at); for (const q of Q) clean.answers[q.id] = { score: 5 }; clean.verdict = 'approve'
  t.ok('a perfect approval asks for nothing more', /Nothing more was asked for\./.test(R.text(clean, {})) && /NOTES PINNED ON THE MODEL: none/.test(R.text(clean, {})) && /CLOSING COMMENT: none/.test(R.text(clean, {})))
  const open = R.text(Object.assign({}, r, { verdict: null }), about)
  t.ok('no verdict: the status is left alone', /Verdict: none given/.test(open) && /No verdict was given: leave the status as it is\./.test(open) && !/node lab\.js status/.test(open))
  t.ok('an empty review still writes', R.text(R.fresh('crate', '', at), {}).includes('1. First impression: not answered'))

  // ---- a review read back from a file ----
  const back = R.sound(JSON.parse(JSON.stringify(r)), 'b17g')
  t.ok('what was written is read back whole: it gives the same text', R.text(back, about) === text && back.stamp === 'mark1')
  t.ok('  and reading it again changes nothing', JSON.stringify(R.sound(JSON.parse(JSON.stringify(back)), 'b17g')) === JSON.stringify(back))
  t.ok('another asset\'s file, or no review at all, is not this asset\'s review', R.sound(JSON.parse(JSON.stringify(r)), 'crate') === null && R.sound(null, 'b17g') === null && R.sound('x', 'b17g') === null)
  const bad = R.sound({ asset: 'b17g', began: 5, answers: { first: { score: 9 }, shape: { score: '3', comment: 7 }, nonsense: { score: 2 }, detail: 'x', moving: { skip: 1, comment: 'no moves' } },
    notes: [{ point: [1, 2] }, null, { point: [1, 2, 'x'] }, { point: [1, 2, 3], text: 5 }, { n: 9, point: [4, 5, 6], part: 'wing', text: 'ok', link: '#a=b17g', under: 'shape' }], verdict: 'maybe', summary: 3 }, 'b17g')
  t.ok('a damaged file gives a sound review: scores out of range and unknown questions are dropped', JSON.stringify(bad.answers) === JSON.stringify({ shape: { score: 3, comment: '' }, moving: { skip: true, comment: 'no moves' } }), JSON.stringify(bad.answers))
  t.ok('  notes without a spot are dropped, and the rest numbered again from 1', bad.notes.length === 2 && bad.notes[0].n === 1 && bad.notes[0].text === '' && bad.notes[1].n === 2 && bad.notes[1].part === 'wing', JSON.stringify(bad.notes))
  t.ok('  and a verdict that is neither is none', bad.verdict === null && bad.summary === '' && typeof bad.began === 'string')
  t.ok('  and its text still writes', R.text(bad, {}).includes('2. Shape and proportions: 3 of 5, fair'))
}
