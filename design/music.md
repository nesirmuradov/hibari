# The music

The brief is in [music-brief.md](music-brief.md). This is what got built.

## What's there

- **Nineteen original pieces,** written out in `assets/music.js`: three for each of the five regions, and four for the big moments. No tune is copied from anything. Anime soundtracks describe the mood we're after and nothing more.
- **Nineteen instruments,** all worked out in `src/systems/music.js`. There are no recordings and no libraries. Each instrument is worked out once, a little at a time so the game doesn't stop, and then played faster or slower for each note.
- **A sound for each region.** The farmlands have flute, koto and plucked strings. The hills have shakuhachi and koto. Old Town and the harbour have shamisen, taiko and horns. The isles have harp, flute and piano. The White Hills have celesta, shakuhachi and choir.
- **A theme for the blue letter.** It's six notes that stop on a note that doesn't feel finished. It's hidden in the region music. It plays in full when Hinata reads the letter, it carries the ride home, and at the very end of the festival it finally lands.

## What keeps it from sounding like a ringtone (0.260v)

The first music (0.210v) sounded like a phone's ringtones to the user: every instrument was one short frozen sound, every note was as loud as the last, and everything sat dead on the beat. 0.260v changed three things.

- **The sounds move.** A string section is ten players, each a little out of tune with the others, each with a vibrato of their own, coming in at slightly different moments. A flute or a shakuhachi has breath round the note, most of it at the start. A plucked or struck string starts all its harmonics together, which is the snap at the front of the note, and swings two ways at once, which is why it shimmers and rings on.
- **Each note is played.** A held note comes in, grows and eases off, more so the longer it is. A note played softly is darker, not just quieter. One player's vibrato comes in late and deepens. Notes that run on from each other are slurred, and the shakuhachi and the violins slide between them.
- **The tune is performed.** It leans on the first beat of the bar, rises to the middle of each four-bar phrase, and each part of a piece has its own loudness. Chords on the harp, koto, piano and celesta are rolled. The piano's notes ring on until the harmony moves. Held chords keep the notes they share and move the rest as little as they can. The last bar and a half slows up.
- **The room.** A hall that rings for 2.2 seconds, with the low notes kept out of it, and a low end made 4 dB fuller.
- **Three instruments went:** the clarinet, the oboe and the solo violin. A code-made one of those sounds the most like a ringtone, so their tunes went to the flute, the shakuhachi and a small group of violins.

**Where this stops.** Sound made in code can be warm and well played, and it can't be a recording of real players. The user heard 0.260v and said it was better but still not what they had in mind (prompt 46). The next step up is real audio: music made by an AI music tool, or these same tunes played by sampled instruments. Either one means audio files in the game, which rule 7 doesn't allow today, so it's the user's call.

## How it follows the game

- **Going somewhere new.** After about five seconds in a new region, the old tune fades out over three seconds and one from the new region starts. Bridges and the sea don't count as anywhere new.
- **Tunes take turns.** When a tune ends there's a rest of three to seven seconds, then the next one for that region.
- **A region wakes up.** Each region starts small, with a few instruments. More join when a third of its deliveries are done, and the whole band plays after two thirds.
- **Night and rain.** The drums and horns drop out, and everything gets a bit softer and darker.
- **The big moments.** The story asks for them: the letter, the ride home, the sack, and the festival.

## The island's own sounds

These are in `src/systems/audio.js`, with the sound effects, the engines and the horns. Rain, the sea near the coast, wind in the snow, and water at the falls are always there, as loud as they ought to be where you are. Now and then there's a small bird in the hills by day, crickets at night, gulls by the sea, a glass wind chime in the villages and the farmlands, and a temple bell once at dusk.

## Trying it out

Claude can't hear. It can measure, so `tools/check-music.js` checks that every bar adds up, that what the tune plays on a strong beat fits the chord, that every instrument is in tune and loops without a click, how loud each piece gets, and how the tune sits against what's behind it. **Whether it sounds good is for the person playing to say.** The bag's test row has a button that goes through every piece at full strength, with its name on the button.

`tools/listen.js` records every tune, and every sound effect, into .wav files with nobody playing. They're for listening to, for comparing one version with another, and for giving to another music tool as the tune to follow.

## Changing things

- **A tune:** `assets/music.js`. The way it's written is at the top of that file.
- **How loud everything is:** `musicVolume` in `content.js`.
- **One instrument:** its `level` in `INSTRUMENTS`, at the top of `src/systems/music.js`. The same list has how it's made, and what each setting does is written above it.
- **How a tune is performed:** the part called "performing it" in the same file: `LOUD` for each part of a piece, `shape` for the tune, `lean` for the band, and `timing` for the slowing up.
- **The hall and the low end:** `ROOM`, `HALL` and `WARM` at the top of the same file.
