# Bug hunt on the final map: things in the wrong place

10 November 2026. Started on version 0.253v - The bug hunt (stopped part-way to save usage), and carried on, from the start again, on **version 0.254v - Stray lines**. Checked with every job done (all 76), in the browser pane at desktop size (1290 by 1000), on the address `mapbugs.localhost`. Nothing in the game was changed.

**In short: 14 new bugs on 0.254v, none bad, 4 medium and 10 small.** Two small ones from before are still there, and five of the seven from the 0.253v scan are fixed. The four medium ones: thin blue lines along cliff tops when the camera is square to the map (everywhere), festival-goers standing in the road with the traffic driving through them (Old Town), a heap of snow in the lane at the end of the bridge to the White Hills, and Haru and Tetsu standing inside a cottage roof (Larkfield). The short list of the worst, what was checked and what couldn't be are at the end.

This run looks for what a still picture shows: things inside each other, things in the sea or hanging over it, things floating or sunk, people in walls, on roads, on the rails or in the water, and anything cut off or unfinished. By day from two sides (north up and south up), and at night at every lit place. The every-angle check is another agent's job (`design/hunt-angles.md`).

**How to see a bug again.** Open the game, close the title card, and paste the line given with the bug into the browser console. Each line puts the camera on the spot: `CP.world.look(x * 16, y * 16, yaw)`. A yaw of `0` looks north (north is up), `Math.PI` looks south, `-Math.PI / 2` looks east and `Math.PI / 2` looks west. If the page is hidden, draw it with `for (let i = 0; i < 30; i++) CP.step(1 / 30); CP.Stack.sync = true; CP.draw(); CP.Stack.sync = false;`. `CP.world.look(null)` gives the camera back. For the day, `CP.Post.state.clock = 100`. For the night, `CP.Sky.toNight()`. Pictures are in `.shots/hunt-map/`, drawn three or four times the game's size.

**Checked afterwards (not by the agent): the blue lines are not from the 0.254v fix.** The same count was made with the fix and with it taken out again, over the same frames. At the Inari camera, north up, 40 frames: 581 slit pixels with the fix and 581 without. On the tall north cliff, north up, 20 frames: 487 with and 524 without. So the blue lines are an older bug, and wherever this file says they look like "the other side of the fix", that guess was wrong. The fix did what it was for: the streaks went from 5,691 pixels to 16 at the red torii (looking east), and from 3,889 to none at the north cliff (looking south). With the usual camera there are none either way. A lead for whoever fixes it, not confirmed: where a cliff's top edge falls on the line between two land tiles, the cliff face may be drawn only from the near tile's two-pixel overlap strip, which is 1.5 screen pixels for every 2-pixel level, while the flat tile behind has no lower levels to fill the half-pixel gaps (`buildTile` and the tile loop in `src/stack/painter.js`).

## Found first, by scanning the map in code

Before looking round by eye, every solid shape in the world (112,000 of them), every tree, rock and pole (10,100), every person and animal (487) and every hand-placed thing in the map plan (511) was held up in code against the roads, the railway and the sea, and the cars were watched for 80 seconds. Whatever came out was then looked at by eye, from two or four sides. The full write-up of each is under its region below.

**The seven from the 0.253v scan, checked again on 0.254v:**

1. **Hay bales on the railway** (farmlands): **fixed.** The four bales are now at (46.8, 145.2), (59.6, 246), (63.2, 247) and (44, 261.6), on grass, clear of the rails, the fences and Akagura station's path. Nothing solid stands over the rails anywhere now, apart from the buffers at the ends of two lines, which belong there.
2. **A signpost on the snow road** (White Hills): **fixed.** It's at (351.4, 56.8) now, on the snow beside the junction.
3. **A signpost in the sea** (isles): **fixed.** It's at (199, 112) now, on the grass by Hanarejima's post box.
4. **The camera tripod at the Fuji torii stands on the road** (White Hills, small): **still there**, at (387.4, 48.6). Already on record.
5. **A signpost inside a level crossing** (isles): **fixed.** It's at (182.8, 136) now, on the verge.
6. **A festival banner stands in the water at the foot of the cliff** (isles, small): **still there**, on Kojima at (254, 267.6). Already on record.
7. **Thin green lines over the water** (everywhere): **fixed over the water, but the same thing now shows the other way round.** There are no green lines over the sea any more. In their place, thin bright-blue lines show on the land, along the tops of cliffs, when the camera is square to the map. See "Everywhere", 1.

