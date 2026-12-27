/* All the music, written out. Nothing here is borrowed from anything. Every tune is written as if it were in C major or A minor, and `key` moves it where it belongs.
   form: the sections in order. A section with a number, like A2, uses A's chords and lines unless it has its own. chords: one bar each between the bars, and
   a bar with two chords shares its beats between them. tunes: the lines, by instrument: E5/1 is E5 for one beat, r/1 is a rest, and -/1 holds the last note on. from: the
   tune or part only plays once the region is this far awake, 1 to 3. day: it stays out at night and in the rain.
   backing: [instrument, how it plays, options]. The ways of playing are in src/systems/music.js. gain: how loud the whole piece is, so that they all come out about the same.
   The blue letter's theme is E5 D5 G4, A4 C5 D5, over C and then Am7 G. It stops on D, and it doesn't finish until the festival. */
window.SCORES = [
  /* ---------- the farmlands: flute, koto and pizzicato strings ---------- */
  {
    id: 'farm1', gain: .4, title: 'Morning Post', region: 'farm', bpm: 96, beats: 4, key: 7, form: 'intro A A2 B A3 end',
    chords: {
      intro: 'C | G/B | Am | G7',
      A: 'C | G/B | Am | Em/G | F | C/E | Dm7 G7 | C',
      A2: 'C | G/B | Am | Em/G | F | C/E | Dm7 G7 | G7',
      B: 'Am | Em | F | C | Dm | Am | F | G',
      end: 'F | G7 | C | C',
    },
    tunes: {
      flute: { from: 1, vel: .78, oct: -1,
        A: 'E5/1 G5/1 A5/1 G5/1 | D5/1.5 E5/.5 D5/2 | C5/1 E5/1 A5/1 G5/1 | E5/3 r/1 | F5/.5 G5/.5 A5/1 C6/1 A5/1 | G5/1.5 E5/.5 C5/2 | D5/1 F5/1 G5/1 D5/1 | C5/3 r/1',
        A2: 'E5/1 G5/1 A5/1 G5/1 | D5/1.5 E5/.5 D5/2 | C5/1 E5/1 A5/1 G5/1 | E5/3 r/1 | F5/.5 G5/.5 A5/1 C6/1 A5/1 | G5/1.5 E5/.5 C5/2 | D5/1 E5/1 G5/1 A5/1 | G5/3 r/1',
        end: 'A5/2 C6/2 | D6/2 B5/2 | C6/4 | r/4' },
      violins: { from: 1, vel: .5, oct: -1,
        B: 'A5/2 G5/1 E5/1 | G5/2 E5/1 D5/1 | C5/1 D5/1 E5/1 G5/1 | E5/3 r/1 | F5/2 E5/1 D5/1 | E5/2 C5/1 A4/1 | C5/1 F5/1 A5/1 G5/1 | G5/2 r/1 D5/1' },
    },
    backing: [
      ['pizz', 'bass', { from: 1, low: 40, beats: '1 . 5 .', vel: .8 }],
      ['koto', 'arp', { from: 1, at: 62, pattern: '0 1 2 3 2 1 2 1', step: .5, vel: .36, in: 'intro A2 B A3 end' }],
      ['strings', 'pad', { from: 2, at: 62, vel: .34, in: 'A2 B A3 end' }],
      ['violins', 'guide', { from: 3, at: 76, vel: .2, in: 'A2 A3' }],
      ['violins', 'double', { from: 3, of: 'flute', oct: 0, vel: .3, in: 'A3' }],
      ['suzu', 'hits', { from: 3, day: 1, hits: '..x...x.', step: .5, vel: .22, in: 'A2 B A3' }],
    ],
  },
  {
    id: 'farm2', gain: .44, title: 'Rice Wind', region: 'farm', bpm: 126, beats: 3, key: 2, form: 'intro A B A2 end',
    chords: {
      intro: 'C | C | G | G',
      A: 'C | C | Am | Am | F | F | G | G | C | C | Em | Em | F | G | C | C',
      B: 'Am | Am | Em | Em | F | F | C | C | Dm | Dm | Am | Am | F | F | G | G7',
      end: 'F | G | C | C',
    },
    tunes: {
      fue: { from: 1, vel: .66,
        A: 'G5/2 A5/1 | G5/2 E5/1 | C6/3 | A5/3 | C6/2 A5/1 | G5/2 F5/1 | D5/2 E5/1 | G5/3 | G5/2 A5/1 | C6/2 D6/1 | E6/2 D6/1 | B5/3 | C6/2 A5/1 | D6/2 B5/1 | C6/3 | r/3',
        B: 'E6/2 D6/1 | C6/3 | B5/2 G5/1 | E5/3 | F5/1 A5/1 C6/1 | D6/2 C6/1 | G5/3 | r/3 | F5/1 A5/1 D6/1 | C6/2 A5/1 | E5/1 A5/1 C6/1 | B5/2 A5/1 | A5/2 G5/1 | F5/2 A5/1 | G5/2 A5/1 | B5/3',
        end: 'C6/3 | D6/2 B5/1 | C6/3 | r/3' },
    },
    backing: [
      ['harp', 'arp', { from: 1, at: 55, pattern: '0 1 2 3 2 1', step: .5, vel: .42 }],
      ['strings', 'pad', { from: 2, at: 60, vel: .34, in: 'A B A2 end' }],
      ['pizz', 'bass', { from: 2, low: 38, beats: '1 . .', vel: .6 }],
      ['horn', 'guide', { from: 3, day: 1, at: 62, vel: .2, in: 'B A2' }],
      ['violins', 'double', { from: 3, of: 'fue', oct: -1, vel: .28, in: 'A2' }],
    ],
  },
  {
    id: 'farm3', gain: .41, title: 'Genzo\'s Bench', region: 'farm', bpm: 88, beats: 4, key: 0, form: 'intro A A2 B A2 end',
    chords: {
      intro: 'C Am7 | Dm7 G7',
      A: 'C Am7 | Dm7 G7 | C Am7 | Dm7 G7 | F Fm | C/E A7 | Dm7 G7 | C',
      B: 'Am | Am/G | F | E7 | Am | D7 | G | G7',
      end: 'C | Am7 G | C',
    },
    tunes: {
      flute: { from: 1, vel: .74,
        A: 'G4/.5 A4/.5 C5/1 E5/1 D5/1 | C5/.5 D5/.5 F5/1 E5/.5 D5/.5 B4/1 | G4/.5 A4/.5 C5/1 E5/1 G5/1 | A5/1 F5/1 D5/1 B4/1 | A4/1 C5/1 Ab4/1 C5/1 | E5/1.5 G5/.5 E5/1 C#5/1 | D5/1 F5/1 G5/1 B4/1 | C5/2 G4/1 r/1',
        B: 'E5/1 A5/1 C6/1 A5/1 | G5/2 E5/2 | F5/1 A5/1 C6/1 A5/1 | G#5/2 E5/2 | A5/1 C6/1 E6/1 C6/1 | D6/1 C6/1 A5/1 F#5/1 | G5/2 D5/1 G5/1 | F5/1 E5/1 D5/1 B4/1' },
      celesta: { from: 1, vel: .7, end: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | r/4' },
    },
    backing: [
      ['piano', 'stride', { from: 1, low: 41, at: 60, vel: .5, in: 'intro A A2 B' }],
      ['pizz', 'bass', { from: 2, low: 36, beats: '1 . 5 .', vel: .55 }],
      ['strings', 'pad', { from: 3, at: 60, vel: .24, in: 'B A2 end' }],
      ['block', 'hits', { from: 3, day: 1, hits: '...x...x', step: .5, vel: .2, in: 'A2' }],
    ],
  },
  /* ---------- the hills: shakuhachi and koto ---------- */
  {
    id: 'hills1', gain: .46, title: 'Two Leaves and a Bud', region: 'hills', bpm: 82, beats: 4, key: 5, form: 'intro A A2 B A3 end',
    chords: {
      intro: 'Am | F | G | E7',
      A: 'Am | F | G | Em | Am | F | Dm E7 | Am',
      A2: 'Am | F | G | Em | Am | F | Dm E7 | E7',
      B: 'F | G | Em | Am | Dm | G | C | E7',
      end: 'F | E7 | Am | Am',
    },
    tunes: {
      shaku: { from: 1, vel: .8,
        A: 'A4/1.5 B4/.5 C5/2 | A4/1 C5/1 F5/2 | E5/1.5 D5/.5 B4/2 | E5/2 B4/1 G4/1 | A4/1.5 C5/.5 E5/2 | F5/1 E5/1 C5/2 | D5/1 F5/1 E5/1 G#4/1 | A4/3 r/1',
        A2: 'A4/1.5 B4/.5 C5/2 | A4/1 C5/1 F5/2 | E5/1.5 D5/.5 B4/2 | E5/2 B4/1 G4/1 | A4/1.5 C5/.5 E5/2 | F5/1 E5/1 C5/2 | D5/1 F5/1 B4/1 E5/1 | E5/3 r/1',
        end: 'C5/2 A4/2 | B4/1 D5/1 G#4/2 | A4/4 | r/4' },
      violins: { from: 2, vel: .5, oct: -1, B: 'C6/1.5 A5/.5 G5/2 | D6/1.5 B5/.5 G5/2 | E5/1 G5/1 B5/2 | C6/1 B5/1 A5/2 | F5/1 A5/1 D6/2 | D6/1 B5/1 G5/2 | E5/1 G5/1 C6/2 | B5/2 G#5/2' },
      shaku2: { inst: 'shaku', from: 1, to: 1, vel: .7, B: 'A4/2 G4/2 | D5/2 B4/2 | E5/2 B4/2 | C5/2 A4/2 | F4/2 A4/2 | D5/2 B4/2 | C5/2 E5/2 | E5/2 B4/2' },
    },
    backing: [
      ['koto', 'arp', { from: 1, at: 57, pattern: '0 2 1 3 2 1 3 2', step: .5, vel: .46 }],
      ['strings', 'pad', { from: 2, at: 60, vel: .3, in: 'A2 B A3 end' }],
      ['strings', 'long', { from: 2, low: 40, vel: .3, in: 'B A3 end' }],
      ['violins', 'guide', { from: 3, at: 72, vel: .18, in: 'A3' }],
      ['pon', 'hits', { from: 3, day: 1, hits: '......x.', step: .5, vel: .3, in: 'A2 A3' }],
    ],
  },
  {
    id: 'hills2', gain: .52, title: 'Stone Foxes', region: 'hills', bpm: 66, beats: 4, key: 0, form: 'intro A B A2 end',
    chords: {
      intro: 'Am | Am',
      A: 'Am | Bb | Dm | Am | F | E7 | Am | Am',
      B: 'F | G | Am | Em | F | G | E7 | E7',
      end: 'C | Am7 G | Am',
    },
    tunes: {
      shaku: { from: 1, vel: .82,
        A: 'E5/2 F5/1 E5/1 | D5/2 Bb4/2 | A4/1 D5/1 F5/2 | E5/3 r/1 | F5/1.5 E5/.5 C5/2 | B4/1 D5/1 E5/2 | C5/1 B4/1 A4/2 | r/4',
        B: 'C5/1 F5/1 A5/2 | B5/1 G5/1 D5/2 | C6/2 A5/2 | G5/1 E5/1 B4/2 | A4/1 C5/1 F5/2 | G5/1 D5/1 B4/2 | G#4/2 B4/1 D5/1 | E5/4',
        end: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | r/4' },
    },
    backing: [
      ['koto', 'arp', { from: 1, at: 57, pattern: '0 . 2 . 1 . 3 .', step: .5, vel: .36 }],
      ['strings', 'long', { from: 1, low: 40, vel: .3 }],
      ['choir', 'pad', { from: 2, at: 60, vel: .2, in: 'B A2 end' }],
      ['taiko', 'hits', { from: 2, day: 1, hits: 'o.......', step: .5, vel: .3, in: 'A B A2' }],
      ['pon', 'hits', { from: 3, day: 1, hits: '.....x..', step: .5, vel: .28, in: 'B A2' }],
      ['violins', 'guide', { from: 3, at: 72, vel: .16, in: 'A2' }],
    ],
  },
  {
    id: 'hills3', gain: .445, title: 'Tea House Afternoon', region: 'hills', bpm: 100, beats: 4, key: 5, form: 'intro A A2 B A2 end',
    chords: {
      intro: 'C | F | G | C',
      A: 'C | F | G | C | Am | Dm | G7 | C',
      B: 'F | C | F | G | Am | Em | F | G7',
      end: 'F | G7 | C',
    },
    tunes: {
      koto: { from: 1, vel: .72, oct: -1,
        A: 'E5/.5 G5/.5 A5/.5 G5/.5 E5/1 C5/1 | F5/.5 A5/.5 C6/.5 A5/.5 F5/2 | D5/.5 G5/.5 B5/.5 G5/.5 D5/1 G4/1 | C5/.5 E5/.5 G5/1 E5/2 | A4/.5 C5/.5 E5/.5 C5/.5 A5/1 G5/1 | F5/.5 D5/.5 A4/.5 D5/.5 F5/1 A5/1 | G5/1 B4/1 D5/1 F5/1 | E5/1 C5/1 r/2',
        end: 'A5/1 C6/1 A5/2 | G5/1 B5/1 D6/2 | C6/4' },
      shaku: { from: 1, vel: .72, oct: -1,
        B: 'A5/1.5 G5/.5 F5/2 | G5/1.5 E5/.5 C5/2 | A5/1 C6/1 D6/1 C6/1 | B5/1.5 A5/.5 G5/2 | E5/1 A5/1 C6/2 | B5/1 G5/1 E5/2 | F5/1 A5/1 C6/1 A5/1 | G5/2 D5/1 F5/1' },
    },
    backing: [
      ['pizz', 'bass', { from: 1, low: 36, beats: '1 5 1 5', vel: .66 }],
      ['pizz', 'block', { from: 2, at: 60, hits: '.x.x.x.x', step: .5, vel: .3, in: 'A2 B' }],
      ['strings', 'pad', { from: 3, at: 60, vel: .26, in: 'B A2 end' }],
      ['shime', 'hits', { from: 3, day: 1, hits: 'x...x.x.', step: .5, vel: .2, in: 'A2' }],
      ['flute', 'guide', { from: 3, at: 79, vel: .2, in: 'B' }],
    ],
  },
  /* ---------- Old Town and the harbour: shamisen, taiko and horns ---------- */
  {
    id: 'town1', gain: .6, title: 'Lantern Row', region: 'town', bpm: 116, beats: 4, key: -2, form: 'intro A A2 B A3 end',
    chords: {
      intro: 'Am | Am | F | E7',
      A: 'Am | F | C | G | Am | F | Dm | E7',
      B: 'F | G | Em | Am | F | G | C | E7',
      end: 'F | E7 | Am',
    },
    tunes: {
      sham: { from: 1, vel: .7, oct: -1,
        A: 'A5/.5 C6/.5 E6/1 C6/.5 B5/.5 A5/1 | F5/.5 A5/.5 C6/1 A5/.5 G5/.5 F5/1 | E5/.5 G5/.5 C6/1 B5/.5 A5/.5 G5/1 | D5/.5 G5/.5 B5/1 A5/.5 G5/.5 D5/1 | A5/.5 C6/.5 E6/1 F6/.5 E6/.5 C6/1 | C6/.5 A5/.5 F5/1 G5/.5 A5/.5 C6/1 | D6/.5 C6/.5 A5/1 F5/.5 A5/.5 D6/1 | B5/1 G#5/1 E5/2',
        end: 'A5/.5 C6/.5 F6/1 C6/1 A5/1 | G#5/1 B5/1 E6/2 | A5/4' },
      horn: { from: 2, day: 1, vel: .6, B: 'A4/1.5 C5/.5 F5/2 | G5/1.5 D5/.5 B4/2 | E5/1.5 G5/.5 B5/2 | A5/2 E5/2 | C5/1.5 F5/.5 A5/2 | B5/1.5 G5/.5 D5/2 | E5/1 G5/1 C6/2 | B5/2 G#5/2' },
      fue: { from: 1, to: 2, vel: .56, B: 'A5/1.5 C6/.5 F5/2 | G5/1.5 D5/.5 B5/2 | E5/1.5 G5/.5 B5/2 | A5/2 E5/2 | C6/1.5 F5/.5 A5/2 | B5/1.5 G5/.5 D6/2 | E5/1 G5/1 C6/2 | B5/2 G#5/2' },
    },
    backing: [
      ['strings', 'block', { from: 1, at: 60, hits: 'x..x..x.', step: .5, vel: .3 }],
      ['pizz', 'bass', { from: 1, low: 36, beats: '1 1 5 1', vel: .6 }],
      ['shime', 'hits', { from: 2, day: 1, hits: 'x.xxx.x.', step: .5, vel: .2 }],
      ['taiko', 'hits', { from: 3, day: 1, hits: 'x..x..x.', step: .5, vel: .5, in: 'A2 B A3 end' }],
      ['violins', 'double', { from: 3, of: 'sham', oct: 0, vel: .24, in: 'A3' }],
      ['horn', 'pad', { from: 3, day: 1, at: 58, vel: .2, in: 'A3 end' }],
    ],
  },
  {
    id: 'town2', gain: .52, title: 'Fish Market Morning', region: 'town', bpm: 132, beats: 4, key: 2, form: 'intro A A2 B A3 end',
    chords: {
      intro: 'C | G7',
      A: 'C | C | F | C | Dm | G | C | C',
      B: 'Am | Am | F | F | C | G | Am | G',
      end: 'F | G7 | C',
    },
    tunes: {
      sham: { from: 1, vel: .7, oct: -1,
        A: 'G5/1 G5/1 A5/1 G5/1 | E5/1 E5/.5 G5/.5 C6/2 | A5/1 A5/1 C6/1 A5/1 | G5/1 E5/1 C5/2 | D5/1 F5/1 A5/1 F5/1 | G5/1 B5/1 D6/1 B5/1 | C6/1 A5/1 G5/1 E5/1 | C5/2 r/2',
        end: 'A5/1 C6/1 F6/2 | D6/1 B5/1 G5/2 | C6/4' },
      fue: { from: 2, vel: .56,
        B: 'C6/.5 C6/.5 C6/1 A5/2 | E5/.5 G5/.5 A5/1 C6/2 | A5/.5 A5/.5 A5/1 F5/2 | C5/.5 F5/.5 A5/1 C6/2 | G5/1 E5/1 G5/1 C6/1 | B5/1 D6/1 B5/1 G5/1 | A5/1 C6/1 E6/1 C6/1 | B5/1 G5/1 D5/2' },
      flute: { from: 1, to: 1, vel: .6, oct: -1,
        B: 'C6/.5 C6/.5 C6/1 A5/2 | E5/.5 G5/.5 A5/1 C6/2 | A5/.5 A5/.5 A5/1 F5/2 | C5/.5 F5/.5 A5/1 C6/2 | G5/1 E5/1 G5/1 C6/1 | B5/1 D6/1 B5/1 G5/1 | A5/1 C6/1 E6/1 C6/1 | B5/1 G5/1 D5/2' },
    },
    backing: [
      ['pizz', 'bass', { from: 1, low: 36, beats: '1 5 1 5', vel: .7 }],
      ['block', 'hits', { from: 1, day: 1, hits: 'x.x.x.x.', step: .5, vel: .18 }],
      ['strings', 'block', { from: 2, at: 60, hits: '.x.x.x.x', step: .5, vel: .24 }],
      ['taiko', 'hits', { from: 3, day: 1, hits: 'x...x.x.', step: .5, vel: .46 }],
      ['horn', 'block', { from: 3, day: 1, at: 58, hits: 'x.......', step: .5, vel: .3, in: 'A3 end' }],
    ],
  },
  {
    id: 'town3', gain: .49, title: 'Harbour Lights', region: 'town', bpm: 76, beats: 4, key: -2, form: 'intro A B A2 end',
    chords: {
      intro: 'Fmaj7 | G7',
      A: 'Fmaj7 G7 | Em7 Am7 | Fmaj7 G7 | C | Fmaj7 G7 | Em7 A7 | Dm7 G7 | C',
      B: 'Am | Em | F | C | Dm7 | Em7 | F | G7',
      end: 'C | Am7 G | C',
    },
    tunes: {
      horn: { from: 2, vel: .66, A: 'A4/2 B4/1 C5/1 | B4/1 E5/1 C5/1 E5/1 | A4/1 C5/1 D5/1 B4/1 | C5/3 G4/1 | A4/2 B4/1 D5/1 | E5/1.5 D5/.5 C#5/1 E5/1 | F5/1 E5/1 D5/1 B4/1 | C5/3 r/1' },
      flute: { from: 1, to: 1, vel: .66, A: 'A4/2 B4/1 C5/1 | B4/1 E5/1 C5/1 E5/1 | A4/1 C5/1 D5/1 B4/1 | C5/3 G4/1 | A4/2 B4/1 D5/1 | E5/1.5 D5/.5 C#5/1 E5/1 | F5/1 E5/1 D5/1 B4/1 | C5/3 r/1' },
      violins: { from: 1, vel: .5, B: 'E5/2 A5/2 | G5/1.5 E5/.5 B4/2 | C5/1 F5/1 A5/2 | G5/2 E5/2 | F5/1.5 D5/.5 A4/2 | G4/1 B4/1 E5/2 | F5/1 A5/1 C6/2 | D6/2 B5/2' },
      celesta: { from: 1, vel: .66, end: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | r/4' },
    },
    backing: [
      ['harp', 'arp', { from: 1, at: 55, pattern: '0 1 2 3 4 3 2 1', step: .5, vel: .44 }],
      ['strings', 'pad', { from: 2, at: 60, vel: .3 }],
      ['strings', 'long', { from: 2, low: 36, vel: .32 }],
      ['flute', 'guide', { from: 3, at: 76, vel: .2, in: 'A2' }],
      ['cym', 'hits', { from: 3, day: 1, hits: 'x', step: 32, vel: .2, in: 'B' }],
    ],
  },
  /* ---------- the isles: harp, flute and piano ---------- */
  {
    id: 'isles1', gain: .48, title: 'Sakura Isle', region: 'isles', bpm: 108, beats: 3, key: 4, form: 'intro A B A2 end',
    chords: {
      intro: 'C | C | F | G',
      A: 'C | C | F | F | Am | Am | G | G | C | C | F | F | Dm | G | C | C',
      B: 'Am | Am | Em | Em | F | F | C | C | Dm | Dm | Am | Am | F | F | G | G7',
      end: 'F | G | C | C',
    },
    tunes: {
      flute: { from: 1, vel: .72, oct: -1,
        A: 'E5/3 | G5/2 E5/1 | A5/3 | C6/2 A5/1 | E6/2 C6/1 | A5/3 | B5/2 G5/1 | D5/3 | E5/2 G5/1 | C6/2 E6/1 | C6/2 A5/1 | F5/3 | A5/2 F5/1 | G5/1 B5/1 D6/1 | C6/3 | r/3',
        B: 'A5/2 B5/1 | C6/2 A5/1 | B5/2 G5/1 | E5/3 | F5/1 A5/1 C6/1 | F6/2 C6/1 | E6/2 C6/1 | G5/3 | F5/2 A5/1 | D6/2 A5/1 | C6/2 A5/1 | E5/3 | A5/2 C6/1 | F6/2 C6/1 | B5/2 D6/1 | G5/3',
        end: 'A5/2 C6/1 | D6/2 B5/1 | C6/3 | r/3' },
    },
    backing: [
      ['harp', 'arp', { from: 1, at: 52, pattern: '0 1 2 3 4 3', step: .5, vel: .46 }],
      ['strings', 'pad', { from: 2, at: 60, vel: .3 }],
      ['pizz', 'bass', { from: 2, low: 40, beats: '1 . .', vel: .46 }],
      ['violins', 'double', { from: 3, of: 'flute', oct: 0, vel: .3, in: 'A2' }],
      ['celesta', 'guide', { from: 3, at: 84, vel: .24, in: 'B' }],
    ],
  },
  {
    id: 'isles2', gain: .62, title: 'Bottles on the Tide', region: 'isles', bpm: 88, beats: 4, key: 0, form: 'intro A A2 B A3 end',
    chords: {
      intro: 'Am | F | G | C',
      A: 'Am | F | G | C | Am | F | G | E7',
      A3: 'Am | F | G | C | Am | F | G | Am',
      B: 'F | G | Em | Am | Dm | G | C | E7',
      end: 'F | G | Am',
    },
    tunes: {
      piano: { from: 1, vel: .7,
        A: 'E5/1 A5/1 B5/1 C6/1 | A5/2 F5/1 G5/1 | D5/1 G5/1 A5/1 B5/1 | G5/2 E5/2 | E5/1 A5/1 C6/1 E6/1 | D6/1.5 C6/.5 A5/2 | B5/1 G5/1 D5/1 G5/1 | G#5/2 E5/2',
        A3: 'E5/1 A5/1 B5/1 C6/1 | A5/2 F5/1 G5/1 | D5/1 G5/1 A5/1 B5/1 | G5/2 E5/2 | E5/1 A5/1 C6/1 E6/1 | D6/1.5 C6/.5 A5/2 | B5/1 G5/1 D5/1 G5/1 | A5/4',
        B: 'C6/1.5 A5/.5 F5/2 | D6/1.5 B5/.5 G5/2 | B5/1 G5/1 E5/2 | C6/1 A5/1 E5/2 | A5/1 F5/1 D5/2 | B5/1 G5/1 D5/2 | E5/1 G5/1 C6/2 | B5/2 G#5/1 E5/1',
        end: 'A5/2 C6/2 | B5/2 D6/2 | A5/4' },
    },
    backing: [
      ['piano', 'arp', { from: 1, at: 48, pattern: '0 2 3 2 1 2 3 2', step: .5, vel: .36 }],
      ['flute', 'double', { from: 2, of: 'piano', oct: 0, vel: .36, in: 'A2 A3' }],
      ['strings', 'pad', { from: 2, at: 60, vel: .28, in: 'A2 B A3 end' }],
      ['strings', 'long', { from: 3, low: 40, vel: .28, in: 'B A3 end' }],
      ['harp', 'arp', { from: 3, at: 72, pattern: '0 1 2 3', step: .5, vel: .22, in: 'B' }],
    ],
  },
  {
    id: 'isles3', gain: .49, title: 'The Lamp', region: 'isles', bpm: 64, beats: 4, key: -4, form: 'intro A B A2 end',
    chords: {
      intro: 'C | F',
      A: 'C | Am7 G | F | Em | Dm7 | C/E F | Dm7 | G',
      B: 'Am | Em | F | C | Am | Em | F | G',
      end: 'C | Am7 G | C',
    },
    tunes: {
      horn: { from: 2, day: 1, vel: .56, A: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | C5/1.5 A4/.5 F4/2 | G4/1 B4/1 E5/2 | F5/1.5 E5/.5 A4/2 | G4/1 C5/1 A4/1 C5/1 | F4/1 A4/1 D5/2 | B4/2 D5/2' },
      flute: { from: 1, vel: .6, A: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | C5/1.5 A4/.5 F4/2 | G4/1 B4/1 E5/2 | F5/1.5 E5/.5 A4/2 | G4/1 C5/1 A4/1 C5/1 | F4/1 A4/1 D5/2 | B4/2 D5/2' },
      violins: { from: 1, vel: .52, B: 'C5/2 E5/2 | B4/2 G4/2 | A4/1 C5/1 F5/2 | E5/4 | C5/1 E5/1 A5/2 | G5/2 E5/2 | F5/1 A5/1 C6/2 | B5/2 D5/2' },
      celesta: { from: 1, vel: .64, end: 'E6/1.5 D6/.5 G5/2 | A5/1 C6/1 D6/2 | r/4' },
    },
    backing: [
      ['celesta', 'arp', { from: 1, at: 72, pattern: '0 1 2 1', step: 1, vel: .3 }],
      ['choir', 'pad', { from: 1, at: 60, vel: .3 }],
      ['strings', 'long', { from: 2, low: 36, vel: .3 }],
      ['harp', 'arp', { from: 3, at: 48, pattern: '0 1 2 3 4 3 2 1', step: .5, vel: .28, in: 'B A2' }],
    ],
  },
  /* ---------- the White Hills: celesta, shakuhachi and choir ---------- */
  {
    id: 'snow1', gain: .68, title: 'Snow on the Road', region: 'snow', bpm: 72, beats: 4, key: 2, form: 'intro A B A2 end',
    chords: {
      intro: 'C | F | C | G',
      A: 'C | F | C | G | Am | F | G | C',
      B: 'Dm | G | Em | Am | Dm | G | C | C',
      end: 'F | G | C',
    },
    tunes: {
      celesta: { from: 1, vel: .7,
        A: 'G5/1 E6/1 D6/1 C6/1 | A5/2 C6/2 | G5/1 E5/1 G5/1 C6/1 | D6/3 r/1 | E6/1 C6/1 A5/1 C6/1 | C6/1 A5/1 F5/1 A5/1 | G5/1 B5/1 D6/1 B5/1 | C6/3 r/1',
        end: 'A5/2 C6/2 | B5/2 D6/2 | C6/4' },
      flute: { from: 1, vel: .6, B: 'F5/1 A5/1 D6/2 | B5/2 G5/2 | G5/1 B5/1 E6/2 | C6/2 A5/2 | A5/1 D6/1 F6/2 | D6/1 B5/1 G5/2 | E6/1 D6/1 C6/1 G5/1 | C6/4' },
    },
    backing: [
      ['pizz', 'bass', { from: 1, low: 38, beats: '1 . 5 .', vel: .44 }],
      ['strings', 'pad', { from: 2, at: 67, vel: .24 }],
      ['choir', 'pad', { from: 3, at: 60, vel: .18, in: 'B A2' }],
      ['harp', 'arp', { from: 2, at: 60, pattern: '0 1 2 3 2 1 2 3', step: .5, vel: .26, in: 'A2' }],
    ],
  },
  {
    id: 'snow2', gain: .51, title: 'Hot Spring', region: 'snow', bpm: 96, beats: 3, key: 5, form: 'intro A B A2 end',
    chords: {
      intro: 'C | Am | Dm | G',
      A: 'C | Am | Dm | G | C | Am | F | G | F | G | Em | Am | Dm | G | C | C',
      B: 'F | F | C | C | Dm | G | C | Am | F | F | C | A7 | Dm | G | C | C',
      end: 'F | G | C',
    },
    tunes: {
      shaku: { from: 1, vel: .74,
        A: 'G4/2 A4/1 | C5/2 E5/1 | D5/2 F5/1 | D5/2 B4/1 | C5/2 E5/1 | A5/2 E5/1 | F5/2 C5/1 | D5/3 | A4/2 C5/1 | B4/2 D5/1 | E5/2 G5/1 | A5/2 E5/1 | F5/2 D5/1 | D5/2 B4/1 | C5/3 | r/3' },
      koto: { from: 1, vel: .7,
        B: 'A5/1 C6/1 F6/1 | E6/2 C6/1 | G5/1 C6/1 E6/1 | D6/2 C6/1 | A5/1 D6/1 F6/1 | D6/2 B5/1 | C6/2 E6/1 | C6/2 A5/1 | A5/1 C6/1 F6/1 | E6/2 C6/1 | G5/1 C6/1 E6/1 | E6/2 C#6/1 | D6/1 F6/1 A5/1 | B5/2 G5/1 | C6/3 | r/3',
        end: 'A5/1 C6/1 F6/1 | D6/1 B5/1 G5/1 | C6/3' },
    },
    backing: [
      ['piano', 'waltz', { from: 1, low: 41, at: 60, vel: .4 }],
      ['strings', 'pad', { from: 2, at: 60, vel: .26, in: 'B A2 end' }],
      ['pizz', 'bass', { from: 3, low: 36, beats: '1 . .', vel: .4 }],
      ['flute', 'guide', { from: 3, at: 76, vel: .18, in: 'A2' }],
    ],
  },
  {
    id: 'snow3', gain: .54, title: 'Under the Mountain', region: 'snow', bpm: 58, beats: 4, key: 3, form: 'intro A B A2 end',
    chords: {
      intro: 'Am | Am',
      A: 'Am | Am | F | F | C | G | Am | Am',
      B: 'F | G | Em | Am | F | G | Am | Am',
      end: 'C | Am7 G | C',
    },
    tunes: {
      shaku: { from: 1, vel: .82,
        A: 'E5/3 D5/1 | C5/1 A4/3 | C5/2 F5/2 | E5/3 r/1 | G5/2 E5/1 C5/1 | D5/3 r/1 | C5/1 B4/1 A4/2 | r/4',
        B: 'A4/1 C5/1 F5/2 | G5/2 D5/2 | E5/1 G5/1 B5/2 | A5/3 r/1 | C5/1 F5/1 A5/2 | B5/1 G5/1 D5/2 | C5/1 E5/1 A4/2 | r/4',
        end: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | r/4' },
    },
    backing: [
      ['choir', 'pad', { from: 1, at: 57, vel: .26 }],
      ['strings', 'long', { from: 1, low: 36, vel: .26 }],
      ['koto', 'arp', { from: 2, at: 57, pattern: '0 . . . 2 . 3 .', step: .5, vel: .3, in: 'B A2' }],
      ['celesta', 'arp', { from: 3, at: 72, pattern: '3 . . 2 . . 1 .', step: .5, vel: .2, in: 'A2' }],
    ],
  },
  /* ---------- the big moments. Not in any region, and only when the story asks ---------- */
  {
    id: 'letter', gain: .83, title: 'The Blue Letter', region: null, loop: true, bpm: 58, beats: 4, key: 0, form: 'A A2',
    chords: { A: 'C | Am7 G | F | G | C | Am7 G | F | G7' },
    tunes: {
      piano: { from: 1, vel: .66, A: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | C5/2 A4/2 | B4/2 D5/2 | E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | A4/1 C5/1 F5/2 | D5/4' },
    },
    backing: [
      ['piano', 'arp', { from: 1, at: 48, pattern: '0 . 2 . 3 . 2 .', step: .5, vel: .26 }],
      ['strings', 'pad', { from: 1, at: 60, vel: .22, in: 'A2' }],
      ['strings', 'long', { from: 1, low: 36, vel: .2, in: 'A2' }],
    ],
  },
  {
    id: 'home', gain: .54, title: 'The Way Home', region: null, loop: true, bpm: 100, beats: 4, key: 2, form: 'A B A2 B2',
    chords: {
      A: 'C | Am7 G | F | Em7 Am7 | F | G | C | G7',
      B: 'Fmaj7 G7 | Em7 Am7 | Dm7 G7 | C C7 | Fmaj7 G7 | Em7 A7 | Dm7 G7 | C',
    },
    tunes: {
      horn: { from: 1, vel: .7, A: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | C5/1.5 A4/.5 F5/2 | E5/1 D5/1 C5/2 | A4/1 C5/1 F5/1 A5/1 | G5/1.5 F5/.5 D5/2 | E5/1 G5/1 C6/2 | B5/2 D5/2' },
      violins: { from: 1, vel: .66, oct: 0, B: 'C6/2 D6/2 | E6/1.5 D6/.5 C6/2 | A5/1 C6/1 B5/1 G5/1 | E5/1 G5/1 Bb5/2 | A5/1 C6/1 D6/1 B5/1 | G5/1 B5/1 C#6/1 E6/1 | F6/1 E6/1 D6/1 B5/1 | C6/4' },
      fue: { from: 1, vel: .44, A2: 'E6/1.5 D6/.5 G5/2 | A5/1 C6/1 D6/2 | C6/1.5 A5/.5 F6/2 | E6/1 D6/1 C6/2 | A5/1 C6/1 F6/1 A6/1 | G6/1.5 F6/.5 D6/2 | E6/1 G6/1 C7/2 | B6/2 D6/2' },
    },
    backing: [
      ['strings', 'pad', { from: 1, at: 60, vel: .4 }],
      ['strings', 'long', { from: 1, low: 36, vel: .36 }],
      ['harp', 'arp', { from: 1, at: 55, pattern: '0 1 2 3 4 3 2 1', step: .5, vel: .36 }],
      ['koto', 'arp', { from: 1, at: 67, pattern: '0 2 1 3 0 2 1 3', step: .5, vel: .24, in: 'B A2 B2' }],
      ['taiko', 'hits', { from: 1, hits: 'x..x..x.', step: .5, vel: .4, in: 'A2 B2' }],
      ['shime', 'hits', { from: 1, hits: '..x...x.', step: .5, vel: .2, in: 'B B2' }],
      ['cym', 'hits', { from: 1, hits: 'x', step: 32, vel: .24, in: 'B B2' }],
    ],
  },
  {
    id: 'genzo', gain: .57, title: 'For Genzo', region: null, loop: true, bpm: 76, beats: 4, key: 5, form: 'A A2',
    chords: { A: 'C Am7 | Dm7 G7 | C/E F | Dm7 G7 | C Am7 | Dm7 G7 | F G7 | C' },
    tunes: {
      flute: { from: 1, vel: .6, A2: 'E5/1 D5/1 C5/1 E5/1 | F5/1 D5/1 B4/2 | G4/1 C5/1 A4/1 C5/1 | D5/1 F5/1 B4/2 | E5/1 G5/1 A5/1 G5/1 | F5/1 A5/1 G5/1 D5/1 | C5/1 A4/1 B4/1 D5/1 | C5/4' },
      piano: { from: 1, vel: .6, A: 'G5/1 E5/1 E5/1 C5/1 | D5/1 F5/1 D5/1 B4/1 | G4/1 C5/1 C5/1 A4/1 | A4/1 D5/1 B4/1 G4/1 | E5/1 G5/1 A5/1 E5/1 | F5/1 D5/1 B4/1 D5/1 | C5/1 A4/1 B4/1 G4/1 | C5/4' },
    },
    backing: [
      ['piano', 'stride', { from: 1, low: 41, at: 60, vel: .34 }],
      ['strings', 'pad', { from: 1, at: 60, vel: .2, in: 'A2' }],
    ],
  },
  {
    id: 'festival', gain: .585, title: 'The Lantern Festival', region: null, bpm: 120, beats: 4, key: 2, form: 'intro A A2 B A3 end',
    chords: {
      intro: 'C | G | F | G7',
      A: 'C | G/B | Am | Em | F | C/E | Dm7 | G7',
      A2: 'C | G/B | Am | Em | F | C/E | Dm7 G7 | C',
      B: 'Fmaj7 G7 | Em7 Am7 | Fmaj7 G7 | C | Fmaj7 G7 | Em7 A7 | Dm7 G7 | C G7',
      A3: 'C | G/B | Am | Em | F | C/E | Dm7 G7 | G7',
      end: 'C | Am7 G | F G | C | C',
    },
    tunes: {
      fue: { from: 1, vel: .62,
        A: 'E6/1 G6/1 E6/1 D6/1 | D6/1 G6/1 D6/1 B5/1 | C6/1 E6/1 A6/1 G6/1 | G6/2 E6/2 | F6/1 A6/1 C7/1 A6/1 | G6/1 E6/1 C6/2 | D6/1 F6/1 A6/1 F6/1 | G6/2 D6/2',
        A2: 'E6/1 G6/1 E6/1 D6/1 | D6/1 G6/1 D6/1 B5/1 | C6/1 E6/1 A6/1 G6/1 | G6/2 E6/2 | F6/1 A6/1 C7/1 A6/1 | G6/1 E6/1 C6/2 | D6/1 F6/1 D6/1 B5/1 | C6/3 r/1',
        A3: 'E6/1 G6/1 E6/1 D6/1 | D6/1 G6/1 D6/1 B5/1 | C6/1 E6/1 A6/1 G6/1 | G6/2 E6/2 | F6/1 A6/1 C7/1 A6/1 | G6/1 E6/1 C6/2 | D6/1 F6/1 D6/1 B5/1 | D6/2 G5/2' },
      sham: { from: 1, vel: .5, oct: -1,
        A: 'C5/.5 E5/.5 G5/.5 E5/.5 C5/.5 E5/.5 G5/.5 E5/.5 | B4/.5 D5/.5 G5/.5 D5/.5 B4/.5 D5/.5 G5/.5 D5/.5 | A4/.5 C5/.5 E5/.5 C5/.5 A4/.5 C5/.5 E5/.5 C5/.5 | G4/.5 B4/.5 E5/.5 B4/.5 G4/.5 B4/.5 E5/.5 B4/.5 | F4/.5 A4/.5 C5/.5 A4/.5 F4/.5 A4/.5 C5/.5 A4/.5 | E4/.5 G4/.5 C5/.5 G4/.5 E4/.5 G4/.5 C5/.5 G4/.5 | D4/.5 F4/.5 A4/.5 F4/.5 G4/.5 B4/.5 D5/.5 B4/.5 | G4/.5 B4/.5 D5/.5 F5/.5 G5/2' },
      violins: { from: 1, vel: .62, B: 'C6/2 D6/2 | E6/1.5 D6/.5 C6/2 | A5/1 C6/1 B5/1 D6/1 | E6/3 G5/1 | A5/1 C6/1 D6/1 B5/1 | G5/1 B5/1 C#6/1 E6/1 | F6/1 E6/1 D6/1 B5/1 | C6/2 D6/2' },
      // at last, the whole of it: it stops on D as it always has, and then it comes home
      horn: { from: 1, vel: .74, end: 'E5/1.5 D5/.5 G4/2 | A4/1 C5/1 D5/2 | E5/2 D5/2 | C5/4 | -/4' },
      choir: { from: 1, vel: .4, end: 'G5/4 | C6/2 B5/2 | A5/2 B5/2 | C6/4 | -/4' },
    },
    backing: [
      ['strings', 'pad', { from: 1, at: 60, vel: .38 }],
      ['strings', 'long', { from: 1, low: 36, vel: .36 }],
      ['harp', 'arp', { from: 1, at: 55, pattern: '0 1 2 3 4 3 2 1', step: .5, vel: .3, in: 'B end' }],
      ['taiko', 'hits', { from: 1, hits: 'x..x..x.', step: .5, vel: .46, in: 'A A2 B A3' }],
      ['shime', 'hits', { from: 1, hits: 'x.xx.xx.', step: .5, vel: .2, in: 'A A2 A3' }],
      ['suzu', 'hits', { from: 1, hits: '..x...x.', step: .5, vel: .26, in: 'A A2 B A3' }],
      ['horn', 'pad', { from: 1, at: 58, vel: .24, in: 'A2 A3 end' }],
      ['cym', 'hits', { from: 1, hits: 'x', step: 32, vel: .26, in: 'B end' }],
    ],
  },
];
