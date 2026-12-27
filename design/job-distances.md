# Job distances (version 0.213v)

Checked on 8 November 2026. Nothing in the game was changed. The map is [job-map.png](job-map.png).

## How to read the numbers

- **Game seconds** are what the game itself reckons a ride takes: road length at 126 map pixels a second. The swift stamp gives you 1.3 times that.
- **Biscuit** really rides at 208 pixels a second, so a ride takes about 0.6 of the game seconds.
- **Kick scooter** tops out at 104 pixels a second, so a ride takes about 1.2 times the game seconds (a bit more with corners). It also holds only one box.
- 1 map unit is about 1 metre (Biscuit's 208 px/s is 45 km/h). "Straight" in the table is the straight-line distance in metres, pickup to drop-off.
- I played the jobs in the order the test robot would choose them (nearest thing first), on the roads the player has at that point. Road blocks were opened one by one as their jobs were done. A real player will choose a different order in places, but the distances between people do not change.
- **A thing to know about post boxes:** every open box hands over every open letter. So a letter can be picked up at the box nearest where it goes, and then it is a very short ride. A "long" box job is only really long when the player is far from it. I took the nearest box to where the player was. Where it matters I give the shortest case too.
- The game's roads treat the Tea Hills bridge (c2) as always open. Only eight roads are really closed at the start (the Inari bridge until b5, Hanare until s3, Akabashi until s5, the three isle bridges, the White Hills road until y1, and Tobishima until y12).

## Summary

- **70 jobs.** A typical ride is about 24 game seconds (the middle one). The average is 33, pulled up by a few very long ones.
- **Longest:** y11 (116 s), y12 (113 s) and y1 (93 s), then l6 (87 s), k4 (85 s), k5 (79 s), y3 (76 s), l5 (75 s). The first two are the Tobishima "forty metres the long way round" joke, so they are on purpose, but two minutes is a lot.
- **Shortest:** about 15 jobs are under 8 seconds (a1, d1, e2, e3, f2, s1, k2, k3, o1, w1, n1, n2, y4, y5, z2). k2, k3 and o1 are 5 to 9 metres from the pickup. Two of them (n1, n2) are two letters to the same man, 0 to 3 seconds apart.
- **The whole game** is about 38 minutes of riding at the game's pace. That is about 23 minutes on Biscuit and about 46 on a kick scooter. About 6 minutes of the game-pace time is empty riding between a drop-off and the next pickup.
- **Who sees the most traffic:** Aya (5 jobs), Tono (5), Hiro (4 to him, 3 from him), Ren's cabin (5 visits). Ren's cabin and Aya's pond are about 190 m apart, and the game sends you between them five times.

### The biggest problems

1. **The lighthouse is visited twice** (l5, then l6). From Nagi to Teru is 97 s, then 84 s empty back to Akari, then 87 s to Teru again, then 93 s to Yuki. This is the "A to B, back to A, to B again" the tester felt. About 6 minutes for two letters.
2. **Old Town to the mill and back** (k4 then k5): 95 s out, 79 s back, about 3 minutes, over 300 m each way.
3. **Old Town to Genzo and back** (x1 then x2): 22 s empty, 57 s, then 51 s back. About 2 minutes.
4. **y3 sends you to Genzo (81 s) and straight back north** to Tobishima and the Tea Hills for y11, y12 and y10, then back to Genzo for h1. Genzo is crossed three times when once would do.
5. **The first jobs after a1, a2, a3 are far.** b1 (Mio) and b2 (Ren) are 35 and 44 game seconds, which is 42 and 53 seconds on a kick scooter, one way. c4, c1 and c2 are the same.
6. **Ren's cabin and Aya's pond** (b2, c2, c3, s2, s3) are about 45 to 50 game seconds apiece, five times. The train helps a little (below).
7. **d2** is 59 s from the Tea Hills back to Inari Hill, and **e1** is 56 s from Chiyo to Hiro, with no train for either. (y1 looks like 93 s but only from the lighthouse box. See suggestion 11.)
8. **Two letters to Nagi** (n1 and n2) from the same box, 15 m away, a few seconds apart. They feel like one job.
9. **Piles of tiny jobs:** d1, e2, e3 (Tea Hills, 1 to 4 s), f2 and s1 (Inari Hill, 2 to 3 s), k2, k3 and g1 (Lantern Row, 1 s each), y4 and y5 (the potato joke, 2 to 3 s).
10. **Empty rides:** 84 s (to Akari for l6), 58 s (to the blue letter), 42 s (to Chiyo for s4), 31 s (to Nagi for l5), 22 s (to Kuro for x1), 19 s (y10), 18 s twice (the first Tea Hills box, d1/d2).

## The opening jobs, and which suit a kick scooter

Kick scooter: 6.5 m a second, one box, nothing breaks on it, and a delivery pays about 15 to 25 coins. The red post scooter costs 80, so a player has it after about four deliveries.

| Job | Ride (game s) | Kick scooter | Straight | Suits the kick? |
|---|---|---|---|---|
| a1 post office to Hiro | 4 | about 5 s | 33 m | Yes. Almost too short, but fine as the very first job. |
| a2 to Aya, duck pond | 12 | about 15 s | 76 m | Yes. |
| a3 to the scarecrow | 18 | about 22 s | 69 m | Yes. |
| b3 tofu, Hiro to Tetsu (Wara Hollow) | 20 | about 24 s | 77 m | Yes. Tofu is fragile and nothing breaks on a kick. |
| b5 Tetsu's letter to Haru (box at Wara Hollow) | 20 | about 24 s | 69 m | Yes. It chains straight off b3 and is the way home. |
| b4 find Mochi, bring him to Aya | 50 (Aya, out to Wara Hollow and back) | about 60 s | 0 m (same place) | Just about. Mochi takes no box, so it is fine on one box. Better handed over near Wara Hollow, see below. |
| b1 to Mio at the mill | 35 | about 42 s | 134 m | No, too far for the third or fourth job. |
| c1 flour, Mio back to Hiro | 35 | about 42 s | 138 m | No. Comes with b1. |
| c4 scarecrow's reply to Kenta | 31 | about 38 s | 155 m | No. It is picked up near Mio, so it only makes sense on the b1 trip. |
| b2 to Ren's cabin | 44 | about 53 s | 184 m | No. The longest of the opening jobs. The train makes it about 36 game seconds. |
| c2 hot bread to Ren | 48 | about 58 s | 171 m | No. The bread cools. By now the player should have a moped. |
| c3 Ren back to Aya | 50 | about 60 s | 187 m | No. |

If the player rides straight from the start to the box nearest each drop-off, the numbers are much smaller: a2 4 s, a3 5 s, b1 3 s, then they are doing the long ride empty instead. Either way the distance has to be covered.

**What the kick can do well:** a1, a2, a3, b3, b5 and b4. Six jobs, every ride under 25 seconds apiece except Mochi. That is enough to earn the moped (about 5 deliveries) and learn the first area, Hibari, the pond, the plains and Wara Hollow.
**What it can't:** the whole Mizuno/Ren side (b1, b2, c1, c2, c3, c4). Those should be gated to after the moped.
**One box:** with one box the kick takes a single letter at a time. a1, a2 and a3 are all waiting in the post office box at the start, so the player will carry one, deliver it, and come back (or find the nearer box: box 2 is 33 m from Aya, box 3 is 35 m from the scarecrow). That is a lot of riding for 4-second jobs. See suggestion 2.

## Every job, in the order a player meets them

Ride is pickup to drop-off in game seconds. Kick is roughly 1.2 times that. Straight is metres. Flags: **TOO LONG** is over 90 s, **long** is 40 to 90 s, **too short** is under 8 s. Over 40 s in the first ten jobs also counts as too long for a kick scooter (b1, b2, c4, c2).

| # | Job | From to | Ride (game s) | Kick s | Straight (m) | Flag | Note |
|---|---|---|---|---|---|---|---|
| 1 | a1 | post box to Hiro (bakery) | 4 | 5 | 33 | too short | Very short, fine as the first job |
| 2 | a2 | post box to Aya (duck pond) | 12 | 15 | 76 |  |  |
| 3 | b4 | Aya (duck pond) to Aya (duck pond) | 50 | 60 | 0 | long | Round trip to Wara Hollow and back to Aya (no box needed) |
| 4 | a3 | post box to the scarecrow | 18 | 22 | 69 |  |  |
| 5 | b1 | post box to Mio (mill) | 35 | 42 | 134 |  | Long for a kick scooter; rail helps little |
| 6 | b2 | post box to Ren (cabin) | 44 | 53 | 184 | long | Long for the early game; train helps |
| 7 | c4 | post box to Kenta (Hibari well) | 31 | 38 | 155 |  | Long for the kick scooter |
| 8 | c1 | Mio (mill) to Hiro (bakery) | 35 | 42 | 138 |  | Mill and back again with b1 |
| 9 | b3 | Hiro (bakery) to Tetsu (Wara Hollow) | 20 | 24 | 77 |  |  |
| 10 | b5 | post box to Haru (Hibari) | 20 | 24 | 69 |  |  |
| 11 | c2 | Hiro (bakery) to Ren (cabin) | 48 | 58 | 171 | long | Hot bread, long ride |
| 12 | d1 | post box to Chiyo (tea house) | 1 | 1 | 11 | too short | Pickup beside drop-off |
| 13 | e2 | post box to Fumi (tea rows) | 4 | 5 | 24 | too short | Short |
| 14 | e3 | Fumi (tea rows) to Chiyo (tea house) | 4 | 5 | 26 | too short | Short |
| 15 | e4 | post box to Nao (ice stall) | 12 | 15 | 47 |  |  |
| 16 | e5 | Nao (ice stall) to Fumi (tea rows) | 14 | 17 | 68 |  |  |
| 17 | e1 | Chiyo (tea house) to Hiro (bakery) | 56 | 68 | 167 | long | Long single haul, no train |
| 18 | c3 | Ren (cabin) to Aya (duck pond) | 50 | 60 | 187 | long | Ren to Aya again; train helps |
| 19 | d2 | post box to Kichi (Inari shrine) | 59 | 71 | 100 | long | Long, back across the map |
| 20 | f2 | post box to the stone fox | 2 | 2 | 11 | too short | Hardly a ride |
| 21 | s1 | post box to Kichi (Inari shrine) | 3 | 4 | 17 | too short | Hardly a ride |
| 22 | f3 | post box to Kenta (Hibari well) | 23 | 28 | 50 |  |  |
| 23 | f1 | Kichi (Inari shrine) to Aya (duck pond) | 30 | 36 | 151 |  |  |
| 24 | s2 | Kichi (Inari shrine) to Ren (cabin) | 48 | 58 | 138 | long | Ren visited again |
| 25 | s3 | Ren (cabin) to Aya (duck pond) | 50 | 60 | 187 | long | Ren to Aya again; train helps |
| 26 | s4 | Chiyo (tea house) to Kichi (Inari shrine) | 24 | 29 | 110 |  | 42 s empty ride to the pickup |
| 27 | s5 | Sana to paint crew (Akabashi) | 37 | 45 | 84 |  |  |
| 28 | k1 | post box to Akari (Lantern Row) | 31 | 38 | 153 |  |  |
| 29 | g1 | post box to Kuro (ink shop) | 32 | 39 | 145 |  | Same pickup as k1 and m1 |
| 30 | k2 | post box to Kuro (ink shop) | 1 | 1 | 7 | too short | 7 m from the box |
| 31 | k3 | Kuro (ink shop) to Akari (Lantern Row) | 1 | 1 | 9 | too short | 9 m, next door |
| 32 | m1 | post box to Madam Uo (fish market) | 32 | 39 | 189 |  |  |
| 33 | m2 | Madam Uo (fish market) to Tono (castle gate) | 21 | 25 | 89 |  |  |
| 34 | o1 | post box to Tono (castle gate) | 1 | 1 | 5 | too short | 5 m from the box |
| 35 | k4 | post box to Mio (mill) | 85 | 103 | 304 | long | BACK AND FORTH: Old Town to the mill and back (k4, k5) |
| 36 | k5 | Mio (mill) to Akari (Lantern Row) | 79 | 96 | 307 | long | BACK AND FORTH: the way back to Akari |
| 37 | i1 | post box to Goro (noodle cart) | 8 | 10 | 31 |  |  |
| 38 | w1 | Goro (noodle cart) to Akari (Lantern Row) | 5 | 6 | 30 | too short | Short |
| 39 | i3 | post box to Madam Uo (fish market) | 18 | 22 | 82 |  |  |
| 40 | i2 | post box to Nagi (ferry pier) | 21 | 25 | 78 |  |  |
| 41 | n1 | post box to Nagi (ferry pier) | 3 | 4 | 15 | too short | Two letters to Nagi, 0 to 3 s apart |
| 42 | n2 | post box to Nagi (ferry pier) | 3 | 4 | 15 | too short | Two letters to Nagi, 0 to 3 s apart |
| 43 | i4 | post box to Tono (castle gate) | 23 | 28 | 71 |  |  |
| 44 | x1 | Kuro (ink shop) to Genzo (post office) | 57 | 69 | 243 | long | BACK AND FORTH: Old Town to Genzo and back (x1, x2); 22 s empty ride first |
| 45 | x2 | post box to Kuro (ink shop) | 51 | 62 | 238 | long | BACK AND FORTH: Genzo to Kuro again |
| 46 | j1 | post box to Mr Sato | 34 | 41 | 115 |  |  |
| 47 | l1 | post box to Shio (Kojima bridge) | 37 | 45 | 148 |  |  |
| 48 | l2 | post box to Ebi (Kojima) | 8 | 10 | 59 |  |  |
| 49 | j3 | post box to Hiro (bakery) | 24 | 29 | 101 |  |  |
| 50 | l3 | Nami (Kojima beach) to Kenta (Hibari well) | 23 | 28 | 139 |  |  |
| 51 | j4 | Hiro (bakery) to Mr Sato | 19 | 23 | 102 |  |  |
| 52 | l4 | post box to Nami (Kojima beach) | 24 | 29 | 145 |  |  |
| 53 | j2 | Momo to Tono (castle gate) | 46 | 56 | 189 | long | Long |
| 54 | l5 | Nagi (ferry pier) to Teru (lighthouse) | 75 | 91 | 180 | long | Long, and 31 s empty ride first |
| 55 | l6 | Akari (Lantern Row) to Teru (lighthouse) | 87 | 105 | 128 | long | BACK AND FORTH: lighthouse visited twice (l5, l6); 84 s empty ride first |
| 56 | y1 | post box to Yuki (Old Town north) | 93 | 113 | 146 | TOO LONG | Too long from the lighthouse box (see note on boxes) |
| 57 | y8 | post box to Madam Uo (fish market) | 22 | 27 | 85 |  |  |
| 58 | y2 | post box to Okami (Frostholm inn) | 23 | 28 | 127 |  |  |
| 59 | y9 | Madam Uo (fish market) to Mitsu (Tobishima) | 39 | 47 | 201 |  |  |
| 60 | y6 | post box to Tono (castle gate) | 22 | 27 | 121 |  |  |
| 61 | y7 | post box to Kaze (watchtower) | 35 | 42 | 109 |  |  |
| 62 | y4 | Sumi (potato cart) to Tomo (frozen lake) | 3 | 4 | 16 | too short | Hardly a ride (the joke) |
| 63 | y5 | Tomo (frozen lake) to Sumi (potato cart) | 2 | 2 | 16 | too short | Hardly a ride (the joke) |
| 64 | y3 | Okami (Frostholm inn) to Genzo (post office) | 76 | 92 | 275 | long | BACK AND FORTH: Frostholm to Genzo, then straight back north |
| 65 | y11 | Mitsu (Tobishima) to rock crew | 116 | 140 | 23 | TOO LONG | Intended joke (40 m the long way round), but 2 minutes |
| 66 | y12 | rock crew to Mitsu (Tobishima) | 113 | 137 | 23 | TOO LONG | Intended joke, but nearly 2 minutes |
| 67 | y10 | Fumi (tea rows) to Okami (Frostholm inn) | 34 | 41 | 146 |  | 19 s empty ride first |
| 68 | h1 | Genzo (blue letter) to Hinata (Fuji shrine) | 62 | 75 | 329 | long | 58 s empty ride first; the big finale ride |
| 69 | z1 | Hinata (Fuji shrine) to Genzo (post office) | 59 | 71 | 329 | long | Long on purpose |
| 70 | z2 | post box to Genzo (post office) | 6 | 7 | 5 | too short | Short, end of the game |
Where a job is picked up at "post box" it means the nearest open box to where the player was. "Hiro (bakery)" and similar are the person's name and place.
The empty ride before each pickup is not in the table. The long ones are in the biggest problems list above.

## The train

The Hibari Line has three stations: Hibari (125, 222), Inari-mae (111, 162) and Takimi (97, 72). It only serves the farmlands, so it helps little.

- It saves a bit on the Ren and Aya rides: b2 (44 to about 36 game s), c2 (48 to about 31), c3 and s3 (50 to about 40). A bit more on a kick scooter, because the train is faster than the kick and the road parts are shorter.
- It does not help b1, c1, c4, s2 or a2. It is slower than the road for those once you add the walk to the station and the wait. I did not measure the wait for the train.
- It does nothing for anything east of the bay: Old Town, the harbour, the isles, the White Hills, Tobishima, the lighthouse, and the Tea Hills (no station there). That is where all the worst rides are (k4, k5, x1, x2, y3, h1, z1, l5, l6, y1).
- Takimi station is 43 m from Ren's cabin and 47 m from Mio's mill. Both are good places for a station, if the line ever gets a second use.

## Suggestions

Story changes need your call. I only say what each would do to the distances.

1. **Letters in the post box can be picked up beside the person they go to.** This is the reason so many jobs are tiny (d1, f2, s1, k2, o1, n1, n2, i-jobs): the story says one person writes to another far away, but the game lets you pick the letter up next door to the receiver. Where the sender is far from the receiver, make the sender hand it over (`source: 'hiro'` and so on instead of `'box'`). For example d1 (Hiro to Chiyo) becomes about 150 m, f2 (Kenta to the fox) about 100 m, s1 (Chiyo to Kichi) about 110 m, n1 (Hiro to Nagi) about 270 m. This makes the rides real, but it makes the game longer, so use it on a few and not all. Best on d1, f2 and s1, which are the smallest.
2. **Starting on the kick: one box is the trouble.** The kick holds one letter. a1, a2 and a3 all wait in the Hibari post office box, so the player takes one, delivers it, and rides back (or finds the nearer box: box 2 is 34 m from Aya, box 3 is 35 m from the scarecrow). Either give the kick three boxes, or tell the player about the other boxes with the first trail. Letters are tiny, so three is fair.
3. **Open b1 and b2 later.** Make b1 need `['a1','b5']` and b2 need `['a2','b5']` instead of just a1 and a2. Then the kick plays a1, a2, a3, b3, b5 and Mochi (b4), which earns about 80 to 100 coins and the red post scooter, and the long Mizuno and Ren rides start only after that. c4 needs b1, so it follows by itself. Result: no ride over about 25 seconds on the kick until the moped is bought, apart from Mochi.
4. **Mochi (b4):** Aya, out to Wara Hollow and back (50 game s, about 60 on the kick). The player has by then been to Wara Hollow for b3 and b5. Move Mochi's hay to the barn near the pond (about 20 m from Aya) and the ride drops to about 10 seconds. The story line "hay at Wara Hollow" would need to change.
5. **Lighthouse twice (l5, l6):** make l6 need only `l2`, not `l5`, so the oil from Nagi and the big lantern from Akari go out together. The lighthouse is visited once. It saves about 84 + 87 game seconds, over 2 minutes of riding, and removes the worst back-and-forth. Check the story: the lantern is meant to come after the oil.
6. **y3 to Genzo:** make y3 need `y10` as well (`['y2','y10']`). Okami hands it over right where y10 is delivered, the player rides it to Genzo once, and h1 starts from Genzo. Saves about 80 s each way and stops Genzo being crossed three times.
7. **k4 and k5, the mill and back:** the longest round trip in the game (about 3 minutes). The cheap fix is to move the paper to Old Town: a papermaker on Lantern Row, and k4/k5 become 10 to 30 m rides. If the mill has to stay, then at least let Mio hand over the paper while you wait (she is a mill, it takes a minute) so there is only one visit, and accept the 85 s each way. That is still two long rides.
8. **x1 and x2, Genzo and back:** about 2 minutes plus a 22 s empty ride first. Have Genzo hand x2 over the moment x1 arrives (source `genzo`, not the box) so it is one stop. The 51 s ride back stays. If you can, make x1 something carried while heading home from the isle jobs rather than its own trip.
9. **y11 and y12:** the joke is good and the road really is blocked, so each way is about two minutes (116 and 113 s). Keep it once: open the Tobishima bridge when y11 is delivered (the crew "has the keys now"), so y12 is the 23 m it says it is.
10. **n1 and n2:** two letters to the same man, handed over together. Merge them into one letter, or send one of them to Goro (the noodle cart, 8 s from the box).
11. **y1 (93 s):** this is only the box next to the lighthouse. A player can ride to Old Town first and take y1 at the box there, so it costs nothing extra. It only looks long because of suggestion 5 above: l6 ends the player far from where y1 goes.
12. **Ren's cabin and Aya's pond** (b2, c2, c3, s2, s3): five trips of 45 to 50 game seconds. Give Aya a reason to be elsewhere for one of them (for example, c3 or s3 goes to Mochi on Inari Hill, a rider who now lives there), or move the cabin closer to Takimi station so the train helps more.
13. **Empty rides:** s4 (42 s to Chiyo): have Chiyo's board handed over at the rows by Fumi on e5, so it is picked up on a trip that is already going there. h1 (58 s from the post office to the White Hills for the blue letter): it comes from Genzo, so the 58 s is really the ride home after y10. Fine if y3 is moved (suggestion 6).

## Done in 0.215v

- **Suggestion 1, for seven letters.** d1 (from Hiro, with the bread for Ren), f2 (from Kenta), s1 (from Chiyo, with Aya's letter to Kichi), o1 (from Madam Uo, with the fish), n1 and n2 (both from Hiro at the bakery) and x2 (from Genzo).
- **Suggestion 5:** the lighthouse is one trip, and Teru's words work in either order.
- **Suggestion 8, with 10:** x1 no longer needs n1 and n2. The ride back from Genzo carries his reply and both ferry letters.
- **Suggestion 9:** the crew throw the keys, so the bridge opens with y11 and y12 is the short way.
- **Suggestion 6, done differently:** h1 no longer needs y3, so Okami's letter can go home with Hinata, instead of forcing a trip to Genzo and back.
- **Left for later:**
  - 2, 3 and 4 come with the new start.
  - 7, the mill, waits for the City Line.
  - 11 to 13 are small.
