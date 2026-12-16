# TODO

## Use the core Chinese column

The vertical column now lives in the book-of-changes core: `app/js/core/column.js` and `app/css/column.css`
(commit 7e80fef). Diamond Sutra uses byte copies of them. Tao still builds its own column in
`app/js/views/passage.js` (about lines 150 to 300) with the CSS in `app/css/app.css` (`.column`, `.han`,
`.col-more`, `.col-layout`).

To adopt the core column:

- Copy `column.js` and `column.css` from book-of-changes, and add them to `tests/core-copy.test.js`.
- In `passage.js`, build the column with `zhColumn(segment, { char, layoutKey: 'tao.colLayout' })` for each
  segment, and keep the Listen code on the returned `chars`.
- Check before the switch: Listen needs `hanButtons` in `passageChars` order, and the English → Chinese line map
  needs the clauses in `zhClauses` order. The core model's clause rule must match `CLAUSE_END` here, or the map
  stays off. The core gives no `glossed` class: pass it from `char(cell)`.
- Remove the old column CSS from `app.css`, and set the `--column-*` properties to Tao's colours.
- Test at phone width: Lines and As printed, Listen follow, and "Show this line in the Chinese".
