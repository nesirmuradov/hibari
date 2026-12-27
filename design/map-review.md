# Map review

Checked on 9 November 2026, on 0.237v - The ferry. While I worked, another session saved 0.238v - The ferry sails, so the ferry parts below cover both. Nothing in the game was changed. The pictures are in [map-review/](map-review/).

**Since this review:** the user chose option A anyway, and 0.239v - The lift bridge built it the way this review measured from Shimizu: three bridges. The Tobishima causeway's road bridge became a lift bridge, the red line's Tobishima viaduct was raised a little in the middle (steepest climb 1 in 7.2), and the yellow line's Inari–Sakura bridge became a tall arch. The ferry now sails every trip, Hibari too. So problem 1 and plan points 1 and 8 are settled. In prompt 19 the user asked for all the rest: 0.242v - The Sakura channel cut Sakura off by water (point 4), put the island boat's four piers on the ferry itself (point 2), held the trains for a1 and z1 (point 6) and sent Okami's letter home with Hinata (point 3); 0.243v - New neighbours added the street from h2 to cW and jobs for Kagami Lake, Westfarm, the city's east end, the south quay and inside the White Hills (points 3, 5 and 7). See [sakura-channel.md](sakura-channel.md).

![The whole map, with what I found](map-review/overview.jpg)

## The verdict

