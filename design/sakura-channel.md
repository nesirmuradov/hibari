# The Sakura channel and the island ferry

Asked for on 9 November 2026 (prompt 19): "do the agent's all of the suggestions", "Ferry could be smaller too", and "if we separate the Sakura isle, ferry can return from the water that will be available from there after the update so that we dont go to right edge side of the map".

![The ferry's sea roads now, and the old way down the east edge](ferry-network.jpg)

## What the map allowed

Cutting Sakura off from the city opens a channel, but on its own it doesn't open a way for the ferry. I measured the heights from the game's own data:

- South of the channel, the water is shut in by the road bridge from Wajima (the ring isle) to the city's tip, which is only 1.4 to 2.0 high.
- Further south, the loop line's long sea bridge, 1.5 to 1.8 high, the lowest on the map, cuts Kojima Bay off from Minato's outer sea.
- The expressway, between them, is 4.2 to 4.6 high where the ferry passes. That's high enough.

So the channel needed two more changes: a lift bridge on the Wajima road, and a hump in the loop line's sea bridge. Both were done the way the first lift bridge and the raised viaducts were in 0.239v.

## What was built (0.242v)

- **The Sakura channel.** The grass that joined Sakura to the city's tip is now water. It's about 8 units wide at its narrowest, three times the ferry's width, like the narrow Ondo strait in Japan. Sakura's locked gate now holds, since there's no way round it. The road from Wajima to the city moved a little east to make room. It now crosses the channel's mouth on a longer bridge.
- **The Wajima lift bridge.** The middle of that bridge rises for the ferry, with towers, barriers, lamps and the bell, like the one on the Tobishima causeway. The cars wait at the barriers.
- **A hump in the loop line.** The sea bridge east of where the expressway crosses over the line climbs gently to 4 units high where the ferry passes, and comes down again before Minato station. The steepest climb is 1 in 7.2, the same as the Tobishima viaduct's.
- **A smaller ferry.** It's three quarters of its old size: 2.4 units wide and 2.7 tall, from 3.2 and 3.65. Minato's own ferry, the same boat, is smaller too.
- **The ferry's new way.** From Minato it sails west, under the hump and the expressway, up Kojima Bay, under the Wajima lift bridge and through the channel into the middle sea. From there it branches west to Hibari and east to Old Town West, or goes north up the Tobishima strait to Shimizu, and on along the north to Miharashi. It no longer sails down the east edge. The sea roads are a small network now, like roads, and a trip takes the way through it.
- **Four island piers.** The map review suggested a second, small boat round four new piers. I put the piers on the same ferry instead, since its new way passes right by them. One ferry and one map is easier to learn than two boats. They are Sakura Pier (opens with j1, the gate), Lighthouse Pier (l2), Fuji-minami below the White Hills (y1), and Old Town West, open whenever the ferry is.
- **Piers that meet the land.** This was your first two pictures. A pier used to start low, at the foot of the cliff, a step of 0.7 to 1.8 below the end of its road. Every pier now starts level with its road at the top and slopes gently down to the water, like a gangway. On a high shore its deck stays no more than 1.2 below the road. The harbour's piers in Minato are almost unchanged.

![Under the hump, under the expressway, under the Wajima lift bridge with the traffic waiting, and through the channel past Sakura](sakura-channel.jpg)

![The piers](piers.jpg)

## Times aboard

At the cruising pace with you aboard (11 units a second). Space still skips.

- Minato to Hibari: 29 to 32 seconds (85 before).
- Minato to Shimizu: 34 seconds.
- Minato to Miharashi: 55 seconds (41 before, by the east edge). It's the one trip that got longer, as the price of not using the east edge.
- Hibari to Shimizu: 26 seconds.
- Shimizu to Miharashi: 26 seconds.
- Minato to Sakura: 18 seconds.
- Sakura to Lighthouse: 11 seconds.
- Lighthouse to Fuji-minami: 9 seconds.
- Old Town West to Hibari: 16 seconds.

All 12 trips between the first four ports were sailed, and 8 more to and from the new piers. Each one ended at the right pier. A ferry that comes to fetch you comes in from the side with no lift bridge if it can, and swings round at the pier, which is quicker than waiting for a bridge.

## Also in 0.242v, from the map review

- **The trains wait for you on the first job and the ride home.** While you carry a1 or ride home with Hinata (z1), the loop line's trains don't set off along the stretch with the crossing on your way, and a train stopping at Chaya no longer shuts the crossing just past its platform. In a test of 150 seconds, those two crossings were shut 0 seconds, against 5 and 22 seconds normally.
- **Okami's letter rides home with Hinata (y3).** It used to send you 448 units from the White Hills to the post office in the middle of their chapter, and 390 back. Now it waits for the blue letter. Pick it up at the inn on the way home, and Genzo reads it as Hinata gets back: "And one from Okami. 'Your knees. My hot spring.' The ninth time of asking." Hinata: "Then go. I'll come and hold the towel." If you ride straight home without it, you can still take it after.
- **The city's houses keep their places.** The city's buildings used to be laid out with one long run of dice, so moving any road reshuffled every house after it. Now each row of buildings, and each plot, has dice of its own, so a change to a road only changes the houses along it. This shuffled the city's houses once, in this version. They're still the same kinds, rows and streets.
- **A bug found on the way.** Raising part of a railway bridge used to delete the rest of it from the list of bridges, so its piers would have gone missing. The rest now stays a bridge.

## How it was checked

- Every fixed object on the map, before and after (on the same save, with the same city dice): the only changes are in the channel and along the moved road, at the hump, and along Sakura's and the city's new coasts.
- 20 ferry trips; the lift bridges going up and down with the traffic waiting; pictures of each new and old pier from four sides.
- The robot played the whole game from the very start: all 70 jobs, 193 stamps in 2,292 game seconds, no errors. It picked up Okami's letter after the blue letter and handed it over with Hinata.
- Not checked: by hand, at night.
