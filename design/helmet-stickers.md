# Helmet stickers

The user asked for these on 6 November 2026, in place of postcards: stickers on the helmet that show where they were taken, on a helmet you can turn with the mouse.

**The cameras.** There are twelve, each on a tripod by the road, with a ring and a little camera over it until you've used it. The small map shows one when you're close, and the big map shows the ones in places you've been. They're listed in `photos` in `assets/plan.js`, in the order they go on the helmet.

| Region | Stickers |
| --- | --- |
| The farmlands | The post office, Otaki Falls, the watermill at Mizuno |
| The hills | The Tea Rows, Inari Shrine |
| Old Town and the harbour | Minato Square, Castle Hill, Minato Harbour |
| The isles | The gate in the sea, Lighthouse Isle, Sakura Isle |
| The White Hills | The shrine under Fuji |

**The picture.** Ride into the ring, and press C or tap the button. The game draws one extra frame that never reaches the screen, from an angle picked for that place, with no trails, rings or markers. So it's always a good view, but it's a real picture: it has the time of day, the weather and whoever's about in it, and what's changed so far. Take another whenever you like, and the new one goes over the old one. Each one is 64 pixels square, and is kept with the rest of your save.

**The helmet.** Press H, or use the button in the bag. It's the only thing in the game that isn't made of slices, because it has to turn every way, so `src/helmet.js` works it out a pixel at a time. Stickers go in set places, six down each side, so it never looks a mess. They're a little crooked, the way a person sticks one on. Its colours are the ones from the shed.

**The old sticker.** It's on the back from the start, too faded to make out. Genzo tells you to leave it alone. Once you've delivered the blue letter it clears up enough to see, and it's the shrine under Fuji. Hinata tells you to go and look at it on the ride home. It was hers, and so was Biscuit.

**The scarecrow** was going to be one of the twelve, but the trees round it hide it from every angle, so the watermill took its place.
