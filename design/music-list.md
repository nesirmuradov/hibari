# The music list

Every place in the game that plays music, and the recorded track (made with ACE-Step 1.5) each one needs (prompt 58). Written before anything is wired in.

## The idea: one tune, many versions that line up

ACE-Step can take our own tune, recorded from the game, and play it again with real-sounding instruments (a "cover"). A cover keeps our tune's timing to the beat: measured on the first six, the notes match best at exactly 0 seconds offset every time, while new music made from words drifts by 1 to 2 seconds and shares no more with our tune than chance. So each region tune can have several covers, and the game plays them together and fades between them. Moving from day to night or into rain is then a slow blend, not a stop and a new song.

## 1. The regions

Five regions, three tunes each, as today (`assets/music.js`). The modern city plays Old Town's tunes, as today.

Each tune gets four versions, all covers of the same recording:

| Version | When it plays | Made from |
|---|---|---|
| Sparse | You've done less than a third of the region's jobs | our tune at level 1 |
| Full | More than two thirds done | our tune at level 3 |
| Night | After dark | our tune at night |
| Rain | While it rains, by day | our tune at night (which is how rain sounds today) |

Between a third and two thirds done, sparse and full play half and half. Night and rain sit on top: night after dark, rain while it rains by day.

## 2. The menus

The game has one card for both: it's up when the game loads, and Esc or Menu brings it back. So the menu music depends on why it's up.

- **Main menu**, when the game loads: the title theme. It's the blue letter's six notes (E D G, A C D), warm and full, going round. The game's own tune, heard first and then found again in the story.
- **Pause**, when the card comes up during play: the same six notes, very small and soft (a music box and a koto), going round. The region's music fades out under it and back in when you carry on.

## 3. Jobs and the story

- **Short jingles** for a job, 3 to 6 seconds: taking a parcel, delivering it, and a bigger one for a stamp or the end of a chapter. Today these are code-made effects (`fanfare`, `jingle` in `src/systems/audio.js`). Recorded ones get tried next to those.
- **The story's own pieces**, as today, now as covers: The Blue Letter (`letter`), The Way Home (`home`), For Genzo (`genzo`).

## 4. The ending

- **The Lantern Festival** (`festival`) is the finale, as today. A cover keeps the moment the six notes are finally finished.
- **Afterwards**, new: once the festival is over, you can keep riding. The Way Home comes back now and then, played warm and content, as the game's "you did it" music between the region tunes.

## How many tracks

| | Pieces | Versions | Tracks |
|---|---|---|---|
| Region tunes | 15 | 4 | 60 |
| Main menu, pause | 2 | 1 | 2 |
| Jingles | 3 | 1 | 3 |
| Story, festival, afterwards | 5 | 1 | 5 |
| **All** | | | **70** |

At 128 kbps that's about 1 MB a minute, around 90 MB in all. The game would load a region's tracks only when you ride into it, so it never waits for all of them.

## Order of work

1. **Now: the farmlands and everything outside the regions.** The farmlands' three tunes in all four versions, plus the menus, the jingles, the story pieces, the festival and afterwards. Two takes of each, picked by ear on `AI builds/music-ai/output/farm/listen.html`.
2. Done in 0.265v (prompt 61), with the picks as they are. Once the picks are in: wire the farmlands and the rest into the game behind a switch, with the code-made music kept as the fallback. Rule 7 changes for the music only; the user said yes to this test (prompt 57), and the switch keeps it reversible.
3. Then the other four regions, made the way the farmlands' picks show.

## Still to decide

- Whether the modern city should get its own three tunes, not Old Town's.
- Whether the train, the ferry and the sightseeing rides should get their own music.
