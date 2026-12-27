# Letters from Hibari: the building prompts, part 1 of 3

Paste the steps into the chat one at a time, in order, and let each one finish before the next.

---

## Step 1: The main prompt

> # Letters from Hibari: a cozy delivery game in Japan
>
> The game is called **Letters from Hibari**. Use the name everywhere the game shows it, such as the page title and the title card. Work in a folder called `letters-from-hibari`.
>
> ## Your role
>
> You are a senior game designer and web developer. Build a complete, cozy delivery game for the browser. A first-time player finishes it in about 30 minutes. It must be fun to ride around with nothing to deliver.
>
> ## The pitch
>
> You are Pip, 16, who's just come off the morning train to a small island in Japan for the summer, where every valley keeps its own season. You start on your own kick scooter. The old postmaster's knees have quit, the post has been slow for years, and people have stopped writing. He gives you letters to deliver, so you can save up for something better from his shed: a slow red post scooter first, then bigger things. Halfway through, he gives you Biscuit, a little red moped that knows every road. Ride the island's roads, learn its shortcuts, and get everyone talking again, in time for the lantern festival.
>
> Tone: warm, gentle, a little funny. Think A Short Hike meets Kiki's Delivery Service. No enemies. No game over. No stress.
>
> **The world is in full colour from the first second.** There is no colourless world, no paint spreading across the land, and no fog hiding the map.
>
> **What your deliveries change is life.** Shops open. Lanterns and carp streamers go up. People come out and talk, and old friends share a bench again. You can see everything you've done just by riding back through a place.
>
> **What stops you is always something you can see, and something that could really happen,** and people clear it for you: a fallen cedar across the road, a bridge closed for repainting, a snowdrift that needs ploughing. Help the people nearby and the way opens. Each bridge has its own reason. Keep the list in `design/road-blocks.md`.
>
> ## Art direction
>
> - **Sprite stack voxels.** Everything is a chunky little model, drawn as a pile of flat slices at low resolution with crisp pixels. Real sun, soft corners and long shadows.
> - **Made entirely by code.** No image files. Models are built from simple shapes in `assets/manifest.js` and turned into voxels when the game loads, so any of them can be changed or swapped.
> - **The camera follows you and turns as you turn,** a little late and a little to one side, so the whole world swings round like a toy model. This is the main camera. A fixed north-up camera is offered in the end-game menu.
> - **Nothing hides the rider.** Anything standing between the camera and Biscuit turns see-through.
> - Small moped, big world. Biscuit is shorter than a house and must read clearly at any heading.
> - Interface: small cards with a dark outline, in a pixel font from Google Fonts that suits Japan (DotGothic16).
>
> ## The world: Japan, one small island chain
>
> Japanese in everything: buildings, roads, plants and street furniture.
>
> **The seasons, one for each part of the map:**
>
> - **Summer:** bright sun, a moving sea, white storehouses, citrus groves. The harbour, the market, and the isles in the bay.
> - **Autumn:** low gold light, red maples, falling leaves, piles to ride through. The falls valley, the rice plains and the farms.
> - **Winter:** always snowing, warm windows, tyre tracks that stay in the snow. The White Hills and Mount Fuji.
> - **Early summer:** hydrangeas, deep greens, paper lanterns over the street. Old Town (Lantern Row).
> - **Spring:** cherry blossom and drifting petals. Sakura Isle and Castle Hill.
>
> **A small frozen lake** in the White Hills. Biscuit slides on it when you brake or let go.
>
> **Time and weather are the same all over the island.** A day is five minutes of daylight and two of night, with a clock round the small map. Every seventh day it rains everywhere, and the wet roads mirror the towns. The White Hills are the one exception: it always snows there.
>
> **Must have:**
> - **Torii gates, and few of them.** A great red one standing in the water, in full view as you cross the big bridge. Other than that, one on each island, across a road. Riding between the posts of one is a collectible, kept in a book in the bag.
> - **Mount Fuji,** far too big to see all at once. It fills the middle of the White Hills, with snow streaking down it and a band of cloud round its middle, so you only ever see part of it. A short road runs up to its foot through a torii.
> - **Japanese roads:** traffic on the left, white lines, zebra crossings, utility poles, curved road mirrors, vending machines. Roads are wide enough to ride with room to spare.
>
> **The Hanare Bridge,** from Hanarejima to the Tea Hills, fell thirty-one years ago. You can see its two ends and its legs in the water. It's mended in the second region.
>
> **Also on the map:**
> - **Buildings:** timber houses with tiled roofs, thatched farmhouses, white storehouses, Old Town's lantern-lit shop rows, a castle on Castle Hill, a five-storey pagoda, shrines, a hot-spring inn in the snow.
> - **Countryside:** rice paddies, tea hills, bamboo groves, cedars, black pines, maples, cherry trees.
> - **Small things:** stone lanterns, red post boxes, street stalls, carp streamers, wind chimes, cats on walls, ducks, and a lost puppy.
> - **Traffic:** tiny cars and trucks, buses, tractors and scooters, going round fixed routes. Honk and they pull over for you.
>
> **The layout,** kept in `assets/plan.js`: a chain of islands round a big bay in the middle, all joined in one loop by roads and bridges. The farmlands, with the post office in Hibari, are at the bottom left. Inari Hill and the Tea Hills come next. Old Town, Minato and the harbour are on the right, the isles sit in the bay, and the White Hills with Mount Fuji are at the top right.
>
> ## Story
>
> Write the whole story into `design/story.md`. In one line: for forty years Genzo delivered everyone's words, and some of them he wrote himself. The last thing he sends is you.
>
> **Opening.** It's your first morning on the island. A letter brought you here for the summer, signed "a friend of your mother's". You ride past Genzo's shed by the post office on your kick scooter and stop to look at the vehicles: "I wish I could buy one." Genzo calls you over. He ran the island's post for 40 years, and his knees quit. Deliver some letters, and you can save up. He gives you a helmet that's older than you are, and a sealed blue letter with a smudged address. "Keep this one in your bag. Deliver it last. You'll know where." Something in the shed is under a sheet, and it isn't for sale.
>
> **Middle.** Each round of deliveries gets a part of the island talking again and clears the way to the next. The letters tell three stories that cross: Ren and Aya's shy romance, Hiro and Mio's feud over bread and rice, and Genzo and Hinata underneath it all. You can read any letter. Nobody ever knows, but now you know why Hiro is crying. You see the results on the road.
>
> **First twist, about halfway, in Old Town.** Hiro says Mio wrote first, and Mio says Hiro did. Neither did. People here are too proud to write first, so for forty years Genzo wrote first for them. When his knees went, the letters stopped, and the island went quiet without anyone working out why. Found out, Genzo changes the subject as badly as he can: he pulls the sheet off Biscuit and gives her to you. He's kept her running for forty years, and he won't say why.
>
> **Second twist, in the White Hills.** The blue letter's address becomes readable bit by bit, until it points to the shrine at the foot of Mount Fuji. Its keeper, Hinata, is Genzo's younger sister. They fell out forty years ago, over something stupid. She reads the letter and hands it to you: "I couldn't find the words, so I've sent your grandchild instead." You've never met her, and the summer letter that brought you here was his too. You didn't stop at his shed by chance. You were the delivery. Biscuit was hers.
>
> **Finale.** Hinata says something rude about him and gets on the back of Biscuit. You ride the whole road down at dusk through everything you've changed, with lanterns coming on one by one, people waving and the festival starting. At the post office the boxes are full, and every letter is for Genzo, in people's own bad handwriting. They always knew. In forty years he had never had a letter of his own. Final line: "The island is talking again."
>
> ## Characters
>
> Pip, and Biscuit the moped, as above.
>
> - **Genzo,** retired postmaster and lighthouse keeper. Gruff, kind, bad jokes.
> - **Ren,** woodcutter in the cedars. Quiet. Few words.
> - **Aya,** duck farmer. Counts ducks out loud. Always loses count.
> - **Mochi,** a lost puppy. Only says "wan."
> - **Hiro,** the baker. Dramatic about melon bread.
> - **Mio,** the rice miller at the watermill. Calm. Loves the wind.
> - **Chiyo,** who runs the tea house at Chaya. Tiny and terrifying. Plays shogi by post with Kichi.
> - **Fumi,** who runs the picking on the tea rows, with her sisters. Two leaves and a bud.
> - **Nao,** who sells shaved ice at Shimizu Spring. Was going to be a pilot.
> - **Priest Kichi,** of the shrine on Inari Hill. Has drawn "great misfortune" for forty years.
> - **Sana,** who works at the shrine and does everything. Deadpan.
> - **Sumi,** potter by the hot springs. Bakes sweet potatoes in her kiln.
> - **Hinata,** keeper of the shrine under Mount Fuji, Genzo's sister, and your grandmother. Proud, soft inside. Biscuit was hers.
>
> Sample lines to set the voice:
> - Genzo: "Biscuit pulls left. So did I, in my youth."
> - Aya: "Forty-one, forty-two... Mochi? Where's Mochi?"
> - Hiro: "Tofu! Gently! This tofu has dreams!"
> - Sumi: "Best sweet potato on the island. Ride fast. It cools."
>
> Dialogue rules: 2 lines at most per bubble, 3 bubbles at most per scene. Any key skips. Most talk happens as you ride past, in a line you don't stop for. Only the big moments stop you.
>
> ## Core loop
>
> Pick jobs at a post box until the satchel is full → plan a route from the addresses → ride it, taking the risks you like → people thank you, and the place around them comes to life → replies and new jobs appear → back to a post box.
>
> The game is about 8 rounds and 25 deliveries, and a round takes about 3 minutes. Nothing expires.
>
> ## Riding
>
> - Momentum, real slides on sand, wet grass and ice, and small jumps off hills and jetties.
> - Shortcuts: a gap in a hedge, a plank over a stream, the beach at low tide.
> - Tyres leave tracks in snow that stay.
>
> ## Deliveries
>
> - **Satchel.** One slot at first, five by the end, bought at Genzo's shed by the post office. Bulky parcels take two, and an empty bag takes anything, strapped on the rack.
> - **A trail for everything you carry.** Each parcel has its own colour: darts along the road, a tag saying how far it is, and a dot on the small round map, so you can see which is nearest and which road to take. Addresses like "Rosa, red roof, past the well" are still in the bag, signposts stand at junctions, and the big paper map draws itself as you explore. The trails can be turned off in the bag.
> - **Parcels pull against your route:**
>   - Letter: always perfect.
>   - Fragile (tofu, eggs, a tea set): each bump costs care.
>   - Warm (sweet potatoes, noodle soup): slowly cools.
>   - Cold (shaved ice): melts in the sun, lasts longer in shade and snow.
>   - Bulky (rice sacks): slower while carried.
>   - Puppy: Mochi follows you and sits down if you ride too fast.
>
> Damaged parcels still count, and people react with a funny line, never anger.
>
> **Stamps and coins.** Up to 3 stamps per delivery: delivered, care, and swift (a generous time, and missing it fails nothing). Delivering two or more on one trip earns extra coins. Coins buy a bigger bag, a better engine, moped colours and helmet colours at Genzo's shed, with other vehicles to come.
>
> **Collectibles.** The torii, one on each island, by riding between the posts. Lost letters hidden round the island. Stickers on your helmet: press a key at a photo spot and the picture you take goes on the helmet, which you can turn round to look at.
>
> ## End of the game
>
> The play-again menu offers:
> - **Camera:** Follows you (the main one) or Fixed.
> - **Free ride,** if you finished with every collectible: F lets Biscuit go anywhere.
>
> ## Controls
>
> - **Keyboard, following camera:** left and right steer, up goes, down brakes. Space honks. B opens the bag, M the map. G lets Biscuit drive herself, once you have her.
> - **Keyboard, fixed camera:** push the way you want to go.
> - **Phone:** a stick on the left that you push the way you want to go on screen, and a honk button on the right.
> - Quick to get going, a soft drift on turns, a gentle bounce off obstacles. Never frustrating.
>
> ## Feel
>
> Biscuit leans into turns and puffs exhaust. Grass flecks, dust and snow fly off the wheels. Falling leaves, petals and snow depending on where you are, and rain everywhere on a rainy day. Chimneys smoke, boats rock, lanterns glow. Gentle screen shake on bumps only.
>
> ## Audio
>
> All sound made with WebAudio, no audio files. Moped putt-putt that rises with speed, bell, stamps, coins. Calm music with a soft Japanese colour (koto and flute), with its own instrument for each part of the island. It starts on the first click or key press.
>
> ## Tech
>
> - Plain JavaScript in script tags. No build step, no libraries. It runs by opening `index.html`.
> - Every word on screen lives in `content.js`. The map lives in `assets/plan.js`. Every model lives in `assets/manifest.js`.
> - Rules stay separate from drawing, so a robot can play the game and check its balance.
> - Progress saves to the browser's storage, and the game still runs if that fails.
> - Works on desktop Chrome, Safari and Firefox, and on phones. Check speed on a real phone.
> - Test silently: never play sound at the person testing.
>
> ## Build order
>
> Keep the game playable after every step. Write each region up in its own design file, keep the plan version by version in `design/roadmap.md`, and list each finished version in `VERSIONS.md`, with a number and a short name, like "0.1v - First region". Save every version in git with a tag.
>
> 1. The engine under the map, with the following camera. Riding, traffic and honking.
> 2. Japan: seasons, buildings, torii, Mount Fuji, roads, plants.
> 3. One full region as the core: satchel, jobs, addresses, talk while riding, replies, and life coming back.
> 4. The rest: letters and stories, music, postcards, weather.
> 5. The full island, the finale, balance with the robot, and a play from start to finish.
>
> ## Done means
>
> - v1 plays from start to finish, with no game or visual bugs, and no way to fail or get stuck.
> - It takes a new player at least about 30 minutes. Longer is fine.
> - Riding is fun with nothing to deliver.
> - You can tell where you are on the island from one screenshot.
> - The finale makes someone smile.

