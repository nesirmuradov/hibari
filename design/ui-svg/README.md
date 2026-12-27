# The menu screens as SVG

Made on 12 November 2026 (prompt 67) from 0.268v - Arrivals, so you can redesign the menus from scratch. To see them all at once, open `index.html` in this folder through the game's server.

## What's here

**screens/**: 20 whole screens, each at 1440 × 900 (a laptop window). Every file has these layers:
- **game picture**, which is only for reference. It's the game behind the card, as one flat image. Lock it or delete it.
- **#panelveil** (or **#mapveil**), the dark see-through layer over the game. The card sits inside it.
- **the card and everything in it**, all editable. Each box is a rectangle, the writing is real text, and the small pixel pictures are pixel squares. Layers are named after what they are, such as `btn.cursor — Continue` or `setting`.

The 20 screens:

| | Screen | When you see it |
|---|---|---|
| 01 | Title, first load | when the game starts: the card on the left, with the rest of the screen hidden |
| 02 | Title, paused | when you press Esc or Menu |
| 03 | Keys | what every key does |
| 04 | New game | "are you sure?" |
| 05 | Load a file | after choosing a saved game |
| 06 | Wrong file | when the file isn't a saved game |
| 07 | Map | when you press M |
| 08 | Station map | at a train platform, choosing where to go |
| 09 | Ferry map | at a port |
| 10 | Shed | Genzo's shed, for buying and choosing vehicles |
| 11 | Bag | your bag, with one letter in it |
| 12 | Story card | after a big moment, such as "The road is open" |
| 13 | The end | the final card |
| 14 | Ending test | **for testing only**; players never see it |
| 15 | Play again | the card after the end |
| 16 | Letter | reading a letter in your bag |
| 17 | Lost page | reading a found page |
| 18 | Cargo | packing your vehicle |
| 19 | Post box | taking letters from the box |
| 20 | Helmet | your helmet and its stickers |

**parts/**: the pieces on their own:
- every button state: normal, chosen (gold), small, small and on (dark), and can't press
- an empty card, and a card with one of everything
- the title, the game's name, writing, small writing, and a warning
- a setting strip, a list row, paper (for letters), the emblem, and the save and load box

Parts that are see-through have the card's colour under them, as a layer called "card behind" that you can delete.

**icons/**: all 45 small pixel pictures, one file each. Each pixel is a 10 × 10 square, in the game's own colours.

## The look today

- **Font:** DotGothic16, free from Google Fonts. Install it before opening the files, or the writing shows in another font and looks too wide.
- **Size:** everything scales with the window. At 1440 × 900, one "u" is 3.46 px, and normal writing is 21.5 px. The game's picture itself is 480 × 300 pixels, scaled up 3 times.
- **Colours:**
  - ink (outlines, writing) `#2b2430`
  - paper (cards) `#fbf5e6`
  - grey writing `#7c7064`
  - red (titles, keys) `#d8432c`
  - gold (chosen button) `#f6cf6a`
  - sea `#2a9ad2`
  - the veil: `#1e1828` at 46% (32% on the first title card)
- **The card shape:** a flat paper box with a 3 px ink outline. The outline is made of four strips, one per side, so the corners are notched like a game sign. There's also a soft shadow 6 px below, `#14101e` at 34%.

## Giving it back

Any of these works:
- **Redesigned SVGs** with the same file names. Keep the layer names where you can, so I can tell what each piece is (for example, `btn — New game`).
- **PNG pictures** of each screen, plus the parts you want drawn as pictures (frames, buttons, icons) as separate PNGs or SVGs.
- If you change the font, include the font file, or tell me its name if it's free.

Put them in a new folder, such as `design/ui-new/`, and tell me. I'll build the new look into the game and check it against your designs.

## Making these again

`tools/ui-svg.js` made them. It reads the cards as the browser lays them out, so it can export any version again. How to use it is written at the top of that file.
