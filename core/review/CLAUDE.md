# core/review: what a review is

A person reviews an asset in the app: scores it against eight questions,
pins notes on the model, and approves or rejects it. Nothing of that
changes a repo. The review leaves the person's computer as one block of
plain text, which they paste into a session; the session acts on it.

- `review.js`: the questions (`QUESTIONS`, asked in that order), what the
  scores mean, and `text()`, the review written out for a session. It is
  one file for both sides: the page loads it as a plain script
  (`LABREVIEW`) and Node requires it. `sound()` reads a review back from
  a file whatever state the file is in; `tally()` says how far one has
  got.

The page's half, how a person goes through it, is `core/browser/review.js`.
Where reviews are kept on the person's computer is the app's business
(`core/app/server.js`).

## When a session is handed a review

The text starts with `ASSET REVIEW:` and says what to do under
"WHAT TO DO". In short:

- The verdict is recorded with `node lab.js status`. The text gives the
  exact line. With no verdict the status is left alone.
- Each note has a link. `node lab.js view` draws that exact view, with a
  ring on the spot the note is pinned to; the same link opens it in the
  page.
- An approval's notes are suggestions; a rejection's are what to fix,
  lowest scores first.

## Rules

- A question is changed here and nowhere else: the page and the text
  both read `QUESTIONS`. A question's `id` is what a kept review knows
  it by, so an id is never reused for a different question.
- The text is plain: no markup, no tabs. A person's own words are quoted
  line by line and never rewritten.

Test: `node lab.js test review` (no browser).