---

## Step 2: The engine and the first region

> Build steps 1 to 3 of the build order, and save it as "0.1v - First region":
>
> - **The engine:** our own sprite stack engine, with every model made from simple shapes in code, turned into voxels and lit once, and the camera that follows you and turns with you.
> - **Japan,** with a season for each part of the island: wide roads with traffic on the left, Mount Fuji far too big to see all at once, a small frozen lake to slide on, and fourteen torii to collect, one on each island.
> - **The first region, the farmlands:** twelve deliveries, from post boxes and people, handed over without stopping. Letters you can read, and places that change as the jobs finish, up to the fallen cedars coming off the three bridges.
> - **Finding the way:** a coloured trail on the road for each parcel with its distance, a round minimap, the big paper map that draws itself, and signposts.
> - **Time and weather:** five minutes of daylight and two of night, a clock round the minimap, and rain all over the island every seventh day. The White Hills always snow.
>
> Write the region up in `design/first-region.md`.

## Step 3: Let Biscuit drive, and the story

> 1. **Auto:** an Auto button, or G. Biscuit follows the nearest trail at an easy pace, keeping left, slowing for bends and traffic, and beeping at anything slow. Any steering takes straight back over.
> 2. **Choosing where:** click an address or press its number to go there first, or press Go in the bag.
> 3. **It can't cost you anything:** nothing fragile breaks while it's driving, though it misses a few more swift stamps. Check that it can ride the whole first region on its own.
> 4. **Cars must see you:** cars on the wider roads slow down behind Biscuit instead of running into her, whether you're riding or Auto is.
> 5. **The story:** write the whole story into `design/story.md`, with its three twists, for me to agree before it goes into the game.
>
> Save it as "0.2v - Let Biscuit drive".

