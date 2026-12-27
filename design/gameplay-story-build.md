# Building the gameplay and story plan (prompt 100)

The plan is [gameplay-story-plan.md](gameplay-story-plan.md), with [gameplay-story-plan-notes.md](gameplay-story-plan-notes.md). This file says how far the build has got and every place it departs from the plan, with the reason. The rule from the user: follow the plan fully, and only go against it where it would break the game.

## Progress

- M0, the ten fixes: done, 0.277v - Loose ends.
- M1, faces and letters: done, 0.278v - Faces and letters.
- M2, the ride: done, 0.279v - The ride.
- M3, kinds of post: done, 0.281v - Kinds of post.
- M4, favours: done, 0.282v - Favours.
- M5, island upgrades and morning rounds: done, 0.283v - Island works. All six steps are built.

## Where the build departs from the plan

- **Branches.** The plan branches off `orch/review-fixes-combined` and merges at the end. Main already has 0.276v, and this folder is shared with other chats, so it can't switch branches. Each step is a tagged version on main.
- **`git stash pop`.** Not done. The stash is the user's and edits `src/ui.js`, which this build changes.
- **0.2, the menu music.** The plan removes the hold from the check altogether. That would also start the music before the first click, when the browser won't play it. The fix keeps a playing track through a hold (paused where it is) and still doesn't begin one during a hold.
- **0.7, keys in a scene.** The guard is inside the bag and the map themselves, not only on the keys, so the Bag and Map buttons and the small map are covered too. A station's or a port's map still opens in a scene: the train lesson needs it.
- **0.9, the sky's clock.** Only the clock waits in a scene. The rain's fade, in the same function, runs on.
- **M1, the text marks.** The plan gives the opening and closing rule only for `!big!`. Without it on `*shake*` and `~wave~` too, a line like "Hina~a, the shr~ne under Mount F~ji" would have waved and lost two tildes. All three marks now only open at the start or after a space, a bracket or a quote, and only close before a space, the end or punctuation.
- **M1, the giver on the cargo card.** When the giver is still saying thank you for something else, that bubble is moved onto the card and carries on there. Making a second bubble left the card's strip empty.
- **M1, signs over heads.** With a bubble over somebody's head, their sign is drawn beside the head. Above it, the bubble hid it.
- **M1, a tap in a scene.** A tap on the picture finishes a line and moves on, but never picks one of Pip's two answers: you tap the answer itself. Otherwise the second tap anywhere would always pick the first.
- **M1, not built:** `genzo-ink.webp` (the plan calls it optional, and there's no picture).
- **M2, the Old Town alley.** Not built: the plan's line went through a row of buildings (54 of its 96 sample points were inside one), and no bend of up to 9 units found a way between them. Eleven shortcuts, not twelve.
- **M2, three shortcuts bent.** Hibari east and the scarecrow cut crossed rice fields, and Chaya's went through two houses. Each was moved to the nearest clear line. The plan called all twelve verified; `design/shortcuts.md` has the check.
- **M2, where a drift starts.** The plan keeps the steering needed at .72. With Up and a turn key held together the keys steer to .71 at most, so no drift could ever start from the keyboard, and none of the plan's sparkle or boost would have been seen. Now .68.
- **M2, how roads are known.** The plan keeps a count for every stretch of road by name. Finding which stretch each point of a trail is on would be slow, so the count is kept for squares of the map, six units across, under the plan's name `seenSegs`.
- **M2, as the plan asked, against my advice:** the play robot is kept off drifts and the wind-up (it still rides the arcade feel's quicker starts and stops). Auto was run with the arcade feel on, as it's the default.
- **M3, the fallen cedar.** Not built. The plan closes the road `dbw|dbe` while the tree is down. Tested on a save with the bread (c2) and Hiro's letter to Chiyo (d1) both aboard: with the road closed there is no route to Chiyo, the letter's trail becomes a straight line across the sea, its Swift time 21 seconds, and it becomes the trail Auto follows. That's the fix 0.276v tried and undid. Auto hands back at the tree, as it has since.
- **M3, the small map.** The plan pins the camera for an untaken photo and leaves out unfound clues: those arrive with the favours in M4.
- **M4, lifts.** The plan has all twelve favours come out of a post box, the two lifts too. A lift is built as two jobs: a note from the box to whoever wants the ride, and then the ride, which they hand over themselves like any job. As one job from the box, the passenger would have got on at the post box.
- **M5, the two new bridges.** Not built. The plan calls them clear of the railway and the ferry. Checked every half unit along each line: the lighthouse bridge (`dr9` to `lh4`) crosses the loop railway on its way to the shore, so it would need a new level crossing on the main line, and the east bridge (`sn10` to `hNE`) meets cliffs on both shores and Castle Hill's walls. With no new bridges, the plan's change to how broken bridges are kept (one becomes many) isn't needed, and wasn't made.
- **M5, how the shed's new list opens.** The plan makes Island works a tab in the shed. It's a button that opens a list of its own, so the shed opens exactly as it did and the robots' way through it is untouched.
- **M5, the racks.** The plan opens a swap-only shed at a rack. A rack has a small card of its own that lists what you own: the shed's card is built round Genzo, his prices and his paint.
- **M5, what a morning's rounds pay.** About 130 to 190 coins a day with the bonuses, a little under the plan's 200. Without the two bridges there are 540 fewer coins to find, so the sums still meet.

## After the six steps

- **0.284v.** Playing the ending with favours aboard showed one thing the robots couldn't: a lift that was waiting drew a pick-up trail to its passenger whenever the bag was empty. Fixed. It also showed that the last sack needs every box, so a favour's letter has to go back in the post box first, which the card allows with a click.
