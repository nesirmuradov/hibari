# The railway

**This was the first line, in 0.212v. It's now part of the red loop: see [railway-network.md](railway-network.md).**

Asked for on 8 November 2026: trains, track, bridges just for trains, crossings at right angles to the road with lights and barriers that stop the traffic, stations where the train stops, and riding the train from A to B as a shortcut. This is the plan for 0.212v.

## The first line: the Hibari Line

One line across the farmlands. It starts beside the post office in Hibari, runs north past the bridge to Inari Hill, crosses the inlet on a bridge of its own, and climbs to Takimi, below the falls.

- **Three stations.** Hibari, by the post office and Genzo's shed. Inari-mae, by the bridge to Inari Hill. Takimi, by the road up to the falls and the bridge to the Tea Hills.
- **Why there.** By road, the post office to the falls is the longest ride on the farmlands: all the way round by Millford. The train goes straight up the middle. Later in the game, it's the quick way back to the shed from the north.
- **It runs from the start.** It never leaves the farmlands, so it can't get you round a road block.

## The train

- A two-car country train, cream with a red band, and a post wagon at the back. Japanese trains really did carry the post in vans of their own, until 1986.
- It goes up and down the line all day, stopping at every station. The line is a single track, like most country lines in Japan.
- Its windows light up after dark. It toots at the crossings, and the wheels go ga-tan, go-ton.

## Riding it

- Ride onto the platform while the train is in, and a card asks where you're going. Choose a station, and your vehicle rolls onto the post wagon. You watch the island go by, and you get off at the other end.
- When it isn't in, the card says how long until it comes.
- The clocks on your deliveries keep running, so it's a race against the road. Mochi comes too.

## Crossings

- Wherever the track meets a road, it crosses it at right angles. Each crossing has striped barriers, two red lights that flash in turn, and the bell.
- They come down a few seconds before the train and go up once it's gone. Cars wait behind them, so does Auto, and you can't ride through.
- If anything is on the track, the train waits and toots until it's clear. Nothing can be hit.
- A low fence runs along the track, so the only ways across are the crossings and the stations.

## Later lines

Two more, each opening with its region so that the train never gets you round a road block:

- **To the Tea Hills,** over a bridge of its own. The storm that brought the cedar down on the road brought trees down on the line too, and it reopens when Ren clears them (job c2).
- **To Old Town,** beside the Akabashi Bridge. The railway bridge is vermilion as well, and it waits for the same paint (job s5).

## As built, in 0.212v

- **The line** is 174 units of track with three stations. Hibari is at 13 units along, Inari-mae at 74 and Takimi at 166. It crosses three roads, at angles of 80 to 87 degrees: the road east from the post office, the road to the bridge for Inari Hill, and the road below the falls. Its bridge over the inlet is 30 units long.
- **Where it runs** was chosen with `tools/route-check.js`, which tries a line and reports what it crosses and runs into. The first try ran right through the farmlands' torii, so the line moved 5 units east of it.
- **The train** tops out at 360 map pixels a second, which is about 78 km/h on Biscuit's scale. A round trip takes about 69 seconds, so the longest wait for it is a little over a minute.
- **Against the road:** Hibari to Takimi is 288 units by road and 155 by rail, and Inari-mae to Takimi is 246 by road and 93 by rail. On Biscuit at full speed, Hibari to Takimi is about even with the train, once you count the stop at Inari-mae. Inari-mae to Takimi is much quicker by train, and so is anything on a slow vehicle.
- **What moved on the island.** Trees, rocks, poles, houses and fields keep off a band along the track, the platforms and the ways to them, the way they keep off roads. Compared with 0.211v, every house is where it was: one that would have stood on the track is simply left out, without changing where the next one goes. About 75 trees near the line are gone. The crop fields on the Inaho plains and in the Tea Hills were laid out afresh once, because from the third stretch of farmland on, each stretch is now laid out on its own, so the railway can't shift fields anywhere else. The check is a map of everything solid, compared before and after.
- **Checked:** 10 minutes of the train running on its own made 36 station stops, never got stuck, and no car ever drove through it. Riding into a crossing at four different moments as the train came, you were never inside the train.

## Not done yet

- A second train, so the wait is shorter. It would need a passing loop at Inari-mae.
- The lines to the Tea Hills and to Old Town, above.