Yes, the map is fun and mostly logical. It reads like a real island group in Japan: rice and farms on the flat west, tea on the hills, snow and Fuji in the north, a harbour city with a castle on its hill, and little isles in the middle. The road blocks are believable, and they open the map in a clear order. At every stage of the story you can reach what the story needs and nothing past it, with one exception (Sakura's gate).

What's best: each region has its own look and its own reason to visit, the first jobs teach the farmlands gently, and the red loop ties everything together.

The biggest problems:

1. **The ferry can't really sail between its ports inside the map.** Each port is on its own body of water, shut in by low bridges or the map's edge. 0.238v now sails three of them for real by going just past the map's edge. Hibari Port is still stuck in a closed bay.
2. **The isles are the farthest places by road.** Lighthouse Isle is 180 units from Nagi as the crow flies but about 594 by road in the isles chapter. Sakura is 60 from Inari Hill but about 380 by road.
3. **The later chapters pull you away from their own regions.** The White Hills, the biggest and most striking region, get 5% of the play time. In their own chapter you spend almost three times as long in Old Town. Hibari gets 35% of all play.
4. **The city's stations all stand on its west edge,** and no street joins the harbour road to Old Town's west side.
5. **Sakura's locked garden gate can be ridden round** over the grass from the city.

## What works

Keep these:

- **Clear regions.** Farmlands, plains, the falls valley, the Tea Hills, Inari Hill, the isles, the city and the White Hills each look different and have their own people.
- **Believable road blocks that hold.** I rode off-road with the game's own collision from in front of every block. Only the Sakura gate leaks. Everything else holds until its job.
- **A gentle start.** The first six jobs (a1, b3, a2, a3, b5, b4) all stay in the farmlands. The long rides to the mill and Ren's cabin wait for b5.
- **Dead ends with a reason.** Nearly every road that stops leads to someone: Mio's mill, Aya's pond, Fumi's rows, Chiyo's tea house, Hinata's shrine, the frozen lake, Ebi's shed, each ferry pier. The only empty one is the far south quay.
- **Trains that matter.** Your own train runs about 27 units a second, twice Biscuit's top speed. It roughly halves the longest rides: Old Town to Mizuno takes about 25 seconds by train against about 45 on Biscuit. Most busy people are within 30 units of a station: Mio 13, Momo 13, Okami 14, the scarecrow 17, Kichi 21, Nao 23, Genzo 25, Aya 26, Kuro 27, Nagi 29, Hiro 30.
- **The expressway** is a real shortcut from Wara Hollow to Minato.
- **The 0.238v sea road.** The game draws open sea past the map's edge, and a boat out there looks natural ([picture](map-review/spot-miharashi-edge.png)).

## Problems, worst first

### 1. The ferry's ports are on separate seas (big)

**Where:** Minato Harbour (337, 253), Hibari Port (160, 177), Shimizu Port (281, 31), Miharashi Port (469, 40).

**What's wrong.** The ferry is 3.2 units wide and 3.65 tall to the top of its funnel. A road bridge's deck is 0.55 thick, and a rail bridge's girders hang 0.7 below its deck. So the boat fits under a road bridge only if its deck is about 4.5 over the sea, or a rail bridge about 4.65. I measured every bridge with its `zs` (the height of the road or track at each point along it). Over water deep enough for the boat, the road bridges stand 1.8 to 3.0 high and the rail bridges 1.2 to 2.6. The two red viaducts climb higher, but they leave at most about 3.5 under their girders. Only the expressway's middle, at 4.6, is high enough.

So inside the map, water does not join any two ports:

- **Hibari Port** is in a closed bay. Every way out passes under a low bridge: the yellow line (2.0 to 2.6), the Inari road bridge (2.5), and beyond them the Akabashi Bridge and the red line's sea bridge (1.5 to 1.8, the lowest of all).
- **Shimizu Port's strait** is shut to the south by the Tobishima causeway (2.3 to 2.5) and the red viaduct. To the north it meets the map's top edge, where the strip of sea above the White Hills is only about 2.7 units wide.
- **Miharashi Port** stands on a strip about 6 units wide at the map's right edge, and its own pier cuts that strip in two. South of it, the castle channel is shut at its west end by the drift road (2.8 to 3.0) and the red viaduct.
- **Minato** opens to the outer sea round the south and west. Its way into the inner bays is shut by the red sea bridge.

![Which water joins which, with every low bridge](map-review/ferry-water.jpg)

**A correction to the 0.238v notes.** They say the red line's two viaducts are high enough (4.4 and 6.2). Those are their highest points, and the 6.2 is over land, over the road below Yukimura. Where they cross water, their decks are 2.3 to 4.0 (the castle channel) and 2.4 to 4.3 (the Tobishima strait). With girders 0.7 below, that leaves 1.8 to 3.0 over the castle channel's deep water. The boat can't pass ([picture](map-review/spot-castle-channel.png)).

**Why it matters.** The user wants every trip to be a real sail. 0.238v does that for Minato, Miharashi and Shimizu by going round the outside. Hibari Port still fades, and option A for it, as written, won't work (see the plan).

### 2. The isles are the farthest places by road (big)

**Where:** Lighthouse Isle (around 245, 100) and Sakura Isle (around 228, 182).

**What's wrong.** Each island has one road off it. Lighthouse Isle's is the causeway to Hanarejima, and Sakura's is the gated bridge from the ring isle. So trips between the isles, the hills and the city go all the way round by the farmlands:

- Nagi to Teru (job l5): 180 units apart, 594 by road at that point in the story. You ride over the Akabashi Bridge, round by Hibari, over the Inari bridge and Inari Hill.
- Teru to Minato station: 152 apart, 570 by road, even with every road open.
- Momo to the Inari shrine: 60 apart, about 380 by road.
- Sakura's halt to Lighthouse's halt: 62 apart, 495 by road.

**Why it matters.** The isles were meant to be "small stories, close together". They are close as the crow flies but far by road. The robot rode to the lighthouse twice (l6, then back to Minato for l5): 548 units with an empty bag in between. The train helps (about 23 seconds from Minato to Lighthouse) but needs two changes. Meanwhile the middle sea, the biggest open water inside the map, lies right between the isles and Old Town, with no bridge across it.

![The isles by road](map-review/closeup-isles-by-road.jpg)

### 3. The later chapters pull you away from their own regions (medium; mostly a jobs problem)

**Where:** the White Hills, Hibari and Old Town.

**What's wrong.** In the robot's play-through, here's where each chapter's time went:

- **The farmlands (432 s):** Hibari 294, the plains 66, the north-west 58. Good.
- **The hills (494 s):** Hibari 134, Inari Hill 108, the north-west 96, the Tea Hills 76. The Tea Hills get only 76 seconds of their own chapter, because d1, e1, c3, s2 and s3 bounce between Hibari, Ren's cabin and the hills.
- **Old Town (410 s):** Old Town 152, Hibari 130, the harbour 52.
- **The isles (296 s):** Old Town 84, Hibari 64, the harbour 36, then Kojima 30, Sakura 28 and the lighthouse 10.
- **The White Hills (432 s):** Old Town 178, the White Hills 66, Hibari 46. Of the 13 jobs in this chapter, only 6 end in the White Hills. y1 goes to Yuki in Old Town, y6 to the castle, y8 and y9 to the fish market, and y3 all the way to Genzo (448 road units). Then you ride 390 units back to the market for y9.

Over the whole game, Hibari and the farms take 35% of the time for 20% of the land. The White Hills take 5% for 11% of the land, and the harbour and market 5% for 12%.

**Why it matters.** Coming home to Hibari is part of the charm, but the climax region, with Fuji and the second twist, should be where you spend its chapter.

![Where the jobs send you](map-review/jobs-over-the-story.jpg)

### 4. The city's stations hug its west edge (medium)

**Where:** Minato (322, 222), Old Town (324, 177) and Castle-kita (338, 122) stations; the castle gate (413, 134); the market (406, 223); the gap between h2 (302, 192) and cW (306, 161).

**What's wrong.** The red line runs down the city's west side, so all three city stations are there. The castle gate, where you deliver five times, is 76 units from Castle-kita. The market (three drop-offs and three pickups) is 84 from Minato. Goro and the festival square are each about 55 from the nearest station. Also, nothing joins the harbour road at h2 to the west arc's end at cW. They're 31 units apart but 177 by road. So from the expressway's landing, Lantern Row is 87 units away but 176 by road, and the castle 149 away but 276 by road. And the east third of the city, past x 415, has no job at all.

**Why it matters.** The city is the busiest place after Hibari. Its west side is a maze of long ways round, and its east side is empty.

![The city](map-review/closeup-city.jpg)

### 5. Sakura's garden gate can be ridden round (medium)

**Where:** the gate at (241, 199); the land join between Sakura and the city's tip, at about x 246 to 256, y 178 to 190.

**What's wrong.** Sakura Isle isn't an island. It's joined to the city's tip by a strip of grass about 25 units wide. Once s5 opens the city, you can ride 30 units over that grass from the city's road to Momo while the gate is still locked. Nothing waits on Sakura until j1, so no job breaks, but the block stops nobody. I checked this with the game's own collision at half-unit steps, with every block in place.

**Why it matters.** Every road block is meant to be believable. A player who sees grass beside a locked gate will ride round it.

![The gate and the way round](map-review/closeup-sakura-gate.jpg)

![In the game: the locked gate, and open grass to its right](map-review/spot-sakura-gate.png)

### 6. Level crossings in awkward spots (small)

- **Just past the Hanare bridge** (197.5, 75). About 9 units after the bridge lands, the lane crosses the red line at Chaya station's points. It's on the finale ride with Hinata, and the robot was held there on z1 ([picture](map-review/spot-hanare-crossing.png)).
- **On the main road from the post office to Hibari** (123.5, 208). The first job's road. The robot was held there on a1 and again on b5.
- **South of the roundabout** (99.5, 228.5), on the way to Wara Hollow for Mochi.
- **At the foot of the Akabashi Bridge** (194.7, 238.4), one unit from the bridge. Only your own train uses that stretch, so it's rarely shut.

A barrier coming down is charming once. On the very first ride and the very last one, it gets in the way.

### 7. Places with nothing to do (small)

- **Kagami Lake.** The green line ends there, but no job does. Mio, the nearest person, is 34 units away.
- **Westfarm.** Only a post box.
- **The east third of the city** (x 415 to 468). Only a camera and one lost page.
- **The far south quay** (q8, 362, 276). A 30-unit dead-end road with nothing on it.
- **The plains** get one drop-off (the scarecrow) for 6% of the land. You ride through them, though.

Hibari Port's pier, too, sits in a narrow strait under Inari Hill's cliffs, 60 units from the post office at the end of a lane ([picture](map-review/spot-hibari-port.png)).

## The ferry: where its ports and routes should go

The user asked whether water joins the ports. **Inside the map, no.** Each port is on its own body of water. The strips of sea above the White Hills and east of the city are too thin for the boat, so the only way round is just past the map's edge. That's what 0.238v does, and it looks right.

For Hibari Port, the open choice in 0.238v, here's my view:

- **A. Through the islands (raise bridges): don't.** It needs three bridges raised, not two, and one is always a railway viaduct. From Miharashi, the boat passes under the drift road, the red viaduct over the castle channel and the yellow line by Sakura, which leave only 2.4, 2.1 and 1.6 clear above the water where it would cross: 370 units. From Shimizu, it's the causeway (1.9 clear), the other red viaduct (2.8) and the same yellow bridge: 228 units. Raising a viaduct changes the railway's slopes into Castle-kita or Fuji.
- **B. Round the islands: do this.** Move the port to the farmlands' south coast by Wara Hollow, at about (120, 291), at the end of a short lane south from the south road. From Minato it's 234 units, all inside the map, with no low bridge in the way. Where the expressway curves close to the map's bottom edge, the boat slips round its south side. That's the expressway's high middle (deck 4.6), so even under its edge there's about 0.4 to spare. The boat stays at least 2.5 units from land. To close the loop, go on round the west to Shimizu: 694 units, 476 of them past the map's edge. No bridge changes. The cost is that the port is about 85 units from the post office instead of 60, so it's really "Wara Port".

And one idea beyond the user's loop:

- **C. A little isles boat on the middle sea.** The middle sea is the one big open water inside the map, and it touches Old Town's west shore, Sakura, Lighthouse Isle and the White Hills' south-west shore. Four piers make a ring of short, real sails, always in view, with no bridge in the way. The legs are Old Town West (287, 157) to Sakura (250, 166), 41 units; Sakura to Lighthouse (271, 106), 70; Lighthouse to Fuji-minami (330, 95), 64; and Fuji-minami back to Old Town West, 82. Old Town West to the lighthouse direct is 58. This is how island towns in Japan really link up, and it fixes problem 2. Each pier would open with its island (Sakura with j1, Lighthouse with l2, Fuji-minami with y1), so it never gets you round a road block. It could even be Ebi's boat, once l2 frees it from the lighthouse bridge.

![Three ferry plans](map-review/ferry-plans.jpg)

## The plan

Ranked, best value first. The three I'd do first are marked.

1. **First: move Hibari Port to the south coast by Wara Hollow (ferry option B).**
   - *What:* a short lane and pier at about (120, 291), and the sea road extended west from Minato along the south coast (234 units). Add the leg round the west to Shimizu if you want a full loop.
   - *Makes better:* every ferry trip becomes a real sail, with no fade and no bridge changes.
   - *Size:* small to medium.
   - *Moves or breaks:* the old Hibari pier and sign go (or stay as a fishing pier). The port's name and the story's "near Hibari" change. It still opens with n2.
2. **First: an isles boat on the middle sea (ferry option C).**
   - *What:* a second, small boat round four new piers: Old Town West, Sakura, Lighthouse and Fuji-minami. It can reuse the 0.238v ferry code. Each pier opens with its island.
   - *Makes better:* the isles go from the farthest places by road to the closest by sea. l5, l6, j2 and the lighthouse visit become short. It also gives the sea something to do that the trains don't.
   - *Size:* medium: four short lanes and piers, a sea road, and a second boat.
   - *Moves or breaks:* nothing on the roads. It adds a fourth fast-travel network, so if that's too many, cheaper fixes are a road bridge from Inari Hill's east end to Sakura beside the yellow line's bridge (opening with j1), or simply job changes that keep the isles chapter on the isles.
3. **First: keep the White Hills chapter in the north (a jobs fix).**
   - *What:* make y3 (Okami to Genzo) wait for h1, so Okami's letter rides home with Hinata on the finale ride. Since 0.215v the player is allowed to do that, but the trail and the robot take it straight away. Then consider one or two short new jobs inside the White Hills, between Yukimura, Matsumi and the watchtower, which are 80 to 120 units apart.
   - *Makes better:* it saves a 448-unit ride to the post office and a 390-unit ride back mid-chapter, and puts the climax region on screen.
   - *Size:* small for y3, medium for new jobs.
   - *Moves or breaks:* Genzo's line for y3 then comes in the ending. Check that h1 and z1 still read right.
4. **Close Sakura's land join.**
   - *What:* the small fix is to put the gate's wall (or a hedge) across the land join as well. The medium fix is to cut a narrow channel through the grass. No road crosses there, so no bridge is needed, and Sakura becomes a real island.
   - *Makes better:* the j1 block holds, and the place makes sense.
   - *Moves or breaks:* a channel changes two land outlines, so check that nothing else moves (count every object before and after). The yellow line doesn't use the join.
5. **Give the city's west side a street, and the city's east a reason to go there.**
   - *What:* a short street from h2 (302, 192) to cW (306, 161), with buildings on its line left out (as was done for the railway). Then one or two jobs in the city's east third (the castle's east side, the markets past mk2) and on the south quay.
   - *Makes better:* the expressway and Akabashi side reach Old Town directly (177 units becomes about 31), and the busy city is used evenly.
   - *Size:* medium for the street, small for the jobs.
   - *Moves or breaks:* city buildings on the new street. The red line runs 18 units east of it and isn't touched.
