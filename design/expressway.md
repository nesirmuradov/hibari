# The expressway

Asked for on 8 November 2026 (prompt 11): a highway bridge, two lanes each way, from Wara Hollow to Minato Harbour, along an orange line the user drew on the map. The line forked near the end, and Claude was to pick one ending. Built in **0.222v - The expressway**.

## The route, and why this ending

From the south road at Wara Hollow (where it bends, at (136, 270)), the expressway runs east along the farmland's south coast on the ground. Just before the beach it climbs onto a long concrete bridge, out over the bay south of Akabashi Isle and the Kojima islands, alongside the railway's sea bridge. It turns north, passes over the railway at (277.6, 281.6), and comes in beside it to Minato's quay at (306, 238), where the street goes on into the city.

The user's line forked south of Kojima. One ending went straight east to the far south quay; the other curved north-east into Minato's west side. Claude picked the north-east one:
- It lands in Minato itself, near the station and Old Town, so it's a real shortcut into the city. The east ending lands on the far south quay, a long drive round the harbour from anywhere.
- The east ending would cut across the outer harbour, where the ferry sails its loop.
- The north-east one runs beside the railway's sea bridge into the city, the way road and rail bridges often pair up in Japan.

## What it's like

- **Four lanes,** two each way: a solid double line down the middle, dashes between the lanes, and a line down each edge. 5.75 units wide, against 3 for an ordinary highway.
- **A high bridge.** It climbs over 38 units from each end to 4.6 units above the water, so the trains and the boats go under it. It starts 9 units inland, on piers over the beach, instead of dipping down to the water's edge first.
- **Concrete,** like every road bridge: the road's surface and markings, a concrete wall and a steel rail each side, and round piers in pairs.
- **Traffic** both ways: cars, buses and trucks in the inside lanes, and slower vans and trucks in the outside ones.
- **Quick.** On Biscuit at full speed it takes 16 seconds from Wara Hollow to the quay. Trails and Auto use it whenever it's the shorter way.
- **A signpost** where it leaves the south road, pointing to Minato Harbour.

## Shut until the city opens

Asked for on 9 November 2026 (prompt 12): the expressway is closed until the story reaches the city. Since 0.226v:
- **Why:** it's new, and the road crew open it once they've finished the Akabashi Bridge. They can't finish that till their red comes. So Sana's vermilion (job s5) opens both, the same moment the city opens.
- **Where:** striped barriers and a row of cones right across all four lanes, where the bridge leaves the shore at (189.1, 281.3). Past that point there's water on both sides, so there's no riding round it. A crew member stands at it, and a board stands where the expressway leaves the south road, so nobody rides all the way out for nothing.
- **Traffic** only starts once it's open. Trails and Auto keep off it till then.
- **After s5** the barrier, the board and the crew member go, and the cars, buses and trucks come out.

## What moved for it

- **The old wooden pier** at Minato's west quay is gone: the expressway comes in where it stood. A fishing boat that was tied up there now waits by the east pier, and a rowing boat sits off the quay. A sailing boat that went round in that part of the bay sails a little further west.
- **Nothing else moved.** The trees and rocks are laid out as if the expressway weren't there, and the ones that would be on it are left out, the same as with the railway. The old pier still counts for laying out the rocks round it. A count of every object on the map, before and after, found no change more than 7 units from the expressway.

## In the code

- The road is in `assets/plan.js`: nodes `hw1` to `hw13`, and the way of kind `expressway`, with `lanes: 2` and `high: 4.6`. It comes last of all the ways, so nothing laid out along the others moves.
- `src/world/land.js` gives it its width, its high bridge (`HIGH_RAMP`, `HIGH_APPROACH`), and keeps it apart in the road mask (bit 2), so the layout can ask about the map as it was.
- `src/world/look.js` paints its markings on land, and `src/world/props.js` builds the bridge (`concrete`). The painter draws a lower deck, or anything passing under the bridge, before the bridge.
- Since 0.225v the top of every concrete deck is painted by the same code as the road on land (`deckPixel` in look.js): the painter colours each voxel of the deck's top from the road at that spot, so it's one smooth road over every bridge.
- The railway passes under it, so it isn't a level crossing.
