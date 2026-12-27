/* The music. There are no recordings: every instrument is worked out here, a little at a time, and kept as a short sound that gets played faster or slower for each note.
   The tunes are in assets/music.js. A region starts small and fills out as its deliveries get done, and it's softer at night and in the rain.
   Three things keep it from sounding like a machine. The sounds never hold still: the players in a section drift against each other, a pipe has breath in it, and a string is
   plucked at one point along it and shimmers as it dies. Each note is played: a held note comes in, grows and eases off, a soft note is a darker one, and a flute's vibrato
   arrives late. And the tune is performed: it leans on the strong beats, rises to the middle of each phrase, slurs notes that belong together, rolls its chords, and slows up
   at the end. */
'use strict';
CP.Music = (() => {
  const RATE = 32000, TAU = Math.PI * 2, U = CP.U, ATTACK = RATE / 2, LOOK_AHEAD = .7;
  // how long the hall rings, in seconds, and how far up the sound reaches by day and by night
  const ROOM = 2.2, ROOM_SMALL = 1.1, BRIGHT = 9000, DIM = 4200;
  // how much of the hall is mixed in, and how many dB fuller the low notes are made
  const HALL = 1.5, WARM = 4;
  const freqOf = n => 440 * Math.pow(2, (n - 69) / 12);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------- the instruments ---------- */
  const bump = (f, c, w) => Math.exp(-Math.pow(Math.log(f / c) / w, 2));
  const roll = (f, c, s = 2) => 1 / (1 + Math.pow(f / c, s));
  const list = (...a) => n => a[n - 1] || 0;
  // a pipe: there's plenty in the sound low down, and it's nearly pure high up
  const pipe = (rich, thin) => (n, f) => Math.pow(thin + (rich - thin) * clamp((900 - f / n) / 650, 0, 1), n - 1);
  /* held: a note that goes on for as long as it's wanted. tone: how strong each harmonic is. voices, spread: how many players, and how far out of tune with each other.
     loop: how many seconds of them playing are worked out. vib: how fast the vibrato is, and how far in cents. A section's players each have their own, worked into the sound.
     live: one player, whose vibrato is put on as the note is played, starting vibFrom seconds in, with trem for how much louder and softer it makes the note. breath: how much air.
     bend: where the note starts from, in cents, and how long it takes to get there. glide: how long a slurred note takes to slide from the one before. swell: how much a long
     note grows and falls away. early: how far ahead of the beat it starts, because it's slow to speak. bright: how far up the sound reaches, in times the note's own pitch, for
     the softest note and what the loudest adds.
     Anything else rings like a string or a bar: tau is how long it rings, and a harmonic dies away faster the higher it is by spread and fade. pick: how far along the string it's
     plucked or struck. pair: the two ways a string swings are this far apart in pitch, which is what makes it shimmer. roll: how far apart the notes of a chord are played.
     pedal: its notes ring on until the harmony moves. */
  const INSTRUMENTS = {
    strings: { held: 1, every: 4, loop: 3, voices: 10, spread: .0045, wide: 1, vib: [5.6, 13], drift: 5, onset: .22, stagger: .07, release: .6, early: .09, swell: .7, bright: [6, 10], level: .62, pan: 0, wet: .5, tone: (n, f) => Math.pow(n, -1) * roll(f, 3400, 3) * (.6 + .5 * bump(f, 290, .3) + bump(f, 500, .4) + .65 * bump(f, 2700, .45)) },
    violins: { held: 1, every: 4, loop: 3, voices: 7, spread: .0036, wide: 1, vib: [5.9, 17], drift: 5, onset: .1, stagger: .04, release: .34, early: .045, swell: 1, glide: .05, bright: [4.5, 11], level: .6, pan: .16, wet: .44, tone: (n, f) => Math.pow(n, -.9) * roll(f, 4800, 3) * (.6 + .5 * bump(f, 300, .3) + .7 * bump(f, 540, .4) + .8 * bump(f, 2900, .4)) },
    flute: { held: 1, live: 1, every: 4, loop: 2.4, voices: 1, vib: [5.3, 10], trem: .09, vibFrom: .28, drift: 3, onset: .05, release: .11, swell: 1, level: .66, pan: -.2, wet: .42, breath: .045, breathAt: 2.8, chiff: 3.2, tone: pipe(.62, .28) },
    shaku: { held: 1, live: 1, every: 4, loop: 2.6, voices: 1, vib: [4.5, 24], trem: .13, vibFrom: .4, drift: 6, onset: .085, release: .2, swell: 1.3, glide: .08, level: .7, pan: -.12, wet: .5, breath: .12, breathAt: 2, chiff: 2.8, bend: [-65, .15], tone: pipe(.72, .42) },
    fue: { held: 1, live: 1, every: 4, loop: 2.2, voices: 1, vib: [5.8, 8], trem: .07, vibFrom: .22, drift: 3, onset: .03, release: .09, swell: .8, level: .62, pan: .22, wet: .46, breath: .06, breathAt: 2.3, chiff: 2.6, bend: [-30, .05], tone: pipe(.5, .24) },
    horn: { held: 1, live: 1, every: 4, loop: 2.4, voices: 2, spread: .001, vib: [5, 3], vibFrom: .5, drift: 3, onset: .085, release: .22, swell: 1.1, bright: [2.4, 6.5], level: .62, pan: -.25, wet: .56, tone: (n, f) => Math.pow(n, -1.1) * roll(f, 1700, 2.6) * (.7 + bump(f, 420, .5)), first: (n, f) => Math.pow(n, -1.6) * roll(f, 700, 2.6) },
    choir: { held: 1, every: 4, loop: 3, voices: 8, spread: .004, wide: 1, vib: [5.4, 20], drift: 7, onset: .34, stagger: .08, release: .7, early: .13, swell: .6, bright: [3.5, 9], level: .5, pan: 0, wet: .6, tone: (n, f) => (.06 / n + bump(f, 680, .28) + .75 * bump(f, 1120, .24) + .28 * bump(f, 2700, .22) + .5 * roll(f, 360, 2)) * roll(f, 3800, 4) },
    pizz: { every: 5, length: 1.1, tau: f => .09 + .26 * Math.pow(220 / f, .35), spread: .5, fade: .01, pick: .22, pair: .0005, onset: .003, stop: .6, bright: [3, 22], level: .78, pan: .08, wet: .3, knock: [500, .012, .08], tone: (n, f) => Math.pow(n, -1.2) * roll(f, 2200, 2.4) * (.7 + bump(f, 300, .5)) },
    harp: { every: 4, length: 2.8, tau: f => 1.4 * Math.pow(330 / f, .4), spread: .2, fade: .008, pick: .3, pair: .0003, onset: .003, stop: 2, roll: .024, bright: [2.5, 26], level: .62, pan: -.3, wet: .54, knock: [700, .012, .05], tone: (n, f) => Math.pow(n, -1.15) * roll(f, 3200, 2.4) + (n === 1 ? .25 : 0) },
    koto: { every: 4, length: 2.6, tau: f => 1.25 * Math.pow(330 / f, .35), spread: .2, fade: .006, pick: .14, pair: .0004, onset: .0012, stop: 1.8, roll: .02, bright: [6, 30], level: 1, pan: .28, wet: .46, knock: [2400, .008, .16], bend: [16, .08], tone: (n, f) => Math.pow(n, -.8) * roll(f, 4600, 2.6) * (.7 + .7 * bump(f, 420, .5) + .3 * bump(f, 1500, .4)) },
    sham: { every: 4, length: 1.3, tau: f => .5 * Math.pow(330 / f, .25), spread: .1, fade: .003, pick: .09, pair: .0007, onset: .0008, stop: .8, bright: [7, 30], level: .84, pan: .14, wet: .3, knock: [1700, .012, .34], thump: [240, .05, .55], bend: [24, .05], tone: (n, f) => Math.pow(n, -.62) * roll(f, 6000, 2.4) * (.8 + .5 * bump(f, 700, .5)) },
    piano: { every: 3, length: 3.6, tau: f => 1.9 * Math.pow(262 / f, .5), spread: .22, fade: .004, pick: .12, pair: .0006, stretch: f => 1.2e-4 * (1 + Math.pow(f / 200, 1.9)), onset: .0025, stop: .3, damp: 1, pedal: 1, roll: .012, bright: [3, 30], level: .8, pan: -.06, wet: .44, knock: [900, .01, .06], thump: [150, .03, .1], tone: (n, f) => Math.pow(n, -1.2) * roll(f, 2600, 2.6) },
    celesta: { every: 5, length: 2, tau: f => 1.05 * Math.pow(880 / f, .3), spread: .35, pair: .0002, onset: .002, stop: 1.5, roll: .014, bright: [5, 30], level: .78, pan: .24, wet: .58, knock: [2600, .005, .07], tone: list(1, .12, .02, .3, 0, .03, 0, .06) },
    taiko: { perc: 'taiko', level: .56, pan: 0, wet: .34 },
    shime: { perc: 'shime', level: .55, pan: .2, wet: .24 },
    pon: { perc: 'pon', level: .6, pan: -.22, wet: .5 },
    block: { perc: 'block', level: .4, pan: .3, wet: .3 },
    suzu: { perc: 'suzu', level: .3, pan: -.3, wet: .4 },
    cym: { perc: 'cym', level: .3, pan: .1, wet: .5 },
  };

  /* ---------- making the sounds ---------- */
  // random numbers that come out the same each time
  let seed = 22222;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
  const SIZE = 2048, SINE = new Float32Array(1025);
  for (let n = 0; n <= 1024; n++) SINE[n] = Math.sin(n / 1024 * TAU);
  // one turn of a wave with these harmonics
  function waveOf(tone, f0) {
    const t = new Float32Array(SIZE + 1);
    for (let n = 1; n <= 48 && n * f0 < RATE * .46; n++) {
      const a = tone(n, n * f0), ph = rnd() * TAU;
      if (a < .003) continue;
      const w = TAU * n / SIZE, c = Math.cos(w), s = Math.sin(w);
      let x = a * Math.cos(ph), y = a * Math.sin(ph);
      for (let i = 0; i < SIZE; i++) { t[i] += y; const q = x * c - y * s; y = x * s + y * c; x = q; }
    }
    let top = 0;
    for (let i = 0; i < SIZE; i++) top = Math.max(top, Math.abs(t[i]));
    for (let i = 0; i < SIZE; i++) t[i] /= top || 1;
    t[SIZE] = t[0];
    return t;
  }
  // part of one player's note. Everything they do comes round to the same place after exactly `loop` samples, so the note can go on for ever with no join: the pitch
  // wanders (wob: turns in the loop, how far, and where it starts, for each wobble), the loudness breathes, and the sound gets a little brighter and darker
  function playerPart(V, from, to) {
    const { wave, lit, first, step, ph0, wob, loop, breathe, glow, gl, gr, left, right, start, onset, grow } = V;
    for (let n = Math.max(from, start); n < to; n++) {
      let ph = n * step + ph0;
      for (let k = 0; k < wob.length; k += 3) { const w = n * wob[k] / loop + wob[k + 2]; ph += wob[k + 1] * SINE[((w - Math.floor(w)) * 1024) | 0]; }
      ph -= Math.floor(ph);
      const q = ph * SIZE, i = q | 0, fr = q - i, m = n - start, b = n * glow[0] / loop + glow[2], a = n * breathe[0] / loop + breathe[2];
      let s = wave[i] + (wave[i + 1] - wave[i]) * fr;
      s += (lit[i] + (lit[i + 1] - lit[i]) * fr - s) * glow[1] * (.5 + .5 * SINE[((b - Math.floor(b)) * 1024) | 0]);
      if (first && m < grow) { const k = m / grow, s0 = first[i] + (first[i + 1] - first[i]) * fr; s = s0 + (s - s0) * k * k; }
      let e = 1 + breathe[1] * SINE[((a - Math.floor(a)) * 1024) | 0];
      if (m < onset) { const k = m / onset; e *= k * k * (3 - 2 * k); }
      left[n] += s * e * gl;
      if (right !== left) right[n] += s * e * gr;
    }
  }
  // air: noise round a pitch, that comes back round to its start. Going round twice lets the filter settle first
  function airLoop(f, q, length) {
    const w = TAU * Math.min(f, RATE * .4) / RATE, alpha = Math.sin(w) / (2 * q), a0 = 1 + alpha, b0 = alpha / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - alpha) / a0, raw = new Float32Array(length), out = new Float32Array(length);
    for (let i = 0; i < length; i++) raw[i] = rnd() * 2 - 1;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0, sum = 0;
    for (let lap = 0; lap < 2; lap++) for (let i = 0; i < length; i++) {
      const x = raw[i], y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2;
      x2 = x1; x1 = x; y2 = y1; y1 = y;
      if (lap) { out[i] = y; sum += y * y; }
    }
    const k = 1 / (Math.sqrt(sum / length) || 1);
    for (let i = 0; i < length; i++) out[i] *= k;
    return out;
  }
  function* heldSteps(I, root) {
    const f0 = freqOf(root), loop = Math.round(I.loop * RATE), total = ATTACK + loop, hz = RATE / loop, left = new Float32Array(total), right = I.wide ? new Float32Array(total) : left;
    const base = Math.round(f0 / hz), wave = waveOf(I.tone, f0), lit = waveOf((n, f) => I.tone(n, f) * Math.sqrt(n), f0), first = I.first ? waveOf(I.first, f0) : null, players = I.voices;
    yield;
    // how far a wobble of so many cents, so many times in the loop, pushes the wave along
    const reach = (cents, turns) => f0 * (Math.pow(2, cents / 1200) - 1) / (TAU * turns * hz);
    for (let v = 0; v < players; v++) {
      const many = players > 1, out = many ? (v / (players - 1)) * 2 - 1 : 0, cycles = base + (many ? Math.round((rnd() * 2 - 1) * I.spread * f0 / hz) : 0), wob = [];
      // each player in a section has a vibrato of their own. One player alone gets theirs as the note is played, so that it can come in late
      if (!I.live) { const turns = Math.max(1, Math.round((I.vib[0] + rnd() * 1.4 - .7) / hz)); wob.push(turns, reach(I.vib[1] * (.6 + .8 * rnd()), turns), rnd()); }
      // and nobody holds a note dead still
      const slow = 1 + Math.floor(rnd() * 3), quick = 5 + Math.floor(rnd() * 9);
      wob.push(slow, reach(I.drift * (.6 + .8 * rnd()), slow), rnd(), quick, reach(I.drift * .3, quick), rnd());
      const P = {
        wave, lit, first, step: cycles / loop, ph0: rnd(), wob, loop, breathe: [1 + Math.floor(rnd() * 4), many ? .12 : .06, rnd()], glow: [1 + Math.floor(rnd() * 3), .3, rnd()],
        gl: I.wide ? Math.cos((out * .7 + 1) * Math.PI / 4) / Math.sqrt(players / 2) : 1 / Math.sqrt(players), gr: I.wide ? Math.sin((out * .7 + 1) * Math.PI / 4) / Math.sqrt(players / 2) : 0, left, right,
        start: many ? Math.floor(rnd() * (I.stagger || 0) * RATE) : 0, onset: I.onset * RATE * (many ? .7 + .6 * rnd() : 1), grow: I.onset * RATE * 2.5,
      };
      for (let n = 0; n < total; n += 16384) { playerPart(P, n, Math.min(total, n + 16384)); yield; }
    }
    if (I.breath) {
      // the player's breath: air round the note and its first overtones, and a hiss above them. It comes in gusts, and there's most of it as the note starts
      const air = new Float32Array(loop), hiss = airLoop(clamp(f0 * I.breathAt, 1400, 6000), .8, loop);
      for (const [n, q, w] of [[1, 9, .9], [2, 9, .7], [3, 8, .45], [4, 7, .25]]) {
        if (f0 * n > RATE * .4) break;
        const part = airLoop(f0 * n, q, loop);
        for (let i = 0; i < loop; i++) air[i] += part[i] * w;
        yield;
      }
      const a = I.breath, chiff = I.chiff || 0, tail = RATE * .05, gusts = 2 + Math.floor(rnd() * 3), g0 = rnd();
      for (let n = 0; n < total; n++) {
        const at = (n + loop - ATTACK % loop) % loop, e = n < 160 ? n / 160 : 1, g = n * gusts / loop + g0, k = a * e * (1 + chiff * Math.exp(-n / tail)) * (1 + .25 * SINE[((g - Math.floor(g)) * 1024) | 0]), s = (air[at] * .6 + hiss[at] * .7) * k;
        left[n] += s;
        if (right !== left) right[n] += s;
      }
      yield;
    }
    // all the same loudness once they've settled
    let sum = 0, top = 0;
    for (let n = ATTACK; n < total; n++) sum += left[n] * left[n] + (right === left ? 0 : right[n] * right[n]);
    for (let n = 0; n < total; n++) top = Math.max(top, Math.abs(left[n]), Math.abs(right[n]));
    const k = Math.min(.26 / Math.sqrt(sum / loop / (right === left ? 1 : 2)), .95 / (top || 1));
    for (let n = 0; n < total; n++) { left[n] *= k; if (right !== left) right[n] *= k; }
    return { left, right: right === left ? null : right, freq: base * hz, loopStart: ATTACK / RATE, loopEnd: total / RATE, buffer: null };
  }
  function ringOn(out, f, amp, tau, phase) {
    const w = TAU * f / RATE, r = Math.exp(-1 / (tau * RATE)), c = Math.cos(w) * r, s = Math.sin(w) * r, n = Math.min(out.length, Math.ceil(tau * RATE * 9));
    let x = amp * Math.cos(phase), y = amp * Math.sin(phase);
    for (let i = 0; i < n; i++) { out[i] += y; const q = x * c - y * s; y = x * s + y * c; x = q; }
  }
  // a short bit of noise round a pitch
  function burst(out, f, tau, amp, q = 1.2) {
    const n = Math.min(out.length, Math.ceil(tau * RATE * 7)), air = airLoop(f, q, n);
    for (let i = 0; i < n; i++) out[i] += air[i] * amp * Math.exp(-i / (tau * RATE));
  }
  function* ringSteps(I, root) {
    const f0 = freqOf(root), out = new Float32Array(Math.ceil(RATE * I.length)), tau0 = I.tau(f0), stiff = I.stretch ? I.stretch(f0) : 0;
    for (let n = 1; n <= 48; n++) {
      const f = n * f0 * Math.sqrt(1 + stiff * n * n);
      if (f > RATE * .45) break;
      // where a string is plucked or struck settles which of its harmonics sound, and which way round each one starts. They all start together, as they do on a real string:
      // that's the snap at the front of the note
      const a = I.tone(n, f) * (I.pick ? Math.sin(Math.PI * n * I.pick) : 1);
      if (Math.abs(a) < .002) continue;
      const tau = tau0 / (1 + I.spread * (n - 1) + (I.fade || 0) * (n * n - 1));
      // a string swings two ways at once, a hair apart in pitch, and one of them lasts longer. That's why a note shimmers, and why it drops and then rings on
      ringOn(out, f, a * .58, tau, 0);
      ringOn(out, f * (1 + I.pair * (.5 + rnd())), a * .42, tau * (1.5 + rnd()), 0);
      yield;
    }
    let top = 0;
    for (let i = 0; i < out.length; i++) top = Math.max(top, Math.abs(out[i]));
    for (let i = 0; i < out.length; i++) out[i] /= top || 1;
    if (I.knock) burst(out, I.knock[0], I.knock[1], I.knock[2]);
    if (I.thump) ringOn(out, I.thump[0], I.thump[2], I.thump[1], 0);
    const on = I.onset * RATE, off = out.length * .1, early = Math.min(out.length, RATE / 4);
    let sum = 0;
    top = 0;
    for (let i = 0; i < out.length; i++) {
      if (i < on) { const k = i / on; out[i] *= k * k * (3 - 2 * k); }
      if (i > out.length - off) out[i] *= (out.length - i) / off;
      if (i < early) sum += out[i] * out[i];
      top = Math.max(top, Math.abs(out[i]));
    }
    // as loud as each other over the first quarter of a second, which is what the ear goes by
    const k = Math.min(.2 / (Math.sqrt(sum / early) || 1), .97 / (top || 1));
    for (let i = 0; i < out.length; i++) out[i] *= k;
    return { left: out, right: null, freq: f0, loopStart: 0, loopEnd: 0, buffer: null };
  }
  // a pitch that moves, for the drums. pitch(t) gives its frequency
  function glide(out, pitch, tau, amp, over = 1) {
    let ph = 0;
    const n = Math.min(out.length, Math.ceil(tau * RATE * 9));
    for (let i = 0; i < n; i++) {
      const t = i / RATE, q = (ph - Math.floor(ph)) * 1024;
      out[i] += SINE[q | 0] * amp * Math.exp(-t / tau);
      ph += pitch(t) * over / RATE;
    }
  }
  const DRUMS = {
    taiko() {
      const out = new Float32Array(RATE * .9 | 0), p = t => 76 + 44 * Math.exp(-t / .035);
      glide(out, p, .24, 1);
      glide(out, p, .13, .5, 1.59);
      glide(out, p, .07, .3, 2.3);
      burst(out, 700, .014, .4, .7);
      return [out];
    },
    shime() {
      const out = new Float32Array(RATE * .25 | 0), p = t => 380 + 120 * Math.exp(-t / .012);
      glide(out, p, .045, 1);
      glide(out, p, .03, .4, 1.6);
      burst(out, 2400, .012, .5, .9);
      return [out];
    },
    pon() {
      const out = new Float32Array(RATE * .6 | 0), p = t => 235 + 55 * (1 - Math.exp(-t / .045));
      glide(out, p, .16, 1);
      glide(out, p, .08, .25, 2);
      burst(out, 600, .02, .12, 1);
      return [out];
    },
    block() {
      const out = new Float32Array(RATE * .12 | 0);
      ringOn(out, 1250, 1, .018, 0);
      ringOn(out, 2630, .5, .01, 0);
      return [out];
    },
    suzu() {
      const out = new Float32Array(RATE * .5 | 0);
      for (let n = 0; n < 8; n++) {
        const start = Math.floor(rnd() * RATE * .04), part = new Float32Array(out.length - start);
        ringOn(part, 4200 + rnd() * 4400, .25 + rnd() * .2, .12 + rnd() * .1, rnd() * TAU);
        for (let i = 0; i < part.length; i++) out[i + start] += part[i];
      }
      return [out];
    },
    cym() {
      const make = () => {
        const out = new Float32Array(RATE * 3), air = airLoop(6200, .5, out.length);
        for (let i = 0; i < out.length; i++) { const t = i / RATE; out[i] = air[i] * .5 * Math.min(1, t / .02) * Math.exp(-t / .9) * Math.min(1, (3 - t) / .3); }
        return out;
      };
      return [make(), make()];
    },
  };
  function* drumSteps(I) {
    const [left, right] = DRUMS[I.perc]();
    yield;
    let top = 0;
    for (const c of [left, right]) if (c) for (let i = 0; i < c.length; i++) top = Math.max(top, Math.abs(c[i]));
    for (const c of [left, right]) if (c) for (let i = 0; i < c.length; i++) c[i] *= .9 / (top || 1);
    return { left, right: right || null, freq: 1, loopStart: 0, loopEnd: 0, buffer: null };
  }
  const stepsOf = (name, root) => { const I = INSTRUMENTS[name]; return I.perc ? drumSteps(I) : I.held ? heldSteps(I, root) : ringSteps(I, root); };
  const rootOf = (I, midi) => I.perc ? 0 : Math.round(midi / I.every) * I.every;

  // what's been made, and what's still to make
  const sounds = new Map(), queue = [];
  let making = null;
  const nameOf = (inst, root) => inst + ':' + root;
  function want(inst, root, soon) {
    const key = nameOf(inst, root);
    if (sounds.has(key)) return;
    sounds.set(key, null);
    if (soon) queue.unshift([inst, root]); else queue.push([inst, root]);
  }
  // keeps making sounds until the time's up
  function make(until) {
    while (performance.now() < until) {
      if (!making) {
        const q = queue.shift();
        if (!q) return;
        making = { key: nameOf(q[0], q[1]), it: stepsOf(q[0], q[1]) };
      }
      const r = making.it.next();
      if (r.done) { sounds.set(making.key, r.value); making = null; }
    }
  }
  function bufferOf(ctx, S) {
    if (S.buffer) return S.buffer;
    const b = ctx.createBuffer(S.right ? 2 : 1, S.left.length, RATE);
    b.copyToChannel(S.left, 0);
    if (S.right) b.copyToChannel(S.right, 1);
    S.left = S.right = null;
    return S.buffer = b;
  }

  /* ---------- reading a tune ---------- */
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pcOf = s => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;
  const noteOf = s => { const m = /^([A-G][#b]?)(-?\d)$/.exec(s); return pcOf(m[1]) + (+m[2] + 1) * 12; };
  const SHAPES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6] }, CHORDS = new Map();
  function chordOf(name) {
    let c = CHORDS.get(name);
    if (c) return c;
    const m = /^([A-G][#b]?)(maj7|m7|m|7|dim)?(?:\/([A-G][#b]?))?$/.exec(name), root = pcOf(m[1]);
    c = { tones: SHAPES[m[2] || ''].map(v => (root + v) % 12), root, bass: m[3] ? pcOf(m[3]) : root, fifth: (root + 7) % 12 };
    CHORDS.set(name, c);
    return c;
  }
  function chordsIn(text, beats) {
    const bars = text.split('|'), out = [];
    bars.forEach((bar, b) => {
      const names = bar.trim().split(/\s+/), each = beats / names.length;
      names.forEach((name, k) => out.push({ at: b * beats + k * each, dur: each, chord: chordOf(name) }));
    });
    return { list: out, bars: bars.length };
  }
  function notesIn(text) {
    const out = [];
    let t = 0, last = null;
    for (const word of text.split(/[\s|]+/)) {
      if (!word) continue;
      const [name, len] = word.split('/'), d = parseFloat(len);
      if (name === 'r') last = null;
      else if (name === '-') { if (last) last.dur += d; } else { last = { at: t, dur: d, midi: noteOf(name) }; out.push(last); }
      t += d;
    }
    return out;
  }
  // chord tones going up from a note
  const above = (c, from, count) => { const out = []; for (let n = from; out.length < count; n++) if (c.tones.includes(((n % 12) + 12) % 12)) out.push(n); return out; };
  // the first of this note at or above low
  const atOrAbove = (pc, low) => low + (((pc - low) % 12) + 12) % 12;
  // the ways of playing along. put gives back the note it made, so that it can be held on
  const BACKING = {
    bass(put, o, S) {
      const marks = o.beats.split(' ');
      for (let bar = 0; bar < S.bars; bar++) marks.forEach((m, k) => {
        if (m === '.') return;
        const t = bar * S.B + k, c = S.chordAt(t).chord;
        put(t, 1, atOrAbove(m === '5' ? c.fifth : c.bass, o.low));
      });
    },
    arp(put, o, S) {
      const marks = o.pattern.split(' ');
      for (let t = 0, n = 0; t < S.len - 1e-6; t += o.step, n++) {
        const m = marks[n % marks.length];
        if (m !== '.') put(t, o.step * 2, above(S.chordAt(t).chord, o.at, 8)[+m]);
      }
    },
    // a chord held under everything. Each player moves to the nearest note of the next chord, and one whose note is still in it just holds on
    pad(put, o, S) {
      let was = null, held = new Map();
      for (const q of S.list) {
        let notes = above(q.chord, o.at, 4);
        if (was) {
          const all = [];
          for (let n = o.at - 6; n <= o.at + 15; n++) if (q.chord.tones.includes(((n % 12) + 12) % 12)) all.push(n);
          notes = [];
          for (const w of was) {
            let best = null;
            for (const n of all) if (!notes.includes(n) && (best === null || Math.abs(n - w) < Math.abs(best - w))) best = n;
            if (best !== null) notes.push(best);
          }
          notes.sort((a, b) => a - b);
        }
        const next = new Map();
        for (const m of notes) {
          const e = held.get(m);
          if (e) e.dur += q.dur;
          next.set(m, e || put(q.at, q.dur, m));
        }
        held = next;
        was = notes;
      }
    },
    long(put, o, S) {
      let was = null, e = null;
      for (const q of S.list) {
        const m = atOrAbove(q.chord.bass, o.low);
        if (m === was) e.dur += q.dur; else e = put(q.at, q.dur, m);
        was = m;
      }
    },
    // a slow line of thirds and sevenths that moves as little as it can
    guide(put, o, S) {
      let was = o.at, e = null, last = null;
      for (const q of S.list) {
        const t = q.chord.tones, picks = [t[1], t[t.length - 1]];
        let best = was, near = 1e9;
        for (const pc of picks) for (let n = o.at - 7; n <= o.at + 7; n++) if ((((n % 12) + 12) % 12) === pc && Math.abs(n - was) < near) { near = Math.abs(n - was); best = n; }
        if (best === last) e.dur += q.dur; else { const made = put(q.at, q.dur, best); if (e) { e.into = last !== null && Math.abs(best - last) <= 5; made.slur = e.into; made.glide = last - best; } e = made; }
        was = last = best;
      }
    },
    double(put, o, S) {
      const L = S.lines[o.of];
      if (L) for (const n of L.notes) { const e = put(n.at, n.dur, n.midi + L.oct + (o.oct || 0) * 12, n.shape); e.slur = n.slur; e.into = n.into; e.glide = n.glide; }
    },
    hits(put, o, S) {
      for (let t = 0, n = 0; t < S.len - 1e-6; t += o.step, n++) {
        const m = o.hits[n % o.hits.length];
        if (m !== '.') put(t, .1, 60, m === 'o' ? 1.3 : 1);
      }
    },
    block(put, o, S) {
      for (let t = 0, n = 0; t < S.len - 1e-6; t += o.step, n++) {
        if (o.hits[n % o.hits.length] === '.') continue;
        for (const m of above(S.chordAt(t).chord, o.at, 3)) put(t, o.step * .9, m);
      }
    },
    stride(put, o, S) {
      for (let bar = 0; bar < S.bars; bar++) for (let k = 0; k < S.B; k++) {
        const t = bar * S.B + k, c = S.chordAt(t).chord;
        if (k % 2 === 0) put(t, .9, atOrAbove(k % 4 === 0 ? c.bass : c.fifth, o.low));
        else for (const m of above(c, o.at, 3)) put(t, .7, m, .7);
      }
    },
    waltz(put, o, S) {
      for (let bar = 0; bar < S.bars; bar++) for (let k = 0; k < S.B; k++) {
        const t = bar * S.B + k, c = S.chordAt(t).chord;
        if (k === 0) put(t, .9, atOrAbove(c.bass, o.low));
        else for (const m of above(c, o.at, 3)) put(t, .7, m, .7);
      }
    },
  };
  const baseOf = s => s.replace(/\d+$/, '');

  /* ---------- performing it ---------- */
  // how loud each part of a piece is: it comes in quietly, the tune is fuller each time it comes back, and it's put down gently
  const LOUD = { intro: .86, A: .94, A2: 1, A3: 1.07, B: .98, B2: 1.05, end: .9 };
  const onBeat = t => Math.abs(t - Math.round(t)) < 1e-6;
  // a phrase is four bars: it grows towards its middle and falls away
  const arc = (t, B) => Math.pow(Math.sin(Math.PI * clamp((t % (B * 4)) / (B * 4), 0, 1)), .8);
  // the band leans on the first beat of the bar and goes easy between the beats, and swells a little with the phrase
  const lean = (t, B) => { const b = t % B; return (b < 1e-6 ? 1.1 : onBeat(b) ? 1 : .88) * (.9 + .18 * arc(t, B)); };
  // how a player shapes a tune: it follows the phrase, leans on the strong beats, and sings out a little more the higher it goes. Notes that run on from each other, close
  // together, are slurred: nothing starts them afresh
  function shape(notes, B) {
    if (!notes.length) return;
    let mid = 0;
    for (const q of notes) mid += q.midi / notes.length;
    notes.forEach((q, k) => {
      const beat = q.at % B, prev = notes[k - 1];
      q.shape = .78 + .34 * arc(q.at + q.dur * .25, B) + (beat < 1e-6 ? .06 : onBeat(beat) ? 0 : -.06) + clamp((q.midi - mid) * .011, -.08, .08) + (q.dur >= 2 ? .03 : 0);
      q.slur = !!prev && Math.abs(prev.at + prev.dur - q.at) < 1e-6 && prev.midi !== q.midi && Math.abs(prev.midi - q.midi) <= 5 && prev.dur < 2;
      q.glide = q.slur ? prev.midi - q.midi : 0;
      q.into = false;
      if (q.slur) prev.into = true;
    });
  }
  // when each note falls, in seconds. Players ease off a touch at the end of each part, and slow right up over the last bar and a half of a piece
  function timing(score, ev, total, marks) {
    const beat = 60 / score.bpm, G = 8, T = new Float64Array(Math.ceil(total * G) + 2), last = score.loop ? 0 : score.beats * 1.5;
    const speed = b => {
      let s = 1;
      if (total - b < last) s *= 1 - .3 * Math.pow(1 - (total - b) / last, 1.5);
      for (const [from, len] of marks) { const left = from + len - b; if (left > 0 && left < 1 && (score.loop || from + len < total - 1e-6)) s *= 1 - .05 * (1 - left); }
      return s;
    };
    for (let k = 0; k + 1 < T.length; k++) T[k + 1] = T[k] + beat / G / speed((k + .5) / G);
    const timeOf = b => { const q = clamp(b, 0, total) * G, i = Math.min(T.length - 2, Math.floor(q)); return T[i] + (T[i + 1] - T[i]) * (q - i); };
    for (const e of ev) { e.t = timeOf(e.at); e.len = timeOf(e.at + e.dur) - e.t; }
    return timeOf(total);
  }
  function planOf(score) {
    if (score.plan) return score.plan;
    const ev = [], B = score.beats, key = score.key || 0, marks = [];
    let at = 0;
    for (const sec of score.form.split(' ')) {
      const { list: chords, bars } = chordsIn(score.chords[sec] || score.chords[baseOf(sec)], B), len = bars * B, lines = {}, from = at, loud = LOUD[sec] || LOUD[baseOf(sec)] || 1;
      const chordAt = t => { let c = chords[0]; for (const q of chords) if (q.at <= t + 1e-6) c = q; return c; };
      for (const name of Object.keys(score.tunes)) {
        const line = score.tunes[name], text = line[sec] || line[baseOf(sec)];
        if (!text) continue;
        const notes = notesIn(text), oct = (line.oct || 0) * 12;
        shape(notes, B);
        lines[name] = { notes, oct };
        for (const q of notes) ev.push({ at: from + q.at, dur: q.dur, midi: q.midi + oct + key, vel: (line.vel || .7) * q.shape * loud, inst: line.inst || name, from: line.from || 1, to: line.to || 3, day: line.day || 0, lead: true, slur: q.slur, into: q.into, glide: q.glide });
      }
      for (const [inst, style, o] of score.backing) {
        if (o.in && !o.in.split(' ').includes(sec)) continue;
        const under = style === 'pad' ? .5 : style === 'long' ? .64 : 0, I = INSTRUMENTS[inst], group = [];
        BACKING[style]((t, dur, midi, v = 1) => {
          // with the pedal down, a piano's notes ring on until the harmony moves
          if (I.pedal) { const c = chordAt(t); dur = Math.max(dur, Math.min(c.at + c.dur - t, B)); v *= .8; }
          const e = { at: from + t, dur, midi: midi + key, vel: (o.vel || .5) * v * loud * (under || .72 * lean(t, B)), inst, from: o.from || 1, to: o.to || 3, day: o.day || 0 };
          ev.push(e);
          group.push(e);
          return e;
        }, o, { list: chords, chordAt, len, B, lines, bars });
        // a chord on a harp or a piano is rolled, the low notes first
        if (I.roll) {
          const by = new Map();
          for (const e of group) { const k = e.at.toFixed(4); if (!by.has(k)) by.set(k, []); by.get(k).push(e); }
          for (const g of by.values()) if (g.length > 1) g.sort((p, q) => p.midi - q.midi).forEach((e, k) => { e.late = k * I.roll; });
        }
      }
      marks.push([from, len]);
      at += len;
    }
    const secs = timing(score, ev, at, marks);
    ev.sort((p, q) => p.t - q.t);
    return score.plan = { ev, beats: at, secs };
  }
  // everything this tune needs to have made, and whether it's all there yet for this level
  function ask(plan, level) {
    let ready = true;
    for (let n = plan.ev.length - 1; n >= 0; n--) {
      const e = plan.ev[n], I = INSTRUMENTS[e.inst], root = rootOf(I, e.midi), now = e.from <= level && level <= e.to;
      want(e.inst, root, now);
      if (now && !sounds.get(nameOf(e.inst, root))) ready = false;
    }
    return ready;
  }

  /* ---------- playing ---------- */
  // a hall for it all to ring in: the first echoes off the walls, a few of them and not the same on both sides, and then the room itself, swelling in and dying away, darker as it goes
  function hallOf(ctx, seconds) {
    const rate = ctx.sampleRate, n = Math.floor(rate * seconds), b = ctx.createBuffer(2, n, rate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c), pre = Math.floor(rate * .022);
      for (let k = 0; k < 9; k++) { const at = pre + Math.floor(rate * (.005 + .011 * k + rnd() * .008)); if (at < n) d[at] += (rnd() > .5 ? .5 : -.5) * Math.pow(.78, k); }
      let low = 0;
      for (let i = pre; i < n; i++) {
        const t = (i - pre) / rate, keep = .1 + .5 * Math.exp(-t * 2.2);
        low += ((rnd() * 2 - 1) - low) * keep;
        d[i] += low * Math.min(1, t / .04) * Math.exp(-t * 6.2 / seconds);
      }
    }
    return b;
  }
  function mixFor(ctx, dest, room) {
    const dry = ctx.createGain(), wet = ctx.createGain(), clear = ctx.createBiquadFilter(), hall = ctx.createConvolver(), tone = ctx.createBiquadFilter(), warm = ctx.createBiquadFilter(), gain = ctx.createGain();
    hall.buffer = hallOf(ctx, room);
    tone.type = 'lowpass';
    tone.frequency.value = BRIGHT;
    tone.Q.value = .4;
    // the low notes stay out of the hall, where they'd only make mud, and are made a little fuller on their way out
    clear.type = 'highpass';
    clear.frequency.value = 170;
    clear.Q.value = .5;
    warm.type = 'lowshelf';
    warm.frequency.value = 170;
    warm.gain.value = WARM;
    wet.gain.value = HALL;
    dry.connect(tone);
    wet.connect(clear);
    clear.connect(hall);
    hall.connect(tone);
    tone.connect(warm);
    warm.connect(gain);
    gain.connect(dest);
    return { ctx, dry, wet, tone, gain };
  }
  function tuneOn(M, gain) {
    const ctx = M.ctx, out = ctx.createGain(), send = ctx.createGain();
    out.gain.value = send.gain.value = gain;
    out.connect(M.dry);
    send.connect(M.wet);
    return { M, out, send, buses: {} };
  }
  function busOf(T, inst) {
    if (T.buses[inst]) return T.buses[inst];
    const I = INSTRUMENTS[inst], ctx = T.M.ctx, g = ctx.createGain(), s = ctx.createGain();
    s.gain.value = I.wet;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = I.pan; g.connect(p); p.connect(T.out); p.connect(s); } else { g.connect(T.out); g.connect(s); }
    s.connect(T.send);
    return T.buses[inst] = g;
  }
  // how loud a held note is from its start to when it's let go: it grows for the first part and eases off, more so the longer it is
  function swellOf(I, hold, level) {
    const n = clamp(Math.round(hold * 24), 8, 64), c = new Float32Array(n), d = .42 * (I.swell || 0) * clamp((hold - .4) / 1.2, 0, 1);
    for (let k = 0; k < n; k++) {
      const x = k / (n - 1);
      c[k] = level * (1 - d + d * (x < .42 ? Math.sin(Math.PI / 2 * x / .42) : .3 + .7 * Math.cos(Math.PI / 2 * (x - .42) / .58)));
    }
    return c;
  }
  // wobble: the small differences a player makes without meaning to. They're left out when a piece is being measured, so it comes out the same every time
  function playNote(T, e, at, len, wobble = true) {
    const I = INSTRUMENTS[e.inst], S = sounds.get(nameOf(e.inst, rootOf(I, e.midi)));
    if (!S) return false;
    const ctx = T.M.ctx, src = ctx.createBufferSource(), g = ctx.createGain(), rand = wobble ? Math.random : () => .5, f = freqOf(e.midi), v = clamp(e.vel, 0, 1), parts = [src, g];
    const rate = I.perc ? 1 : f / S.freq * (1 + (rand() - .5) * (I.held ? .001 : .002)), level = e.vel * I.level * (.93 + rand() * .14);
    const when = Math.max(0, at + (e.late || 0) - (I.early || 0) + (I.perc ? 0 : (rand() - .35) * .014));
    let last = src;
    src.buffer = bufferOf(ctx, S);
    src.playbackRate.value = rate;
    const slurred = e.slur && I.held;
    if (slurred && I.glide) {
      // a slurred note slides in from the one before
      src.playbackRate.setValueAtTime(rate * Math.pow(2, clamp(e.glide, -2, 2) / 12), when);
      src.playbackRate.linearRampToValueAtTime(rate, when + I.glide);
    } else if (I.bend && !slurred) {
      src.playbackRate.setValueAtTime(rate * Math.pow(2, I.bend[0] / 1200), when);
      src.playbackRate.linearRampToValueAtTime(rate, when + I.bend[1]);
    }
    // a slurred note has no start of its own: it's joined to the last one, part way into the sound
    src.start(when, slurred ? I.onset * (I.live ? 1.4 : .7) : 0);
    if (I.held) {
      src.loop = true;
      src.loopStart = S.loopStart;
      src.loopEnd = S.loopEnd;
      // a note that's slurred into the next is held right up to it. Otherwise there's a small gap, where the player takes the next one
      const hold = Math.max(.07, e.into ? len + .03 : len - Math.min(.05, len * .12)), off = when + hold, rel = e.into ? .08 : I.release, curve = swellOf(I, hold, level);
      if (slurred) {
        g.gain.setValueAtTime(0, when);
        g.gain.linearRampToValueAtTime(curve[0], when + .035);
        if (hold > .1) g.gain.setValueCurveAtTime(curve, when + .035, hold - .04);
      } else g.gain.setValueCurveAtTime(curve, when, hold - .002);
      g.gain.setTargetAtTime(0, off, rel / 3);
      src.stop(off + rel * 1.7 + .05);
      if (I.bright) {
        // brighter as it grows, the way a horn or a bow is
        const tone = ctx.createBiquadFilter(), top = k => clamp(f * (I.bright[0] + I.bright[1] * k), 500, 11000);
        tone.type = 'lowpass';
        tone.Q.value = .5;
        tone.frequency.setValueAtTime(top(v * .7), when);
        tone.frequency.linearRampToValueAtTime(top(v), when + Math.max(.06, hold * .42));
        tone.frequency.linearRampToValueAtTime(top(v * .8), off);
        last.connect(tone);
        parts.push(last = tone);
      }
      if (I.live && hold > (slurred ? .35 : I.vibFrom + .3)) {
        // vibrato comes in after the note's begun, deeper on a long note, and it makes the note a little louder and softer as well as higher and lower
        const lfo = ctx.createOscillator(), far = ctx.createGain(), from = when + (slurred ? .1 : I.vibFrom), deep = clamp((hold - .2) / 1.2, .3, 1) * (.7 + .6 * rand());
        lfo.frequency.value = I.vib[0] * (.94 + .12 * rand());
        far.gain.value = 0;
        far.gain.setValueAtTime(0, from);
        far.gain.linearRampToValueAtTime(rate * (Math.pow(2, I.vib[1] * deep / 1200) - 1), from + .45);
        lfo.connect(far);
        far.connect(src.playbackRate);
        parts.push(lfo, far);
        if (I.trem) {
          const loud = ctx.createGain();
          loud.gain.value = 0;
          loud.gain.setValueAtTime(0, from);
          loud.gain.linearRampToValueAtTime(level * I.trem * deep, from + .45);
          lfo.connect(loud);
          loud.connect(g.gain);
          parts.push(loud);
        }
        lfo.start(when);
        lfo.stop(off + rel * 1.7 + .05);
      }
    } else {
      g.gain.setValueAtTime(level, when);
      if (I.stop) {
        // a piano's note stops when it's let go. A harp's or a koto's just dies away, with an end to it so they don't pile up
        const off = when + (I.damp ? Math.max(len, .08) : Math.max(len, I.stop)), rel = I.damp ? I.stop : .25;
        g.gain.setValueAtTime(level, off);
        g.gain.setTargetAtTime(0, off, rel / 3);
        src.stop(off + rel * 1.7);
      }
      if (I.bright) {
        // a note played softly is a darker one, not just a quieter one
        const top = Math.max(900 + 1800 * v, f * (I.bright[0] + I.bright[1] * Math.pow(v, 1.4)));
        if (top < 10000) {
          const tone = ctx.createBiquadFilter();
          tone.type = 'lowpass';
          tone.Q.value = .5;
          tone.frequency.value = top;
          last.connect(tone);
          parts.push(last = tone);
        }
      }
    }
    last.connect(g);
    g.connect(busOf(T, e.inst));
    src.onended = () => { for (const p of parts) p.disconnect(); };
    return true;
  }

  /* ---------- what's playing, and why ---------- */
  const SCORES = window.SCORES, byId = {}, byRegion = {};
  for (const s of SCORES) { byId[s.id] = s; if (s.region) (byRegion[s.region] = byRegion[s.region] || []).push(s); }
  const LANDS = { west: 'farm', desert: 'hills', ruins: 'hills', lighthouse: 'isles', blossom: 'isles', snow: 'snow', city: 'town' };
  let M = null, timer = null, now = null, coming = null, rest = 0, region = null, away = 0, cue = null, trial = 0, trying = false, level = 1, dayTime = true, lastLevel = 0, levelClock = 0, askClock = 0, jobsOf = null;
  const turns = {};
  const regionAt = (x, y) => { const land = CP.Land.landAt(x / U, y / U); return land ? LANDS[land.id] : null; };
  // how far a region has woken up: a third of its deliveries for the first step up, two thirds for the next
  function levelOf(r) {
    if (!jobsOf) {
      jobsOf = {};
      // somebody on a jetty or a small rock in the sea belongs to the nearest land
      const nearest = (x, y) => {
        for (let r = 0; r < 60; r += 3) for (let k = 0; k < 12; k++) { const q = regionAt(x + Math.cos(k / 12 * TAU) * r * U, y + Math.sin(k / 12 * TAU) * r * U); if (q) return q; }
        return null;
      };
      for (const j of CONTENT.jobs) { const p = CP.world.folk.people[j.to], q = p && nearest(p.x, p.y); if (q) (jobsOf[q] = jobsOf[q] || []).push(j.id); }
    }
    const list2 = jobsOf[r];
    if (!list2) return 2;
    const share = list2.filter(id => CP.Post.did(id)).length / list2.length;
    return share < .34 ? 1 : share < .67 ? 2 : 3;
  }
  function begin(score) {
    const ctx = M.ctx;
    now = { score, plan: planOf(score), T: tuneOn(M, score.gain), start: ctx.currentTime + .25, next: 0 };
    coming = null;
  }
  function stopNow(fade) {
    if (!now) return;
    const { T } = now, t = M.ctx.currentTime;
    T.out.gain.setTargetAtTime(0, t, fade / 3);
    T.send.gain.setTargetAtTime(0, t, fade / 3);
    setTimeout(() => { T.out.disconnect(); T.send.disconnect(); }, (fade + 2) * 1000);
    now = null;
  }
  function tick() {
    if (!now || !M || M.ctx.state !== 'running' || CP.Audio.isMuted()) return;
    const t = M.ctx.currentTime, plan = now.plan;
    while (now.next < plan.ev.length) {
      const e = plan.ev[now.next], at = now.start + e.t;
      if (at > t + LOOK_AHEAD) break;
      now.next++;
      if (at < t - .03) continue;
      if (e.from <= level && level <= e.to && (!e.day || dayTime)) playNote(now.T, e, at, e.len);
    }
    // a piece that goes round is set going again before it runs out, so that its first notes aren't missed
    if (now.next >= plan.ev.length && now.score.loop) {
      if (t + LOOK_AHEAD > now.start + plan.secs) { now.start += plan.secs; now.next = 0; }
      return;
    }
    if (now.next >= plan.ev.length && t > now.start + plan.secs) {
      const T = now.T;
      setTimeout(() => { T.out.disconnect(); T.send.disconnect(); }, 5000);
      if (trying) trying = false;
      if (now.score.id === cue) cue = null;
      now = null;
      rest = 3 + Math.random() * 4;
    }
  }
  /* ---------- the recorded music (prompt 61) ----------
     The user's picks from ACE-Step, listed in assets/recorded.js. A piece listed there plays its file; anything else keeps its code-made music,
     and so does any piece whose file won't load. A region tune has a file for each way it can sound (sparse, full, night, rain), all the same
     length, and moving from one to another is a slow fade with the new one starting where the old one is. The title card has its own music:
     the main menu's when the game has just loaded, the pause's after that, with the region's music held under it. Files play through plain
     audio elements, not WebAudio, so they work in a game opened from its file too. */
  const REC = window.RECORDED || {}, broken = new Set(), FADE = 3, fading = [];
  let rec = null, menu = null, played = false;
  const recOn = () => CP.Unlocks.state.recorded !== false;
  const hasRec = id => recOn() && !!REC[id] && !broken.has(id);
  // one file, fading towards where it's asked to be
  function voiceOf(id, ver, onEnd) {
    const t = REC[id][ver], el = new window.Audio(), v = { el, base: t.volume, now: 0, want: 1, fade: FADE };
    el.preload = 'auto';
    el.loop = !onEnd;
    el.volume = 0;
    el.onerror = () => fail(id);
    if (onEnd) el.onended = onEnd;
    el.src = t.file;
    return v;
  }
  // at: where in the tune to start. A file that hasn't loaded yet jumps there once it has, plus the time it took
  function start(v, at = 0) {
    const el = v.el;
    if (at) {
      if (el.readyState >= 1) el.currentTime = at;
      else { const t0 = performance.now(); el.addEventListener('loadedmetadata', () => { el.currentTime = at + (performance.now() - t0) / 1000; }, { once: true }); }
    }
    const p = el.play();
    // the browser wants a click first: it's tried again next frame
    if (p && p.catch) p.catch(() => { v.stalled = true; });
  }
  function drop(v) { v.el.onended = v.el.onerror = null; v.el.pause(); v.el.removeAttribute('src'); v.el.load(); }
  function letGo(v, fade) { v.want = 0; v.fade = fade; fading.push(v); }
  // a file that won't play: that piece goes back to its code-made music
  function fail(id) {
    broken.add(id);
    if (rec && rec.score.id === id) { Object.values(rec.voices).forEach(drop); if (!coming) coming = rec.score; rec = null; }
    if (menu && menu.id === id) { drop(menu); menu = null; }
  }
  // which of a tune's files fits now: a story piece has just the one
  function versionNow() {
    const files = REC[rec.score.id];
    if (files.main) return 'main';
    if (cue || trying) return 'full';
    // the user's own tracks (prompt 85) are a day one and a night one: a tune with no file for the night, the rain or a quiet start plays its full one
    if (CP.Sky.sun() <= .55) return files.night ? 'night' : 'full';
    if (CP.Sky.raining()) return files.rain ? 'rain' : 'full';
    return level >= 2 || !files.sparse ? 'full' : 'sparse';
  }
  // every version of the tune is loaded at the start, so a move from one to another can start at once, in the same place
  function beginRec(score) {
    rec = { score, voices: {}, ver: null };
    coming = null;
    for (const ver of Object.keys(REC[score.id])) voiceFor(ver).want = 0;
    switchRec(1.2);
  }
  function voiceFor(ver) {
    const id = rec.score.id;
    return rec.voices[ver] || (rec.voices[ver] = voiceOf(id, ver, byId[id].loop ? null : () => { if (rec && rec.ver === ver && rec.score.id === id) endRec(); }));
  }
  // moves to the file that fits, starting it where the last one is, so the tune carries on
  function switchRec(fade = FADE) {
    const ver = versionNow(), id = rec.score.id;
    if (ver === rec.ver || !REC[id][ver]) return;
    // a day track and a night track aren't the same tune, so the new one starts from its beginning (prompt 85)
    const old = rec.voices[rec.ver], same = old && Math.abs(REC[id][rec.ver].seconds - REC[id][ver].seconds) < 1, at = same ? old.el.currentTime : 0;
    if (old) { old.want = 0; old.fade = fade; }
    const v = voiceFor(ver);
    if (old && !same) v.el.currentTime = 0;
    v.want = 1;
    v.fade = fade;
    rec.ver = ver;
    start(v, at);
  }
  function endRec() {
    Object.values(rec.voices).forEach(drop);
    if (trying) trying = false;
    if (rec.score.id === cue) cue = null;
    rec = null;
    rest = 3 + Math.random() * 4;
  }
  function stopRec(fade) {
    if (!rec) return;
    for (const v of Object.values(rec.voices)) letGo(v, fade);
    rec = null;
  }
  // every frame, paused or not: the fades, the mute, and the title card's music. Gives back whether the card's music is playing
  function recFrame(dt) {
    const A = CP.Audio, ctx = A.context(), hold = !ctx || ctx.state !== 'running' || document.hidden;
    const up = !!(CP.UI && CP.UI.titleUp && CP.UI.titleUp());
    if (!up && CP.paused === false) played = true;
    // it doesn't begin while the sound's held (before the first click, or with the tab out of sight). But once it's playing, a hold only
    // pauses it where it is, below: it used to be let go and begun again from the top, with the old one still fading under it (0.277v)
    const wantMenu = up && recOn() && (!hold || menu) ? (played ? 'pause' : 'title') : null;
    if (menu && menu.id !== wantMenu) { letGo(menu, 1.5); menu = null; }
    if (wantMenu && !menu && hasRec(wantMenu)) {
      menu = voiceOf(wantMenu, 'main', null);
      menu.id = wantMenu;
      menu.fade = 2;
      start(menu);
      // the code-made tune under the card stops; a recorded one is only held, and comes back where it was
      if (now) { stopNow(1.5); rest = 1; }
    }
    const sound = A.isMuted() ? 0 : CONTENT.tuning.musicVolume * A.musicLevel(), list = (rec ? Object.values(rec.voices) : []).concat(fading, menu ? [menu] : []);
    for (const v of list) {
      const goal = menu && v !== menu && rec && rec.voices[rec.ver] === v ? 0 : v.want;
      v.now = goal > v.now ? Math.min(goal, v.now + dt / v.fade) : Math.max(goal, v.now - dt / v.fade);
      v.el.volume = clamp(v.base * v.now * v.now * sound, 0, 1);
      const silent = v.now <= 0 && goal <= 0;
      // under the card, out of sight, or faded right down: paused where it is
      if ((silent || hold) && !v.el.paused) v.el.pause();
      else if (!silent && !hold && (v.el.paused || v.stalled)) { v.stalled = false; start(v); }
    }
    for (let k = fading.length - 1; k >= 0; k--) if (fading[k].now <= 0) { drop(fading[k]); fading.splice(k, 1); }
    return !!menu;
  }
  // a tab out of sight may get no frames at all, so recFrame never runs to pause the files: they're paused here as it goes. Once it's back,
  // the next frame starts them again where they were
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    for (const v of (rec ? Object.values(rec.voices) : []).concat(fading, menu ? [menu] : [])) if (!v.el.paused) v.el.pause();
  });

  const api = {
    // called each frame, with where Biscuit is
    update(dt, x, y) {
      const Audio = CP.Audio;
      const menuUp = recFrame(dt);
      if (!Audio.ready || Audio.isMuted() || Audio.context().state !== 'running') return;
      if (!M) {
        M = mixFor(Audio.context(), Audio.musicIn(), CP.isTouch() ? ROOM_SMALL : ROOM);
        timer = setInterval(tick, 120);
      }
      const here = regionAt(x, y) || region;
      if (here !== region) {
        away += dt;
        if (!region || away > 5) {
          region = here;
          away = 0;
          if (!cue && !trying && (now || rec)) { stopNow(3); stopRec(3); rest = 1.5; }
        }
      } else away = 0;
      levelClock -= dt;
      if (levelClock <= 0) {
        levelClock = 2;
        lastLevel = region ? levelOf(region) : 1;
        dayTime = CP.Sky.sun() > .55 && !CP.Sky.raining();
        const t = M.ctx.currentTime;
        M.tone.frequency.setTargetAtTime(dayTime ? BRIGHT : DIM, t, 2);
        M.gain.gain.setTargetAtTime(dayTime ? 1 : .8, t, 2);
      }
      level = trying || cue ? 3 : lastLevel;
      if (rec) switchRec();
      if (!now && !rec && !coming && !menuUp) {
        if (cue) coming = byId[cue];
        else if (rest > 0) rest -= dt;
        else if (region && byRegion[region]) {
          const q = byRegion[region], k = turns[region] === undefined ? Math.floor(Math.random() * q.length) : (turns[region] + 1) % q.length;
          turns[region] = k;
          coming = q[k];
        }
      }
      // once everything this tune needs at this level has been made, off it goes
      if (coming && !now && !rec && !menuUp && hasRec(coming.id)) beginRec(coming);
      if (coming && !now && !rec && !menuUp && (askClock -= dt) <= 0) {
        askClock = .25;
        if (ask(planOf(coming), level)) begin(coming);
      }
      if (queue.length || making) make(performance.now() + (CP.isTouch() ? 2 : 3));
    },
    // the story asks for something special, and null goes back to the region's music
    cue(id) {
      if (id === cue) return;
      cue = id;
      coming = null;
      trying = false;
      if (M) stopNow(id ? 2 : 4);
      else now = null;
      stopRec(id ? 2 : 4);
      rest = id ? 0 : 3;
    },
    // for trying out by ear: the next piece, whatever region this is. Gives back its name
    next() {
      const s = SCORES[trial++ % SCORES.length];
      cue = null;
      trying = true;
      if (M) stopNow(.6);
      stopRec(.6);
      coming = s;
      return s.title;
    },
    // the title card's Music switch: recorded or made in code. What's playing now gives way to the other kind straight away, instead of
    // carrying on, or coming back once the card's gone
    setRecorded(on) {
      if (on && now) { stopNow(1.5); rest = 1; }
      if (!on && rec) { stopRec(1.5); rest = 1; }
    },
    playing() { return now ? now.score.title : rec ? rec.score.title + ' (recorded, ' + rec.ver + ')' : coming ? coming.title : null; },
    // what the recorded music is doing, for checking
    recorded: () => ({ on: recOn(), menu: menu && [menu.id, +menu.now.toFixed(2), +menu.el.currentTime.toFixed(1), menu.el.paused], piece: rec && rec.score.id, version: rec && rec.ver, broken: [...broken],
      voices: (rec ? Object.entries(rec.voices) : []).map(([k, v]) => [k, +v.now.toFixed(2), +v.el.currentTime.toFixed(1), v.el.paused]), fading: fading.length }),
    regionAt,
    // for checking
    _: {
      SCORES, INSTRUMENTS, planOf, stepsOf, rootOf, sounds, nameOf, ROOM,
      finish(it) { let r = it.next(); while (!r.done) r = it.next(); return r.value; },
      // plays a whole piece into a recording without any waiting, and says how loud it got
      async measure(id, lv = 3, day = true, room = ROOM, opts = {}) {
        const score = byId[id], plan = planOf(score), secs = Math.min(opts.seconds || 1e9, plan.secs + 4), off = new OfflineAudioContext(2, Math.ceil(secs * 44100), 44100), mix = mixFor(off, off.destination, room), T = tuneOn(mix, score.gain), ends = [];
        let notes = 0, most = 0;
        for (const e of plan.ev) {
          if (!(e.from <= lv && lv <= e.to && (!e.day || day))) continue;
          if (e.t > secs || (opts.only === 'lead' && !e.lead) || (opts.only === 'back' && e.lead) || (opts.inst && e.inst !== opts.inst)) continue;
          const key = nameOf(e.inst, rootOf(INSTRUMENTS[e.inst], e.midi));
          if (!sounds.get(key)) sounds.set(key, api._.finish(stepsOf(e.inst, rootOf(INSTRUMENTS[e.inst], e.midi))));
          playNote(T, e, e.t + .15, e.len, false);
          notes++;
          const at = e.t, I = INSTRUMENTS[e.inst];
          ends.push(at + (I.held ? e.len + I.release * 1.7 : I.perc ? .5 : Math.max(e.len, I.stop || .5)));
          let live = 0;
          for (let n = ends.length - 1; n >= 0 && n > ends.length - 80; n--) if (ends[n] > at) live++;
          most = Math.max(most, live);
        }
        const r = await off.startRendering(), L = r.getChannelData(0), R = r.getChannelData(1), win = 22050;
        let top = 0, sum = 0, loud = 0, part = 0, over = 0, lastEnd = 0;
        for (let i = 0; i < L.length; i++) {
          const a = Math.abs(L[i]), b = Math.abs(R[i]), q = L[i] * L[i] + R[i] * R[i];
          if (a > top) top = a;
          if (b > top) top = b;
          if (a > 1 || b > 1) over++;
          if (a > .001) lastEnd = i;
          sum += q; part += q;
          if ((i + 1) % win === 0) { loud = Math.max(loud, part / win / 2); part = 0; }
        }
        return { render: opts.keep ? r : undefined, id, level: lv, seconds: Math.round(plan.secs), notes, voices: most, peak: +top.toFixed(3), rms: +Math.sqrt(sum / L.length / 2).toFixed(4), loudest: +Math.sqrt(loud).toFixed(4), over, tail: +(lastEnd / 44100 - plan.secs).toFixed(1) };
      },
    },
  };
  return api;
})();