## Step 4: The hills

> The first new part of the map: the Tea Hills and Inari Hill, with about fourteen new deliveries.
>
> - **The Tea Hills:** real hills, with long rows of tea following them round. Chiyo's tea house at Chaya, Fumi and her sisters picking, and Nao's ice stall at Shimizu Spring, with a bridge across it that you can ride.
> - **Inari Hill:** a shrine on a stone terrace, with steps you can ride up, stone foxes, lanterns, a sacred cedar, Priest Kichi and Sana.
> - **The Hanare Bridge:** it fell thirty-one years ago. Ren mends it with the three cedars he cut down, and Aya counts the planks. It's a big shortcut between the hills.
> - **New parcels:** shaved ice that melts quickest in the sun, tea powder, a tea chest that rides on the rack, and a shogi board.
> - **The story moves on:** Chiyo and Kichi have played shogi by post for thirty-one years, and when they finally sit down their boards don't match. It's the first real clue to the twist. The blue letter's address gets clearer too.
> - **Smarter trails:** they never aim at the back of a building, or through a wall.
>
> Write it up in `design/the-hills.md`, and save it as "0.201v - The hills".

## Step 5: The garage

> Coins finally buy something, at Genzo's shed beside the post office.
>
> - **You start with room for one parcel.** Bigger bags are for sale, up to five, and the first costs about two deliveries. A trail shows you the way to the shed when you can pay.
> - **Extra coins for two or more on one trip,** so that a bigger bag pays for itself.
> - **Nobody gets stuck:** an empty bag takes anything, with what's too big strapped on the rack.
> - **The engine:** three levels, each quicker to pick up, and a quarter faster at the top. Biscuit's own easy pace stays the same.
> - **Paint:** six moped colours and six helmet colours. The shed's card sits to one side, so you can see them on Biscuit as you choose. The small map shows them too.
>
> Save it as "0.202v - The garage".

