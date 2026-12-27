# Delivery game in Japan: the main prompt

This is the one main prompt for the game. It replaces the Coast Post brief and the old `DESIGN.md`. The oil version and
its documents are kept in `../delivery-artist-oil/`. The game is called "Letters from Hibari" (from 0.275v). "Delivery Artist" came from the old painting idea and stays as
the folder name.

## Your role

You are a senior game designer and web developer. Build a complete, cozy delivery game for the browser. A first-time
player finishes it in about 30 minutes. It must be fun to ride around with nothing to deliver.

## The pitch

You are Pip, 16, who's just come off the morning train to a small island in Japan for the summer, where every valley keeps its own season. You
start on your own kick scooter. The old postmaster's knees have quit, the post has been slow for years, and people have
stopped writing. He gives you letters to deliver, so you can save up for something better from his shed: a slow red post
scooter first, then bigger things. Halfway through, he gives you Biscuit, a little red moped that knows every road. Ride the
island's roads, learn its shortcuts, and get everyone talking again, in time for the lantern festival.

Tone: warm, gentle, a little funny. Think A Short Hike meets Kiki's Delivery Service. No enemies. No game over. No stress.

**The world is in full colour from the first second.** There is no colourless world, no paint spreading across the land,
and no fog hiding the map. Those ideas belong to the oil version and are gone.

**What your deliveries change instead is life.** Shops open. Lanterns and carp streamers go up. People come out and talk,
and old friends share a bench again. You can see everything you've done just by riding back through a place.

**What stops you is always something you can see, and something that could really happen,** and people clear it for you: a fallen cedar across
the road, a bridge closed for repainting, a snowdrift that needs ploughing. Help the people nearby and the way opens. Each bridge has its own
reason, and the list is in [design/road-blocks.md](design/road-blocks.md).

## Art direction

- **Sprite stack voxels.** Everything is a chunky little model, drawn as a pile of flat slices at low resolution with crisp
  pixels. Real sun, soft corners and long shadows. The look is in `../cozy-styles/`.
- **Made entirely by code.** No image files. Models are built from simple shapes in `assets/manifest.js` and turned into
  voxels when the game loads, so any of them can be changed or swapped.
- **The camera follows you and turns as you turn,** a little late and a little to one side, so the whole world swings
  round like a toy model. This is the main camera. A fixed north-up camera is offered in the end-game menu.
- **Nothing hides the rider.** Anything standing between the camera and Biscuit turns see-through.
- Small moped, big world. Biscuit is shorter than a house and must read clearly at any heading.
- Interface: small cards with a dark outline, in a pixel font from Google Fonts that suits Japan (DotGothic16).

## The world: Japan, one small island

Japanese in everything: buildings, roads, plants and street furniture.

**The seasons, one for each part of the map:**

| Season | Look | Where |
| --- | --- | --- |
| Summer | Bright sun, a moving sea, white storehouses, citrus groves | The harbour, the market, the isles in the bay |
| Autumn | Low gold light, red maples, falling leaves, piles to ride through | The falls valley, the rice plains and farms |
| Winter | Always snowing, warm windows, tyre tracks that stay in the snow | The White Hills and Mount Fuji |
| Early summer | Hydrangeas, deep greens, paper lanterns over the street | Old Town (Lantern Row) |
| Spring | Cherry blossom and drifting petals | Sakura Isle and Castle Hill |

**A small frozen lake** in the White Hills. Biscuit slides on it when you brake or let go.

**Time and weather are the same all over the island.** A day is five minutes of daylight and two of night, with a clock round the small map.
Every seventh day it rains everywhere, and the wet roads mirror the towns. The White Hills are the one exception: it always snows there.

**Must have:**
- **Torii gates, and few of them.** A great red one standing in the water, in full view as you cross the big bridge. Other than that, one on each island,
  across a road. Riding between the posts of one is a collectible, kept in a book in the bag.
- **Mount Fuji,** far too big to see all at once. It fills the middle of the White Hills, with snow streaking down it and a band of cloud round its
  middle, so you only ever see part of it. A short road runs up to its foot through a torii.
- **Japanese roads:** traffic on the left, white lines, zebra crossings, utility poles, curved road mirrors, vending machines. Roads are wide enough to ride with room to spare.

**The Hanare Bridge,** from Hanarejima to the Tea Hills, fell thirty-one years ago. You can see its two ends and its legs in the water. It's mended in the second region.

**Also on the map:**
- **Buildings:** timber houses with tiled roofs, thatched farmhouses, white storehouses, Old Town's lantern-lit shop rows, a
  castle on Castle Hill, a five-storey pagoda, shrines, a hot-spring inn in the snow.
- **Countryside:** rice paddies, tea hills, bamboo groves, cedars, black pines, maples, cherry trees.
- **Small things:** stone lanterns, red post boxes, street stalls, carp streamers, wind chimes, cats on walls, ducks and a
  lost puppy instead of sheep.
- **Traffic:** tiny cars and trucks, buses, tractors and scooters, going round fixed routes. Honk and they pull over for you.

