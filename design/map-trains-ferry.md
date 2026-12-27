# The map, a new train line and the ferry

Asked for on 9 November 2026 (prompt 15). Train icons on the map, a smaller Pip, a check for memory leaks, a train line from Kagami Lake to Akagura joining the red line, ferry ports with quick travel round a loop (Minato Harbour, near Hibari, the right side of the Shimizu Spring island, near Miharashi, and back to Minato), a map key that can be hidden, zoom, and place names always on top. The user will also send a template for the cargo screen later.

The plan, as a picture: [map-trains-ferry-plan.png](map-trains-ferry-plan.png).

## The map

- **Zoom.** The mouse wheel zooms in and out where you point, up to four times as close. The + and − buttons and keys do the same, and the Whole map button goes back out. Drag the map to move it. A click without dragging does what it did before (on the station map, it picks a station).
- **A key.** A small box in the corner says what each mark means: places, post boxes, Genzo's shed, stations and trains, the ferry, torii, cameras and deliveries. Click a row to hide that kind of mark, and again to show it. The box itself folds away to a small "Key" button, and K does the same. What you hide is remembered.
- **Names on top.** Place names are drawn last, so nothing covers them.
- **Pip, smaller.** Pip's marker is about half the size it was, and so is the ring round it.
- **Trains.** Every station has a little train icon in its line's colour. Each train shows where it is, as a small train in its line's colour, moving along the line while the map is open.
- **The sea round the edge.** The map gets a narrow strip of open sea all round, since the ferry sails out there.

## Memory

A long play-through with the robot, with the picture drawn as it plays, while watching memory. Whatever keeps growing gets fixed, and the run is done again to show it's flat.

**What was found (0.235v):**
- **One real leak.** The painter keeps a picture of each thing at each angle on one of twelve big sheets, and wipes the oldest sheet when they're all full. Each thing also kept a note of where its pictures were. When a sheet was wiped, the notes pointing at it stayed, though they could never be used again. After one whole game there were 173,000 notes, and 171,000 of them were dead. They grew the longer you played and the more the camera turned. Now each sheet knows whose pictures are on it, and wiping it removes their notes (`forget` in `src/stack/painter.js`).
- **Checked after the fix:** in a second run, each sheet had been wiped about 48 times by 450 game seconds, with about 2,000 live notes and none dead.
- **What isn't a leak.** Picture memory goes up as you explore, then holds: the pictures of what's far away are thrown out once there's too much (`atlasLimit`), and land tiles not seen for a while are dropped. In the long test it peaked at about 1 GB of pictures, which is the cap working as set. The page's own memory stayed between about 200 and 350 MB. Sound notes disconnect when they end, and old tunes are let go after they fade. The number of things on the page stayed the same.

## The green Kagami Line

- **The route.** From the red line just west of Akagura, north past Akagura Farm, Inaho Plains and Mizuno, to Kagami Lake. About 215 units, all on the west side of the farmlands, between the main road and the river.
- **Stations.** Akagura is shared with the red line, the way the yellow line shares Inari-mae. Three new halts: Inaho, between Nishi Farm and Inaho Plains; Mizuno, by the mill; and Kagami Lake, at the end of the line, just below the lake road. Halts have one track and a platform beside it, like the yellow line's.
- **Trains.** One green train of its own, going up and down. Your own train goes anywhere on all three lines, as now.
- **Opens from the start.** The west has no road blocks, so neither does the line.
- **Crossings.** It crosses the roads and lanes square, with barriers, and keeps clear of houses, people, post boxes, cameras and torii. Nothing else on the map moves.
- **As built (0.236v):** 208 units, with four halts, not three: Akagura Farm got one of its own, since the user asked for a line "to Akagura Farm". It ends at the foot of the slope below Kagami Lake, as the lake is on a shelf 3.5 units higher. It joins the red line facing west, like a switchback, since there was no room for a junction by Akagura's station. The plains sheep pen moved just east of the line. The details are in [railway-network.md](railway-network.md).

