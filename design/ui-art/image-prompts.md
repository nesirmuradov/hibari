# Prompts for the rest of the game's menus and on-screen parts (prompt 86)

These are prompts for ChatGPT's image maker. They cover every menu and on-screen part that doesn't have a ChatGPT picture yet, from the main menu to the pause menu and the post box. There are 80 pictures in all, but about 20 of them give every screen the new look (see "If you want fewer").

**Already done, so not here:** the 21 postmarks, the open book (v2), the closed book, the wooden stamp (v2), the open backpack and its pocket. Those pictures set the look for everything below.

The list of screens comes from `design/ui-svg/` (prompt 67), plus what came after it: the Sound page, the post box's tabs and the waypoint.

## How to use them

1. **Do everything in one ChatGPT chat**, so it all matches. Attach two of your pictures at the start:
   - `Cozy Mustard Rucksack Inventory.png`, the backpack;
   - `v2/Open Dotted Washi Journal.png`, the book.

   Then paste the **style prompt** together with the first picture's prompt.
2. **Make part A first,** the shared kit. Nearly every screen is built from its card and buttons. Each screen after that only needs the pieces that are its own.
3. **There are no words in any picture.** The game writes every word itself, so the words can change and stay sharp. If ChatGPT adds writing anyway, ask again with "no text at all". The only picture with words is the logo (B2), and it's optional.
4. **Frames must stretch.** Most frames get stretched to fit what's in them. The style prompt asks for plain, even edges with the decoration in the corners; if an edge has a pattern that would look wrong stretched, ask again.
5. If the style starts to drift, attach your best picture so far and add: "Match this picture's style exactly."
6. **Save each picture with the file name given** (for example `A1-card.png`) into one folder, such as `AI builds/games/delivery artist ui`, then tell me. I'll size them and build them in, a screen at a time.
7. A **transparent background** is best. If it can't do that, plain dark grey is fine: I'll cut it out.

**Picture sizes:** ChatGPT makes square (1024 × 1024), wide (1536 × 1024) or tall (1024 × 1536) pictures. Each prompt says which.

**If you want fewer:** the must-haves are part A, the title and pause cards (B1 and B3), the HUD (part D), the speech bubble (E1), the map frame (F1), the post box (G1) and the letter paper (K1). With just those, every screen gets the new look; the rest add charm.

---

## The style prompt (paste once, with the first picture)

