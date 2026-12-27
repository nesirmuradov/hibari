# A check of the gameplay and story plan (prompt 99, 9 December 2026)

A check only. Nothing in the game has changed.

**The prompt, improved.** Check the pasted plan ("Gameplay loop and dialogue overhaul", six steps, M0 to M5) against the game as it is today. Say what holds, what's out of date, and what clashes with the game's rules or with choices still waiting for the user. Then give an order to build it in. Don't build yet.

The plan is [gameplay-story-plan.md](gameplay-story-plan.md). That file is a shorter copy of what was pasted into the chat; the paste also had a file-by-file list, which adds nothing new. It came with 51 portraits in `assets/portraits/` (560 KB), their sheets in `design/portraits/`, and `tools/portraits-in.py`. None of these is in git yet. They were left as they are.

## What was checked, and what wasn't

- **Checked:** the code behind all ten bug fixes in step M0, the portraits (the contact sheet), the plan against `better-deliveries.md`, and the plan against the questions still waiting in CONTEXT.md.
- **Not checked:** the places of the 12 shortcuts, 3 road humps and 2 new bridges; the claim that the new text marks (`!big!`, `*shake*`, `~wave~`) never hit an existing line; the coin sums. The plan calls these verified, but that's its author's word. Each map change has to be proved from the land data, with a picture, before it's built (the map-claims rule). The four road points the new bridges use (`dr9`, `lh4`, `sn10`, `hNE`) do exist at the places the plan gives.

## What's out of date

- **Git.** The plan says main is 0.275v and 0.276v is unmerged. Since prompt 97, 0.276v is merged into main, tagged and online. So the work starts from main. The line numbers in the plan still match.
- **"Merge, then `git stash pop`."** The stash is the user's own work, and it changes `src/ui.js`, which M0 and M3 change too. It stays where it is until the user says.
- **One big branch.** The plan merges only after all six steps. That's against how this game is built: small versions, each tested with both robots and tagged.

## M0: the ten bug fixes

All ten are real or likely. They're small. Two need care.

1. **The isles card twice** (0.1). Real. Hand Teru the oil and the lantern at one stop and both count as "the last one", so the card shows twice.
2. **Menu music starts again after a tab switch** (0.2). Real, but the fix as written is too blunt. The same switch also covers sound that hasn't started yet (before the first click), so removing it changes how the title music fades in. Only the hidden-tab case should change.
3. **Mochi left at sea** (0.3). Likely, not seen yet. The game does save where you are while a train or the ferry carries you. Make it happen first, then fix.
4. **Postmark book** (0.4). Real, small: a second quick press after the last stamp shuts the book; the next stamp jumps away from the mouse after half a second; one spot near the bottom edge is scored before it's clamped.
5. **Space on a button in the note card** (0.5). Real. Space on Close moves the typing cursor into the note and doesn't close.
6. **The small-map rider** (0.6). Real. Every lean or pedal step throws away the rider's 32 small pictures, though the colours haven't changed.
7. **B, H and M in a story scene** (0.7). Real. Keys reach the game during a scene that has no card up, so the bag, the helmet and the map can open over it.
8. **Play again from the Menu** (0.8). Real: the menu music stops, and Start again wipes the game with no "are you sure". But it also **answers a waiting question** (below).
9. **Three small sounds and one sky** (0.9). The tyre hiss plays in Free Ride (real). Honking at sheep quacks (known, on the open list). A festival that starts late in a dry night can run into dawn (real, rare). "Stop the sky's clock in every story scene" needs a check against the ride home, where the sun already waits.
10. **The post box card** (0.10). Real, small: the page sound plays twice on opening, and the Post tab's count can go stale.

## Waiting questions the plan answers for the user

The plan settles these without saying so. Each is still the user's call.