The layout stays as in `assets/plan.js`: a big bay in the middle, with everything joined in one loop by roads and bridges. The
Red Sands desert doesn't suit Japan, so that island becomes the Tea Hills. There are no cacti, mesas or pyramids.

## Story

The whole story is in `design/story.md`, and it's agreed. In one line: for forty years Genzo delivered everyone's words, and some of them he wrote himself. The last thing he sends is you.

**Opening.** It's your first morning on the island. A letter brought you here for the summer, signed "a friend of your
mother's". You ride past Genzo's shed by the post office on your kick scooter and stop to look at the vehicles: "I wish I
could buy one." Genzo calls you over. He ran the island's post for 40 years, and his knees quit. Deliver some letters, and
you can save up. He gives you a helmet that's older than you are, and a sealed blue letter with a smudged address. "Keep
this one in your bag. Deliver it last. You'll know where." Something in the shed is under a sheet, and it isn't for sale.

**Middle.** Each round of deliveries gets a part of the island talking again and clears the way to the next. The letters tell
three stories that cross: Ren and Aya's shy romance, Hiro and Mio's feud over bread and rice, and Genzo and Hinata underneath
it all. You can read any letter. Nobody ever knows, but now you know why Hiro is crying. You see the results on the road.

**First twist, about halfway, in Old Town.** Hiro says Mio wrote first, and Mio says Hiro did. Neither did. People here are too proud to write first, so for forty years Genzo
wrote first for them. When his knees went, the letters stopped, and the island went quiet without anyone working out why. Found out,
Genzo changes the subject as badly as he can: he pulls the sheet off Biscuit and gives her to you. He's kept her running for forty
years, and he won't say why.

**Second twist, in the White Hills.** The blue letter's address becomes readable bit by bit, until it points to the shrine at the foot of Mount Fuji. Its keeper, Hinata, is Genzo's
younger sister. They fell out forty years ago, over something stupid. She reads the letter and hands it to you: "I couldn't find the words, so I've sent your grandchild instead." You've
never met her, and the summer letter that brought you here was his too. You didn't stop at his shed by chance. You were the delivery.
Biscuit was hers.

**Finale.** Hinata says something rude about him and gets on the back of Biscuit. You ride the whole road down at dusk through everything you've changed, with lanterns coming on one by one,
people waving and the festival starting. At the post office the boxes are full, and every letter is for Genzo, in people's own bad handwriting. They always knew. In forty years he had never
had a letter of his own. Final line: "The island is talking again."

## Characters

Same people and same humour as Coast Post, now living in Japan. Pip and Biscuit keep their names.

- **Genzo** (was Marlo), retired postmaster and lighthouse keeper. Gruff, kind, bad jokes.
- **Ren** (was Wren), woodcutter in the cedars. Quiet. Few words.
- **Aya** (was Ada), duck farmer. Counts ducks out loud. Always loses count.
- **Mochi** (was Bun), a lost puppy. Only says "wan."
- **Hiro** (was Hugo), the baker. Dramatic about melon bread.
- **Mio** (was Mira), the rice miller at the watermill. Calm. Loves the wind.
- **Chiyo**, who runs the tea house at Chaya. Tiny and terrifying. Plays shogi by post with Kichi.
- **Fumi**, who runs the picking on the tea rows, with her sisters. Two leaves and a bud.
- **Nao**, who sells shaved ice at Shimizu Spring. Was going to be a pilot.
- **Priest Kichi**, of the shrine on Inari Hill. Has drawn "great misfortune" for forty years.
- **Sana**, who works at the shrine and does everything. Deadpan.
- **Sumi** (was Cinder), potter by the hot springs. Bakes sweet potatoes in her kiln.
- **Hinata** (was Sol), keeper of the shrine under Mount Fuji, Genzo's sister, and your grandmother. Proud, soft inside. Biscuit was hers.

Sample lines to set the voice:
- Genzo: "Biscuit pulls left. So did I, in my youth."
- Aya: "Forty-one, forty-two... Mochi? Where's Mochi?"
- Hiro: "Tofu! Gently! This tofu has dreams!"
- Sumi: "Best sweet potato on the island. Ride fast. It cools."

Dialogue rules: 2 lines at most per bubble, 3 bubbles at most per scene. Any key skips. Most talk happens as you ride past, in a
line you don't stop for. Only the big moments stop you.

## Core loop

Pick jobs at a post box until the satchel is full → plan a route from the addresses → ride it, taking the risks you like →
people thank you, and the place around them comes to life → replies and new jobs appear → back to a post box.

The game is about 8 rounds and 25 deliveries, and a round takes about 3 minutes. Nothing expires.

## Riding

- Momentum, real slides on sand, wet grass and ice, and small jumps off hills and jetties.
- Shortcuts: a gap in a hedge, a plank over a stream, the beach at low tide.
- Tyres leave tracks in snow that stay.

## Deliveries

