# Better deliveries: a plan (prompt 94, 7 December 2026)

A plan only. Nothing in the game has changed.

**The prompt, improved.** Look at how delivery jobs work today, find what makes them feel the same or thin, and plan a better system. Build on what's there (the 76 story jobs, the bag and boxes, Swift and Care, the sky, rain, trains and ferry). Say what fits before v1 and what waits for v2. Keep the story jobs and both robots' 76 of 76 safe. One picture. Don't build yet.

![The post box card, with kinds of post and a choice](better-deliveries/box-card.png)

## What's wrong today

Counted from `content.js`:

- **It's one long chain.** 58 of the 76 jobs need exactly one job done before them. You rarely have a real choice of what to do next.
- **Most jobs are the same thing.** 50 of 76 are plain letters. 59 have no meter (nothing fragile, warm or cold).
- **Every letter has a Swift clock,** so the clock means little. Most players will ignore it.
- **A post box gives you every open letter.** You don't choose, so you don't plan.
- **Nothing happens after the ending.** The audit asked for "a reason to keep riding after the ending" (2.3). Coins have nothing left to buy.

The old distance problems (the lighthouse twice, back and forth to Genzo) were mostly fixed in 0.215v. Two are left: the far jobs at the start, and Old Town to the mill and back.

## My pick

**Make each ride a choice, not add more jobs.** More jobs of the same kind would make the game longer, not better. Each idea below passes three tests: it gives the player a choice, it reuses something already built, and it leaves the 76 story jobs and the robots alone.

## Before v1: three changes

**1. Kinds of post** (small to medium). Every letter gets a kind, shown on the bag and the box card:
- **Plain:** no clock at all. Most letters.
- **Express** (速達, sokutatsu): a red stripe and a red trail. Only these have the Swift clock, and they pay a bit more.
- **Registered** (書留, kakitome): you must stop to hand it over, with the thump of a seal. No rush, but no hand-over on the move.

This is a flag on each job in `content.js`. No new jobs. It was pick 5 in `fun-from-japan.md` (scores 4, 5, 2, 2) and was never built. About 12 express and 8 registered, chosen where the story fits (Hiro's hot bread is express; His Lordship's letters are registered).

**2. Choose at the box** (medium). The box card lists what's waiting, with its kind and distance, and you tick what to take. That's the picture above. Pressing E alone takes what fits, nearest first, as today, so Auto and both robots play exactly as before.

**3. Favours** (medium). About 12 small, optional jobs from people you've already helped. None is needed for the ending. Each has one twist built from something already in the game:
- **After dark:** Goro's noodle stall only opens at night.
- **In the rain:** an umbrella to someone caught out, only on a wet day.
- **Find them:** no name and no trail, just a clue ("the house with the goat") and a circle on the map.
- **By train or ferry:** hand a mail bag to the guard at a station, or to Captain Nagi at a port.
- **Hot and cold at once:** shaved ice one way, noodles the other. Which first?

They're written by hand, as normal jobs in `CONTENT.jobs` with `side: true`, so saves keep them with no new code. The robots skip `side` jobs.

## After v1 (v2)

- **The round that never ends.** After the ending, new everyday post each morning, built from templates using the people and places you know. Coins only. This is the real answer to "nothing to do after the ending". It's pick 9 in `fun-from-japan.md`.
- **Regulars.** Each person remembers how often you've delivered to them, and at some point gives you a gift (a sticker, a word for the shed, something for the v2 house).
- **Parcels with character:** goldfish that slosh, lunch boxes that slide (pick 10 there).

## Things to settle when building

- **Saves.** `post.js` drops any bag or done entry whose id isn't in `CONTENT.jobs`. Favours are in `CONTENT.jobs`, so they're safe. The v2 everyday post would need its own list in the save, loaded before that check, so it isn't thrown away.
- **Stamps and "everything".** My suggestion: favours give coins and a line, not stamps, so the stamp total and "every collectible" stay as they are. Your call.
- **Trails.** There are 5 trail colours. Express takes red. With more in the bag, the rest share colours as today; only the one you follow is drawn in full.
- **Robots.** Run both after each step: they must still finish 76 of 76.
- **UI art.** The box card and the kind labels are new screens. They add to the UI pictures already waiting on you.

## Decisions for you

1. Go ahead with the three v1 changes, or just "kinds of post" first (the smallest)?
2. Should favours earn stamps, or only coins?
3. Should the v2 everyday post be on the roadmap now?

The job-distances agent could check the favours' rides once they're written. That costs one agent run, so only if you want it.