## Step 6: Old Town and the harbour

> The third region, and the first twist.
>
> - **Every blocked bridge gets its own story.** The Tea Hills road has the fallen cedar, the Inari bridge has Old Tetsu's tractor, and the Akabashi Bridge is closed for painting. Plan the ones still to come too.
> - **The city comes alive:** Akari's lanterns and Kuro's ink on Lantern Row, Goro's noodles, Madam Uo at the fish market, Old Tono at the castle gate, and Captain Nagi's ferry, which sails round the bay once it has passengers.
> - **A festival tower** goes up in Minato Square, a bit at a time, as the deliveries go in.
> - **The first twist:** a Festival Committee that doesn't exist, a Lord who's been away for some time, and a bottle of blue-black ink.
> - **Lost pages:** eight of Genzo's practice sheets, hidden round the island, which you can read again in the bag.
>
> Write it up in `design/old-town.md`, plan the rest of the map in `design/whole-island.md`, and save it as "0.203v - Old Town and the harbour".

## Step 7: The isles

> The fourth region.
>
> - **Three more bridges, three more stories:** a picnic that's been on the Sakura Isle bridge for three years, nets drying on the Kojima bridge, and a boat washed up on the Lighthouse bridge.
> - **Letters that are really theirs:** after the twist, you can tell. Kenta writes to Nami, and nobody helps.
> - **The lighthouse** gets oil and lantern five hundred, and after dark its beam turns right across the water.
> - **The way-finder** must never pick a pier that doesn't join the roads, or send you straight across the sea.
>
> Write it up in `design/the-isles.md`, and save it as "0.204v - The isles".