## The ferry

- **Four ports, one loop:** Minato Harbour (the ferry pier, where Captain Nagi is), Hibari Port (a small pier on the farmlands' north coast, at the end of the lane from Hibari), Shimizu Port (on the Tea Hills' east coast, to the right of Shimizu Spring) and Miharashi Port (on the White Hills' east coast, below the watchtower). Then back to Minato.
- **The way round.** No water inside the map joins all four: Sakura Isle is joined to the city by land, and the land reaches the top and right edges of the map. So the ferry sails round the outside of the map between Shimizu, Miharashi and Minato, and through the middle between Minato, Hibari and Shimizu. On the map it's a dashed blue line, with an anchor at each port.
- **Riding it.** Ride into a port's ring and press E. The map opens on the ferry line, with the ports you can go to lit up and numbered. Pick one, and the ferry comes in to the pier, you ride aboard, it sails out, and after a short fade it comes in at your port and you ride off. Space or Skip takes you straight there, as on the train.
- **When it runs.** From job n2, when Captain Nagi sails again (the story's "the ferry sails"). Before that, the ports' signs say the ferry's resting. Miharashi Port opens with the White Hills (job y1), so the ferry never gets you round a road block.
- **Minato's ferry** still sails round the outer harbour when you're not on it, and it's out of sight while you are.
- **As built (0.237v):**
  - **The piers.** Hibari's is a short wooden pier at the end of the lane north of Hibari, out into the bay. Shimizu's is at the end of a new lane from the road below Shimizu Spring, out into the strait north of the Tobishima causeway. Miharashi's is at the end of a new lane from the watchtower, out from the White Hills' east coast. Minato uses its ferry pier. Each new port has a sign with a white anchor on a blue board, and Shimizu and Miharashi have a thatched shelter to wait in.
  - **The trip.** The ferry comes in from out at sea and ties up across the end of the pier, in about five seconds. You're carried on its foredeck. It swings round and sails out, the picture fades, and it comes in at your port. You're put on the pier facing the land, and the ferry swings round and sails away. Calling to standing on the far pier takes about 15 game seconds. Space, Enter or Skip goes straight to the far pier.
  - **Before job n2,** E on a pier says the ferry's resting. Shimizu opens with c2 and Miharashi with y1, though by n2 the Tea Hills are already open.
  - **On the map:** the dashed blue loop (once the ferry runs), an anchor at each port you've been near, grey until it opens, and a little ship where Minato's ferry is, and yours while it's out. On a pier, the map is the ferry's own: the loop drawn bold, the port you're at, and the others lit up and numbered.
  - **Something learned:** standing on a moving thing that's one big model, you can end up drawn behind it. The painter now draws whatever you're standing on before you (`hero.on`).
  - A count of every object on the map found nothing changed more than 16 units from the three new ports.

## The ferry sails (0.238v)

The user asked on 9 November 2026 (prompt 16) for the ferry to really sail between the ports, since the map is islands with water between them. They were right that water joins the islands, and the 0.237v notes were wrong to say the land reaches the map's top and right edges: a strip of open sea runs all the way round. A careful check found what really stands in the way:

- **Sakura Isle is joined to the city by land,** a strip about 25 units wide at y 176 to 200, so the bays north and south of it don't join.
- **Every way into the inner bays passes under a bridge** only 1.8 to 3 units high at its highest: the yellow line's bridges to Sakura, the Akabashi Bridge, the red line's sea bridge, the Tobishima causeway, the road from Old Town to the White Hills over the castle channel, the bridges by Inari-mae, and the road and rail bridges to the Tea Hills. The ferry is 3.6 units tall to the top of its funnel. Only the expressway (4.6) and the red line's two viaducts (4.4 and 6.2) are high enough. The picture is [ferry-options.png](ferry-options.png).

**Built:** the ferry's sea road, from Minato's berth out of the harbour, round the east of the islands past Miharashi's berth, and along the north into the strait to Shimizu's berth, 664 units, never closer than 2.2 units to land and mostly 6 to 12 units off the coast, so the coast is in view. It sails it forwards or back: in from out of sight, alongside the pier, you aboard, then quick out at sea (up to 42 units a second), easing off on the bends and slowing for the pier, and away again. A dead-end port, Minato or Shimizu, has the boat swing round at the pier. Minato to Miharashi is about 17 seconds aboard, Miharashi to Shimizu about 14, and Shimizu to Minato, the longest, about 27; Space skips. Pictures: [ferry-sailing.jpg](ferry-sailing.jpg).

**Then:** Hibari Port is in a bay ringed by low bridges, so a trip there still crossed with a fade. Two ways to sail there were offered (both in [ferry-options.png](ferry-options.png)):
- **A, through the islands:** raise two bridges into tall ship spans, the road from Old Town to the White Hills and the yellow line's bridge from Inari Hill to Sakura, and the ferry goes in by the castle channel and across the bay. Hibari Port stays.
- **B, round the islands:** move Hibari Port to the farmlands' south coast by Wara Hollow, on open sea. No bridge changes, and the sea road becomes a real loop round everything, but the port is about 85 units from Hibari.

The user chose A, with one of the two as a lift bridge (0.239v, below).

## The lift bridge (0.239v)

The user asked on 9 November 2026 (prompt 17) for option A: raise one bridge, and make another a lift bridge whose road rises to let the boat through and comes back down, all of it looking smooth. Pictures: [lift-bridge.jpg](lift-bridge.jpg).

- **The way, checked again.** By the castle channel, the ferry would also pass under the red line's viaduct by Castle-kita, 2.4 to 3.8 units high: a third bridge to change. Down the Tobishima strait from Shimizu Port there are only two low bridges, the causeway's road bridge and the yellow line's Inari–Sakura bridge, and the red line's Tobishima viaduct, at 4.4 units nearly high enough. So the sea road goes on from Shimizu's berth, down the strait, across the bay and into Hibari's, 886 units from Minato in all.
- **The lift bridge** is the causeway's road bridge, the first one out from the Tea Hills. Its middle 6.6 units are the span. It stands between two pairs of blue steel towers on concrete piers, about 5.5 units above the road, joined across the top, with a machine house on each pair and a red lamp on each tower. When it's up, the span is 3 units higher, and the ferry passes under with room to spare.
- **What happens.** When the ferry is within 70 units, a barrier comes down at each end, 6.4 units out from the span, with its lamps flashing in turn and the bell ringing. A barrier closes only the lane going in, the way it is at a level crossing on a wide road in Japan, so whoever's already past one drives off. Once nobody's between the barriers, the span rises (3.6 seconds), and the ferry passes under it; the ferry slows down and waits 14 units short if it isn't up yet. Once the ferry is 9 units past, the span comes down again, the barriers go up, and the traffic goes on. While the span is off the ground, its two ends are shut, so nobody can ride off into the gap.
- **Smooth.** While it's down, the span is just the bridge's deck, built with the rest of it, so it's the same road as either side: the same markings, snow and wet, with no seam. Only while it moves is it a model of its own, the same shape. It keeps the deck's own gentle arch, so the road doesn't bend where the span meets the fixed deck.
- **The raised bridge** is the yellow line's bridge from Inari Hill to Sakura Isle, now an arch 4.8 units high where the ferry passes, from 201, 143 to 238.1, 171.3, with a wide span in the middle and no piers where the boat goes. It comes down before Sakura's ring lane, as before. The red line's Tobishima viaduct rises from 4.4 to 4.8 in the middle, with its piers clear of the channel. Both are smooth curves; the steepest climbs are 1 in 5.9 and 1 in 7.2.
- **Aboard,** Shimizu to Hibari is about 17 seconds, Miharashi to Hibari 26, and Minato to Hibari 41, the longest trip, since it goes all the way round. Space skips. The sea road is one line from Minato to Hibari, so there's no fade anywhere now.

## Slow rides, new colours and softer lines (0.240v)

The user asked on 9 November 2026 (prompt 18) for the train and ferry rides to be "a chill travel with sightseeing", skippable for anyone in a rush; for the red loop line to be green like Tokyo's Yamanote line and the green line red; and for the lines on the map to be less loud, in full colour only on the quick-travel screens. Pictures: [sightseeing.jpg](sightseeing.jpg).

- **Slow rides.** With you aboard, your own train runs at about 12 units a second (it was 27), and the ferry cruises at 11 (it was 42). They still come quickly to fetch you, and go off quickly after. Hibari to Minato by train is now about 39 seconds aboard (was 17). By ferry, Shimizu to Hibari is about 27 seconds (was 17), Minato to Miharashi 41 (was 17), and Minato to Hibari, the long way round, 85 (was 41). Place names pop up as you pass, as they do on the road.
- **Looking around.** While you ride, left and right turn the view round you, so you can look out over the sea or the fields, and it stays that way till you get off.
- **Skipping.** Space, Enter or the Skip ride button still goes straight there. The note when you board says so: "Sit back and watch the island go by: left and right look around, and Space skips the ride."
- **New colours.** The loop line is Yamanote green (128, 194, 65), and its trains are silver with a green band, like the real thing. The Kagami Line is red (208, 58, 50), and its train is red with a cream band. Station name boards have the same stripes. In the code the two lines are now called `loop` and `kagami`, instead of `red` and `green`.
- **Softer lines.** On the paper map and the small map, the railway lines, station marks, trains and the ferry's way are drawn softer: less strong, a little towards the paper's colour, with a faint dark edge so a light line still shows on grass. On the station map and the ferry's map, where you pick where to go, they're bold and in full colour.

## In the code

- `src/ui.js`: the paper map's zoom and drag (`mapFrame`, `zoomMap`), the key (`mapKey`, `LAYERS`), names on top, train icons (`stationIcon`, `drawTrains`), the ferry on the map (`drawFerry`, `drawShips`) and the ferry's map (`ferryMap`, `drawPorts`). `src/minimap.js`: trains on the small map.
- `src/stack/painter.js`: the sheets forget their pictures when wiped (`forget`), and what you stand on is drawn before you (`hero.on`).
- `assets/plan.js`: the green line (`rails`, id `green`), the moved sheep pen, the ferry's `route`, and its `ports`, with the new piers and lanes last in `ways`.
- `src/world/ferry.js`: the ferry service: its sea road and runs (`call`, `update`). `assets/plan.js`: `ferry.sea`, `ferry.handBack` and the ports' berths.
- The lift bridge: `CP.Lift` in `src/world/ferry.js` (the towers, barriers, span model, and when it goes up), `lift` in `assets/plan.js` (where, how long, how high), `roads.lift` in `src/world/land.js` (which points of the road are the span), its deck in `concrete()` in `src/world/props.js`, the traffic waiting in `src/systems/traffic.js`, and `tuning.lift` in `content.js`. Raised railway bridges: `ships` on a viaduct in `assets/plan.js`, with the heights worked out in `src/world/land.js`. The painter's `off` and `over` are in `src/stack/painter.js`. `src/world/rail.js`: the green trains. `assets/japan.js`: `portSign`. `assets/icons.js`: `anchor`, `anchorNone` and `ship`.
- `content.js`: `ui.map` (the key's words), `ui.ferry`, `ui.rail.stations` (the green halts) and `tuning.ferry`.

## The order to build it

1. **0.235v - The map:** zoom, the key, names on top, a smaller Pip, and train icons. Plus any memory fix.
2. **0.236v - The Kagami Line:** the green line and its three halts.
3. **0.237v - The ferry:** the four ports, the loop, and riding it.

## Later

The user is designing a template for the cargo screen. When it comes, Claude fills in the rest of the details to match it.
