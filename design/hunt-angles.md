# The bug hunt, from every angle

10 November 2026. Started on version 0.253v - The bug hunt, and done again from the start on **version 0.254v - Stray lines**. Written by the angle-bugs agent, region by region, as each one was finished. Nothing in the game was changed.

## How this run was done

- The game with every job done (all 76), at desktop size (1290 by 1000), at `http://angles.localhost:5310/delivery-artist/index.html`.
- At every stop the camera went all the way round in eight steps of 45 degrees. At piers, bridges, stations, crossings and people's places it went in closer too.
- **How to see a bug again.** Start the picture saver from the game folder: `python3 tools/save-pictures.py .shots/angle-bugs 5333`. Open the game, and paste this into the browser console once: `CP.UI.closePanel(); (0, eval)(await (await fetch('tools/angle-sheet.js?' + Date.now())).text()); Angles.port = 5333; CP.Audio.setMuted(true);`. Then paste the line given with the bug. It saves a sheet of pictures into `.shots/angle-bugs/`. A yaw of 0 looks north, 1.57 looks west, -1.57 looks east and 3.14 looks south.
- Pictures are in `.shots/angle-bugs/`. Those from 0.254v start with `ha2-` (and `ha3-` for the last few). The 0.253v run's start with `ha-`.
- **One thing to know about the pictures.** Part-way through, the browser kept dropping the game's picture (see "Everywhere", 1). So the game was loaded with its drawing done by the computer's processor, not its graphics chip (the page was told `willReadFrequently` for every canvas, in the browser only). The pictures came out the same as before, side by side, but anything that depends on single pixels was checked again the normal way where it says so.

## Everywhere

1. **If the browser drops the game's picture, the world vanishes and doesn't come back**
   - Where: anywhere. Seen three times in this run, at the post office (106, 207), the duck pond (33, 201) and Kagami Lake (48, 24).
   - Seen: by day, from every angle, still or turning.
   - What's wrong: a browser can take away a page's drawing surfaces when the graphics chip is short of memory or restarts (the page gets a `contextlost` message, then `contextrestored`). When that happened, everything the game had already built came back blank: the land, the trees and most buildings were gone, and only the sea's flat blue was drawn, with a few props floating on it. Once the screen went fully black and stayed black. The game carried on underneath, but nothing brought the pictures back. Only reloading the page did.
   - How sure: it's real, but **I'm not sure a player would meet it.** Each time, six copies of the game were open in the same browser, and this run was jumping from place to place much faster than a player rides. With one copy open it may never happen. It's worth knowing because the game has no way back from it: it doesn't listen for the browser's message and build its pictures again.
   - How bad: **medium** (bad when it happens, but it may be rare)
   - See it again: there's no sure way. With several copies of the game open, run a long list of sheets one after another, for example `for (const s of CP.Props.places) await Angles.sheet('p-' + s.id + '.jpg', s.x, s.y);`, and watch for `CP.Stack.canvas.getContext('2d').isContextLost()` turning true.
   - Pictures: `.shots/angle-bugs/ha-afterloss-postoffice.jpg` (the post office, with the land gone), `ha-probe-lake.jpg` (black)

## The farmlands

Looked at, by day and by night, from eight sides: all 35 squares of the grid and the 12 named places, and close up the 5 road bridges, the Hibari pier, the lake dock, the 15 stops along the railway bridges, all 9 stations, all 13 level crossings, the west torii and 10 people's places. Then the camera was swung all the way round at the bridges, the pier, the dock, the stations and the six towns. Two new things. The rest sits right from every side: the pier and the dock meet the land, every bridge deck meets its road or its track at both ends, trains sit on their rails and stop at their platforms, and nothing jumps as the camera goes round.