> I'm making the menus and on-screen parts for a cozy video game. You play Pip, 16, delivering letters and parcels on a scooter round a small island chain in Japan, for the old village postmaster. The world is pixel art, and the menus are soft hand-painted pictures that match the two I've attached: Pip's mustard backpack and the dotted postmark book. Make every picture in exactly their style:
>
> - **The same materials:** cream Japanese washi paper with faint fibres, deep indigo cloth with cream running stitches, mustard canvas, dark brown leather and brass buckles, warm honey-coloured wood, and a small round red post badge as the accent.
> - **Seen from straight above,** flat, with no perspective. Soft, gentle shading only, and warm light.
> - **No words, letters or numbers anywhere.** The game writes all the words itself, so leave the places for words plain and empty.
> - **Transparent background** (or plain dark grey if transparent isn't possible). No hands, no desk, no shadow outside the object, no watermark.
> - **Frames:** keep the long edges plain and even, and put any decoration in the corners. The game stretches frames to fit, so a pattern along an edge would look wrong.
>
> I'll ask for one picture at a time. Here's the first:

---

## A. The shared kit (make these first)

**A1**, `A1-card.png`, the card every menu sits on:
> A1, square 1024 × 1024. An empty card: a sheet of cream washi paper with softly rounded corners, bound all round with a narrow border of deep indigo cloth held by cream running stitches. In the top-left corner, a small round red post badge is sewn on. The paper in the middle is completely plain and empty. The card fills about 94% of the picture.

**A2**, `A2-button.png`, a button:
> A2, wide 1536 × 1024. One empty button, like a small cloth label: a rounded rectangle of cream cotton, about four times as wide as it is tall, with a cream-stitched indigo edge and a soft raised look, as if it would press in. It is centred, and fills the width of the picture with a little space round it. Leave the middle plain: the game writes the word.

**A3**, `A3-button-chosen.png`, the button you're on:
> A3, the same button, the same size and shape, but in mustard canvas with a dark brown stitched edge, a little brighter, as if it's lit and chosen.

**A4**, `A4-button-off.png`, a button you can't press yet:
> A4, the same button again, faded and flat: pale greyish cream, the stitching faint, a little sunk in, as if it can't be pressed yet.

**A5**, `A5-tab.png`, a tab, for the post box's "Post" and "Postmark book":
> A5, wide 1536 × 1024. A cloth tab, like a bookmark tab sewn onto a folder: indigo cloth, flat bottom edge, rounded top corners, with cream stitching. About three times as wide as it is tall. Plain in the middle.

**A6**, `A6-switch.png`, the on and off switch for settings:
> A6, wide 1536 × 1024. Two small sliding switches side by side, the same size. Each is a short rounded honey-wood track with a round brass knob. On the left switch, the knob is at the left and the track is plain wood (off). On the right switch, the knob is at the right and the track is filled with mustard (on). No marks or words.

**A7**, `A7-slider.png`, the Sound and Music volume bars:
> A7, wide 1536 × 1024. One long, thin volume slider across the picture: a groove cut into a strip of honey wood, the left two thirds of the groove filled with mustard, and a round brass knob sitting where the mustard ends. Nothing else.

**A8**, `A8-row.png`, a strip for one setting or one line in a list:
> A8, wide 1536 × 1024. One long, thin strip of slightly darker cream washi paper, like a paper ribbon, with very softly torn ends. About eight times as wide as it is tall. Plain and empty.

---

## B. The main menu and the pause menu

The menu is a card on the left of the screen, with the game moving behind it. The idea: it's **a postcard**. The front is the main menu, and the back is the pause menu.

**B1**, `B1-postcard-front.png`, the main menu, when the game starts:
> B1, tall 1024 × 1536. The front of a vintage picture postcard, standing upright. The top third is a small painted picture of the island: a winding road along the sea at sunrise, terraced green hills, a red torii gate on the shore, and a tiny figure on a mustard scooter riding along. The bottom two thirds are plain cream washi paper, completely empty, for the menu. A deep indigo cloth edge with cream stitches runs round the whole card. A small round red post badge is in the bottom-right corner.

**B2**, `B2-logo.png`, the game's name (optional; the game can write it in its own font instead):
> B2, wide 1536 × 1024. The title lettering "Delivery Artist" in warm red, hand-lettered like a sign painted on a Japanese post office, rounded and friendly, with a small cream outline and a soft shadow. A little white envelope with tiny wings flies next to the D. Spell it exactly: Delivery Artist. Nothing else, transparent background.

**B3**, `B3-postcard-back.png`, the pause menu:
> B3, tall 1024 × 1536, the same postcard turned over. The back of the postcard: cream washi paper with a thin printed divider line down the right third, three faint dotted address lines on the right, and an empty stamp box in the top-right corner with a red postmark circle half over it. The left two thirds are plain and empty, for the menu. The same indigo stitched edge all round.

---

## C. The title card's other pages

**C1**, `C1-keycap.png`, the keys on the Keys page and in "Press E":
> C1, wide 1536 × 1024. Two blank keyboard keys, like little ivory-coloured wooden keys with a soft rounded top and a slightly darker bottom edge: a square one on the left, and a wide one on the right, three times as wide, for Space, Shift and Esc. No letters on them.

**C2**, `C2-save-file.png`, a saved game, on the "Load a file" card:
> C2, square 1024 × 1024. A sealed cream envelope seen from the back, with a round red wax seal on the flap pressed with a little scooter. Slightly plump, as if it's full of pages. No writing.

The Sound page is the card with the switch (A6) and the sliders (A7). The New game and Wrong file cards are just the card and buttons. They need nothing else.

---

## D. On screen while you ride (the HUD)

The things that stay on screen while you play. They're small, so keep them simple and bold.

**D1**, `D1-minimap-rim.png`, the round frame round the little map (top right):
> D1, square 1024 × 1024. A round brass frame, like the rim of a pocket compass: a wide polished brass ring with small engraved ticks at north, east, south and west, and a tiny red post badge at the top. **The whole inside of the ring is empty and transparent:** the game draws the map in there. The ring fills the picture.

**D2**, `D2-plate.png`, the little plates for the day and time, and for coins, stamps and torii:
> D2, wide 1536 × 1024. One small, empty plate: a short rounded strip of honey wood with a thin mustard canvas inlay down the middle, and a tiny brass rivet at each end. About four times as wide as it is tall. Plain.

**D3**, `D3-hud-buttons.png`, the four corner buttons:
> D3, wide 1536 × 1024. Four square buttons in a row, the same size, each a square tile of cream cotton with a stitched indigo edge and a simple bold picture in the middle, in indigo with one touch of red. From left to right: a small mustard backpack (the bag); a folded paper map (the map); a steering wheel with a little arrow curving round it (Auto, the ride drives itself); three short horizontal lines (the menu). The pictures are simple and readable at a small size. No letters.

**D4**, `D4-notice.png`, the box in the top left with what's going on ("The post box has a letter for you."):
> D4, wide 1536 × 1024. A wide, low paper luggage tag: cream washi paper, a reinforced hole with a brass ring at the left end and a short red string through it, and a deep indigo stitched edge. About five times as wide as it is tall. Plain and empty.

**D5**, `D5-prompt.png`, the "Press E to open the post box" plate at the bottom:
> D5, wide 1536 × 1024. A small, slim strip of cream washi paper with rounded ends and a thin indigo stitched edge, like a ribbon label sewn on cloth. About seven times as wide as it is tall. Plain and empty.

**D6**, `D6-trail-tag.png`, the little distance tag that rides along the trail on the road:
> D6, square 1024 × 1024. A tiny cream paper tag shaped like a short arrow pointing right, with a small brass eyelet at the back end. Plain, with room for a short number. The game adds the trail's colour as a dot.

**D7**, `D7-markers.png`, the signs that bob over people, post boxes and the shed:
> D7, wide 1536 × 1024. Three small floating markers in a row, the same size, each with a soft white glow round it: a white envelope with a red heart seal (post for here); a little brown parcel tied with string, with a small curved arrow lifting off it (someone has something to send); a brass spanner (Genzo's shed). Bold and simple; they're shown small.

---

## E. Talking

**E1**, `E1-speech-bubble.png`, what people say, over their heads:
> E1, wide 1536 × 1024. An empty speech bubble: a rounded rectangle of cream washi paper with a thin deep indigo outline, and a short pointed tail at the middle of the bottom edge pointing down. About three times as wide as it is tall. A small indigo cloth name ribbon is stitched to the top-left corner, empty. Plain inside.

**E2**, `E2-narrator.png`, the words over Biscuit in story scenes, where nobody is speaking:
> E2, wide 1536 × 1024. A wide, low strip of slightly darker cream paper, like a page torn neatly from a diary, with a soft deckled top and bottom edge and no tail. About five times as wide as it is tall. Plain inside. In the bottom-right corner, a tiny red triangle pointing down (more to read).

---

## F. The map, the train and the ferry

The game draws the land and the roads itself; these are the frames round them.

**F1**, `F1-map-frame.png`, the paper map (M):
> F1, wide 1536 × 1024. The frame of a well-used fold-out paper map: just its outer border, a band of cream washi paper with soft fold creases, slightly worn edges and two small brass clips at the top corners, all round a **completely empty, transparent middle** that fills about 88% of the picture. The game draws the map in the middle.

**F2**, `F2-map-key.png`, the key down the side of the map:
> F2, tall 1024 × 1536. A tall, narrow index card of cream washi paper, pinned at the top with a small brass pin, with nine faint empty lines down it, each with an empty little box at its left end (the game ticks and labels them). An indigo stitched edge. Plain otherwise.

**F3**, `F3-zoom.png`, the map's zoom buttons:
> F3, wide 1536 × 1024. Three small round brass buttons in a row, the same size, each engraved with one simple symbol in indigo: a plus, a minus, and four little arrows pointing outwards (the whole map).

**F4**, `F4-station-sign.png`, the board at the top of the station map ("Chaya station: where to?"):
> F4, wide 1536 × 1024. An empty Japanese railway station name board: a long white board with a red stripe along the bottom, on two short grey posts, in the friendly hand-painted style. The board is completely blank. About five times as wide as it is tall.

**F5**, `F5-ferry-sign.png`, the board at the top of the ferry map ("Minato Harbour: the ferry"):
> F5, wide 1536 × 1024. An empty harbour signboard: a long weathered honey-wood board, edged with thick rope, with a small brass ship's bell hanging from the right end. The board is blank. About five times as wide as it is tall.

---

## G. The post box

**G1**, `G1-postbox-open.png`, the post box screen, left side ("In the post box"):
> G1, tall 1024 × 1536. A classic round red Japanese post box (the old cylindrical kind, with a rounded cap), seen from the front, with its front door swung open on a hinge. Inside is a **plain, empty, softly lit cream compartment**, filling most of the box, with nothing in it: the game puts the letters in. A small brass lock hangs open on the door. Warm and friendly.

**G2**, `G2-letter.png`, a letter you take from the post box and drag into your bag:
> G2, wide 1536 × 1024. A cream envelope seen from the front, a little worn, with a small red stamp in the top-right corner and a round postmark over it. The address area is empty. It fills the middle of the picture.

The bag side of the post box screen uses the backpack pocket you already made. Pack it for me, Back on the road and the tabs use the buttons (A2, A3) and the tab (A5).

---

## H. Cargo (C, packing your ride)

Cargo uses the backpack pocket for each space, like the bag. These make it look like your ride:

**H1**, `H1-cargo-label.png`, the name over each group ("Basket", "Rack", "Top box"):
> H1, wide 1536 × 1024. A small leather name plate: a short strip of dark brown leather with stitched edges and two tiny brass rivets, the kind sewn on a bag to say what it is. About four times as wide as it is tall. Plain.

**H2**, `H2-vehicle-card.png`, the plate with your ride's name and how many boxes are free:
> H2, wide 1536 × 1024. A wide cream index card with a rounded corner, held onto a strip of honey wood by a small brass clip at the top, with a faint empty line across it. Plain.

---

## I. Genzo's shed

**I1**, `I1-shed.png`, the room behind the shed screen:
> I1, wide 1536 × 1024. Inside a small, cosy wooden workshop in a Japanese village, seen straight on: a pegboard wall with spanners, a pump, a spare tyre and paint tins hanging on it, a long workbench to the left with a lamp, a small window with afternoon light, a cat asleep on a shelf. **The middle of the floor is clear and empty:** a soft pool of light where a scooter or a car will stand. Warm, quiet, a bit cluttered round the edges, calm in the middle.

**I2**, `I2-price-tag.png`, the price on each ride:
> I2, square 1024 × 1024. A small cream paper price tag with a brass eyelet and a loop of red string, slightly tilted, completely blank.

**I3**, `I3-arrows.png`, the < and > to look through the rides:
> I3, wide 1536 × 1024. Two round brass buttons side by side, each engraved with a simple indigo arrowhead: the left one pointing left, the right one pointing right.

**I4**, `I4-bar.png`, the bars for speed, off the road, turning and room:
> I4, wide 1536 × 1024. Two long thin bars, one above the other, the same length. The top one is an empty groove in honey wood. The bottom one is the same groove, filled all the way with mustard. Nothing else.

**I5**, `I5-paint-tin.png`, Biscuit's paint (the game colours each one):
> I5, square 1024 × 1024. A small round paint tin with its lid off, seen from slightly above, full of **pure white** paint, with a little drip down the side. No label. (The game turns the white into each colour.)

---

## J. Your helmet and its stickers (H)

The helmet itself stays drawn by the game, so you can turn it round. These are the stickers you get from the 12 cameras.

**J0**, the style for all 12 stickers (not a picture). Paste this before J1:
> Now a set of 12 souvenir stickers for Pip's scooter helmet, one for each scenic spot. Make every sticker in exactly this style: a die-cut vinyl sticker with a thick white border following its shape, a tiny bit glossy, with a little peeled-up corner. Inside, a bright, simple painted picture of the place, with bold shapes and few details (it's shown small). Roughly round or badge-shaped, centred in a square 1024 × 1024 picture, transparent background, no words. Here's the first:

| | File | The picture |
|---|---|---|
| J1 | `J1-sticker-post-office.png` | The little wooden Hibari post office with its round red post box. |
| J2 | `J2-sticker-falls.png` | A waterfall falling into a green pool between mossy rocks. |
| J3 | `J3-sticker-mill.png` | The watermill at Mizuno, its wheel turning. |
| J4 | `J4-sticker-tea-rows.png` | Rounded green rows of tea bushes over a hill. |
| J5 | `J5-sticker-inari.png` | A tunnel of red torii gates up stone steps, with a fox. |
| J6 | `J6-sticker-sea-gate.png` | A big red torii standing in the sea. |
| J7 | `J7-sticker-square.png` | The red and white lattice tower in Lantern Square. |
| J8 | `J8-sticker-castle.png` | A white Japanese castle with dark roofs on a stone base. |
| J9 | `J9-sticker-harbour.png` | Minato harbour with the ferry and a crane. |
| J10 | `J10-sticker-lighthouse.png` | A striped lighthouse on rocks with waves. |
| J11 | `J11-sticker-sakura.png` | A cherry tree in full bloom on a tiny island. |
| J12 | `J12-sticker-fuji.png` | Mount Fuji with its snowy top and a pink sky. |

Paste each one as: "Sticker J2, same style: a waterfall falling into a green pool between mossy rocks."

**J13**, `J13-sticker-empty.png`, a sticker not found yet:
> J13, square 1024 × 1024. An empty round sticker space: a faint dashed circle on cream, with a small grey question-mark-shaped hole of shadow in the middle. Simple and quiet.

**J14**, `J14-sticker-old.png`, the old sticker that came with the helmet:
> J14, the same sticker style, but very old: so faded, scratched and sun-bleached that its picture can't be made out, only soft blobs of pale blue and pink, with a cracked white border.

---

## K. Letters, lost pages and story cards

**K1**, `K1-letter-paper.png`, reading a letter from your bag:
> K1, tall 1024 × 1536. One sheet of Japanese letter paper (binsen): soft cream washi with faint pale-blue ruled lines across it, a small printed spray of plum blossom in the bottom-right corner, and gentle folds from being in an envelope. Completely blank: no writing.

**K2**, `K2-lost-page.png`, a lost page (only if the lost pages stay):
> K2, tall 1024 × 1536. A page torn out of a handwriting practice book: thin cream paper with a faint grid of squares, a ragged torn edge on the left, a crease across the middle and a corner that's been crumpled and smoothed flat. Completely blank: no writing.

**K3**, `K3-story-card.png`, the card after a big moment ("The road is open"):
> K3, wide 1536 × 1024. A special card, like an old airmail letter card: cream washi paper with a border of short diagonal red and blue airmail stripes all round, and a small round red post badge in the top-left corner. The middle is plain and empty.

**K4**, `K4-blue-letter.png`, the blue letter, the story's big secret, shown in the bag and on the story cards:
> K4, wide 1536 × 1024. A sealed pale-blue envelope, a little old, with a round dark-blue wax seal on the back flap, and a soft ink smudge across the middle where the address should be, so it can't be read. Mysterious but gentle.

---

## L. The end

**L1**, `L1-end-card.png`, "The island is talking again", the last card:
> L1, wide 1536 × 1024. A celebration card: cream washi paper with a deep indigo stitched border. Across the top, a string of glowing red and white paper lanterns, as at a summer festival, with a few small fireworks in the corners. The rest of the card is plain and empty.

**L2**, `L2-tally.png`, the four counts on the end card (stamps, torii, lost pages, stickers):
> L2, wide 1536 × 1024. Four small round medals in a row, the same size, each of brass with a cream enamel middle and one simple indigo picture: a postmark (the stamps); a red torii gate (the torii); a torn page (the lost pages); a little round sticker with a star (the stickers).

Play again is just the card, the rows, the switch and the buttons.

---

## M. Small pictures (icons)

The little pictures in the menus and the HUD. They're shown very small, so: bold, simple, few colours. Ask for one sheet at a time.

**M1**, `M1-icons.png`:
> M1, square 1024 × 1024. A sheet of 9 small icons in a neat 3 × 3 grid, evenly spaced, all the same size, in the same soft painted style, bold and simple enough to read at 32 pixels: 1 a gold coin with a round hole in the middle; 2 a red postmark circle (a stamp you've earned); 3 a red torii gate; 4 a sun; 5 a crescent moon; 6 a red and white envelope; 7 a small brown parcel with string; 8 a red map pin; 9 a camera on a little tripod.

**M2**, `M2-icons.png`:
> M2, the same sheet style, 9 more: 1 a scooter helmet; 2 a little red train; 3 a small white ferry; 4 a red post box; 5 a wooden shed with a spanner; 6 a padlock, closed; 7 a speech balloon; 8 a music note; 9 a speaker with sound waves.

---

## N. Parcels (in the bag, the post box and Cargo)

The 22 kinds of things you carry. Each sits in one, two or more spaces of your bag, so their shape matters.

**N0**, the style for all parcels (not a picture). Paste this before N1:
> Now the parcels Pip carries, one at a time. The same soft painted style. Each one seen from straight above, flat, centred, lying in a space of the size given, and filling it nicely: **one space** is a square 1024 × 1024 picture; **two spaces wide** is a wide 1536 × 1024 picture with the parcel about twice as wide as tall; **two by two** is a square picture; **three wide** is a wide picture with the parcel about three times as wide as tall. Transparent background, no words or labels. Here's the first:

| | File | Spaces | The parcel |
|---|---|---|---|
| N1 | `N1-letter.png` | 1 | A cream envelope with a red stamp. |
| N2 | `N2-tofu.png` | 1 | A block of tofu in a little wooden tray with water. |
| N3 | `N3-rice-flour.png` | 2 wide | A paper sack of rice flour, tied at the top. |
| N4 | `N4-melon-bread.png` | 1 | A hot melon bread bun in a paper wrapper, steaming. |
| N5 | `N5-tea-tin.png` | 1 | A green tea powder tin with a round lid. |
| N6 | `N6-tea-chest.png` | 2 by 2 | A wooden tea chest with metal corners. |
| N7 | `N7-shaved-ice.png` | 1 | A bowl of shaved ice with red syrup. |
| N8 | `N8-shogi-board.png` | 2 by 2 | A thick wooden shogi board on little legs. |
| N9 | `N9-paint.png` | 2 by 2 | A big tin of bright vermilion paint with a brush on the lid. |
| N10 | `N10-fish.png` | 1 | A fish lying on crushed ice in a small tray. |
| N11 | `N11-fish-box.png` | 2 by 2 | A polystyrene fish box with ice and three fish. |
| N12 | `N12-ink.png` | 1 | An ink stick and a small stone for grinding ink. |
| N13 | `N13-lantern-paper.png` | 3 wide | A long roll of white lantern paper tied with string. |
| N14 | `N14-noodles.png` | 1 | A covered bowl of hot noodles, steaming. |
| N15 | `N15-blossom.png` | 2 wide | A cherry blossom branch wrapped in paper. |
| N16 | `N16-bread-for-forty.png` | 2 wide | A long tray of bread rolls, wrapped in cloth. |
| N17 | `N17-lamp-oil.png` | 2 by 2 | A square metal can of lamp oil with a spout. |
| N18 | `N18-bottle.png` | 1 | A glass bottle with a rolled message inside, and a cork. |
| N19 | `N19-big-lantern.png` | 2 by 2 | A big folded red paper lantern. |
| N20 | `N20-sweet-potato.png` | 1 | A hot roasted sweet potato in newspaper, steaming. |
| N21 | `N21-tea-set.png` | 2 wide | A small tea set (pot and two cups) in a cloth wrap. |
| N22 | `N22-digger-keys.png` | 1 | A ring of big keys with a yellow tag. |

Paste each one as: "Parcel N2, same style, 1 space: a block of tofu in a little wooden tray with water."

Mochi the puppy, the passenger and "every letter on the island" are story moments, not parcels in the bag, so they're left out.