Picture of the seven that moved, each from the north and the south: `.shots/hunt-map/v254-moved.png`

**New from the scan on 0.254v** (worst first):

8. **A heap of snow fills one lane at the end of the bridge to the White Hills** (White Hills, medium): at (358.6, 83.8). You ride straight through it. A second heap sits on the end of the bridge's railing at (370.6, 91.4), half over the water.
9. **Haru and Tetsu stand inside the roof of the cottage behind them** (farmlands, medium): on their bench in Larkfield, at (133, 197.9).
10. **The camera tripod at the mill stands in the middle of the lane** (farmlands, small): at (48, 92.6). The same thing as the one at the Fuji torii.
11. **Bamboo grows up through the roof of a shelter** (Tea Hills, small): at (271.4, 28.5).
12. **A festival banner stands inside a maple tree** (farmlands, small): on the plains, at (66, 149).
13. **Flowers grow in the water of the fountain** (Old Town, small): in the main square, at (373, 161).
14. **A power pole comes up through a roof** (Old Town, small): at (301.9, 162.4).
15. **Fire stairs on the side of two buildings hang over the street's lane** (Old Town, small): at (440.8, 156) and (393, 154.4).
16. **The pile of letters by Pinewatch's post box lies on the road** (White Hills, small): at (403.9, 47). Trucks drive over it.

**Looked at and left out** (not clearly wrong): the pavilion on Hanarejima (186.5, 106.5), whose west end reaches past the cliff over the water, on stone feet; the camera at the Akabashi crossing (193.4, 241), whose ring spills onto the road; the round light tower by Minato station (318, 232.4), which stands on the edge of the station's paved way; power poles that stand hidden inside four other buildings in Old Town; cherry trees at the foot of the castle wall; tea pickers standing among the tea bushes.

**What the scan cleared.** No tree, rock or bush stands on a road, on the rails or in the sea (rocks at the foot of cliffs aside). No car left the road for more than a moment in 80 seconds on any of the 22 routes: the trucks that used to drive beside the road from the harbour to Wara Hollow keep to it now. The ferry's routes and the sailing boats' routes stay in the water, and pass under bridges only at the two lift bridges and the high expressway bridge. Nothing stands in the water that shouldn't, apart from the Kojima banner.

## Everywhere

