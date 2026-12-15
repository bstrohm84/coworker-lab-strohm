# Quiz

Sheet mode:

| Quiz |
| --- |
| /data/quiz.json |

Authored mode:

| Quiz | | | | |
| --- | --- | --- | --- | --- |
| Question | Option A\|Option B\|Option C\|Option D | 0 | Explanation | Source IDs |

Author answer indices are zero-based; the sheet also supports A-D. One question at a time, immediate sourced feedback and final score. Invalid questions are skipped. Loaded near the viewport, no third-party dependency. Responses stay in memory only, never on a server or in browser storage.

On `/tequila/learn/educator-kit`, the legacy `Quiz` heading followed by an ordered
question list and `Answer key` ordered list is automatically converted to this
block. The interactive version uses the 15 sourced questions in `/data/quiz.json`,
each with one correct option and three authored incorrect choices, instead of the
older ten-question handout. The separate answer key is removed to avoid spoilers.
An explicitly authored Quiz block takes precedence over this conversion.