6. **Keep trains away at the two key crossings.**
   - *What:* hold the line's trains while Hinata rides home (z1), as the sun already waits, and on the very first ride (a1).
   - *Makes better:* the finale and the first job flow without a barrier.
   - *Size:* small, in the trains' code. Nothing on the map moves.
7. **Give the empty places a job each (a jobs fix).**
   - *What:* Kagami Lake has a dock at (40, 31) with no one at it, so it could hold a letter for a fisher there, which also gives the green line's end a use. Westfarm could have someone to write to.
   - *Size:* small each.
8. **Don't raise bridges for the ferry (option A).** It takes three, including a railway viaduct, for one port.

## Numbers

Distances are in map units (16 map pixels, about a metre). Biscuit rides about 13 units a second.

**The longest detours** (road against straight line, between people, stations and ports at least 40 apart; the middle of all 1,570 pairs is 1.7 times):

| From and to | Straight | By road |
|---|---|---|
| Sana to Sakura halt | 47 | 409 (8.8 times) |
| Sakura halt to Lighthouse halt | 62 | 495 (8 times) |
| Momo to Sana | 60 | 381 (6.4 times) |
| h2 to cW, in the city | 31 | 177 (5.7 times) |
| Teru to Sakura halt | 90 | 507 (5.7 times) |
| Teru to Minato station | 152 | 570 (3.8 times) |