- **Satchel.** One slot at first, five by the end, bought at Genzo's shed by the post office. Bulky parcels take two, and an empty bag takes anything, strapped on the rack.
- **A trail for everything you carry.** Each parcel has its own colour: darts along the road, a tag saying how far it is, and a dot on the
  small round map, so you can see which is nearest and which road to take. Addresses like "Rosa, red roof, past the well" are still in the
  bag, signposts still stand at junctions, and the big paper map still draws itself as you explore. The trails can be turned off in the bag.
- **Parcels pull against your route:**
  - Letter: always perfect.
  - Fragile (tofu, eggs, a tea set): each bump costs care.
  - Warm (sweet potatoes, noodle soup): slowly cools.
  - Cold (shaved ice): melts in the sun, lasts longer in shade and snow.
  - Bulky (rice sacks): slower while carried.
  - Puppy: Mochi follows you and sits down if you ride too fast.

Damaged parcels still count, and people react with a funny line, never anger.

**Stamps and coins.** Up to 3 stamps per delivery: delivered, care, and swift (a generous time, and missing it fails nothing).
Delivering two or more on one trip earns extra coins. Coins buy a bigger bag, a better engine, moped colours and helmet colours at Genzo's shed, with other
mopeds to come. Bells and a padded basket may come too.

**Collectibles.** The torii, one on each island, by riding between the posts. Lost letters hidden round the island. Stickers on your helmet: press a key at a photo spot and the picture you take goes on the helmet, which you can turn round to look at.

## End of the game

The play-again menu offers:
- **Camera:** Follows you (the main one) or Fixed.
- **Free ride,** if you finished with every collectible: F lets Biscuit go anywhere.

## Controls

- **Keyboard, following camera:** left and right steer, up goes, down brakes. Space honks. B opens the bag, M the map. G lets Biscuit drive itself, once you have her.
- **E and C:** in the ring of a post box or Genzo's shed, a prompt shows and E opens it. Nothing opens just because you rode in. At a camera, C takes a picture.
- **The map (M):** the wheel or + and − zoom, drag moves it, and K hides the key, where a click on a row hides that kind of mark. See design/map-trains-ferry.md.
- **Trains and the ferry:** on a platform, the map opens on the stations; pick one and your own train comes. On a ferry port's pier, E calls the ferry, round its loop of four ports, once Captain Nagi sails again. Space skips the ride on either.
- **Cargo:** parcels come in four sizes (small, long, very long and big). On the cargo card you drag a parcel where it goes, or click it and then a box; R or a right-click turns it. Too big for every box, it's tied on top, and you're slower. See design/parcels.md.
- **Keyboard, fixed camera:** push the way you want to go.
- **Phone:** a stick on the left that you push the way you want to go on screen, and a honk button on the right.
- **Auto:** the Auto button or G, on whatever you're riding. It follows the nearest trail at an easy pace, and any steering takes straight back over. Anything with four wheels turns at full lock, and backs up in three goes when it has to. On Biscuit, it's Biscuit that knows the way.
- Quick to get going, a soft drift on turns, a gentle bounce off obstacles. Never frustrating.

## Feel

Biscuit leans into turns and puffs exhaust. Grass flecks, dust and snow fly off the wheels. Falling leaves, petals and snow
depending on where you are, and rain everywhere on a rainy day. Chimneys smoke, boats rock, lanterns glow. Gentle screen shake on bumps only.

## Audio

All sound made with WebAudio, no audio files. Moped putt-putt that rises with speed, bell, stamps, coins. Calm music with a soft
Japanese colour (koto and flute), with its own instrument for each part of the island. It starts on the first click or key press.

## Tech

- Plain JavaScript in script tags. No build step, no libraries. It runs by opening `index.html`.
- Every word on screen lives in `content.js`. The map lives in `assets/plan.js`. Every model lives in `assets/manifest.js`.
- Rules stay separate from drawing, so a robot can play the game and check its balance.
- Progress saves to the browser's storage, and the game still runs if that fails.
- Works on desktop Chrome, Safari and Firefox, and on phones. Check speed on a real phone.
- Test silently: never play sound at the person testing.

## Build order

Keep the game playable after every step. Steps 1 to 3 are done, with the first region written up in `design/first-region.md` and the second in `design/the-hills.md`. The plan from here, version by version,
is in `design/roadmap.md`, and each finished version goes in `VERSIONS.md`.

1. The new engine under the existing map, with the following camera. Riding, traffic and honking as they are now.
2. Japan: seasons, buildings, torii, Mount Fuji, roads, plants.
3. One full region as the core: satchel, jobs, addresses, talk while riding, replies, and life coming back.
4. The rest: letters and stories, music, postcards, weather.
5. The full island, the finale, balance with the robot, and a play from start to finish.

## Done means

- v1 plays from start to finish, with no game or visual bugs, and no way to fail or get stuck.
- It takes a new player at least about 30 minutes. Longer is fine.
- Riding is fun with nothing to deliver.
- You can tell where you are on the island from one screenshot.
- The finale makes someone smile.
