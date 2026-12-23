# The draw animation: four sets of sticks at once

Date: 2026-12-22. Asked for by Billy. Builder: Astra 6.3. Replaces the animation in `app/js/views/draw.js`.

## Why
The present animation makes the four lines one after another. It is slow, and a new reader does not see what is
going on. The new one is quick, beautiful, playful, and clear: it shows how sticks pick a number from 1 to 81.

## What Billy asked for
- Much faster. The four throws happen in parallel.
- Show it the way it is done in China, if the research supports it: sticks from a tube, tossed into piles.
- Say "This is how we pick a random number from 1 to 81", and give each step only a few words.
- Make it clear that each of the four sets of sticks is one line of the figure. A line fills in once its count is known.
- Then show the grid of all 81. Highlight the picked figure, blink it, and go to its passage.
- Let a reader step back and forward to learn the process.
- Link to the part of the About page that explains the draw.

## What the research found
- Temple fortune sticks (求籤 qiúqiān): a bamboo tube of numbered sticks is tipped and shaken until one falls out.
- Yarrow counting (揲蓍): stalks are divided by hand into piles and counted off. No source we read has them thrown
  into a bowl or into piles.
- Yang Xiong's Taixuan (太玄), the book with 81 four-line figures, has 36 stalks. Three are held back, one is hung on the
  little finger, the rest are divided in two and counted by threes (太玄數: 中分其餘，以三搜之).
- The 64-stick, three-pile method is modern in the sources we found: Russell Cottrell's site credits it to Derek Walters.
- So the animation borrows the tube, and the counting is the 64-stick method. The How section says so in two or
  three short sentences, hedged ("in the sources we found"). No claim that this is an ancient ritual.

## The rule (must stay exact; `app/js/draw.js` does not change)
Each set of 64 sticks is split into 3 piles. From each pile, take away 3 at a time. 1 or 2 left: keep them. None left: keep 1.
Add the 3 piles: 3 = solid line, 4 = one break, 5 = two breaks. Billy described "0 or 1 left over counts as 1": that is
right for one pile. The line comes from the total of three piles, and the animation must show that sum.

## Layout (phone first, 360–430 px wide, all visible without scrolling, 320 px usable)
Four rows, one per set. Row order is the figure's order: the bottom row is the first line. Each row has its three piles on the
left and, on the right, its count and its line of the figure. The four lines at the right edge form the figure itself.

## Steps (wording may improve; keep it this short)
| # | Caption | On screen |
|---|---|---|
| 1 | "This is how we pick a random number from 1 to 81." / "Four sets of 64 sticks. One set for each line." | A bamboo tube tips; four sets pour into the four rows, together |
| 2 | "Split each set into 3 piles, by chance." | Each row parts into its real three pile sizes |
| 3 | "Take away 3 at a time." | Threes leave all twelve piles in parallel |
| 4 | "Keep the 1 or 2 left over. None left? Keep 1." | Kept sticks turn seal red, with their number |
| 5 | "Add each row: 3, 4 or 5 makes its line." | e.g. 1+2+1 = 4; the key 3 solid, 4 one break, 5 two breaks; lines fill bottom to top |
| 6 | "Your figure is number N." | The figure, then the grid of all 81; the picked cell is highlighted and blinks; then the passage opens |

Time: about 10 s from tap to passage at most, captions readable. No step longer than about 2.2 s.

## Controls
- Back, Pause/Play, Next, and Skip; 44 px targets. Back or Next (or arrow keys) stops autoplay, and then nothing navigates by
  itself: step 6 shows a "Read passage N" button. Play resumes. Next during a step finishes that step at once.
- Each step has a settled state computed from the result alone, so any step can be shown from any other, in any order.
- Skip goes to step 6, shows the pick, and opens the passage soon after.
- A "How the draw works" link goes to `#/about?s=how` (add the id to the How section; the home link may use it too).
- Reduced motion: no movement and no blinking. Show step 6 settled, no automatic navigation; the reader can step back.
- The blink is at most 3 flashes a second. The caption is `aria-live="polite"`; the stage has a text label.