- **Play again** (0.8): shown whenever this browser has finished once, with a confirm on Start again. That's option two of the waiting question.
- **Arcade feel as the normal ride** (M2). Waiting since 0.259v.
- **A stopped two-wheeler turning on the spot** (M2). The plan lets it pivot again. 0.276v stopped that on purpose.
- **Ice grip numbers** for the jeep, Sumi's car and four others (M2).
- **Hinata's "No seat?" line** (M3): two lines, one for full boxes and one for no seat. The words aren't written.
- **The fallen cedar** (M3): close the road `dbw` to `dbe` while the tree is down. **This was tried in prompt 95 and undone:** Hiro's letter to Chiyo (d1) opens at the same time as the bread for Ren (c2), so closing that road leaves d1 with no way to the Tea Hills. It needs a different answer.
- **The Kei truck comes later** (M3): after e3, not b5. A balance choice.
- **Express post keeps its clock running at every stop** (M3). 0.251v made the clock start again at each stop, because carrying several parcels punished you. This undoes that for 12 jobs.

## It overlaps the better-deliveries plan

`design/better-deliveries.md` (prompt 94) is still waiting for a go-ahead, and M3 to M5 cover the same ground differently:

- **Plain letters.** Better deliveries: no clock at all, so the clock means something on express. This plan: every letter keeps its clock.
- **Registered post.** Better deliveries: you must stop to hand it over. This plan: it still hands over as you ride in, with a Care meter.
- **Post after the ending.** Better deliveries: after v1. This plan: before (Morning Rounds).
- **Favours** are much the same in both (12, optional, `side: true`).

One of the two has to win before M3 is built.

## The rules

- **Rule 7 (no picture files).** The portraits are picture files. The postmark book and the backpack already are, so it's the same kind of exception, but it needs the user's yes.
- **Rule 6 (everything original).** The portraits are in a soft hand-painted look that many will read as "like a famous Japanese film studio". They don't copy any character. Worth knowing, not a blocker.
- **Rules 12 and 14 (v1 is the whole game with no bugs; bigger ideas wait).** M4 and M5 add shortcuts, bridges, vehicle racks, a coin shop and endless post. Those are new systems and map changes, and each map change is a new place for visual bugs.

## My view

- **The best of it is M1.** The game's weak spot is words that are easy to ride past. Faces, bubbles that stay when you ride off, the giver shown on the cargo card, and reading a letter with one key all fix that, and none of it changes the rules of play. The different letter papers (Genzo's looped g, Kenta's crayon) help the first twist land.
- **M0 fits what was next anyway:** bugs first.
- **Things I'd change in M2:**
  - *Quiet Trails as the default.* It hides the trail on roads you know. 0.250v worked hard to make the trail clear. I'd make it a choice, off to begin with.
  - *The letter toss with a 5-coin bonus.* It pays you to ride past people, which pulls against M1. I'd try it with no bonus first.
  - *Keeping the play robot off the arcade feel.* Then the robot stops testing the ride players really get. Auto already finishes 76 of 76 with arcade on, so I'd run the robots both ways instead.
- **Things I'd hold until after v1:** the two new bridges, the vehicle racks, the Island Works shop and Morning Rounds. Of the 12 shortcuts, I'd try three or four first and look at them from every side.
- **Size.** This is about 12 to 15 versions of work, not one job.

## The order I'd build in

1. **0.277v: the ten fixes** (M0), with 0.2 done the careful way and 0.3 made to happen first. Both robots.
2. **M1 in four small versions:** (a) portraits, typed-out bubbles and voices; (b) bubbles that stay, the giver on the cargo card, the little marks over heads; (c) reading a letter with R and the letter papers; (d) Pip's two-choice replies.
3. **Then the user's choices** on M2 (arcade as normal, trails, toss) and on which deliveries plan wins for M3.
4. **M4 and M5** trimmed, or after v1.

## Decisions for the user

1. Start with the ten fixes?
2. Are picture files fine for portraits (rule 7)?
3. Play again: whenever this browser has finished once, with a confirm? (The plan's pick.)
4. Arcade feel as the normal ride?
5. Which deliveries plan wins: this one's post classes, or `better-deliveries.md`?
6. M4 and M5 before v1, or after?