1. **Thin bright-blue lines along the tops of cliffs when the camera is square to the map**
   - Where: all over the map, wherever the ground drops away: along the top edge of sea cliffs, on the step between the upper and lower farmlands, and now and then on flat grass near a cliff. Seen at: the step south of Kagami Lake (62 to 77, 39), the farmlands' south cliff (54, 289), (60, 290) and (97, 291), the rock wall beside the falls (85.6, 50), the grass by the Inari camera (176, 164.6), Hanarejima's south cliff (196, 115), the north end of the Hanare bridge (197.5, 80), the Lighthouse isle's south cliff (234 to 242, 128 to 131), the palace hill's north cliff (415 to 418, 84) and the lawn of the festival square (376.4, 190.8). A count over the whole map, from one set of camera spots, found about twenty. Another set of spots finds others.
   - Seen: by day, with the camera looking straight north or straight south, and up to about 6 degrees either side, where the lines break into dashes. Looking straight east or west they show too, as lines down the picture, at (296, 40) and (465, 100) for two. Not at angles in between. They come and go as the camera slides: at the Inari camera a line was there in 8 frames out of 10 looking straight north, 6 out of 10 at 2 degrees off, 4 out of 10 at 6 degrees off, and never beyond that.
   - What's wrong: a level line one pixel thick (three on the screen), 1 to 4 units long, in the sea's own blue, is drawn across the grass or the rock, as if the land had a slit in it and the sea showed through. It's the colour the picture is filled with before anything is drawn, so it really is a slit: one row of the land's picture comes out empty. It looks like the other side of what 0.254v fixed. Before, the edge of a tile picked up a line from the next picture on its sheet, which put green streaks over the water. Now it picks up the clear line that was put between the pictures, which leaves a see-through streak in the land.
   - Who sees it: with the camera that follows you, hardly anyone: it sits half a radian to one side of the way you're going, so it's only square to the map for a moment in a turn. With the "Fixed" camera, where north stays up, it's always square. That camera opens when the game is finished. Riding east past the Inari camera with it, the line was there in 39 frames out of 40, on the grass right beside Biscuit. At two other spots, riding the same way, it didn't show at all: it depends on exactly how far north or south you are, so the lines come and go along every cliff top as you ride.
   - How bad: **medium** (small with the camera that follows, plain to see with the fixed one)
   - See it again, as a player would: `CP.Terrain.flying = true; CP.world.look(null); CP.world.setCamera(1); CP.world.teleport(174.6 * 16, 165.4 * 16);` then ride east or west. The line is on the grass just to the right of Biscuit, between him and the camera tripod. `CP.world.setCamera(0)` gives the usual camera back.
   - See it again, in a still picture: `CP.world.look(247 * 16, 126.4 * 16, 0)` (the Lighthouse isle's south cliff: two lines) and `CP.world.look(176.6 * 16, 165.4 * 16, 0)` (the Inari camera). These are for a window of 1290 by 1000. At another size, slide the spot a tenth of a unit north or south at a time until they show.
   - Pictures: `.shots/hunt-map/blue-line-fixed-camera-inari.png` (the game as played with the fixed camera: the line is just right of Biscuit, and there's another at the foot of the cliff) and `blue-lines-on-cliff-tops.png` (eight of them, close up)

2. **A band of blue lines part-way up the tall north cliff**
   - Where: the tall cliff along the north coast of the farmlands, above the lake and the cabin. Clearest at (104 to 110, 8), and again at about (63 to 82, 8) and (126 to 130, 8).
   - Seen: by day, looking south, and at every angle tried up to 35 degrees either side of south, in every frame. So this one doesn't come and go like the lines above.
   - What's wrong: several thin, level, blue lines, 4 to 8 units long, one above the other, are drawn across the brown rock about half-way up the cliff. Turned, they become a slanting band of blue dots. The cliff here is 10 units high, the highest drop on the map, and it looks as if some of its layers are missing. A player will hardly ever see it: the cliff faces the open sea, and you'd have to look south from the cliff-top road by the cabin.
   - How bad: **small**
   - See it again: `CP.world.look(112 * 16, 9 * 16, Math.PI)`
   - Picture: `.shots/hunt-map/blue-lines-on-north-cliff.png` (the same spot at eight angles)

## The farmlands

Looked at: all 32 squares of the grid from the north and the south, and close up, from both sides, at the 8 stations, the 4 towns, the post office, the mill, the cabin, the lake dock, the duck pond, the barn, the west gate and every place where something appears after a job. Apart from what's below, it's clean: the stations, the level crossings, the bridges and the houses all sit right, and the hay bales are off the railway.

1. **Haru and Tetsu stand inside the roof of the cottage behind them**
   - Where: Larkfield, at the bench behind the cottage with the yellow roof, (133, 197.9). Haru is at (133.8, 197.9) and Tetsu at (132.2, 197.9).
   - Seen: by day, looking west or south-east. From the south the roof hides them altogether, and from the north the maples do.
   - What's wrong: the bench they sit on after job b5 is tucked right under the cottage's north eave, and the eave is lower than they are. So they come up through the edge of the thatch: from the side you see a head and shoulders sticking out of the roof. From most sides you can't see them at all, which is a second problem if you're looking for them.
   - How bad: **medium**
   - See it again: `CP.world.look(133 * 16, 197.9 * 16, Math.PI / 2)` and `CP.world.look(133 * 16, 197.9 * 16, Math.PI * .75)`
   - Picture: `.shots/hunt-map/people-in-roof-larkfield.png`

2. **The camera tripod at the mill stands in the middle of the lane**
   - Where: Millford, the camera spot by the watermill, (48, 92.6).
   - Seen: by day, from the north and the south.
   - What's wrong: the tripod and its ring are on the dirt lane that runs from Millford to the mill, about in the middle of it, so you ride through the tripod. The carp streamers' pole stands on the ring's edge too, and the carp hang across it. The camera at the falls (100, 62) shows how it should be: on the grass beside the way. It's the same slip as the tripod at the Fuji torii, which is already on record.
   - How bad: **small**
   - See it again: `CP.world.look(48 * 16, 92.6 * 16, 0)`
   - Picture: `.shots/hunt-map/camera-on-lane-mill.png`

3. **A festival banner stands inside a maple tree**
   - Where: the plains, at the north edge of the scarecrow's wheat field, (66, 149).
   - Seen: by day, clearest looking south.
   - What's wrong: the gold banner that goes up after job c4 was put where a maple already grows. Its pole comes up through the middle of the tree and the cloth pokes out of the leaves.
   - How bad: **small**
   - See it again: `CP.world.look(66 * 16, 149.1 * 16, Math.PI)`
   - Picture: `.shots/hunt-map/banner-in-maple.png`

4. **A round flower bed has the railway running through the middle of it**
   - Where: south of Inari-mae station, on the red loop line, (114, 180).
   - Seen: by day, from the north and the south.
   - What's wrong: the cherry tree that used to stand on the track here was taken out (0.216v), but its round bed of earth and flowers stayed. The track and both its fences cut straight across the bed, with flowers right up to the sleepers on either side. It looks like the railway was laid over somebody's garden.
   - How bad: **small**
   - See it again: `CP.world.look(114 * 16, 180 * 16, 0)`
   - Picture: `.shots/hunt-map/flower-bed-under-rails.png`

**Old ones, looked at again.** Still there: the brown dotted lines in Kagami Lake's water, at its east end (60, 20), and the dark patches of bare forest floor with no trees and blocky edges, at (20, 172), (22, 240) and (105, 285). Better: the waterfall (84, 43) now falls in a sheet about 5 units wide between two walls of rock, and reads as a waterfall by day. Fixed: the four hay bales. Not looked at again: the sheep leaving their pens (it needs watching over time), the fence down the cliff at Inari-mae, and the fortune-slip rack by the duck pond.

Pictures of the whole region: `.shots/hunt-map/v254-farm-o-01.png` to `-06.png` (every square, north up and south up) and `v254-farm-c-1.png` to `-3.png` (the places, closer).

## The Tea Hills

Looked at: all 6 squares of the grid from the north and the south, and close up, from both sides, at the tea rows and their shed, the tea village and its square, the torii on the lane, the pond with its bridge and the ice stall, Shimizu Port, the Tobishima lift bridge and Tobishima station. One bug. The rest is clean: the pier at Shimizu now comes down from the cliff top in a ramp and meets the lane.

1. **Bamboo grows up through the roof of a shelter**
   - Where: the open shelter with the plank roof beside the lane in the north-east, between the pond and Shimizu Port, (271.4, 28.5).
   - Seen: by day, from the north and the south.
   - What's wrong: two clumps of bamboo stand inside the shelter, at (271.6, 28.1) and (271.2, 29). Their stems come straight up through the roof at its east end, and the leaves spread out above it.
   - How bad: **small**
   - See it again: `CP.world.look(271.4 * 16, 28.5 * 16, 0)`
   - Picture: `.shots/hunt-map/bamboo-through-roof.png`

Pictures of the whole region: `.shots/hunt-map/v254-tea-o-01.png` and `v254-tea-c-1.png`.

## The White Hills and Fuji

Looked at: all 15 squares of the grid from the north and the south, and close up, from both sides, at Frostholm and its hot spring, Fuji station, Pinewatch, the frozen lake, the shrine and the Fuji torii, the watchtower, Miharashi Port, Fuji-minami Port, both torii by the Tobishima road, the plough and the bridge to Old Town. The piers at Miharashi and Fuji-minami meet the land now.

1. **A heap of snow fills one lane at the end of the bridge**
   - Where: the road bridge from Old Town's north roundabout up to the White Hills, at its north-west end, (358.6, 83.8). The plough is parked just beyond it, at (357, 78.6).
   - Seen: by day, clearest looking east or south. Looking north the heap is white against the white snow behind it and hard to make out.
   - What's wrong: the heap that the plough leaves after job y1 lies on the road, where the bridge starts, and covers the lane on the railing's side almost to the middle line. It isn't solid: you and the traffic ride straight through it. A second heap, at the other end of the bridge (370.6, 91.4), sits on the end of the railing and the striped paint, half over the water, which looks odd too but isn't in the way.
   - How bad: **medium**. It's on the only road to the White Hills.
   - See it again: `CP.world.look(358.6 * 16, 83.8 * 16, -Math.PI / 2)`
   - Picture: `.shots/hunt-map/snow-heap-on-bridge.png`

2. **Big pale squares on the snow round Fuji station**
   - Where: Fuji station, on both sides of the platform, (320 to 333, 53 to 60), and along the outside of the curve where the line turns south, (336 to 339, 57 to 61).
   - Seen: by day, from the north and the south.
   - What's wrong: the station's paving and the edge of the track bed fade into the snow in big square blocks, each a unit across, some paler and some greyer, in steps like a staircase. Everything else in the picture is drawn sixteen times finer, so it looks like a patch that didn't load properly. The other stations' paving has clean edges.
   - How bad: **small**
   - See it again: `CP.world.look(327 * 16, 57 * 16, Math.PI)` and `CP.world.look(337.7 * 16, 58.3 * 16, 0)`
   - Picture: `.shots/hunt-map/blocky-paving-fuji-station.png`

3. **The pile of letters by Pinewatch's post box lies on the road**
   - Where: Pinewatch, the post box by the frozen lake, (403.9, 47).
   - Seen: by day, from the north and the south.
   - What's wrong: the letters that pile up after the last job are on the roadway, half a unit in from the edge, and the post box itself stands on the edge line. Trucks drive over the letters and brush the box. At the other post boxes the pile is on the grass or the paving.
   - How bad: **small**
   - See it again: `CP.world.look(403.9 * 16, 47 * 16, Math.PI)`
   - Picture: `.shots/hunt-map/letters-on-road-pinewatch.png`

4. **The camera tripod at the Fuji torii stands on the road** (already on record, still there)
   - Where: (387.4, 48.6), on the road just west of the lane to the torii.
   - How bad: **small**
   - See it again: `CP.world.look(387.4 * 16, 48.6 * 16, 0)`
   - Picture: `.shots/hunt-map/camera-on-road-fuji.png` (from the 0.253v run)

**Looked at and left out:** a patch of green grass with a brown cliff under it on the snowy south coast at (426, 61.5), where the spring of the palace hill across the water reaches over; the digger parked on the verge by the torii at (292, 57); and the snow patch on the north-east corner of the palace hill. They're where one valley's season meets the next, which the game blends on purpose.

Pictures of the whole region: `.shots/hunt-map/v254-white-o-01.png` to `-03.png` and `v254-white-c-1.png`, `-2.png`.

## The isles in the middle

Looked at: all 18 squares of the grid from the north and the south, and close up, from both sides, at Chaya, Inari, Sakura, Lighthouse and Akabashi stations, the five ferry piers (Hibari, Sakura, Lighthouse, Old Town's and Minato's is under the harbour), the Wajima lift bridge, the Inari hall with its court, steps and foxes, Hanarejima with its pavilion and bridge, the lighthouse, the sea torii and the Akabashi bridge, the red-torii islet, the two skerries with their plank bridges, Kojima, the expressway and the railway bridges in the south, and every torii and post box. Nothing new that's wrong here apart from the blue lines (see "Everywhere"): the piers all meet the land now, the trains and the level crossings sit right, and the torii stand clear of the roads.

1. **A festival banner stands in the water at the foot of the cliff** (already on record, still there)
   - Where: Kojima, the west beach, (254, 267.6).
   - How bad: **small**
   - See it again: `CP.world.look(254 * 16, 267.6 * 16, 0)`
   - Picture: `.shots/hunt-map/banner-in-water-kojima.png` (from the 0.253v run)

**Old ones, looked at again.** The dark patch of bare forest floor with blocky edges (the same thing as in the farmlands) lies over the lane junction on Hanarejima too, at (193 to 199, 104 to 110): the sandy lane and the grass turn a dull brown-green inside a shape with straight sides.

**Looked at and left out:** the pavilion on Hanarejima, whose west end reaches out over the water on stone feet; the camera at the Akabashi crossing, whose ring spills onto the road; the petals from the cherry tree at Sakura station, which lie on the track as well as the grass.

Pictures of the whole region: `.shots/hunt-map/v254-isles-o-01.png` to `-03.png` and `v254-isles-c-1.png` to `-4.png`.

## Old Town, Minato and the harbour

Looked at: all 24 squares of the grid from the north and the south, and close up, from both sides, at the palace and its gardens, the castle wall and both flights of steps, Castle-kita, Old Town and Minato stations, the main square with its fountain, the clock tower, the lantern gate, the Row, the cafe street, the festival roundabout, the market square and hall, the warehouse, the crane, the round light tower, the quay, Minato's pier with the two ferries, the marina and the breakwater with its beacon. The buildings stand clear of the streets, the railway and each other, the quay and its piers meet, and the expressway and the railway bridge leave the harbour cleanly.

1. **Festival-goers stand in the road, and the traffic drives through them**
   - Where: the festival roundabout (373, 204), on all four streets that lead into it. Eight people stand still on the roadway: at (372.7, 195) and (373, 194.6) to the north, (382.9, 202.6) and (388.9, 202.1) to the east, (363, 203.2) and (357, 203.3) to the west, and (373.3, 215.7) and (373, 215) to the south.
   - Seen: by day and night, from every side, once the festival is on (after the last job, so in the finished game it's there for good).
   - What's wrong: these eight are part of the festival crowd, placed by hand, and they're on the tarmac, most of them in the middle of a lane. The cars, vans and buses still use the roundabout, and they don't stop or steer round: in two minutes of watching, a car's middle passed within a tenth to three quarters of a unit of every one of the eight. So every few seconds a car slides straight through somebody. The rest of the crowd, on the grass and the pavements, is fine.
   - How bad: **medium**. It's the last scene of the game, in the middle of town.
   - See it again: `const T = CP.world.traffic, p = CP.world.life.folk.find(q => q.still && Math.hypot(q.x / 16 - 363, q.y / 16 - 203.2) < .3); for (let k = 0; k < 20000 && !T.cars.some(c => !c.off && Math.hypot(c.x - p.x, c.y - p.y) < 5); k++) T.update(1 / 30); const keep = T.update; T.update = () => {}; CP.world.look(363 * 16, 203.2 * 16, 0);` (it waits for a car to reach the person and holds the traffic still: `T.update = keep` lets it go again)
   - Picture: `.shots/hunt-map/cars-through-festival-crowd.png`

2. **Flowers grow in the water of the fountain**
   - Where: the main square, the fountain in the middle of the roundabout, (373, 161).
   - Seen: by day, from the north and the south, close up.
   - What's wrong: the roundabout's grass is scattered with flowers, and about a dozen of them were scattered where the fountain's basin is. They stick up out of the blue water, pink, white and lilac.
   - How bad: **small**
   - See it again: `CP.world.look(373 * 16, 161 * 16, 0)`
   - Picture: `.shots/hunt-map/flowers-in-fountain.png`

3. **A power pole comes up through a roof**
   - Where: the west side of Old Town, (301.9, 162.4).
   - Seen: by day, from the north and the south.
   - What's wrong: a power pole stands inside a building, and its top and cross-arm stick up out of the roof. Four more poles stand inside buildings, at (309, 151.9), (309.1, 159.3), (393.8, 157.1) and (353.8, 206.2), and a street lamp at (452, 162.6), but those buildings are taller than the pole, so nothing shows from most sides.
   - How bad: **small**
   - See it again: `CP.world.look(301.9 * 16, 162.4 * 16, 0)`
   - Picture: `.shots/hunt-map/pole-through-roof.png`

4. **Fire stairs on the side of two buildings hang over the street**
   - Where: (440.8, 156) and (393, 154.4), on the streets east and west of the clock tower.
   - Seen: by day, from the north and the south.
   - What's wrong: the zig-zag metal stairs on the outside wall of these two buildings reach past the pavement and out over the lane, about half a unit into the road, at the height of a van's roof. Traffic passes through the bottom flight.
   - How bad: **small**
   - See it again: `CP.world.look(440.8 * 16, 156 * 16, 0)` and `CP.world.look(393 * 16, 154.4 * 16, 0)`
   - Picture: `.shots/hunt-map/stairs-in-street.png`

**Looked at and left out:** the round light tower by Minato station, which stands on the edge of the station's paved way, right beside the level crossing; the cafe's parasols, which reach over the kerb; cherry trees growing at the foot of the castle wall; and walkers crossing the streets at the junctions.

Pictures of the whole region: `.shots/hunt-map/v254-town-o-01.png` to `-04.png` and `v254-town-c-1.png` to `-3.png`.

## At night and in the rain

**At night.** Looked at, from the north: all 24 squares of Old Town, Minato and the harbour, and close up at all 18 stations, the post office, Larkfield, Millford, Hay Hollow, the west farm, the cabin, the barn, the tea village and the tea rows, Frostholm, Pinewatch, the Fuji shrine, the watchtower, the Inari hall, Hanarejima, the lighthouse, Kojima, both lift bridges, the plough and its snow heap, the Sakura picnic, Hibari Port and the falls. Nothing wrong: every street lamp and platform lamp is lit and has its pool of light under it, the lantern ropes, shop fronts, windows, stone lanterns, the festival tower, the lighthouse and the harbour beacon glow, the trains' windows are lit, and nothing stays bright that should go dark. The bugs above look the same at night as by day.

**In the rain.** Looked at, from the north, at twelve places: the post office, the main square, the harbour quay, the festival, the Akabashi bridge, the tea village, Frostholm, the Inari hall, the falls, Kagami Lake, the frozen lake and the expressway bridge. Nothing wrong: the wet paving and the roads shine and mirror the lanterns, with no seams.

**Doubtful, noted in a line each:** the shadows of the stone lanterns and fox statues on the sloped bank below the Inari court break up into level stripes (it may just be how a shadow falls on the bank's steps); the drifting cherry petals stay bright white at night, so they look like snow over the isles; the trains' windows are only dimly lit.

## What was checked

- **In code, the whole map:** every solid shape against the roads, the rails and the sea; every tree, rock, bush, pole and lamp against the same, and against the insides of buildings; every person, animal and post box where it stands; every hand-placed thing in the map plan; the cars on all 22 routes for 80 seconds; the ferry's and the sailing boats' routes; the height of the road at both ends of all 27 road bridges and piers, of the rails at all 12 railway bridges, and of road against rail at all 26 level crossings (no steps anywhere); the ferry's height against the one bridge it sails under that doesn't lift (it clears it); and a count of see-through lines in 386 pictures covering all the land.
- **By eye, by day, from the north and the south:** all 95 squares of a grid 40 units apart that have any land (farmlands 32, Tea Hills 6, White Hills 15, isles 18, Old Town and the harbour 24), at the game's own size, and 121 places closer up: all 18 stations, all 8 ferry ports, both lift bridges, every town and named place, every torii, all 14 places where a road block stood, all 12 cameras, the post boxes with letter piles, and everything that appears after a job.
- **By eye, from four sides:** whatever the scan threw up and two views didn't settle (the snow heap, Haru and Tetsu, the pavilion, the light tower, the camera at the Akabashi crossing).
- **At night:** the 24 squares of Old Town and the harbour and 39 lit places, from the north.
- **In the rain:** 12 places, from the north.
- **Old bugs looked at again:** fixed or better: the hay bales, the three signposts, the green lines over the water, the trucks beside the road, the ferry piers that stopped at the foot of the cliff (all eight meet the land now), the waterfall. Still there: the two on record (the Fuji tripod, the Kojima banner), the brown dotted lines in Kagami Lake, and the patches of bare forest floor with blocky edges.

## The short list of the worst

No bug here is **bad**. The four **medium** ones, then the pick of the small:

1. **Thin blue lines along cliff tops when the camera is square to the map** (everywhere, medium). Plain with the fixed camera: at the Inari camera (176, 164.6) it's there in 39 frames out of 40. It looks like the other side of the 0.254v fix.
2. **Festival-goers stand in the road and the traffic drives through them** (Old Town, the festival roundabout (373, 204), medium).
3. **A heap of snow fills one lane at the end of the bridge to the White Hills** (358.6, 83.8), medium.
4. **Haru and Tetsu stand inside the roof of the cottage behind them** (Larkfield (133, 197.9), medium).
5. **Two camera tripods stand on the road**: the new one at the mill (48, 92.6), in the middle of the lane, and the one already on record at the Fuji torii (387.4, 48.6). Small.
6. **A round flower bed has the railway through the middle of it** (south of Inari-mae (114, 180), small).
7. **Big pale squares on the snow round Fuji station** (327, 57), small.

The rest are small things in one spot each: bamboo through a shelter's roof (271.4, 28.5), a banner in a maple (66, 149), the letters on the road at Pinewatch (403.9, 47), flowers in the fountain (373, 161), a power pole through a roof (301.9, 162.4), fire stairs over the street (440.8, 156) and (393, 154.4), the banner in the water on Kojima (254, 267.6), and the band of blue lines on the tall north cliff (112, 9).

## What couldn't be checked

- **East and west.** By eye, the map was looked at from the north and the south only, apart from the handful of spots above. Whatever only shows from the east or west, or while the camera turns, is the every-angle agent's to find.
- **The road blocks themselves.** With every job done, all 14 are open and gone. Their places are clear, but the barriers, crews and props that stand there earlier in the game weren't on the map to look at.
- **Things that move.** The traffic was watched in code, and the walkers, sheep, trains and boats were checked where they stood. Nobody was followed over time, so the sheep that leave their pens weren't counted again, and no train or ferry ride was taken.
- **Small things away from the named places.** Between the 121 close-up stops the land was looked at at the game's own size, where something smaller than a signpost is easy to miss. The scan in code covers that gap for anything on a road, on the rails, in the sea or inside a building, but not for things that are merely odd.
- **Dusk and dawn**, and the night from the south.
- **The see-through lines' full count.** About twenty were found from one set of camera spots at one window size. Other spots and sizes will show others.
- **One thing about the run itself.** The browser dropped the game's drawing surface once, about 50 minutes and 600 pictures in, with two tabs open on the game (this one and one other). The page was reloaded at once, without waiting to see whether the world would have come back. That's the "world goes blank" bug already on record, and it's worth knowing it can happen with two copies open, not only six.
