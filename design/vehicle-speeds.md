# Vehicle speeds

Asked for on 9 November 2026 (prompt 18): "Speed of the vehicles are not balanced. Check that."

## How it was checked

Every one of the 17 vehicles rode the same two courses, driven the way a careful player drives with the keys: steering for a point a little way along the road, and easing off before a bend it couldn't take any quicker. The traffic was out of the way, and engine upgrades were off.

- **The countryside loop:** 676 units, from Hibari up the west, over to the Tea Hills and back by Inari Hill.
- **The town loop:** 791 units round Old Town, the castle, the harbour and the market, with tight corners.

Each vehicle rode each course three times, and the table gives the middle result. The same vehicle can still differ by about half a unit a second from one run to the next, so only bigger changes count. The test is kept as `tools/vehicle-bench.js`, to run again whenever a vehicle changes.

## What was wrong

- **The fastest ones crashed all the time.** The cafe racer and the kei sports car had top speeds of 17 to 18 units a second (Biscuit's is 13), far more than the island's roads let you use. In town they were no quicker than Biscuit, and they bumped into walls 25 to 45 times a lap. Bumps hurt fragile parcels.
- **The hill jeep got stuck in town,** scraping round corners: 92 bumps a lap, and less than half its speed in the countryside.
- **The rally hatchback was as quick as the sports car** in the countryside, with 4 boxes and a seat, as well as being the quickest off the road.
- **The big vehicles were a struggle in town:** the kei truck and the parcel van were slow to pick up and needed a lot of room to turn.

What was fine and kept: the shape of the ladder. The human-powered ones are the slowest, the roomy ones are slower than the small ones, Biscuit is the best all-rounder, and the post scooter, which you buy early, is close behind her.

## What changed (0.241v)

- **Cafe racer:** top speed 17.2 to 15.6 units a second, and a little gentler off the mark. Still the quickest bike, but in town it no longer flies into walls.
- **Kei sports car:** top speed 17.8 to 16.4, but it turns tighter and grips better. It's now the quickest thing on the island in town and in the country, as its card says.
- **Rally hatchback:** on the road it's now about as quick as Biscuit (top 14.1 to 13.1). On grass, sand and snow it's as quick as before, which is what it's for.
- **Hill jeep:** picks up quicker and turns tighter (top 11 to 11.6). It's still the slowest car on the road, as its card says.
- **Kei truck, boxy hatchback and parcel van:** a little quicker to pick up and a little tighter to turn. The kei truck's and the hatchback's top speeds went up a little (10.5 to 10.9, and 12.2 to 12.8).
- **Little convertible:** a touch lower top speed (14.5 to 14.1) and a little tighter to turn.
- **Not changed:** the kick scooter, the unicycle, the cargo bike, the rickshaw, the red post scooter, the sidecar scooter, Biscuit, the tuk-tuk and the post trike. Engine upgrades still add the same.

## The numbers

![Average speed round the two test rides, before and after](vehicle-speeds.png)

Average speed round each course, in units a second (Biscuit's top speed is 13), before and after. Boxes are how much each carries.

| Vehicle | Boxes | Price | Opens with | Countryside | Town | Bumps in town |
|---|---|---|---|---|---|---|
| Kick scooter | 1 | free | the start | 6.3 → 6.5 | 6.5 → 6.4 | 0 → 1 |
| Unicycle | 1 | 15 | the start | 5.2 → 5.4 | 5.3 → 5.4 | 3 → 3 |
| Rickshaw and runner | 2 | 60 | s5 | 5.6 → 5.7 | 5.6 → 5.5 | 0 → 4 |
| Cargo bike | 4 | 60 | c2 | 7.0 → 7.2 | 6.8 → 6.8 | 4 → 2 |
| Red post scooter | 3 | 80 | the start | 10.6 → 10.6 | 10.1 → 10.0 | 2 → 1 |
| Sidecar scooter | 4 | 110 | s3 | 9.4 → 9.6 | 9.0 → 8.9 | 1 → 1 |
| Biscuit | 3 | a gift | x1 | 11.1 → 10.6 | 10.8 → 10.5 | 1 → 5 |
| Cafe racer | 1 | 200 | k5 | 13.0 → 12.7 | **8.1 → 11.6** | **45 → 5** |
| Tuk-tuk | 4 | 130 | e3 | 8.6 → 7.7 | 8.3 → 8.4 | 2 → 1 |
| Post trike | 6 | 180 | s5 | 8.0 → 7.9 | 7.9 → 8.0 | 1 → 0 |
| Kei truck | 6 | 200 | b5 | 8.9 → 9.6 | 7.4 → 7.9 | 18 → 16 |
| Walk-through parcel van | 12 | 320 | k3 | 7.8 → 7.8 | 6.3 → 7.0 | 24 → 11 |
| Little hill jeep | 4 | 190 | f3 | 9.8 → 9.4 | **4.1 → 8.7** | **92 → 14** |
| Boxy hatchback | 4 | 180 | s5 | 10.7 → 10.8 | 8.6 → 8.6 | 14 → 20 |
| Little convertible | 2 | 210 | o1 | 9.5 → 10.8 | 9.1 → 8.8 | 22 → 21 |
| Rally hatchback | 4 | 230 | x2 | **12.2 → 11.1** | 8.9 → 9.3 | 27 → 20 |
| Kei sports car | 1 | 280 | y4 | 13.7 → 13.1 | **9.6 → 12.0** | **24 → 6** |

The ladder now, quickest first, by the average of the two courses: the kei sports car, the cafe racer, Biscuit, the post scooter, the rally hatchback, the convertible, the hatchback, the sidecar, the jeep, the kei truck, the tuk-tuk, the post trike, the parcel van, the cargo bike, the kick scooter, the rickshaw and the unicycle. The fewer boxes, the quicker, on the whole.

Cars are still slower than the scooters in town: that's what you give up for the room and the seat. In the countryside they're as quick or quicker.

## A gentler climb (0.259v, prompt 44)

Asked for on 11 November 2026: "first moped we get after delivering with scooter is way too fast. Player should feel the incremental change as they will need to upgrade their vehicles."

**What was wrong.** The first thing you buy, the red post scooter (80 coins), took you from 6.5 to 11.75 units a second: almost three quarters of the whole way from the kick scooter to Biscuit, in one go. After that, most of what you could buy was barely quicker, or slower, so upgrades didn't feel like upgrades.

**What changed.** Top speeds were set on an even climb, in the order things open up and cost: about a third quicker for the first step, then steps of roughly a tenth to a sixth. The roomy ones stay slower than the quick ones of the same time. The kick scooter, the unicycle, the rickshaw and Biscuit didn't change. Engine upgrades still add 8.4% each (three of them take the post scooter to 10.6).

Top speed on the road, in units a second, in the order each opens (Biscuit's 13 is the yardstick):

| Vehicle | Boxes | Price | Opens with | Top before | Top now |
|---|---|---|---|---|---|
| Kick scooter | 1 | free | the start | 6.5 | 6.5 |
| Unicycle | 1 | 15 | the start | 5.4 | 5.4 |
| Red post scooter | 3 | 80 | the start | 11.75 | **8.5** |
| Kei truck | 6 | 200 | b5 | 10.9 | 8.75 |
| Cargo bike | 4 | 60 | c2 | 7.25 | 7.0 |
| Tuk-tuk | 4 | 130 | e3 | 9.4 | 8.25 |
| Little hill jeep | 4 | 190 | f3 | 11.6 | 9.9 |
| Sidecar scooter | 4 | 110 | s3 | 10.75 | 9.1 |
| Post trike | 6 | 180 | s5 | 8.9 | 8.0 |
| Boxy hatchback | 4 | 180 | s5 | 12.8 | 10.6 |
| Rickshaw and runner | 2 | 60 | s5 | 5.75 | 5.75 |
| Little convertible | 2 | 210 | o1 | 14.1 | 11.6 |
| Parcel van | 12 | 320 | k3 | 9.1 | 8.4 |
| Cafe racer | 1 | 200 | k5 | 15.6 | 13.4 |
| Biscuit | 3 | a gift | x1 | 13.0 | 13.0 |
| Rally hatchback | 4 | 230 | x2 | 13.1 | 12.5 |
| Kei sports car | 1 | 280 | y4 | 16.4 | 14.75 |

The quick line you'd climb now goes 6.5, 8.5, 9.9, 10.6, 11.6, 13.0, 13.4, 14.75.

**Timed on the two test rides** (`tools/vehicle-bench.js`, one run each, on a late save, 11 November). Average speed, countryside / town, before → now: post scooter 9.6 / 10.3 → 8.0 / 7.8; kei truck 8.2 / 9.4 → 7.5 / 8.0; sidecar 8.8 / 9.3 → 8.3 / 8.3; tuk-tuk 8.6 / 8.5 → 7.3 / 7.7; jeep 10.3 / 10.3 → 9.1 / 9.0; hatchback 10.2 / 11.1 → 8.8 / 9.6; convertible 9.2 / 11.8 → 10.4 / 10.3; parcel van 8.0 / 8.0 → 7.5 / 7.4; cafe racer 10.7 / 12.7 → 11.3 / 11.5; rally 11.5 / 11.5 → 10.8 / 11.1; kei sports 13.5 / 13.6 → 12.4 / 12.7. Unchanged ones: kick 6.3 / 6.4, Biscuit 11.2 / 11.2.

**The Swift stamp.** Its clock is the quickest way there at 7.9 units a second (`swiftPace`, 126 map pixels), times 1.3, and longer on anything with a lower top speed than that. So anything with an engine needs to average about 6.1 units a second, and the kick scooter about 5. Every vehicle with an engine still averages 7.3 or more on the test rides, the same kind of margin the kick scooter has always had. Nothing needed changing. The play robot missed Swift on only 2 of 76 jobs.

**Seen, not fixed:** the bench's own driver gets the post trike stuck at the fork just south of Castle Hill (386, 94) at its new speed, on the town ride, two runs out of two; at its old speed it gets through. The road there is open. It looks like the bench's line, not the game, but it's worth a look by hand.
