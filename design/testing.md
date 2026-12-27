# What to test

Every part of the map and the whole story are built. Here's what a robot can't tell us.

## Start here

Open `index.html`, or use the game menu. If you've played before, press Start over in the bag, because the story has changed since your old save.

To jump around, open the map and Shift-click anywhere (a plain click puts a waypoint down, since 0.273v). That's only there for testing.

## What the robots checked

- They played the whole game from the very start, one riding by hand and one on Auto. Both finished all 70 deliveries, and neither got stuck.
- Riding by hand at full speed took 30 minutes, with 23 of those on the road, and earned 198 of 210 stamps. On Auto it took 57 minutes and earned 189, with no stop longer than about 4 seconds.
- Nobody can ride round a blocked bridge. I checked that with a test that fills the map from the start, and by riding straight at the garden gate and the nets, the two thinnest blocks.
- Traffic turns round at a closed road now, and I checked one stretch by watching it. Out of 106 vehicles, only one had stopped, and that was for Biscuit, which I'd parked in the road.

Pictures of every road block are in [road-blocks.jpg](road-blocks.jpg), and pictures of the White Hills, the ride home and the festival are in [the-way-home.jpg](the-way-home.jpg). They do give some of the end away.

## How the speed work in 0.209v was checked

The speed work changed how nearly everything gets drawn, so most of the checking was that the picture didn't change.

- **Every object on the map, compared.** All 2,373 different pictures and 3,056 shadows were fingerprinted before and after the change, and every one came out the same.
- **The same views, compared.** Fourteen views by day and by night, old against new. The only differences are single pixels and short runs along edges, about 0.05 to 0.3% of the picture, which you can't see by eye. One view, looking exactly straight along the map, reached 1%, which was edge pixels again.
- **Dropped and made again.** Things thrown out of memory come back the same.
- **The whole game.** The robot played all 70 deliveries again from the very start, and finished with the same stamps and coins as before.
- **Riding at full speed through the busiest part of town,** on this Mac with the screen the size of a phone's, the slowest frame went from 281 ms to 28 ms, and from 95% of frames being under 112 ms to under 15 ms.
- **A pretend slow phone.** With every timer running four times too fast, as if the computer were four times slower, frames took about 25 ms, with no holes in the land. In the busiest streets a few buildings can appear a moment late at the edge of the screen.

None of this was on a real phone. The bag's test row shows the real number there.

## What only you can judge

1. **Do the twists land?** Blue-black in Old Town, the blue letter at the shrine, and the sack at the end. If one of them is obvious too early, or goes past too fast, I want to know.
2. **Are the road blocks believable now?** The list is in [road-blocks.md](road-blocks.md).
3. **The long way round.** At Tobishima you ride the whole way round with a letter, then the whole way back with the keys. It's meant to be funny. It might just be long.
4. **Is it too long, or too short, for you?** At full speed it's about twenty-five minutes. Which parts drag?
5. **The ride home.** It's about a minute of lanterns and people shouting. Does it feel big enough?
6. **The stickers.** Are the twelve pictures good ones? Does the helmet feel nice to turn? Tell me if you'd swap any place for another.
7. **The music.** I can't hear it. I can only check it by measuring. Is it warm and cozy, or thin and toy-like? Which instruments sound wrong? Which tunes do you like, and which would you throw out? The button in the bag's test row goes through them all. Is it too loud or too quiet next to the moped?
8. **Are the coins worth anything?** Since 0.211v there are seventeen vehicles to save for. A whole game earns about 2,370 coins on Biscuit, and everything in the shed costs about 3,200, so a thorough player can buy most of it but not all.
9. **The vehicles.** Do they feel different from each other? Is the climb from Biscuit to the post scooter to something bigger a reward? The robot found the big parcel van slow and awkward in Old Town's narrow streets, which is its weakness, but it may be too awkward. And its twelve boxes rarely fill, because the most work open at once is about six boxes.
10. **Placing parcels.** Someone hands you a parcel and the cargo card opens. Is one tap each time nice, or does it get in the way? Letters from a post box go in by themselves.
11. **The train.** Does it feel like a shortcut worth waiting for? On Biscuit, Hibari to Takimi is about even with the road, and the round trip is about 69 seconds, so you can wait up to a minute. Are the crossings fun to wait at, or annoying on the road out of Hibari?

## Still to build, after your testing

- **Other mopeds** beyond the blue under the red. These wait for v2.

## Not tested yet

Safari, Firefox, a real phone, how the sound feels, and a real person playing it.