**The longest rides** (pickup to drop-off, road units, robot play-through): k5 592, k4 588, l5 512, z1 461, y3 448, x1 447, x2 406, l6 403, c3 391, s3 389.

**The longest empty rides** (robot, bag empty): Lighthouse to Minato for l5, 548 units (48 s); Aya's pond to the tea rows for e3, 311 units (72 s, on the red post scooter); the post office to the market for y9, 390 units (34 s); Hibari to the Tea Hills for s4, 301 units (32 s). About a quarter of the game is spent with an empty bag, though that includes the story scenes.

**Play time by region** (robot, 2,312 game seconds, road only):

| Region | Share of the land | Share of play | Drop-offs |
|---|---|---|---|
| Hibari and the farms | 20% | 35% | 19 |
| Old Town and the castle | 21% | 18% | 14 |
| The plains | 6% | 8% | 1 |
| Falls, Mizuno and Kagami | 13% | 7% | 5 |
| Inari Hill and Hanarejima | 4% | 7% | 4 |
| Tea Hills | 8% | 6% | 6 |
| White Hills | 11% | 5% | 6 |
| Harbour and market | 12% | 5% | 6 |
| Sakura, Kojima, Lighthouse, Tobishima | 6% | 6% | 9 |

The rest (3%) was on bridges and the expressway.

