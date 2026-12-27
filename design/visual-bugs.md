# Visual bugs

Things a player would notice as wrong on the map. Each run adds a section with its date and the game version. The newest is at the top.

## 10 November 2026, version 0.254v - The bug hunt

Two agents went over the final map with every job done (all 76). One looked for things in the wrong place, in still pictures from the north and the south, by day and by night. The other looked from every angle and while the camera turns. This run only finds and records: nothing below is fixed unless it says so. Each bug's place, how to see it again and its pictures are in [hunt-map.md](hunt-map.md) and [hunt-angles.md](hunt-angles.md).

**Fixed in 0.254v** (found by the first run, which was stopped part-way): the thin streaks over the water when the camera is square to the map (a land tile picked up a line from the next picture on its sheet); hay bales on the railway at (60, 244), (44, 264) and (66, 247) and on its fence at (48, 144); the signposts on the snow road (349.4, 57.4), in the sea at Hanarejima (201.2, 107) and in the level crossing by Inari Hill (180.6, 134.4); the paint crew on the yellow line's track; the power pole crowding the red torii.

**Open: 21 bugs, none bad. 0.255v fixed 19, left one as meant (21) and one open (20).** (M) is from the map agent's file, (A) from the every-angle agent's.

Medium:

1. **Thin blue lines along cliff tops when the camera is square to the map** (everywhere). Plain with the fixed, north-up camera: at the Inari camera (176, 164.6) it's there in 35 frames out of 40. An older bug, not from 0.254v: counted with the streak fix and without it, the number is the same. A lead is in hunt-map.md. (M) **Fixed in 0.255v.** The lead was right: a tile borrowed one row of its neighbour's cells, and a cliff face needs three (each level is 2 pixels up, one row covers 0.74). Tiles now borrow three (`EDGE` in `painter.js`). The see-through count went from 275 to 0 at the Inari camera, and from 388, 3 and 407 to 29, 0 and 15 at three more spots (what's left is real sea between rocks). `PITCH` is as it was.
2. **The railway runs on bare rails over open water at the Minato quay** (318.6, 244.8). The loop line's viaduct stops about 2 units short of the quay, and trains hang over the sea there. Seen from every side. A shorter gap, 0.6 units, at the castle viaduct's south end (348.5, 103.5) can hardly be seen. (A) **Fixed in 0.255v.** Where the viaduct takes over part of the long sea bridge, a leftover piece of bridge was only kept if it was more than 20 track points long. Now any piece over water is kept. Checked in code: no point of any line is over water without a bridge.
3. **Festival-goers stand in the road and cars drive through them**: Old Town's festival roundabout (373, 204). Eight of the hand-placed crowd are on the tarmac, two on each street in. (M) **Fixed in 0.255v.** Nine of the festival crowd and two of the lantern crowd moved 0.2 to 1.9 units onto the pavement, and one of the homecoming crowd off the road at (205.7, 70.6). In two minutes of traffic, no car came within 1 unit of anyone at the festival.
4. **A sailing boat sails straight through the waiting ferry** at the Fuji-minami pier (330, 97.7): the fifth loop in `PLAN.sails` passes 0.8 units from the berth. At the Lighthouse pier (276.7, 105.5) a boat brushes the ferry's side. (A) **Fixed in 0.255v.** Three sailing loops redrawn, so each keeps at least 7.4 units from every berth (Old Town West's was 2.6 too). The Fuji-minami loop is now in open water south-west of the pier, below the ferry's way in.
5. **A heap of snow fills one lane** at the end of the bridge to the White Hills (358.6, 83.8). You ride straight through it. (M) **Fixed in 0.255v.** Both heaps are on the snowy verges either side of the road, by the plough: (359.7, 81.2) and (354, 84). The one on the railing's end went to the White Hills end, as Old Town's side has no snow.
6. **A strip of water across the road at both ends of the bridge over the top of the falls** (76 to 84, 32.5), seen looking along the bridge east or west. The same, thinner, at the spring's pond bridge in the Tea Hills (241 to 258, 38). They're the only two road bridges over fresh water above sea level, and at both the ground at the ends is level with the water. (A) **Fixed in 0.255v.** Under a bridge's deck the water was drawn at 5.5 units, above the deck's ends at 5.4, so the painter left those ends out as underground. Now the water under a deck stays a little below it (`look.js`).
7. **Haru and Tetsu stand inside the roof of the cottage** behind their bench: Larkfield (133, 197.9). (M) **Fixed in 0.255v.** The bench was inside the cottage's plot. It and the two of them moved 3.9 units to open grass at (136.6, 195), clear of the cottage, the trees and the road.

Small:

8. The camera tripod at the mill stands in the middle of the lane (48, 92.6). (M) **Fixed in 0.255v.** Moved to the grass at (50.2, 91.2). Its clearing stays where it was, so the farm fields round it don't move.
9. The camera tripod at the Fuji torii stands on the road (387.4, 48.6). (M) **Fixed in 0.255v.** Moved to (386.5, 50.5), off the road, keeping its clearing in the same way.
10. A festival banner stands in the water at the foot of Kojima's cliff (254, 267.6). (M) **Fixed in 0.255v.** Moved onto the sand at (255.1, 266.3).
11. A flower bed has the railway through it (114, 180). (M) **Fixed in 0.255v.** It was the bed of the cherry tree taken out in 0.216v; the bed is gone too.
12. Big pale squares on the snow round Fuji station (327, 57). (M) **Fixed in 0.255v.** Not paving: the slope's light was worked out once a half-unit cell, and on smooth snow each cell showed as a square wherever the ground slopes. On snow the light is now blended between cells. The squares left on the platform are its paving slabs.
13. Bamboo grows through a shelter's roof (271.4, 28.5). (M) **Fixed in 0.255v.** Nothing grows under a port's shelter now (one tree under Miharashi's went too).
14. A banner stands inside a maple (66, 149). (M) **Fixed in 0.255v.** Moved clear of the maples, to (63.6, 148.6).
15. The letters painted on the road at Pinewatch (403.9, 47). (M) **Fixed in 0.255v.** The post box moved 0.6 back from the road, and the pile is on the far side of it. The piles at Larkfield's box (127.2, 203.4) and at (33.6, 83.8) were on the road's edge, and moved the same way.
16. Flowers grow in the fountain (373, 161). (M) **Fixed in 0.255v.** No flowers inside the basin.
17. A power pole goes through a roof (301.9, 162.4). (M) **Fixed in 0.255v.** A pole isn't put up where it would stand inside a city building; the wires stop either side, as by a torii. That took out this one and the four hidden ones.
18. Fire stairs hang over the street at (440.8, 156) and (393, 154.4). (M) **Fixed in 0.255v.** A building leaves its outside stair off where any of it would be over a road.
19. A band of blue lines part-way up the tall north cliff (112, 9): the same bug as 1. (M) **Fixed in 0.255v.** With 1: the count there went from 3 to 0.
20. One piece of the Isles Line's bridge is pale, with no sleepers (125.6, 131.4). A one-off; the cause wasn't found. (A) **Still open.** Looked at again in 0.255v: its data and the code that builds it are the same as for the pieces either side. Left, as it's one small spot.
21. A sandy ring round the road's dead end by the warehouse (361, 280). It may be meant. (A) **Left as meant** (0.255v): it reads as a worn sandy edge where lorries turn by the warehouse, which suits a working quay. Easy to take away if you'd rather.

**Fixed in 0.256v** (it was waiting for the user's word in 0.255v): if the browser drops the game's pictures (`contextlost`), the world goes blank and only a reload brings it back. Seen with as few as two copies of the game open. The game has no way back from it. Now it keeps the game and loads again by itself, and you're where you were; a second time within a minute, a card says to reload (`main.js`).

**Old ones, still there:** the sheep walk out of their pens (12% of the time); roofs and trees shimmer by a pixel while the camera turns, worst in the villages (Mizuno and Hibari), close to none in the city blocks; the brown lines in Kagami Lake and the dark patches of bare forest floor.

**Came out clean:** no streaks over the sea any more (500 pictures scanned from the four square sides); nothing jumps or slides while the camera turns; the isles and the night showed nothing new; all eight ferry piers meet the land; no steps at any bridge end or level crossing; no tree, rock or bush on a road, on the rails or in the sea; the hay bales and signposts moved in 0.254v sit right.

**Not checked:** dusk and dawn; rain from every angle; riding with the camera following you; the road blocks themselves (they're gone once every job is done); one night sheet of the west farm.

## 9 November 2026, version 0.241v - Fair speeds, from every angle

Checked on a frozen copy of 0.241v, with every job done (all 70), in the browser pane at desktop size (1290 by 1000). At every stop the camera went all the way round in steps of 45 degrees or less, and at bridges, piers, stations and in the towns it also swung round in 24 frames, drawn the way the game draws them while you play. By day, and again at night where it says so.

**In short: 5 bugs**, 2 bad, 2 medium and 1 small, and 11 old ones still there. The four the user found are the first four, and two of them weren't where they seemed:

1. The ferry's three new piers stop at the foot of the cliff, a drop of 1 to 1.8 units below the end of the lane, with nothing to get down by (bad).
2. One route's trucks, vans and cars drive beside the road, not on it, all the way from the harbour round to Wara Hollow: on the cliff edge, on the track at the Akabashi crossing, and sunk in the sea beside two bridges. This is the truck in the user's picture (bad).
3. The waterfall in the north-west is a big flat striped slab, much wider than its stream. This is the user's "blue streaky shape": it's not by the Akabashi Bridge (medium).
4. Thin stripes on slanted walls and sloped roofs crawl as the camera turns, and buildings wobble by a pixel or two the first time you turn at a place. Everywhere, worst in the city (medium).
5. The railway fence runs down the cliff at Inari-mae station (small).

**How to see a bug again.** Open the game at `http://127.0.0.1:5310/delivery-artist/index.html`, start the picture saver from the game folder (`python3 tools/save-pictures.py .shots/angle-bugs 5332`), and paste this into the browser console once: `(0, eval)(await (await fetch('tools/angle-sheet.js?' + Date.now())).text()); Angles.port = 5332; CP.Audio.setMuted(true);`. Then paste the line given with the bug. It saves a sheet of pictures into `.shots/angle-bugs/`. A yaw of 0 looks north, 1.57 looks west, -1.57 looks east and 3.14 looks south. Some of the bugs need every job done, as the end of the game has it: if `Object.keys(CP.Post.state.done).length` isn't 70, load `.shots/finished-save.json` as `tools/angle-sheet.js` and the agent notes say.

The pictures in this run were taken with two small changes made in the browser only, not in the game: Biscuit was parked 40 units away, so he isn't in the way, and the part of the screen kept was centred on the spot. With the lines given here, Biscuit stands on the spot and the spot sits a little below the middle of each picture.

### The four the user found

These are the ones in the user's pictures. Two of them weren't where they seemed to be: the blue shape is the waterfall in the north-west, not by the Akabashi Bridge, and the truck isn't drawn in the wrong place, it really is driving beside the road.

1. **The ferry's new piers stop at the foot of the cliff**
   - Where: Hibari Port (159.6, 179.2), Shimizu Port (281, 31.5) and Miharashi Port (469.4, 40). The user's day picture is Hibari, the dusk one is Shimizu. Minato's piers are fine: they come straight off the quay, at its height.
   - Seen: from every angle, by day, at dusk and at night, with the camera still or turning. Clearest looking along the pier towards the land: at Hibari yaw -2.36 to 3.14, at Shimizu and Miharashi yaw 0.79 to 2.36.
   - What's wrong: the wooden deck is only laid over the water, at the piers' fixed height (1.18 units), so it ends against the bottom of the cliff. The lane ends at the top of the cliff: 1 unit higher at Hibari, 1.2 at Shimizu and 1.8 at Miharashi. Nothing joins the two, no steps and no ramp. The short bit of the pier's way between them is painted on the cliff face in the planks' colour, so an orange smear runs down the rock. At Shimizu and Miharashi a little fir tree grows in the middle of that smear, right where you'd step off. The trees were laid out before the piers were added, so they don't keep clear of them. At Hibari the pier's two end posts stick up past the deck to the top of the cliff, so they look like a fence across the end of the lane.
   - How bad: **bad**. Every ferry trip starts or ends here, and you ride straight off the cliff onto the deck.
   - See it again: `Angles.day(); await Angles.sheet('pier-hibari.jpg', 159.6, 179.2, { crop: .5, scale: 1.2 }); await Angles.sheet('pier-shimizu.jpg', 281, 31.5, { crop: .5, scale: 1.2 }); await Angles.sheet('pier-miharashi.jpg', 469.4, 40, { crop: .5, scale: 1.2 });`
   - Pictures: `.shots/angle-bugs/pier-hibari-day.jpg`, `pier-shimizu-day.jpg`, `pier-miharashi-day.jpg`, and close up `pier-hibari-gap.png`, `pier-shimizu-gap.png`, `pier-miharashi-gap.png`

2. **Trucks, vans and cars from the expressway drive beside the road, over the cliff edge and on the railway**
   - Where: all along the way back from the harbour to the south road: the harbour street (300 to 308, 188 to 236), the harbour road (256 to 296, 184 to 192), the road and bridge to the ring isle (228 to 252, 196 to 224), the islet with the red torii (216 to 228, 228 to 236), the Akabashi Bridge (196 to 212, 236 to 240), the level crossing at its west end (194.7, 238.4), and the south road past Akabashi station to Wara Hollow (136 to 192, 236 to 268). The user's picture is the level crossing at the west end of the Akabashi Bridge, looking north-east (yaw about -0.79).
   - Seen: by day and night, from every angle, still or turning. Only after job s5, when the expressway opens.
   - What's wrong: one of the two expressway routes keeps to the expressway's outer lane, 33 map pixels (about 2 units) left of the middle of the road (in `PLAN.routes`, the route via `s8`, `pg`, `hq1` with `lane: 33`). That's right on the expressway, which is four lanes wide. But half of its loop is on ordinary two-lane roads and streets, and there it still keeps 2 units left of the middle, which is beside the road: on the verge, on the pavement, on the cliff edge, and at the Akabashi crossing on the railway track just south of the road. Over water it's beside the bridge, so its height is the sea floor's: it sinks out of sight next to the Akabashi Bridge and the bridge to the ring isle, and pops up again at the far end. Nothing is drawn in the wrong place. The truck in the user's picture really is driving along the cliff edge. It only looks as if it shifted when the camera turns.
   - How bad: **bad**. It's on the main road past Akabashi. Six vehicles drive this loop, three each way, so one goes past any spot on it about every 15 seconds.
   - See it again: `const T = CP.world.traffic, U = CP.U; let c; for (let k = 0; k < 20000 && !c; k++) { T.update(1 / 30); c = T.cars.find(q => !q.off && Math.abs(q.lane) === 33 && Math.hypot(q.x / U - 193.5, q.y / U - 240.3) < 1.2); } const keep = T.update; T.update = () => {}; Angles.day(); await Angles.sheet('lane33-at-crossing.jpg', 194, 239, { crop: .42, scale: 1.5 }); T.update = keep;` (it waits for one to come by, then holds the traffic still while it takes the pictures)
   - Pictures: `.shots/angle-bugs/lane33-at-crossing.jpg` (the red car on the track at the crossing), `truck-crossing-16.jpg`

3. **The waterfall reads as a big striped blue slab** (the user's "blue streaky shape")
   - Where: the waterfall below the falls loop, in the north-west, from (78, 36.5) to (90, 49.5). It's the one fed by the stream from the lake, with the little bridge over its top. It isn't near the Akabashi Bridge.
   - Seen: from every angle, by day and night, still or turning. The user's picture is at night, looking north-east (yaw about -0.79). At yaw 1.57 and -1.57 (looking along it from the side) it stands up like a wall.
   - What's wrong: the falling water is one wide sheet laid over the ground, 10 to 12 units across, but the stream that feeds it is only about 5 units wide. The ground under it was cut into a broad staircase of flat steps, the same height all the way across, so the sheet comes out as a flat slab with straight edges and steps, laid over the grass and the cliff tops on both sides. Its many thin pieces show as dense parallel stripes, and the white streaks run across it. At night the white streaks fade and its light blue turns the sea's blue, so it reads as a big blue patch with stripes, with the rocks along its edges as dark lumps. From the side it's a smooth wall standing above the rocks. The 0.213v run looked at the falls from four sides and didn't flag it.
   - How bad: **medium**. It's on the falls loop, and the user didn't recognise it as water.
   - See it again: `Angles.night(); await Angles.sheet('falls-night.jpg', 84, 43, { crop: .8, scale: .9 }); Angles.day(); await Angles.sheet('falls-day.jpg', 84, 43, { crop: .8, scale: .9 });`
   - Pictures: `.shots/angle-bugs/falls-night.jpg`, `falls-day.jpg`, `falls-day-close.jpg`

4. **Thin stripes on walls and roofs that move as the camera turns**
   - Where: on buildings everywhere, and worst on the tall modern buildings of the city, for example the tall grey block north-west of the main square at (361, 152).
   - Seen: by day and night, from most angles. Still, the stripes are there; while the camera turns they slide across the wall and change from one frame to the next.
   - What's wrong: two things, which add up.
     - *Stripes on slanted walls.* A wall that runs at a slant to the map's grid shows thin vertical stripes, one pixel wide, a little lighter and darker than the wall. The city's buildings "face whichever way their street runs" (assets/modern.js), so most of their walls are slanted. In the blocks of tiny cubes that everything is made of, a slanted wall is a staircase of tiny steps, and the steps that face one way catch more light than the ones that face the other. When each layer is turned to the camera's angle and drawn pixel by pixel, the steps come out as stripes, and as the camera turns, different steps land on the screen's pixels, so the stripes crawl and flicker. They're the same when everything is drawn layer by layer, exactly, so this is how slanted walls are drawn, not a slip.
     - *Buildings that wobble while turning.* To save time, each building is kept as a picture made at a set of fixed angles. While the camera is turning and a frame runs out of time, the game uses a picture made up to three angle steps away. So while you turn, buildings' and trees' edges, windows and stripes jump by a pixel or two from one frame to the next, and two buildings side by side can be at different steps. A turn drawn the way the game draws it, held up against an exact drawing of the same frames, differs in thin lines along the edges of the buildings: 1,385 pixels a frame at the fish market (3% of the part of the screen compared), 1,094 at Minato station, 807 on the plains, 520 in the tea village and 256 at Frostholm.
     - *It's worst the first time.* The wobble shows the first time the camera turns through a range of angles at a place. Turned over the same angles again straight away, at the fish market and just east of it, the same frames came out exactly right, 0 pixels different. The pictures it keeps are wiped as you go elsewhere (12 sheets, used in turn), so riding back later, it wobbles again. While riding, the camera is always turning and the places are always new, so a player sees it all the time.
   - Where else: on every sloped roof of the country towns too. The post office's red roof at Hibari (106, 205), the orange roofs at Larkfield (136, 194), and the snowy roofs at Pinewatch (405, 40) and Frostholm (326, 38) show rows of thin stripes along their slopes that change from frame to frame as the camera turns. Countryside walls mostly stand square to the grid and show it much less.
   - How bad: **medium**. It's everywhere, but it's thin.
   - See it again: `Angles.day(); await Angles.turn('city-stripes-turn.jpg', 361, 152, -0.6, -0.3, { crop: .3, scale: 2.4 });` and the still, close: `await Angles.sheet('city-stripes.jpg', 361, 152, { crop: .3, scale: 2.4 });`. For the roofs: `await Angles.turn('larkfield-roofs.jpg', 136, 194, 0.6, 1.2, { frames: 16, every: 2, crop: .2, scale: 2.6 });`
   - Pictures: `.shots/angle-bugs/city-striped-wall.png` (four yaws, 0.1 apart: the stripes on the grey wall change each time), `city-sprite-vs-slices.png` (the stripes on the pale blue wall are there both ways), `city-turn-diff.png` (left: as seen while turning; middle: drawn exactly; right: in red, where the two differ), `hibari-po-turn.png`, `larkfield-turn.png`, `pinewatch-turn.png` (eight frames of a turn each, close up)

### The farmlands

The farmlands came out clean apart from the Hibari pier and the waterfall above, and one new thing. The roads' bridges (by Mizuno, the cedar bridge, the Inari bridge and the one over the top of the falls), the three rail bridges, all eight stations, all thirteen level crossings, the towns (the post office, Larkfield, Millford, Hay Hollow, the farms) and the Kagami Lake dock looked right from every angle by day, and the towns, stations and bridges at night. Turning at the bridges and stations, nothing jumped.

1. **The railway fence runs down the cliff at Inari-mae**
   - Where: Inari-mae station, on its east side, from (113.8, 160.4) to (114.6, 167.3), where the platform stands right on the cliff top.
   - Seen: by day and night, from the south round to the west (yaw 0 to 1.57), still or turning.
   - What's wrong: the fence along the track goes where the plan says, 20 map pixels out from the outer track, which here is past the cliff's edge. So four or five of its posts stand down on the beach, 2 units below the track, and its rails run down the cliff face from the last post at the top, in long dark diagonal lines that look like wires or cracks. The same thing happens, a unit or less, on the yellow line by the Akabashi Bridge (196.5, 216 to 219), (196.3, 228.6 to 229.9) and (196.1, 235.4), and once on the green loop at (159.5, 64.5).
   - How bad: **small**
   - See it again: `Angles.day(); await Angles.sheet('inari-mae-fence.jpg', 113.5, 161, { crop: .4, scale: 1.4 });`
   - Picture: `.shots/angle-bugs/inari-mae-wires.png`

**The old farmland bugs:** the cherry tree, the banner after c1 and the cottage were fixed in 0.216v and 0.217v, and the bridge over the top of the falls (old 4) is fixed too: it's a concrete road bridge now, and its deck meets the road at both ends. Still there: the sheep still walk out of their pens (old 5: in 60 seconds, the sheep that start in a pen were outside it 721 times out of 11,400 looks, most of them in the pen on the plains and the one on the south-east coast); the brown lines in the lake's water (old 6, at its east end, best seen from (60, 20)); the dark forest-floor patches with no trees (old 7, at (24, 112) and (24, 178)); and the fortune-slip rack in the lane by the duck pond (old 8, at (41, 206.6), with every job done it's there to stay).

### The Tea Hills

Nothing new here apart from the Shimizu pier (the user's bug 1 above). The lift bridge with its towers, the lane bridge over the spring's pond, the rebuilt Hanare Bridge, the long rail bridge out to Tobishima, Chaya and Tobishima stations, the level crossing below Chaya, the tea rows and the tea house village all looked right from every angle by day, and the village, the stations and the bridges at night. Turning at the lift bridge and the stations, nothing jumped.

**The old Tea Hills bug** is still there: the power pole stands in front of the tea torii from the north (at (195.5, 48.9), two units north of it). Looking south (yaw -2.64), it's right in the torii's opening, with its cross-arm across the gate. `Angles.day(); await Angles.sheet('tea-torii.jpg', 196.8, 50, { crop: .3, scale: 2.4 });` Picture: `.shots/angle-bugs/tea-torii-pole.png`.

### The White Hills and Mount Fuji

Nothing new here apart from the Miharashi pier (the user's bug 1 above) and the stripes on roofs (bug 4). Both Tobishima bridges and torii, the drift bridge, the yellow line's viaduct over the snow, Fuji station, Frostholm and the inn, Fuji and its shrine, Pinewatch, the frozen lake and the watchtower looked right from every angle by day, and the towns, the station and the bridges at night. Turning at the drift bridge, Fuji station and Frostholm, nothing jumped.

- **The stripes of bug 4 on the inn at Frostholm** (326, 38): its big snowy roof shows rows of pale stripes that run down its slopes and shift as the camera turns, most when looking east or west along the roof (yaw -1.57 or 1.57, and a tenth either side). It's the same fault as the city's walls. `Angles.day(); await Angles.sheet('inn-roof.jpg', 326, 38, { crop: .3, scale: 2.2, n: 16 });` Picture: `.shots/angle-bugs/frostholm-inn-stripes.png`.

**The old White Hills bug** is still there: the power pole stands in the snow road north of the junction by the snowmen, at (349.4, 57.4), right on the road. `Angles.day(); await Angles.sheet('white-pole.jpg', 349.4, 57.4, { crop: .5 });` Picture: `.shots/angle-bugs/wc-pole-close.jpg`.

### The isles in the middle

Nothing new here apart from the cars beside the road (the user's bug 2 above), which run along the Akabashi Bridge, the islet with the red torii and the bridge to the ring isle. The Akabashi Bridge itself is fine: its deck meets the road at both ends, the level crossing at its west end and the yellow line's bridges beside it meet the track, and turning round it, nothing jumps. The same goes for the bridge to the ring isle, the stone bridge, the wooden bridges to Kojima, the rebuilt Hanare Bridge, the expressway's long bridge, the rail bridges (the yellow line's high bridge over the bay, its bridges by Sakura Isle and the Akabashi Bridge, the Lighthouse Line's bridge), and Akabashi, Inari Hill, Sakura and Lighthouse stations, by day; and the bridges, stations, shrine, lighthouse and torii at night. The lighthouse's beam turns at night, as it should once its jobs are done.

**The old isles bugs are all still there:** the cherry tree in the lane on Sakura Isle (216, 190), the post box in the lane by the garden gate (243, 190.6), the stone lantern on the lane at the foot of Inari Hill (164.6, 159), and the fish-drying rack across the lane on Kojima (234, 256.4), which with every job done is there for good. Each was found standing on its lane in code, and the cherry tree and the rack show in the day sheets. The lamp and wires by two torii (old 4) weren't looked at closely this time.

### Old Town, Minato and the harbour

Nothing new here apart from the cars beside the harbour street (the user's bug 2) and the stripes on the city's walls (bug 4), which are at their worst here. Minato's ferry pier and the harbour's piers come straight off the quay at its height and look right from every angle. So do the expressway's end at the quay, the red line's sea bridge into Minato, Minato, Old Town and Castle stations, the four level crossings in the city, the main square, Lantern Row and its torii, the castle, the festival square with its tower, the fish market and the north roundabout, by day. At night the square, Lantern Row, the castle, the market, the harbour, the three stations and the festival square looked right. Turning round the square, Lantern Row and the market at night, the lights stayed with their windows and lamps, and nothing glowed through a nearer building.

**The old Old Town bug** is still there: the post box for job s5 stands half a unit inside the street on the west side of the fish market, at (403.8, 218). It was found on the street in code.

### Same fault, many places

- **Bug 1, the piers:** all three of the ferry's new piers, Hibari, Shimizu and Miharashi. One fix would do all three: start the deck at the end of the lane, or put steps or a ramp down the cliff, and keep trees off the pier's way.
- **Bug 2, the cars beside the road:** one setting, the `lane: 33` of one route in `PLAN.routes`, on every stretch of that route that isn't expressway.
- **Bug 4, the stripes and the wobble:** every building with slanted walls or sloped roofs, so all of the city, and the roofs of every town: Hibari, Larkfield, the tea village, Frostholm and Pinewatch.
- **Bug 5, the fence down the cliff:** five places where the railway runs along a cliff edge.

**The old bugs, all together:** of the 13 still open after 0.217v, 11 are still there (farmlands 5 to 8, the Tea Hills' pole, the White Hills' pole, isles 1, 2, 3 and 5, and Old Town's post box), 1 is fixed (the bridge over the top of the falls) and 1 wasn't looked at again (the lamp and wires by two torii). The scarecrow's empty field, which 0.213v listed as known, was fixed in 0.214v, says VERSIONS.md; it wasn't looked at closely here.

### What was checked

**By day, one sheet of eight angles at every stop** (yaw -3.14 round to 2.36, 45 degrees apart, wide). 186 stops in all, made from every named place, every pier, both ends and the middle of every road and rail bridge, every station, every level crossing, every torii, the lift bridge, both ends of the expressway, and a grid 40 units apart over the land, with stops less than 10 units apart run together:

- The farmlands, 62 stops: the Hibari pier, the bridges by Mizuno (58, 112.5), the cedar bridge (144, 49.5), over the falls (80, 32.7) and to Inari Hill (125, 149), the three rail bridges at (128 to 160, 61), (108 to 112, 113 to 144) and (113 to 145, 132 to 141), all eight stations (Takimi, Inari-mae, Hibari, Akagura, Kagami, Mizuno, Inaho and Akagura Farm), the thirteen level crossings, the post office, the duck pond, the mill, the cabin, the falls, the lake and its dock, the plains, the west farm, Larkfield, Hay Hollow, and the grid.
- The Tea Hills, 20 stops: the Shimizu pier, the lift bridge, the lane bridge over the spring's pond, the Hanare Bridge, the rail bridges at (160, 63) and out to Tobishima, Chaya and Tobishima stations, the crossing below Chaya, the tea torii, the tea rows, the dry hills and the grid.
- The White Hills and Fuji, 21 stops: the Miharashi pier, both Tobishima bridges and torii, the drift bridge, the yellow line's viaduct and Fuji station, the start of the line to Tobishima, Fuji's torii, Frostholm, Fuji, Pinewatch, the frozen lake, the watchtower and the grid.
- The isles, 42 stops: the Akabashi Bridge and its crossing, the stone bridge, the bridge to the ring isle, Sakura Isle's lane bridge, the bridges to Kojima, the Hanare Bridge's south end, the expressway's long bridge, the yellow line's bridges (by Sakura Isle, by the Akabashi Bridge, and the high one over the bay), the Lighthouse Line's bridges, the red line's long sea bridge, Akabashi, Inari Hill, Sakura and Lighthouse stations, the crossing by Inari Hill, all six torii, the shrine, the lighthouse and the grid.
- Old Town, Minato and the harbour, 41 stops: Minato's ferry pier and the harbour's two piers, the expressway's end, the red line's sea bridge and its bridge north of the city, Minato, Old Town and Castle stations, the four crossings in the city, Lantern Row's torii, the festival square, Lantern Row, the castle, the main square, the market, the harbour and the grid.

**Close up (crop .5), and turning half way round in 24 frames:** the four farmland road bridges, the three rail bridges and all eight farmland stations; the lift bridge, the spring's bridge, the Hanare Bridge, the bridge out to Tobishima, Chaya and Tobishima stations, the crossing below Chaya and the tea torii; both Tobishima bridges, the drift bridge, the viaduct, Fuji station, the pole in the snow road and Frostholm; both ends of the Akabashi Bridge, the bridge to the ring isle, the stone bridge, the bridge to Kojima, the yellow line's bridges by the Akabashi Bridge and over the bay, and Akabashi, Sakura, Inari Hill and Lighthouse stations; Minato, Old Town and Castle stations, two city crossings, the red line's sea bridge, the expressway's end, Minato's pier, the harbour's piers and the bridge north of the city. Closer still, at single angles or a tenth of a turn apart: all four ferry piers, the waterfall, the city's walls, the inn's roof, the roofs at Hibari, Larkfield and Pinewatch, the fence at Inari-mae, the bridge over the falls, the lake's dock, the tea torii, and the house beside the viaduct at (340, 79), which stands close to it but clear.

**At night, eight angles:** the waterfall, the Akabashi Bridge and the islets round it, and Kojima; the post office, Hibari station, Larkfield, Millford, the mill, all eight farmland stations, the Hibari pier, the four farmland road bridges, the three rail bridges, the barn farm, Hay Hollow and the cabin; the tea village, Chaya and Tobishima stations, the Shimizu pier, the lift bridge, the Hanare Bridge, the bridge out to Tobishima and the spring; Frostholm, Fuji station, Pinewatch, the Tobishima bridges, the drift bridge, the viaduct, the Miharashi pier and the watchtower; the bridge to the ring isle, Akabashi, Sakura and Inari Hill stations, the shrine, the lighthouse, the red torii and the yellow line's high bridge; the main square, Lantern Row, the castle, the market, the harbour, Minato, Old Town and Castle stations, the festival square and the north roundabout. **Turning, at night:** the main square, Lantern Row and the market, and all the way round the Akabashi Bridge.

**In code:** the height of every pier against the land where it starts; every route the traffic drives, against the roads (only the `lane: 33` route leaves its road; every other one stays on it); every boat's course and the ferry's, against the land (all of them stay on open water); the railway fence against the track's height; that the things in the old bugs still stand on their lanes; the sheep against their pens; and in ten places, the frames of a turn as the game draws them, against exact drawings of the same frames (bug 4).

**Pictures** are in `.shots/angle-bugs/`. The day sheets start `farm-`, `tea-`, `white-`, `isles-` and `town-`, the night ones `farmN-`, `teaN-`, `whiteN-`, `islesN-` and `townN-`, and the close and turning ones `fc-`, `tc-`, `wc-`, `ic-` and `oc-`, each with a number or a name for the stop.

**Not checked:** dawn and dusk (though the user's dusk picture of the Shimizu pier matches what shows by day and night), rain, the fixed camera, phone size, and the rocky islets you can't ride to. Trains, the ferry and the cars were in many of the sheets, but none was followed along while the camera turned. The game keeps moving things as pictures at set angles too, and while the camera turns it can use one up to three steps away, so they may wobble the way buildings do; that wasn't seen in the sheets, and wasn't measured. This run used the save with every job done, so what only shows partway through the game (road blocks, the old Hanare Bridge's stubs, things put up for a job and taken down later) wasn't seen.

## Fixed since

- **0.246v:** the old broad steps up Old Town's terrace at (306, 171 to 181), which the new street of 0.243v ran over, are a plain slope for the road now. Found by the user.
- **0.242v and 0.244v (prompt 19):** the user's four, from the run above: the piers meet their roads (0.242v); the expressway's traffic keeps to the ordinary lane off the expressway; the waterfall is as wide as its stream and doesn't stripe; the lines on slanted walls are gone, and buildings shift less while the camera turns. And the older ones still open: the pole in the snow road, the cherry tree and the post box in Sakura's lane, the stone lanterns under Inari Hill, the fish rack on Kojima, the post box at the fish market, the fortune-slip rack by the duck pond, the pole at the tea torii, the wires into the ring torii, the fence down the cliff at Inari-mae, and the trees at the top of two piers. Left as they are: the snowy roof's steps at Frostholm and the other sloped roofs (each step of a slope shows as a line, which is how a roof of blocks looks), the sheep, the lake's brown lines, the bare forest floor, and the lamp by the red torii.
- **0.216v:** the cherry tree on the railway (farmlands 1) is gone, and the banner on the Hibari crossing after job c1 (farmlands 2) moved off it. It also blocked the road. Anything a job puts up is now left out if it would stand on the railway.
- **0.217v:** the cottage on the railway fence below Takimi (farmlands 3) moved off the track, and the three slanted level crossings are square now.

## 8 November 2026, version 0.213v - Tidy cards

Checked in the browser pane, on desktop size (1290 by 1000), with the camera that turns with you unless it says otherwise. Every stop was looked at from all four sides by day, and the towns, stations and lamps again at night.

0.214v was saved while this run was going on. Everything here was seen in 0.213v. From its changes (the crop fields drawn again, the crossing that could get stuck, and the cargo card), none of these spots should have changed, but it's worth a quick look at the worst five in 0.214v.

**In short: 16 bugs.** 4 bad, 6 medium and 6 small. The five worst:

1. A cherry tree stands on the railway between Hibari and Inari-mae (farmlands 1).
2. After job c1, a festival banner stands on the rails at the Hibari crossing (farmlands 2).
3. A power pole stands in the middle of the snow road near the inn (White Hills 1).
4. A cherry tree grows in the middle of the lane on Sakura Isle (isles 1).
5. The bridge over the top of the falls stops short of the road at both ends (farmlands 4).

Most of them are the same kind of thing: something placed by hand in the map plan, or something that appears after a job, landing on a road, a lane or the track, because nothing checks it against them.

**How to see a bug again.** Open the game at `http://127.0.0.1:5310/delivery-artist/index.html`, then paste the line given with the bug into the browser console. Then let about 3 seconds of the game run, so the camera catches up. If the page is hidden, run this to draw it: `for (let i = 0; i < 90; i++) CP.step(1 / 30); CP.Stack.sync = true; CP.draw(); CP.Stack.sync = false;`

The heading is which way you face: `0` is east, `Math.PI / 2` is south, `Math.PI` is west and `-Math.PI / 2` is north. `CP.world.setCamera(1)` switches to the fixed camera, with north up, which is the clearest way to see some of these. `CP.world.setCamera(0)` switches back. Pictures are in `.shots/` in the game folder.

**Known and being worked on, so not looked at closely:**

- The scarecrow on the Inaho Plains (66, 155) stands on plain grass, not in a rice field. The draft notes for 0.214v say every crop field (rice, greens, soil and tea) fails to draw in 0.213v, which is the cause, so it isn't only the scarecrow's field.
- The railway is being redesigned, so problems with today's track, stations and bridges are kept short below.

### The farmlands

1. **A cherry tree stands on the railway**
   - Where: between Hibari and Inari-mae stations, at (114, 180).
   - Seen: from the north, east and south, by day.
   - What's wrong: the tree's trunk stands between the rails, inside the track's fences, and its fallen petals cover the track. The train drives straight through it on every trip. It's one of the hand-placed blossom trees in the map plan (`blossoms`), which nothing moved when the railway came.
   - How bad: **bad**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(99 * 16, 183 * 16); CP.world.moped.heading = 0;`
   - Picture: `.shots/farm-cherry-on-railway.jpg`

2. **After job c1, a festival banner stands on the rails at the Hibari crossing**
   - Where: the level crossing on the road east from the post office, at (124, 209.4), a quarter of a unit from the middle of the track.
   - Seen: facing north, by day, after showing job c1's changes (Hibari wakes up, with banners along the road to the bakery).
   - What's wrong: one of the red banners that go up along the road is planted right on the track, between the crossing's barriers, so the train drives through it every trip. It's in the map plan's list for c1, which was written before the railway came. c1 is early in the game, so nearly every player will see it.
   - How bad: **bad**
   - See it again: `CP.Changes.apply('c1'); CP.Terrain.flying = true; CP.world.teleport(124 * 16, 212 * 16); CP.world.moped.heading = -Math.PI / 2;` (this only changes the picture, not the save)
   - Picture: `.shots/farm-banner-on-railway-after-c1.jpg`

3. **A cottage is built on the railway fence below Takimi**
   - Where: the falls valley, between the level crossing on the falls road and Takimi station, at (96, 90).
   - Seen: from the north, east and south, by day.
   - What's wrong: the cottage's east wall stands on the line of the track's fence, and its roof hangs over the nearer rail. From the east the track seems to run into the house. It's a hand-placed cottage in the map plan.
   - How bad: **medium**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(98 * 16, 92 * 16); CP.world.moped.heading = -Math.PI / 2;`
   - Picture: `.shots/farm-cottage-on-rail-fence.jpg`

4. **Gaps between the road and the bridge over the top of the falls**
   - Where: the little wooden bridge just above the waterfall, on the falls loop. Its west end is at (76, 32.8) and its east end at (84.3, 32.5).
   - Seen: from all sides by day. Clearest with the fixed camera.
   - What's wrong: the deck stops short of the road at both ends, so there's a strip of water and river bank between the road and the planks. At the east end a lone railing post stands in the gap. The other farmland bridges (by Millford, and to Inari Hill) meet their roads cleanly.
   - How bad: **medium**
   - See it again: `CP.Terrain.flying = true; CP.world.setCamera(1); CP.world.teleport(84 * 16, 36 * 16); CP.world.moped.heading = -Math.PI / 2;`
   - Pictures: `.shots/farm-falls-bridge-gap-east.jpg`, `.shots/farm-falls-bridge-gap-west.jpg`

5. **Sheep walk through their pen fences**
   - Where: all three pens. Clearest in the pen by the south-east coast, from (156, 254) to (170, 263). The others are on the plains, from (44, 156) to (58, 166), and by the barn farm, from (58, 226) to (77, 237).
   - Seen: from the west and east, by day, and counted in code.
   - What's wrong: the sheep wander to a spot up to about 3 units from where they started, and only the spot is checked, not the way there, so they walk straight through the fences. In 90 seconds of watching, sheep crossed a fence 24 times in the coast pen, 7 times at the barn farm and 6 times on the plains.
   - How bad: **medium**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(175 * 16, 259 * 16); CP.world.moped.heading = Math.PI;` and let it run for 15 seconds.
   - Picture: `.shots/farm-sheep-through-fence.jpg`

6. **Brown lines show through the water of the lake**
   - Where: the east end of the lake in the north-west, around (63 to 67, 18 to 24).
   - Seen: from the east and north by day, and from straight above with the fixed camera.
   - What's wrong: a jagged brown line and a grid of crossing brown lines are drawn on the water, the colour of the cliff rock. From above they look like a stepped outline, as if the ground under the lake pokes up through the surface there.
   - How bad: **small**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(50 * 16, 26 * 16); CP.world.moped.heading = 0;`
   - Pictures: `.shots/farm-lake-lines.jpg`, `.shots/farm-lake-lines-from-above.jpg`

7. **Dark forest-floor patches with no forest on them**
   - Where: for example west of Millford at (24, 112) and by the west coast at (24, 178).
   - Seen: from all sides, by day.
   - What's wrong: the ground turns dark forest green in big round patches wherever the map counts it as forest, but the trees only grow on part of it. Where they don't, it looks like the shadow of a cloud or of something that isn't there. This may be meant, but it reads as a mistake on open grass.
   - How bad: **small**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(24 * 16, 112 * 16); CP.world.moped.heading = -Math.PI / 2;`

8. **After job f1, a fortune-slip rack stands in the lane at the duck pond**
   - Where: the end of the lane past the white barn, by Aya's house, at (41, 206.6).
   - Seen: from straight above with the fixed camera, by day, after showing job f1's changes (Priest Kichi's fortune for Aya).
   - What's wrong: the rack is placed in the middle of the lane, not beside it, with a power pole right in front of it. It's solid, so it blocks the last bit of the lane.
   - How bad: **small**
   - See it again: `CP.Changes.apply('f1'); CP.Terrain.flying = true; CP.world.setCamera(1); CP.world.teleport(41 * 16, 209 * 16);`
   - Picture: `.shots/farm-fortune-rack-in-lane-after-f1.jpg`

**The railway on the farmlands, briefly** (it's being redesigned):

- The cherry tree (1), the banner after c1 (2) and the cottage (3) above are all in the track's way. If the line moves in the redesign, check these three spots again.
- The three level crossings aren't quite square to their roads: about 80 degrees at Hibari, 81 on the road to Inari Hill, and 87 on the falls road. VERSIONS.md says they're square. The slant shows from the north at Hibari, at (123.4, 207.5).
- Inari-mae station and the track south of it run right along a cliff edge, at about (111, 156 to 166), with the cliff face dropping straight from the outer rail. It looks precarious rather than broken.
- The rail bridge over the inlet, the stations and the barriers looked right. The train's windows do light up at night, softly.

### The Tea Hills

The Tea Hills came out clean apart from one small thing. The tea rows, the tea house and its forecourt, the spring and its garden bridge, the bridge towards Tobishima with the rockfall at its far end, and the stub of the old Hanare Bridge with its barrier all looked right, by day and by night.

1. **A power pole stands right in front of the tea torii**
   - Where: the lane through the village by the tea house. The torii is at (197, 51), and the pole at about (195.7, 48.8), at the edge of the lane two units north of it.
   - Seen: facing south, by day and night.
   - What's wrong: from the north the pole stands in the torii's opening, with its cross-arm over the torii's lower beam, so the gate never looks clear. The map plan keeps poles away from a few other views, but not this one.
   - How bad: **small**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(206 * 16, 46 * 16); CP.world.moped.heading = Math.PI / 2;`
   - Picture: `.shots/tea-pole-before-torii.jpg`

### The White Hills and Mount Fuji

Tobishima with its rockfall, digger and cats, both Tobishima torii and bridges, Frostholm and the inn, Fuji and the cloud band round it, the shrine and its torii, Pinewatch with Sumi's cart, the frozen lake with Tomo fishing, the watchtower, and the snow drift on the bridge to Old Town all looked right, by day and by night. The grey patches on the snow by the shrine are the snowy lanes, not a fault.

1. **A power pole stands in the middle of the road**
   - Where: on the snow road from the inn towards Fuji, just north of the junction near the snowmen, at (349.4, 57.4).
   - Seen: facing north, by day. A scan of every road for solid things in the way found it too.
   - What's wrong: a pole with cross-arms and a red tip stands in the road, close to its middle line. It's solid, so Biscuit bumps into it, and cars on that road brush past within half a unit of it. The check that keeps poles off roads should have stopped it, so it's worth finding out why it didn't.
   - How bad: **bad**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(345 * 16, 60 * 16); CP.world.moped.heading = -Math.PI / 2;`
   - Picture: `.shots/white-pole-in-road.jpg`

### The small isles in the middle

Inari Hill's shrine and yard, Hanarejima with the washed-up boat and the old bridge's stubs, the Lookout islet, Lighthouse Isle, the ring isle and its roundabout, the islet between the stone bridges, both halves of Kojima with the nets and crates on their bridge, and every bridge between them looked right by day. The shrine, the ring isle and their lamps looked right at night. A scan of every road for solid things standing in it found the first three bugs below.

1. **A cherry tree grows in the middle of the lane on Sakura Isle**
   - Where: the lane round Sakura Isle, on its west side, at (216, 190).
   - Seen: facing north, by day.
   - What's wrong: the trunk stands a quarter of a unit from the middle of the lane, so the lane runs straight into it. It's solid, so you have to ride round it. It's one of the hand-placed blossom trees in the map plan. Another one at (242, 188) stands right on the edge of the same lane.
   - How bad: **bad**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(216 * 16, 196 * 16); CP.world.moped.heading = -Math.PI / 2;`
   - Picture: `.shots/isles-cherry-in-lane.jpg`

2. **A post box stands in the lane on Sakura Isle**
   - Where: by the junction just inside the garden gate, at (243, 190.6). It's the box for job j1.
   - Seen: facing north, by day.
   - What's wrong: the post box is half a unit inside the lane instead of beside it. (A post box at the fish market does the same, see Old Town.)
   - How bad: **medium**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(243 * 16, 196 * 16); CP.world.moped.heading = -Math.PI / 2;`
   - Picture: `.shots/isles-postbox-in-lane.jpg`

3. **Stone lanterns stand on the lane at the foot of Inari Hill**
   - Where: the lane along the bottom of the shrine's steps. The lantern at (164.6, 159.4) stands on the lane, and the ones at (168.6, 159.2) and (187.4, 160) sit on its edge.
   - Seen: facing north, by day.
   - What's wrong: the stone lanterns meant to line the lane stand on it instead, the first one halfway to the middle. They're solid, so Biscuit bumps into the first one while riding along the lane.
   - How bad: **medium**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(172 * 16, 161 * 16); CP.world.moped.heading = -Math.PI / 2;`
   - Picture: `.shots/isles-inari-lanterns-on-lane.jpg`

4. **Lamps and power lines crowd two more torii**
   - Where: the red torii on the islet between the Akabashi Bridge and the ring isle, at (219, 234.3), and the ring torii at the foot of the garden-gate bridge, at (241.8, 206.9).
   - Seen: facing east, by day.
   - What's wrong: at the red torii a street lamp stands just outside its right post, and from the east its head crosses the end of the torii's top beam. At the ring torii, power lines from across the water run straight into the top of the torii. Same kind of thing as the pole at the tea torii in the Tea Hills.
   - How bad: **small**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(223 * 16, 232 * 16); CP.world.moped.heading = 0;` and `CP.world.teleport(242 * 16, 213 * 16); CP.world.moped.heading = 0;`
   - Pictures: `.shots/isles-lamp-at-red-torii.jpg`, `.shots/isles-wires-into-ring-torii.jpg`

5. **After job l1, a fish-drying rack stands across the lane on Kojima, with bamboo through it**
   - Where: the lane on the west half of Kojima, just south of its torii, at (234, 256.4).
   - Seen: facing east, and from straight above with the fixed camera, by day, after showing job l1's changes (the nets and crates come off the bridge).
   - What's wrong: the rack's two posts stand on the two edges of the lane, so the fish hang right over the middle of it. The bamboo that already grows there pokes through the rack's east end, because the rack arrives after the trees were planted.
   - How bad: **small**
   - See it again: `CP.Changes.apply('l1'); CP.Terrain.flying = true; CP.world.setCamera(1); CP.world.teleport(234 * 16, 260 * 16);`
   - Picture: `.shots/isles-fish-rack-in-lane-after-l1.jpg`

### Old Town, Minato and the harbour

The busiest part of the map came out clean apart from one thing. The roundabout where the snow road arrives, the castle and its gardens and gate, Lantern Row, the main square and its fountain, the clock tower, the streets east and south of the square, the empty festival square, the fish market, the quays, piers, boats, crane and light tower, and the quiet south coast all looked right by day. The square, Lantern Row, the castle, the market and the harbour looked right at night, and the square in the rain, with its lamps on and the lanterns mirrored in the wet road. Buildings that turn see-through near Biscuit, or fade in for a moment after a jump, are the game working as meant.

1. **A post box stands in the street at the fish market**
   - Where: the street along the west side of the market, at (403.8, 218). It's the box for job s5.
   - Seen: facing east, by day.
   - What's wrong: the post box is half a unit inside the street, on the traffic's side of the kerb, with a street lamp right beside it on the edge. The pile of letters that appears there on the way home will be in the street too. The blue banner that goes up beside it after job m1, at (403.8, 219.6), stands right on the kerb line.
   - How bad: **medium**
   - See it again: `CP.Terrain.flying = true; CP.world.teleport(410 * 16, 220 * 16); CP.world.moped.heading = 0;`
   - Picture: `.shots/oldtown-postbox-in-street.jpg`

### What was checked

**Stops, each from all four sides by day** (in units):

- The farmlands: the post office (106, 214), Hibari station and its crossing (125, 222), (122, 207), the bakery (138, 192), Larkfield (145, 222), the Akabashi Bridge and sea torii (198, 238), the barn farm (45, 208), (65, 225), the duck pond (33, 199), Hay Hollow (120, 270), the south and west coasts (40, 280), (26, 259), (60, 260), (100, 280), (100, 258), (140, 255), (150, 280), (175, 259), (178, 224), (22, 228), (24, 178), (16, 84), the plains (62, 182), (64, 146), (28, 148), the line south of Inari-mae (99, 183), (116, 192), Inari-mae (111, 163), the Inari bridge (118, 149), the rail bridge (110, 128), (84, 126), Millford and the mill (44, 92), (60, 106), the falls crossing (101, 103), the cottage by the line (98, 92), (126, 90), Takimi (98, 72), the falls (84, 58), (60, 62), (26, 62), (24, 112), the cedar bridge (140, 50), the cabin (104, 26), (128, 30), the bridge over the falls (78, 33), the lake (50, 26), (26, 30), and the east edge (172, 186).
- The Tea Hills: the tea rows (164, 36), (181, 46), (176, 62), the north (184, 24), (222, 22), (256, 22), the tea house village (206, 46), (214, 60), the spring and garden bridge (244, 40), the bridge to Tobishima (268, 50), and the old Hanare Bridge stub (198, 74).
- The White Hills and Fuji: Tobishima (293, 57), (303, 73), the bridge in (322, 79), Frostholm and the inn (327, 44), (310, 28), the slopes (344, 24), (345, 60), (350, 77), the drift bridge (370, 90), Fuji (378, 24), the shrine (388, 45), (388, 62), Pinewatch (405, 40), the frozen lake (412, 58), the north (420, 22), the watchtower (442, 33), and the east coast (448, 56).
- The small isles: Inari Hill (176, 150), (172, 161), (148, 146), (203, 148), the lane north (188, 127), Hanarejima (196, 110), the Lookout islet (176, 98), Lighthouse Isle (222, 112), (242, 96), (254, 112), Sakura Isle (220, 186), (240, 192), the ring isle (242, 213), (252, 199), the islet by the stone bridges (223, 232), and Kojima (232, 253), (262, 266).
- Old Town, Minato and the harbour: the north roundabout (372, 101), the castle (416, 112), (416, 140), (428, 86), the ring road (452, 108), the west arc (344, 110), (312, 142), (300, 170), Lantern Row (352, 162), the main square (373, 166), the castle wall (371, 132), the clock tower (390, 150), (418, 156), the east (448, 150), (462, 186), the south streets (378, 180), (420, 186), (338, 192), the festival square (373, 208), the market (410, 220), (452, 214), the quays and piers (345, 240), (373, 252), (302, 234), (352, 268), the harbour road (300, 198), (266, 184), and the south (378, 274), (426, 262), (450, 256), (405, 284).

**At night:** the post office and Hibari (106, 214), (118, 212), (126, 223), Inari-mae with the train in (112, 156), Takimi (98, 72), Millford (46, 90), the Akabashi Bridge (200, 236), the tea house village (204, 50), the inn (327, 44), Pinewatch and the shrine (398, 42), Inari Hill (176, 152), the ring isle (240, 205), Lantern Row (358, 160), the castle (416, 128), the harbour (330, 240) and the market (408, 222). **In the rain:** the main square (373, 166).

**Checked in code as well:** every road, for solid things standing on it (that found the pole in the White Hills, the cherry tree, the two post boxes and the Inari lanterns); every hand-placed piece, and everything that appears before or after a job, against the roads and the railway (that found the banner after c1, the fortune rack after f1 and the fish rack after l1); every torii, for things crowding it; the sheep in the three pens; and the height of the road through the bridge over the falls. The train was watched going over the Hibari crossing, with the barriers down and nothing inside it.

**Looked at after showing a job's changes** (with `CP.Changes.apply`, which changes the picture but not the save): c1 at Hibari, f1 at the duck pond, l1 on Kojima, y1 at the drift bridge (the snow heaps sit at the bridge's corners, which is fine), and i1 at the cafés south of the main square (on the pavement, fine).

**Not checked:** the rest of the map after jobs are done, by eye (this run used a new game, so the festival tower, the lanterns on the ride home, the turning lighthouse lamp and the ferry sailing weren't seen), the fixed camera everywhere (it was used only to look closely), dawn and dusk, rain anywhere but the main square, and the rocky islets you can't ride to.