1. **A strip of water shows across the road at both ends of the bridge over the top of the falls**
   - Where: the concrete road bridge over the stream just above the waterfall, (76.1, 32.5) to (84.3, 32.5).
   - Seen: by day, looking along the bridge towards either bank: at the east end with the yaw anywhere from -2.17 to -1.07 (looking east), clearest at -1.51; at the west end from 0.97 to 2.07 (looking west), clearest at 1.41. Still and while turning.
   - What's wrong: where the deck meets the road, a band of the stream's blue, about a third of a unit wide, is drawn right across the road, as if there were a slot of water between the bridge and the bank. The ground at the bridge's ends is almost exactly as high as the water (5.35 to 5.41 against 5.4), so the water seems to be drawn over the road there. It's the same at the spring's pond bridge in the Tea Hills (see there): these are the only two road bridges over fresh water above sea level, and every other bridge end on the map is clean.
   - How bad: **medium** (it's on a main road and wide enough to see as you ride east or west)
   - See it again: `Angles.day(); await Angles.turn('falls-bridge-east.jpg', 84.3, 32.5, -2.17, -1.07, { crop: .2, scale: 2 });` and for the west end `await Angles.turn('falls-bridge-west.jpg', 76.1, 32.8, .97, 2.07, { crop: .2, scale: 2 });`
   - Pictures: `.shots/angle-bugs/ha2-falls-bridge-east-sweep.jpg`, `ha2-falls-bridge-west-sweep.jpg` (six yaws each), `ha2-ends-road-1.jpg` (every road bridge end, close)

2. **One piece of the Isles Line's bridge is pale, with no sleepers on it**
   - Where: the yellow line's bridge over the bay north of Inari Hill, about a third of the way along from the west, (125.6, 131.4).
   - Seen: by day, from every side, still or turning.
   - What's wrong: the bridge's deck is brown with dark sleepers all the way along, but one stretch about a unit long is plain pale grey, as if a piece of another bridge had been dropped in. It's a one-off: the track's colour was sampled along all 12 railway bridges, and the five other odd-looking stretches all turned out fine when looked at close (`ha2-deck-*.jpg`). There's no crossing, path or plan item at the spot. The cause wasn't found.
   - How bad: **small**
   - See it again: `Angles.day(); await Angles.sheet('yellow-bridge-pale.jpg', 124.6, 131.4, { crop: .3, scale: 1.6 });`
   - Pictures: `.shots/angle-bugs/ha2-zz-F1-yellowbridge.jpg`, `ha2-zz-F1b-yellowbridge.jpg` (closer, four sides)

**Old ones, looked at again.** Fixed: the railway fence that ran down the cliff at Inari-mae station (113.8, 160.4). The fence now stops where the ground falls away, and from no side do posts or rails hang down the cliff, there or by the Akabashi Bridge. Still there, as the map agent says: the brown lines in Kagami Lake and the dark patches of bare forest floor. Still there too: the sheep walk out of their pens (in 60 seconds, the 21 sheep that start in a pen were outside it 490 times in 4,200 looks, 12%: 334 at the pen on the plains (56.5, 160.5), 128 at the south-east one (156, 254), 28 at (58, 226)).

Pictures: `.shots/angle-bugs/ha2-farm-c-*.jpg` (close, eight sides), `ha2-farm-w-*.jpg` (wide, eight sides), `ha2-farm-t-*.jpg` (the camera swinging round) and `ha2-farm-z-pier20.jpg` (the land end of the Hibari pier).


## Old Town, Minato and the harbour

Looked at, by day and by night, from eight sides: 28 squares of the grid and the 7 named places, and close up the expressway's east end, the four harbour piers (Minato's ferry pier, the marina's two and the Old Town ferry pier), the three stations, the six level crossings, the lantern torii, the ends of the railway viaducts, the Wajima lift bridge (down, and up with cars waiting) and eight people's places. The camera was swung all the way round at all of them and at the nine town quarters, by day and by night. One clear new thing. The buildings sit right from every side: no lines or seams that come and go, nothing drawn in front of what's nearer, no big wrong shapes, and nothing jumps as the camera turns. The piers meet the quay, trains and cars sit on their rails and roads, and the fishing boats by Minato's pier are drawn in the right order from every side (they look as if they sit on the pier from the west, but they're the nearer thing).

1. **The railway runs over open water on bare rails at the Minato quay**
   - Where: the Yamanote loop's viaduct over the harbour mouth, at its north end by the Minato quay, (318.1, 245.7) to (319.3, 243.2).
   - Seen: by day and by night, from every side, still or turning. Clearest looking south-west, west and south-east (yaw -2.36, -1.57, 0.79, 1.57).
   - What's wrong: the viaduct's grey deck stops about two units short of the quay. In between, the rails and sleepers carry on through the air, about one and a half units above the sea, with nothing under them. When a train comes, it hangs over the water on them. Checked in code too: it's the only place on the map where a road or a railway leaves the ground without a bridge under it, apart from a 0.6-unit stretch at the south end of the castle viaduct by the Castle-kita crossing (348.5, 103.5), which can't really be seen.
   - How bad: **medium** (plain once you look, and trains run over it all day)
   - See it again: `Angles.day(); await Angles.sheet('rail-gap-minato.jpg', 318.6, 244.8, { crop: .25, scale: 2 });`
   - Pictures: `.shots/angle-bugs/ha2-rail-gap-minato-quay.jpg`, `ha2-train-minato-quay-gap.jpg` (with a train on it), `ha2-town-c-rb5-loop-3.jpg`, `ha2-town-t-rb5-loop-3.jpg` (turning)

2. **A sandy ring round the end of the road by the warehouse** (not sure it's a bug)
   - Where: the dead end where the road loops round, by Ume's warehouse, (361, 280).
   - Seen: by day, from every side.
   - What's wrong: a soft tan ring lies on the paving all round the loop of tarmac, like a sandy verge. Nowhere else in the city has one. It may be meant, but it looks like a leftover.
   - How bad: **small**
   - See it again: `Angles.day(); await Angles.sheet('warehouse-ring.jpg', 362, 278.4, { crop: .5, scale: 1 });`
   - Pictures: `.shots/angle-bugs/ha2-town-c-who-ume.jpg`, `ha2-zz-T2-warehouse-ring.jpg`

Looked at and left out: the long thin striped line across the fish market (403, 223) is a lantern rope; the dark lines across the palace square are the shadows of its lantern ropes.

Pictures: `.shots/angle-bugs/ha2-town-c-*.jpg` (close), `ha2-town-w-*.jpg` (wide), `ha2-town-t-*.jpg` (turning), `ha2-town-z-*.jpg` (the piers' land ends), `ha2-town-n-*.jpg` and `ha2-town-nt-*.jpg` (night).

## The isles in the middle

Looked at, by day and by night, from eight sides: 11 squares of the grid and the 7 named places, and close up every road bridge on the isles (the Hanare bridge, the expressway, the Akabashi, Sakura and Kojima bridges and the Wajima lift bridge), the Sakura and Lighthouse ferry piers, the railway bridges of the yellow line, the Lighthouse line and the loop, the three stations, the two level crossings, all eight torii and seven people's places. The camera was swung round at all of them. Nothing new. Every bridge deck meets its road or its track at both ends, the piers meet the land, the lift bridge's towers and raised span draw right with the ferry under them, and the ferry passes under the expressway and the railway bridges in the right order from every side. The only thing at the isles is the Lighthouse port's share of the sailing-boat fault (see the White Hills, 1).

Pictures: `.shots/angle-bugs/ha2-isles-c-*.jpg`, `ha2-isles-w-*.jpg`, `ha2-isles-t-*.jpg`, `ha2-isles-z-*.jpg`, `ha2-isles-n-*.jpg`, `ha2-ferry-under-*.jpg`, `ha2-lift-up-wajima.jpg`.

## The Tea Hills

Looked at, by day and by night, from eight sides: 5 squares of the grid and 4 named places, and close up the Tobishima lift bridge (down and up), the north end of the Hanare bridge, the Shimizu pier, the loop's bridges, both stations, the level crossing, the tea torii and four people's places, with the camera swung round at each. One new thing, the same fault as the falls bridge in the farmlands.

1. **A thin strip of water shows across the lane at both ends of the bridge over the spring's pond**
   - Where: the lane bridge over the pond by the spring, (241, 37.3) to (258.3, 39).
   - Seen: by day, looking along the bridge towards either bank: the east end with the yaw from -2.17 to -1.07, clearest at -1.62 and -1.51; the west end from 0.97 to 2.07, clearest at 1.41 and 1.52. Still and while turning.
   - What's wrong: a band of the pond's blue lies across the lane where the deck meets each bank. Thinner than at the falls bridge. The ground at the ends is again almost exactly at the water's height (1.98 to 2.22 against 2.0).
   - How bad: **small**
   - See it again: `Angles.day(); await Angles.turn('pond-bridge-east.jpg', 258.3, 39, -2.17, -1.07, { crop: .2, scale: 2 });`
   - Pictures: `.shots/angle-bugs/ha2-pond-bridge-east-sweep.jpg`, `ha2-pond-bridge-west-sweep.jpg`, `ha2-zz-pond-bridge-east.jpg`

Pictures: `.shots/angle-bugs/ha2-tea-c-*.jpg`, `ha2-tea-w-*.jpg`, `ha2-tea-t-*.jpg`, `ha2-tea-z-pier21.jpg`, `ha2-tea-n-*.jpg`, `ha2-lift-up-tobishima.jpg`.

## The White Hills and Fuji

Looked at, by day and by night, from eight sides: 9 squares of the grid and the 7 named places, and close up the bridge to the White Hills, the Miharashi and Fuji-minami piers, the loop's viaducts over the snow, Fuji station, three torii and four people's places, with the camera swung round at each. One new thing. The rest sits right: the piers meet the land, the viaducts meet their track, and trains on the viaducts over the roads at (340.7, 70.8) and (298.2, 64.5) draw right over the cars below.

1. **A sailing boat sails straight through the ferry while it waits at the Fuji-minami pier**
   - Where: the Fuji-minami ferry pier, the berth at (330, 97.7) and the pier's end at (330, 95.6). Also, more lightly, the Lighthouse pier on the isles (276.7, 105.5).
   - Seen: by day and by night, from every side, whenever the boat comes round. Clearest from the south and the south-west (yaw -3.14, -2.36) and from the north-west and west (0.79, 1.57).
   - What's wrong: one of the harbour's sailing boats goes round a loop that passes 0.8 units from the ferry's berth (`PLAN.sails`, the fifth loop: (324, 97), (340, 99), (326, 109), (312, 101)). When the ferry is in, the boat's hull goes through the ferry's and its sail rises up through the deck beside the rider. It also clips the end of the pier. The boat is that close to the berth for about 8 seconds of its 103-second lap. At the Lighthouse pier, another loop passes 1.8 units from the berth, and the boat brushes the ferry's outer side (about 3% of its lap).
   - How bad: **medium** (it's where the player stands to wait for the ferry)
   - See it again: ride to the Fuji-minami pier, call the ferry, and wait for the sailing boat to come round. Or, for a still picture with the ferry in, `Angles.day(); await Angles.sheet('sail-fujiminami.jpg', 330, 97.7, { crop: .4, scale: 1 });` once the boat is near.
   - Pictures: `.shots/angle-bugs/ha2-sail-through-ferry-fujiminami.jpg` (boat put at its nearest point), `ha2-ferry-land-fujiminami.jpg` (caught by chance during a ride), `ha2-sail-through-ferry-lighthouse.jpg`, `ha2-ends-road-2.jpg` (the boat through the pier's end)

Already known, seen again: the snow heaps on the bridge, the tripod at the Fuji torii, and the big pale squares on the snow round Fuji station. Those squares carry on all along the viaduct's curve, as far as (345, 87) (`ha2-zz-W1-viaduct-snow.jpg`, `ha2-white-w-g340-60.jpg`): the same fault, a longer stretch. The flat grey slab at (340, 20) is the mountains' rock face, flat-shaded: style, not a bug.

Pictures: `.shots/angle-bugs/ha2-white-c-*.jpg`, `ha2-white-w-*.jpg`, `ha2-white-t-*.jpg`, `ha2-white-z-*.jpg`, `ha2-white-n-*.jpg`.

## At night

Eight-angle sheets at night of 113 stops (every town, station, bridge, pier, crossing and torii), and the camera swung round at night at nine places in Old Town and at Frostholm. Nothing wrong. Windows, platform and crossing lamps, road lamps, lantern ropes and the festival tower are lit; each glow sits under its lamp from every side, no light shows through a wall, and nothing moves while the camera turns. The harbour is dimmer than the rest of the city, but its lamps glow.

Pictures: `.shots/angle-bugs/ha2-*-n-*.jpg` and `ha2-*-nt-*.jpg`.

## While the camera turns

The old bug where buildings and trees shift as the camera turns is still there, in a weak form. The picture the game draws while turning was compared with the exact picture at the same angle. In the city blocks it's nearly exact (the market, the harbour and the east and west sides: 0.1% of the picture off at most 0.6%). In the villages, with trees and sloped roofs, it's more: Millford 5.8% on average (8.1% at worst), Larkfield 4.9% (8.2%), the festival 2.9% (6%), Frostholm 2.6% (5.1%), Pinewatch 2%, Akabashi 1.6%, the post office 1.5%, Inari hall 1.5%, Old Town station 1.4%, the main square and the Row 1.2%, the tea village 0.5%. What moves is a pixel's shift in roof stripes, leaves and banners, and it's worse at a slow turn than a fast one. A player sees a faint shimmer on roofs while the camera swings, nothing more. **Small.** Picture: `.shots/angle-bugs/ha2-turn-diff-larkfield.png` (red is what's off).

Nothing was seen to jump or slide: not cars, trains, the ferry, people, lamps or shadows. Trains stayed on their rails and cars on their roads in every frame of every turn sheet.

**Streaks over the sea: none.** 500 pictures (every wide stop, looking north, east, south and west) were scanned in code for thin land-coloured lines over the water. Of 354 such pixels in all, 284 were the known brown lines in Kagami Lake and the rest were props. The 0.254v fix holds.

## What was checked

- With every job done (76), on 0.254v, by day: 162 close stops and 125 wide stops (the whole land on a grid about 40 units apart, and every named place), each from 8 sides. The close stops were every road bridge's ends and middle, every pier (10) and the lake dock, every railway bridge (ends and middles), all 18 stations, all 22 level crossings, all 14 torii, both lift bridges and 33 people's places.
- Every road bridge and pier end (27 bridges, both ends) and every railway bridge end (12, both ends), close up, looking along the deck to the bank and back.
- 113 turn sheets by day (48 frames all the way round, drawn as the game draws them while you play), and 10 at night.
- 113 night sheets from 8 sides.
- Moving things: the ferry on all eight crossings, berthed at all 8 ports with the rider on board, getting off, and passing under the expressway, both lift bridges (up) and three railway bridges; trains under the expressway, on the viaducts over two roads, at the castle viaduct's end and at the Minato gap; both lift bridges up with cars waiting.
- In code: every point of every road and railway against the ground and the bridges; the colour of the track along all 12 railway bridges; how close each sailing boat's loop comes to the ferry's berths and sea roads; the sheep in their pens for 60 seconds; the turning picture against the exact one at 16 places; streaks over the sea in 500 pictures.

## What couldn't be checked

- One night sheet in the farmlands (the west farm) was taken but not looked at.
- Dusk, dawn and rain.
- The game as played while riding with the camera following (the turns here are the camera swung on the spot).
- The old list's things in the wrong place (poles, post boxes, the cherry tree in Sakura's lane, the fish rack, the fortune-slip rack, the lamp and wires by two torii): left to the map agent's run, not looked at again here.
- Why the piece of the Isles Line's bridge is pale.

## The short list of the worst

**In short: 5 new bugs, 3 medium and 2 small** (one of the medium ones is in two places), plus two old ones still there.

1. **The railway runs over open water on bare rails** at the Minato quay (318.6, 244.8), with trains hanging over the sea on it. Medium.
2. **A sailing boat sails through the waiting ferry** at the Fuji-minami pier (330, 97.7), and brushes it at the Lighthouse pier (276.7, 105.5). Medium.
3. **A strip of water across the road at both ends of the falls-top bridge** (76 to 84, 32.5). Medium. The same fault, thinner, at the spring's pond bridge in the Tea Hills (241 to 258, 38), small.
4. **One pale piece of the Isles Line's bridge** (125.6, 131.4). Small.
5. **A sandy ring round the road's dead end by the warehouse** (361, 280). Small, and maybe meant.

Old ones still there: the sheep walk out of their pens (12% of the time), and roofs and trees shimmer slightly while the camera turns (up to 8% of the picture off by a pixel in the villages).
