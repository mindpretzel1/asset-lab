// A review of one asset: the questions it asks, and the review written out as plain text for a session to act on.
// The app's page asks the questions (core/browser/review.js) and this file writes the text, so the two cannot
// drift apart. It runs in the page as a plain script and in Node as a module: nothing in it touches either.
//
// A review, as the page keeps it (a small JSON file in the person's own data folder, never in a repo):
//   { asset,                                  the asset's id
//     began,                                  when it was started, local time: '2026-12-15 14:02'
//     answers: { <question id>: { score: 1 to 5, comment } or { skip: true, comment } },
//     notes: [{ n, part, point: [x, y, z], text, link, under }],
//                                             a note pinned on the model: its number, the part it is on, the spot
//                                             in the asset's own metres, what it says, a link that opens the exact
//                                             view it was pinned from, and the question it was made under
//     verdict: 'approve', 'reject' or null,
//     summary,                                a closing comment
//     stamp }                                 a mark of the asset's source as it was when the review was begun, so
//                                             that the page can say when the asset has changed under a review
const LABREVIEW = (() => {
  // The questions, in the order they are asked. One place: the page shows them and the text is written from them.
  //   ask: the question, as a heading          look: what to look at, one or two plain sentences
  //   low, high: what a score of 1 and of 5 mean for this question
  //   tools: what the page puts at hand ('whole', 'views', 'close', 'poses', 'lights')
  //   needs: 'moves' when the question only fits an asset with something that moves
  const QUESTIONS = [
    { id: 'first', ask: 'First impression', look: 'Look at it whole, as it first appears. Does it read at once as the real thing?', low: 'Looks wrong', high: 'Looks real', tools: 'whole' },
    { id: 'shape', ask: 'Shape and proportions', look: 'See it from the front, the side and the top. Are the lengths, heights and angles right? The Compare tab puts a drawing of the real thing beside it.', low: 'Clearly off', high: 'Spot on', tools: 'views' },
    { id: 'detail', ask: 'Close-up detail', look: 'Go in close on what a player will see near. Is there enough to look at, and is it the right detail?', low: 'Bare or wrong', high: 'Rich and right', tools: 'close' },
    { id: 'surfaces', ask: 'Surfaces (metal, wear, stains)', look: 'Turn it against the light. Does metal look like metal, and do wear and stains sit where they would?', low: 'Flat or fake', high: 'Convincing' },
    { id: 'markings', ask: 'Markings and paint', look: 'Check the insignia, letters, numbers and colours: their place, their size, their shade.', low: 'Wrong or missing', high: 'All correct' },
    { id: 'moving', ask: 'Moving parts', look: 'Try each pose. Does everything that should move do so, and end where it should?', low: 'Broken', high: 'All work', tools: 'poses', needs: 'moves' },
    { id: 'lights', ask: 'Under each light', look: 'See it under every light. Does it hold up in all of them, or only in the kind one?', low: 'Falls apart', high: 'Holds up in all', tools: 'lights' },
    { id: 'broken', ask: 'Anything broken (gaps, floating bits, flicker, glass)', look: 'Turn it slowly and look for gaps, parts that float, surfaces that flicker, and glass that looks wrong. Pin a note on each.', low: 'Badly broken', high: 'Nothing broken' },
  ]
  // what each score means, in a word
  const SCALE = { 1: 'wrong', 2: 'weak', 3: 'fair', 4: 'good', 5: 'excellent' }
  // the status a verdict asks for, as `node lab.js status` names it
  const STATUS = { approve: 'approved', reject: 'rejected' }

  // '2026-12-15 14:02' for a date, in the person's own time
  const two = n => String(n).padStart(2, '0')
  const when = (d = new Date()) => d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes())

  // a review just begun
  const fresh = (asset, stamp = '', now) => ({ asset, began: when(now), answers: {}, notes: [], verdict: null, summary: '', stamp })
  // a review read back from a file, whatever state the file is in: nothing in it is trusted to be there. null when
  // it is not a review of this asset at all
  function sound(r, asset) {
    const f = fresh(asset)
    if (!r || typeof r !== 'object' || r.asset !== asset) return null
    const answers = {}
    for (const q of QUESTIONS) {
      const a = r.answers && r.answers[q.id]
      if (!a || typeof a !== 'object') continue
      const score = Math.round(+a.score), comment = typeof a.comment === 'string' ? a.comment : ''
      if (a.skip) answers[q.id] = { skip: true, comment }
      else if (score >= 1 && score <= 5) answers[q.id] = { score, comment }
      else if (comment) answers[q.id] = { comment }
    }
    const notes = (Array.isArray(r.notes) ? r.notes : []).filter(n => n && Array.isArray(n.point) && n.point.length === 3 && n.point.every(Number.isFinite))
      .map((n, i) => ({ n: i + 1, part: typeof n.part === 'string' ? n.part : '', point: n.point, text: typeof n.text === 'string' ? n.text : '', link: typeof n.link === 'string' ? n.link : '', under: typeof n.under === 'string' ? n.under : '' }))
    return { asset, began: typeof r.began === 'string' ? r.began : f.began, answers, notes, verdict: STATUS[r.verdict] ? r.verdict : null, summary: typeof r.summary === 'string' ? r.summary : '', stamp: typeof r.stamp === 'string' ? r.stamp : '' }
  }

  // how far a review has got: { scored, skipped, left: [questions not yet answered], average, lowest: [questions with the lowest score] }
  function tally(review) {
    const scored = QUESTIONS.filter(q => (review.answers[q.id] || {}).score), skipped = QUESTIONS.filter(q => (review.answers[q.id] || {}).skip)
    const left = QUESTIONS.filter(q => !scored.includes(q) && !skipped.includes(q)), scores = scored.map(q => review.answers[q.id].score)
    const least = Math.min(...scores)
    return { scored: scored.length, skipped: skipped.length, left, average: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null, lowest: scores.length ? scored.filter(q => review.answers[q.id].score === least) : [] }
  }
  // has anything been put into it yet
  const begun = review => !!(review && (Object.values(review.answers).some(a => a.score || a.skip || (a.comment || '').trim()) || review.notes.length || review.verdict || review.summary.trim()))

  // a person's own words, set off from the text round them, every line of it
  const quoted = text => String(text).trim().split(/\r?\n/).map(l => '      > ' + l.trim()).join('\n')
  const metres = p => p.map(v => (+v).toFixed(3)).join(', ')

  /* The review as one block of plain text, written for a session that will act on it: what was decided, what to
     do first, each score with its comment, each note with the link that opens the exact view it was pinned from.
     about: { name: the asset's name as a person reads it, status: its status in the repo now,
              lab, game: the commits of the two repos the review was made on, when: the time it is written out } */
  function text(review, about = {}) {
    const t = tally(review), id = review.asset, out = []
    const verdict = review.verdict === 'approve' ? 'APPROVE' : review.verdict === 'reject' ? 'REJECT' : 'none given'
    out.push('ASSET REVIEW: ' + id + (about.name && about.name !== id ? ' (' + about.name + ')' : ''),
      'From the Asset Lab app. A person looked at the asset and wrote this; nothing was changed in either repo.', '',
      'Verdict: ' + verdict,
      'Status in the repo when reviewed: ' + (about.status || 'unknown'),
      'Reviewed: ' + (about.when || when()) + ' (begun ' + review.began + ')',
      'Reviewed at: asset-lab ' + (about.lab || 'unknown') + ', the game ' + (about.game || 'unknown'), '')
    // what to do, so that a session can start at once
    out.push('WHAT TO DO')
    const steps = []
    if (STATUS[review.verdict]) steps.push('Record the verdict:  node lab.js status ' + id + ' ' + STATUS[review.verdict])
    else steps.push('No verdict was given: leave the status as it is.')
    if (review.notes.length) steps.push('See each note where it was pinned:  node lab.js view "<its link>"  draws that exact view, with a ring on the spot. The same link opens it in the page.')
    if (review.verdict === 'approve') steps.push(t.lowest.length && t.average < 5 || review.notes.length ? 'It is approved as it stands. The notes and the lower scores are what to improve next, not conditions.' : 'It is approved as it stands. Nothing more was asked for.')
    else steps.push('Fix what the notes say, and what scored lowest' + (t.lowest.length ? ' (' + t.lowest.map(q => q.ask).join('; ') + ')' : '') + ', then ask for another review.')
    steps.forEach((s, i) => out.push((i + 1) + '. ' + s))
    out.push('')
    // the scores
    out.push('SCORES (1 ' + SCALE[1] + ', 2 ' + SCALE[2] + ', 3 ' + SCALE[3] + ', 4 ' + SCALE[4] + ', 5 ' + SCALE[5] + ')')
    QUESTIONS.forEach((q, i) => {
      const a = review.answers[q.id] || {}
      out.push((i + 1) + '. ' + q.ask + ': ' + (a.skip ? 'skipped (does not fit this asset)' : a.score ? a.score + ' of 5, ' + SCALE[a.score] : 'not answered'))
      if (a.comment && a.comment.trim()) out.push(quoted(a.comment))
    })
    if (t.scored) out.push('Average of the ' + t.scored + ' scored: ' + t.average.toFixed(1) + '. Lowest: ' + t.lowest.map(q => q.ask).join('; ') + ' (' + review.answers[t.lowest[0].id].score + ').')
    out.push('')
    // the notes
    out.push('NOTES PINNED ON THE MODEL' + (review.notes.length ? '' : ': none'))
    for (const n of review.notes) {
      const under = QUESTIONS.find(q => q.id === n.under)
      out.push('Note ' + n.n + ', on ' + (n.part ? 'the part "' + n.part + '"' : 'the asset') + ', at ' + metres(n.point) + ' m in the asset\'s own frame' + (under ? ', made under "' + under.ask + '"' : '') + ':')
      out.push(n.text && n.text.trim() ? quoted(n.text) : '      (no words: see the spot)')
      out.push('      ' + n.link)
    }
    out.push('')
    out.push('CLOSING COMMENT' + (review.summary && review.summary.trim() ? '' : ': none'))
    if (review.summary && review.summary.trim()) out.push(quoted(review.summary))
    return out.join('\n') + '\n'
  }

  return { QUESTIONS, SCALE, STATUS, when, fresh, sound, tally, begun, text }
})()
if (typeof module !== 'undefined') module.exports = LABREVIEW