## Step 8: The White Hills

> The fifth region, and the second twist.
>
> - **Two more blocked bridges:** a snowdrift with a snowman on top, cleared by Yuki and her plough, and a great many cats at Tobishima, cleared with fish. Every blocked bridge now has its own story, listed in `design/road-blocks.md`.
> - **Ten new deliveries,** with a hot-spring inn, a man who's been fishing on a frozen lake for three years, a sweet potato that has to get to him hot, and a watchtower that's been sending reports nobody asked for.
> - **A letter from His Lordship.** You know who wrote it by now. You deliver it anyway.
> - **The blue letter is delivered at last.** You were the delivery.
> - The card that follows a big moment must measure its wait in game time, so it works when a robot plays fast.
>
> Write it up in `design/the-white-hills.md`, and save it as "0.205v - The White Hills".

## Step 9: The way home

> The finale, so the story runs from start to finish.
>
> - **Hinata gets on the back of Biscuit.** The sun goes down and waits, lanterns come on along the road just ahead of you, and everyone's out shouting as you go by.
> - **The post office.** Forty years, and they talk about a moped.
> - **The sack.** Every post box on the island is full, and every letter is for Genzo, in people's own terrible handwriting. They all knew. Each of them thinks they're the only one who does.
> - **The Lantern Festival,** by order of a Committee that nobody can find.
> - **A real ending,** with your score, and you can carry on riding afterwards. A good blue for Biscuit waits at the shed.
> - Nothing opened up by a delivery may start before its big scene has played.
>
> Write it up in `design/the-finale.md`, and save it as "0.206v - The way home".