**Ferry sea routes** (boat kept 2.2 units from land): Minato to a Wara Port, 234 units, with no low bridge. Shimizu to Miharashi, 228, with 153 past the map's edge. Miharashi to Minato, 404, with 225 past the edge. Hibari Port can't be reached without passing under three low bridges, even sailing outside. The middle-sea legs are 41 to 82 units each.

## What I checked, and what I couldn't

**Checked:**
- I read CONTEXT.md, the story, the road blocks, the railway network, the map, trains and ferry plan (with its new 0.238v part), and the job distances.
- **Getting around.** I checked what you can reach from the post office at eight stages of the story (start, b5, c2, s3, s5, the isles, y1, y11). I used the game's route finder, and also rode off-road with the game's own collision from in front of every road block. I compared road and straight-line distances for 1,570 pairs, and listed every dead end and every level crossing.
- **The network.** I measured train distances with the railway's own planner, and how far each person is from a station.
- **The ferry.** I measured every bridge's height over the sea from `zs`, and the boat's size from its model. I mapped which water joins which on a half-unit grid of the real shore, and found the shortest sea routes inside the map, past its edge, and with and without low bridges.
- **The jobs.** The test robot played the whole game from a fresh start: all 70 jobs, 191 stamps, 2,262 game seconds, no errors. I logged where it was every 2 game seconds.
- **Pictures** in the game at six spots, and drawn maps from the game's own ground colours.

**Couldn't, or didn't:**
- The robot rides by road only. It never takes a train or the ferry, so real players will spend less time crossing Hibari, Old Town and Inari Hill, and the White Hills' share will rise a little. The pattern holds, though: the job list itself puts 6 of 13 White Hills drop-offs outside the White Hills.
- I didn't play by hand, and I checked landmarks only at the spots pictured, not from every road.
- The route finder doesn't know the paths onto station platforms, so a few station-to-station road numbers come out too high. Minato to Old Town's 191 is one; it's 45 apart.
- Train times are estimates from track length and speed, plus a few seconds to call and board.
- The map was measured on 0.237v. The ferry code in my tab was 0.238v's after a reload. The land, roads, bridges and railway didn't change between them.
- As I finished, the other session began changing `src/world/land.js` (not yet saved as a version) so that viaducts can be raised where a ship passes. That looks like option A being built. All my heights are from before that change.
- I didn't update CONTEXT.md. The main session logs this review.
