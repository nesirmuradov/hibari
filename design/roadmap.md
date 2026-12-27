# The road to v1

**v1 is the whole game, playable from start to finish, with no game or visual bugs.** Length is flexible: about 30 minutes is where it starts, and it can
run longer as ideas come. Anything that would put v1 at risk waits for v2 or v3. Each step below is a version of its own, saved in [VERSIONS.md](../VERSIONS.md).

## The steps to v1

The order is a suggestion. The story steps follow [the story](story.md). A step gets its number when it's finished, and a step can take several versions: after 0.2v the numbers go up in small steps, 0.201v, 0.202v and so on, because there may be lots of updates.

1. **Let Biscuit drive.** Done in 0.2v.
2. **Inari Hill and the Tea Hills.** Done in 0.201v. See [the-hills.md](the-hills.md).
3. **The garage.** Done in 0.202v. Coins buy a bigger bag, engine, moped colour and helmet colour, at Genzo's shed.
4. **Helmet stickers.** Done in 0.208v. See [helmet-stickers.md](helmet-stickers.md).
5. **Old Town and the harbour.** Done in 0.203v. See [old-town.md](old-town.md).
6. **The isles.** Done in 0.204v. See [the-isles.md](the-isles.md).
7. **The White Hills.** Done in 0.205v. See [the-white-hills.md](the-white-hills.md).
8. **The finale.** Done in 0.206v. See [the-finale.md](the-finale.md).
9. **Music and sound.** Done in 0.210v. See [music.md](music.md).
10. **Vehicles and cargo.** Done in 0.211v. Seventeen vehicles, cargo in boxes you place, riders who lean. See [vehicles.md](vehicles.md).
11. **Trains.** The first line done in 0.212v: the Hibari Line across the farmlands, with its own bridge, three crossings and three stations. See [railway.md](railway.md). On 8 November 2026 the user asked for track over the whole map, with connected lines to every island and modern bridges, and for the line to go through the city on the ground. The plan is [railway-network.md](railway-network.md): three lines, built in that order.
12. **1.0v - The bug hunt.** Whole plays from start to finish, balance with the robot, Chrome, Safari, Firefox and a real phone.

## To do

- **A new start.** Done (0.220v on): you start on the kick scooter, buy the red post scooter, and get Biscuit as a gift from Genzo later in the story, with easy jobs close by first. The proposal was [new-start.md](new-start.md).
- **What's left before v1** is in [audit.md](audit.md), the audit of 10 November 2026, with what each version since has done at its top.
- **Tune the jobs.** Mostly done in 0.215v: seven letters are now real rides, the back-and-forth trips are joined into loops, and the lighthouse is one trip. Left: the far jobs at the start (with the new start), and Old Town to the mill and back (the City Line will make it a train ride). See [job-distances.md](job-distances.md).
- **Visual bugs.** The list from the map agent is [visual-bugs.md](visual-bugs.md).

- **A different story for each blocked bridge.** Asked for on 6 November 2026, and all built by 0.205v. The list is in [road-blocks.md](road-blocks.md).

## How the new parts work

**Let Biscuit drive.** Done in 0.2v. Biscuit has done these roads for forty years, and knows the way. The Auto button, or G, makes it follow a trail on its own, keeping left, slowing for
bends and traffic, and beeping at anything slow.
- It takes the nearest trail. Clicking an address, or pressing its number, sends it there first. Go in the bag does the same, and starts it.
- It goes at an easy pace, about the speed Biscuit used to have, so riding by hand stays the quick way. It rides the first region in about 7 minutes where the robot, riding at full speed, takes about 5.
- Nothing is lost by using it: it can't break anything fragile, though it does miss a few more swift stamps.
- Any steering hands the bars straight back to you.

**The garage.** Done in 0.202v, except for the other moped. It's Genzo's shed, beside the post office. Three levels of engine, for quicker pick-up and more top speed. Today's speed is where it starts, and the top is about a quarter faster than that:
any more and the corners stop being fun and the island starts to feel small. Moped colours and helmet colours are for looks. One other moped, as a reward at the end of the
story, and the rest in v2.

**A bigger bag.** Done in 0.202v, and replaced in 0.211v by vehicles with boxes: see [vehicles.md](vehicles.md). You start with room for one parcel, and buy more: the first upgrade is cheap, about two deliveries' worth, three slots by the end of the first region, and five by the end of the game.
- **Extra coins for delivering two or more on one trip,** because a bigger bag doesn't pay for itself otherwise. The robot rode the first region both ways: one slot took 307 seconds and earned 34 of 36 stamps, and three slots took 305 seconds and earned 32.
- **Nobody gets stuck.** Rice flour takes two slots, so a parcel too big for the bag still fits when the bag is empty, strapped to the rack.
- **A reveal.** The trails to compare only appear once you can carry two, so that upgrade feels like a new way to play.

**Helmet stickers.** Done in 0.208v. These replaced the postcards. See [helmet-stickers.md](helmet-stickers.md).

**Lost letters.** They stay as a collectible, and they're Genzo's practice sheets, so finding them is how you work out the first twist.

## v2 and after

- **v2: a house.** Buy a place and decorate it. It's a big job, with a view of the inside, a way to place things, and a lot of new items to make, so it waits. The best of it is
  that the people you've helped give you things, so the shelf fills up with Hiro's bread tin and Aya's carved duck, as well as whatever you buy.
- **More vehicles.** Seventeen came in 0.211v. The other 42 from the lab are kept in `games/vehicle-lab` for later.
- **v3 and on:** whatever else comes up. Good ideas go here so they aren't lost, and so they don't get in the way of v1.
