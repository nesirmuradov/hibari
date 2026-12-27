# The backpack (plan, prompt 82)

**Built as a test in 0.272v - Postmarks (prompt 83).** It goes with the postmark book (`design/postmark-book.md`). The pictures come from the user's ChatGPT images; the prompts are at the end of `design/postmark-book/image-prompts.md`.

## What the user asked for

When you press B or the Bag button, the game darkens and Pip's backpack opens on the screen. Inside it are the postmark book, and an empty space for each box the vehicle you're riding can carry. The spaces are all the same size, in the same style as the book. Pip wears the backpack in the world too.

## How it would work

- **The picture:** `backpack-open.png` fills the middle of the screen over a darker veil. The game lays everything out on its empty lining.
- **The book** sits on the left. Click it to open the postmark book (looking only; stamping happens at a post box).
- **The spaces** sit on the right, as `backpack-space.png` repeated: one for each box the vehicle carries, from 1 on the unicycle up to 12 on the parcel van. A vehicle with two places, like Biscuit's rack (2) and basket (1), shows two little groups, each with its name.
- **What you carry** lies in the spaces, the same as in the cargo card today: a small parcel fills one space, a long one two in a row, a big one two by two. Point at one to see who it's for; it has its Read and Go buttons. Empty spaces show how much room is left. Click a parcel or a space to open the cargo card and move things about, as now.
- **Pip wears it:** a mustard backpack with brown straps and the red badge, added to Pip's model in code, in the picture's colours. Pip is drawn in code, so a picture can't be put on Pip.

## Things to decide (my suggestions)

1. **The rest of today's bag card:** the torii count, the helmet stickers, the trail and sound switches, and the version. Suggested: torii and stickers as two small charms hanging from the loop on the left (click for the details); the trail and sound switches in a thin strip under the backpack.
2. **Mochi, passengers and the blue letter** take no space. Suggested: they appear in a line above the spaces, with no space of their own.
3. **A van's parcels in a backpack** isn't quite true to life, but it's the game's way of showing what you're carrying, and it makes the bag and the cargo feel like one thing. Worth it, I think.

## How big it is

Bigger than the postmark book alone: the bag card is rebuilt round a picture, and it has to work with the mouse and the keys and scale to the window. Best built together with the postmark book, once all the pictures are in.