## Must keep
- The draw is recorded once, when step 6 is first reached: same `recordDraw` arguments, `change()` from `state.editor()` taken
  at the start, `track('draw', n)` once, link `#/p/N?d=ID`. Stepping back and forward never records again.
- Leaving the page (or a second draw) cancels timers and animation; no navigation after the reader has moved on.
- CSP (no inline style attributes in HTML, no `innerHTML`; setting `el.style` from JS is fine), `h()`/`fill()`, CSS custom properties
  for every color, light and dark themes. No new dependency.
- Smooth on a phone: up to 256 sticks. Animate transform and opacity only, or use one canvas.

## Approaches
1. **Four parallel rows with a settled state per step (picked).** The rows are the figure, so set → line needs no explanation.
2. Same serial animation, faster. Rejected: four fast repeats are harder to follow, not easier.
3. A physics toss into a bowl. Rejected: slow, no source for it, and the piles would hide the count.

## Tests
Pure step logic in its own module with node tests: settled states for remainders 0, 1, 2; piles smaller than 3; totals 3/4/5; the row to line
order; the draw recorded once under back/next/skip.

## Changes after Fable's review (these win over the text above)
1. **First draw is slower.** With no earlier draws in the journal, about 15 s; later draws about 9–10 s. Both open the passage by themselves
   at the end (Billy's request), unless the reader has used Back, Next, or Pause.
2. **One row leads.** In steps 2 to 5 the bottom row (first line) runs about 300 ms ahead, and the others follow it upward.
3. **Kept sticks are large.** A stick in a pile is about 2 px wide on a phone. Kept sticks move out to a count slot, about 3× wider, with
   the number beside them. The threes fade away in a quick sweep.
4. **Captions of about 6 to 10 words.** Merge steps 3 and 4: "Take away threes. Keep what is left." Show "None left? Keep 1." only at a pile where
   that happens. The key (3 solid, 4 one break, 5 two breaks) is on screen from step 1.
5. **Figure into grid.** The finished figure moves into its cell. Cells show the figure and its number; 9 columns fit 360 px.
6. **One pile order.** Left, middle, right on screen, and the sum is written in the same order. `cast.bundles` is `[right, middle, left]`.
   The How section may keep its own order (it counts the right one first).
7. **"Four sets" is a way of showing it.** By hand, one set of 64 is gathered and cast four times. Caption: "64 sticks, cast four times. Here, all at once."
   The How section says the same in one sentence.
8. **A pile that comes out even** keeps its last three on screen; one of them is kept, two go. This settled state has a test.

## Changes on the evening of 2026-12-22 (Billy; these win over all of the above)
1. **The passage opens only when the reader asks: "Read passage N", or a tap on the highlighted figure or on "Your figure is number N."** The draw, and Skip, stop on the figure and wait. The figure is the moment of the draw.
2. **Lacquer tray.** The stage is a dark lacquer tray in both themes, with red-tipped bamboo sticks, an ivory figure, and a progress bar of five
   named steps (Cast, Split, Count, Add, Find); a tap on a name goes to that step. The picked figure steps out of the grid.
3. **Practice draws.** The How section runs the same stage; nothing is saved.
4. **Slower from Count on.** Cast and Split keep their pace. Add and Find move 1.25 times slower, and Count and Add hold still for over a second. About 18.5 s for a first draw, 15 s for later ones.
5. **Count shows threes.** Each pile opens into bundles of three over the whole row. A bundle turns red, lifts off, and fades; the first ones slowly, then faster. The number under the pile counts down by three.

## Browse (2026-12-22)
The 81 passages show in the grid that ends the draw: nine columns, read down, in the lacquer tray. A chosen theme lights its figures as red tiles, and the line above the grid gives the count, or the title of the figure under the pointer or in focus.