## Step 10: Real road blocks

> Make every blocked road something that could really happen. Keep the list in `design/road-blocks.md`.
>
> - **Sakura Isle:** instead of the picnic, a locked garden gate, and Mr Sato has the key.
> - **The bridge to the White Hills:** instead of the snowman, a plain snowdrift with a buried barrier.
> - **The Tobishima bridge:** instead of the cats, a rockfall from the typhoon. The digger is on one side and its keys are on the other, so you take them the long way round. That's two more deliveries. The cats still get their fish.
> - **The Kojima bridge:** the fishermen's nets and crates stacked on it, because nobody comes over any more.
> - **The reasons are real too:** Tetsu's tractor broke down at harvest, the road crew ran out of red in the spring, Ebi's boat came with the typhoon, and the Hanare Bridge takes a week to rebuild.
> - **Traffic turns round at a closed road,** instead of queueing behind it for ever.
> - **Biscuit waits during a big moment,** even while the camera's away looking at something.
>
> Save it as "0.207v - Real road blocks".

## Step 11: Helmet stickers

> - **Twelve cameras on tripods,** at good views round the island. Stop by one and press C, or tap on a phone, and the game takes a real little picture of the place as it is just then: the time of day, the weather, whoever's about, and you, if you're in the way.
> - **Each picture goes on your helmet as a sticker,** in a set place. Open the helmet from the bag, or press H, and turn it round with the mouse or a finger. It's the same helmet you paint at the shed, so the stickers sit on your own colour.
> - **The old sticker.** The helmet comes with one on the back, too faded to make out, until you've been to the shrine under Fuji.
> - **Finishing with every collectible** includes the stickers.
>
> Write it up in `design/helmet-stickers.md`, and save it as "0.208v - Helmet stickers".

## Step 12: Smooth on phones

> The game is far too heavy for a phone. Make it fast without changing what you see:
>
> - **Far fewer drawings each frame:** draw most standing things as one ready-made picture for each angle, instead of a pile of up to a hundred thin slices every frame.
> - **No stops when you ride somewhere new:** build things a little at a time between frames, nearest and most needed first, instead of all in one go.
> - **Memory under control:** drop far-off buildings, and make them again when you come back.
> - **A phone adjusts itself:** it draws a few fewer pixels, leaves out the reflections on wet roads, and settles at a steady 60 or 30 frames a second. If it still can't keep up, it draws fewer pixels again.
> - **The speed in the bag:** the bag's test row shows the frames a second.
>
> Write down how it was checked in `design/testing.md`, and save it as "0.209v - Smooth on phones".

## Step 13: The music

> An orchestra, with Japanese instruments sprinkled over it, all original and made in code, with no recordings.
>
> - **Nineteen pieces:** three for each of the five regions, each with its own key, speed and lead instrument, and four for the big moments (the blue letter, the ride home, the sack and the festival).
> - **About twenty instruments,** from strings, horns, harp and piano to shakuhachi, shinobue, koto, shamisen and taiko.
> - **A theme for the blue letter:** six notes that don't quite finish. It's hidden in the region music, plays in full when Hinata reads the letter, carries the ride home, and finally lands at the end of the festival.
> - **The music follows the game:** a sleeping region sounds small, and fills out as your deliveries wake it up. Night and rain are softer, with no drums or horns. Going somewhere new fades one tune into the next.
> - **The island's own sounds:** rain, the sea, wind in the snow and water at the falls, as loud as they ought to be where you are. Now and then a small bird, crickets, gulls, a wind chime, and a temple bell at dusk.
> - **A button to try it all:** the bag's test row plays through every piece.
>
> Write it up in `design/music.md`, and save it as "0.210v - The music".
