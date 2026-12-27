/* The sounds of the game, made with WebAudio and no files: effects, the engine, and the island's own sounds. The music is in music.js, and this is where it comes out.
   Nothing plays until the first click or key press.
   None of the effects is a beep. Something that's struck (a bar of wood, a bell, a coin) is a handful of pure notes dying away at their own speeds, with the knock of whatever
   hit it. A horn is a buzz through a mouth that opens. The engine is one soft thump each time it fires. And everything sits in a small room. */
'use strict';
CP.Audio = (() => {
  let ctx = null, master, fx, sfx, music, noiseBuffer, levels = { sound: 1, music: 1 };
  let engine = null;
  let muted = false;
  // how loud the engine is, and a car's next to a moped's
  const ENGINE = .028, CAR = 1;
  // the exhaust pipe: the notes it rings at, how sharply, and how loud each is. A moped's is short and sharp, and a car's is long and soft
  const PIPES = { putt: [[92, 4, .5], [184, 5, .3], [410, 3, .13]], purr: [[78, 1.6, .5], [156, 1.8, .34], [330, 1.4, .12]] };
  // where a car changes gear, as a share of its top speed
  const GEARS = [0, .24, .48, .74, 1.001];
  // each moped's horn: its notes, how long each toot is, how far apart they are, and how many. And each car's: its two notes, and how long it's held
  const MEEP = { postscoot: [[466], .085, .15, 2], biscuit: [[494, 622], .11, .17, 2], sidecar: [[415, 523], .14, .2, 2], cafe: [[587, 740], .3, 0, 1] };
  const BEEP = { keitruck: [[370, 440], .3], parcelvan: [[294, 370], .42], jeep: [[370, 466], .3], hatch: [[420, 500], .32], convertible: [[440, 554], .26], rally: [[466, 554], .28], keisports: [[494, 622], .24] };
  // the crossing bell's own clock, and which of its two notes is next
  let bellAt = 0, bellHigh = false;
  // the island's own sounds: what's always there, and small things that happen now and then
  let rainBed = null, seaBed = null, windBed = null, fallsBed = null, roadBed = null, airClock = 0, nextBird = 20, nextCricket = 2, nextGull = 12, nextChime = 25, bellDay = -1;

  // tiny envelope helpers
  function tone(freq, end, vol, dur, when = 0, type = 'triangle', out = sfx) {
    if (!ctx) return;
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (end !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, dur * .3));
    g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + .02);
  }
  function noise(freq, q, vol, dur, when = 0, sweep = null, type = 'bandpass') {
    if (!ctx) return;
    const t = ctx.currentTime + when, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuffer;
    // round and round, so a sound longer than what's left of the two seconds of noise doesn't stop short
    s.loop = true;
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (sweep) sweep.forEach(([to, at]) => f.frequency.linearRampToValueAtTime(to, t + at));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur * .2));
    g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f).connect(g).connect(sfx);
    s.start(t, Math.random());
    s.stop(t + dur + .02);
  }

  // a sound that goes on all the time, at no volume until it's wanted. Noise, through a filter
  function bed(buffer, type, freq, q) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buffer;
    s.loop = true;
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f).connect(g).connect(fx);
    s.start(0, Math.random() * 3);
    return { g, f, now: 0 };
  }
  /* things that are struck. parts: for each pure note in the sound, how many times the pitch it is, how loud, and how long it lasts next to the others. ring: how many seconds
     the lowest takes to die away. knock: what hit it, as a burst of noise: where, how narrow, how long and how loud.
     wood is a marimba's bar, metal a celesta's, ting a small bright bell, and bowl a temple's singing bowl, whose notes come in pairs that beat against each other */
  const STRUCK = {
    wood: { parts: [[1, 1, 1], [3.98, .3, .25], [9.9, .08, .1]], ring: f => .45 * Math.pow(440 / f, .5), knock: [1900, .9, .014, .45] },
    metal: { parts: [[1, 1, 1], [2.76, .28, .55], [5.4, .12, .3], [8.93, .05, .18]], ring: f => 1.1 * Math.pow(880 / f, .4), knock: [4800, 1.2, .006, .22] },
    ting: { parts: [[1, 1, 1], [2.32, .55, .8], [3.9, .3, .6], [5.6, .16, .4]], ring: f => .7 * Math.pow(2000 / f, .3), knock: [6500, 1, .004, .2] },
    bowl: { parts: [[1, 1, 1], [1.003, .7, 1], [2.71, .45, .7], [2.718, .3, .7], [5.15, .2, .45], [8.3, .08, .3]], ring: f => 2.6 * Math.pow(880 / f, .3), knock: [3000, .8, .008, .12] },
    coin: { parts: [[1, 1, 1], [1.52, .7, .8], [2.31, .5, .6], [3.42, .3, .4]], ring: () => .24, knock: [7000, 1, .003, .3] },
  };
  // long: makes it ring longer or shorter. tap: how much of the knock there is
  function strike(kind, freq, vol, when = 0, long = 1, tap = 1) {
    if (!ctx) return;
    const K = STRUCK[kind], t = ctx.currentTime + when, ring = K.ring(freq) * long, out = ctx.createGain();
    let longest = null, most = 0;
    out.gain.value = vol;
    out.connect(sfx);
    for (const [times, loud, lasts] of K.parts) {
      const f = freq * times, len = ring * lasts;
      if (f > 16000) continue;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(loud, t + .003);
      g.gain.setTargetAtTime(0, t + .003, len / 3);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + len * 2 + .05);
      if (len > most) { most = len; longest = o; }
    }
    if (longest) longest.onended = () => out.disconnect();
    if (tap) noise(K.knock[0], K.knock[1], vol * K.knock[3] * tap, K.knock[2] + .01, when);
  }
  // a horn: a buzz through a mouth that opens as the note starts, with a small droop at the end. o: dark and bright, where the mouth starts and how far it opens; open, how
  // long that takes; nose, where it honks; droop, how far the note falls; attack, how fast it comes in
  function hornTone(freqs, vol, dur, when = 0, o = {}) {
    if (!ctx) return;
    const t = ctx.currentTime + when, out = ctx.createGain(), mouth = ctx.createBiquadFilter(), nose = ctx.createBiquadFilter(), attack = o.attack || .012;
    mouth.type = 'lowpass';
    mouth.Q.value = .7;
    mouth.frequency.setValueAtTime(o.dark || 700, t);
    mouth.frequency.linearRampToValueAtTime(o.bright || 2400, t + (o.open || .04));
    nose.type = 'peaking';
    nose.frequency.value = o.nose || 1300;
    nose.Q.value = 1.4;
    nose.gain.value = 7;
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(vol, t + attack);
    out.gain.setValueAtTime(vol, t + Math.max(attack, dur - .03));
    out.gain.linearRampToValueAtTime(.0001, t + dur + .05);
    freqs.forEach((f, k) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * (o.droop || .985), t + dur);
      osc.connect(mouth);
      osc.start(t);
      osc.stop(t + dur + .08);
      if (!k) osc.onended = () => out.disconnect();
    });
    mouth.connect(nose).connect(out).connect(sfx);
  }
  // a small bird in the hills: a long note, then two quick ones. It's the sound of spring in Japan
  function warbler() {
    const k = .95 + Math.random() * .1, v = .018;
    tone(1180 * k, 1240 * k, v, .9, 0, 'sine');
    tone(2300 * k, 3050 * k, v * 1.2, .11, .95, 'sine');
    tone(3000 * k, 1750 * k, v * 1.3, .2, 1.07, 'sine');
  }
  function crickets() {
    const f = 4100 + Math.random() * 500;
    for (let n = 0; n < 3; n++) tone(f, f, .006, .045, n * .07, 'sine');
  }
  function gull() {
    const n = 2 + Math.floor(Math.random() * 2), k = .9 + Math.random() * .2;
    for (let j = 0; j < n; j++) tone(1500 * k, 1040 * k, .009, .24, j * .3, 'triangle');
  }
  // a glass wind chime under the eaves
  function windChime() {
    const n = 2 + Math.floor(Math.random() * 3), base = [2637, 2960, 3322, 3951, 4434];
    for (let j = 0; j < n; j++) {
      const f = base[Math.floor(Math.random() * base.length)], when = j * (.18 + Math.random() * .3);
      tone(f, f, .01, 1, when, 'sine');
      tone(f * 2.76, f * 2.76, .003, .4, when, 'sine');
    }
  }
  // the temple bell at dusk, from a long way off
  function templeBell() {
    // each note of a big bell comes in a pair, a hair apart, and they beat against each other slowly: that's the bell's long wow-wow
    for (const [f, v, d] of [[108, .04, 6], [216.6, .022, 4.6], [331, .014, 3.2], [432, .008, 2.4], [612, .004, 1.6]]) { tone(f, f * .998, v * .62, d, 0, 'sine'); tone(f * 1.0045, f * 1.0025, v * .38, d * .9, 0, 'sine'); }
  }
  const api = {
    get ready() { return !!ctx; },
    unlock() {
      if (!ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        ctx = new Ctx();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 1;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -12;
        limiter.ratio.value = 6;
        master.connect(limiter).connect(ctx.destination);
        // fx: everything but the music, the engine and the island's sounds too, at the Sound setting's level (prompt 80)
        fx = ctx.createGain();
        fx.gain.value = levels.sound ** 2;
        fx.connect(master);
        sfx = ctx.createGain();
        sfx.gain.value = .9;
        sfx.connect(fx);
        music = ctx.createGain();
        music.gain.value = CONTENT.tuning.musicVolume * levels.music ** 2;
        music.connect(master);
        noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuffer.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const air = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate), ad = air.getChannelData(0);
        for (let i = 0; i < ad.length; i++) ad[i] = Math.random() * 2 - 1;
        rainBed = bed(air, 'highpass', 1400, .4);
        seaBed = bed(air, 'lowpass', 520, .3);
        windBed = bed(air, 'bandpass', 620, .8);
        fallsBed = bed(air, 'bandpass', 1100, .35);
        // a small room for the effects, so that they're out in the world and not inside your ear
        const send = ctx.createGain(), hall = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * .7), echo = ctx.createBuffer(2, n, ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const e = echo.getChannelData(c);
          let low = 0;
          for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; low += ((Math.random() * 2 - 1) - low) * (.15 + .5 * Math.exp(-t * 8)); e[i] = low * Math.exp(-t * 9); }
        }
        hall.buffer = echo;
        send.gain.value = .35;
        sfx.connect(send).connect(hall).connect(fx);
        // the engines. A moped's is one sharp tick each time it fires, which rings in the exhaust pipe as a soft thump: putt, putt. It never fires quite evenly, and that's
        // most of what makes it an engine. A car's four cylinders fire too fast to tell apart, so it hums, with a rougher note an octave under the hum
        const H = 256, none = new Float32Array(H + 1), tick = new Float32Array(H + 1), hum = new Float32Array(H + 1), fire = ctx.createOscillator(), body = ctx.createBiquadFilter(), out = ctx.createGain(), rough = ctx.createBufferSource(), by = ctx.createGain();
        for (let k = 1; k <= H; k++) { tick[k] = 1; hum[k] = (k % 2 ? .3 : 1) * Math.pow(k, -.6) * 2.4; }
        const putt = ctx.createPeriodicWave(tick, none, { disableNormalization: true }), purr = ctx.createPeriodicWave(hum, none, { disableNormalization: true });
        fire.frequency.value = 8;
        body.type = 'lowpass';
        body.frequency.value = 600;
        out.gain.value = 0;
        const pipes = PIPES.putt.map(() => {
          const pipe = ctx.createBiquadFilter(), g = ctx.createGain();
          pipe.type = 'bandpass';
          fire.connect(pipe).connect(g).connect(body);
          return { pipe, g, f: 0 };
        });
        body.connect(out).connect(fx);
        rough.buffer = air;
        rough.loop = true;
        rough.playbackRate.value = .0006;
        by.gain.value = .5;
        rough.connect(by).connect(fire.frequency);
        rough.start();
        fire.start();
        // a car's exhaust has a rumble of air in it as well, through the same pipe
        const rumble = ctx.createBufferSource(), air2 = ctx.createGain();
        rumble.buffer = air;
        rumble.loop = true;
        air2.gain.value = 0;
        rumble.connect(air2);
        for (const p of pipes) air2.connect(p.pipe);
        rumble.start(0, 1);
        engine = { fire, pipes, body, out, by, putt, purr, air: air2, sort: null };
        // tyres on the road
        roadBed = bed(air, 'lowpass', 420, .4);
        document.addEventListener('visibilitychange', () => {
          if (!ctx) return;
          if (document.hidden) ctx.suspend();
          else ctx.resume();
        });
      }
      if (ctx.state === 'suspended') ctx.resume();
    },
    /* how loud the sound (effects, engine, the island) and the music are, from 0 to 1, from the title card's Sound page (prompt 80). Squared,
       so each step of ten sounds about as big as the last */
    setLevels(sound, tune) {
      levels = { sound, music: tune };
      if (!ctx) return;
      fx.gain.setTargetAtTime(sound ** 2, ctx.currentTime, .03);
      music.gain.setTargetAtTime(CONTENT.tuning.musicVolume * tune ** 2, ctx.currentTime, .03);
    },
    // the music's share, for the recorded music, which plays outside WebAudio
    musicLevel: () => levels.music ** 2,
    setMuted(value) {
      muted = value;
      if (master) master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, .02);
    },
    // how loud the island should be just here. Worked out a few times a second, not every frame
    ambient(dt, x, y) {
      if (!ctx || muted || ctx.state !== 'running') return;
      airClock -= dt;
      nextBird -= dt; nextCricket -= dt; nextGull -= dt; nextChime -= dt;
      if (airClock > 0) return;
      airClock = .25;
      const t = ctx.currentTime, U = CP.U, L = CP.Land, Sky = CP.Sky, now = CP.Look.now, shore = CP.clamp(1 - L.sampleOf(L.S, x / U, y / U) / 16, 0, 1), night = Sky.night(), wet = Sky.wet(), region = CP.Music.regionAt(x, y), falls = PLAN.photos.find(p => p.id === 'falls').look, fallsNear = CP.clamp(1 - Math.hypot(x / U - falls[0], y / U - falls[1]) / 34, 0, 1);
      const put = (b, v, time = 1) => { if (Math.abs(v - b.now) > .001) { b.now = v; b.g.gain.setTargetAtTime(v, t, time); } };
      put(rainBed, now.rain * .05);
      put(seaBed, shore * (.055 + .025 * Math.sin(t * .55)) * (1 - now.rain * .4), .5);
      put(windBed, now.snow * (.024 + .012 * Math.sin(t * .31)), .7);
      windBed.f.frequency.setTargetAtTime(560 + 220 * Math.sin(t * .23), t, 1);
      put(fallsBed, fallsNear * fallsNear * .05);
      const clear = wet < .2 && now.snow < .3;
      if (nextCricket <= 0) { nextCricket = 1 + Math.random() * 2.4; if (night && clear) crickets(); }
      if (nextBird <= 0) { nextBird = 22 + Math.random() * 38; if (!night && clear && region === 'hills') warbler(); }
      if (nextGull <= 0) { nextGull = 14 + Math.random() * 30; if (!night && wet < .5 && shore > .5) gull(); }
      if (nextChime <= 0) { nextChime = 20 + Math.random() * 40; if (now.snow < .3 && wet < .5 && (region === 'town' || region === 'farm')) windChime(); }
      if (Sky.day() !== bellDay && Sky.into() > Sky.DAY - 10 && Sky.into() < Sky.DAY) { bellDay = Sky.day(); templeBell(); }
    },
    isMuted: () => muted,
    context: () => ctx,
    musicIn: () => music,
    // speed is 0 to 1; off is for cutscenes, menus, the rowboat, and anything with no engine. pitch: lower for something bigger. kind: the vehicle's class, which
    // settles whether it's a moped's putt or a car's hum. rolling: the tyres on the road, which anything you ride has, engine or not
    setEngine(speed, on = true, pitch = 1, kind = CP.Post.vehicle().kind, rolling = on) {
      if (!ctx) return;
      const t = ctx.currentTime, wide = Math.sqrt(pitch), car = kind === 'car' || kind === 'kei' || kind === 'van', sort = car ? 'purr' : 'putt';
      if (engine.sort !== sort) {
        engine.sort = sort;
        engine.fire.setPeriodicWave(engine[sort]);
        engine.pipes.forEach((p, n) => { const [f, q, v] = PIPES[sort][n]; p.f = f; p.pipe.Q.value = q; p.g.gain.value = v; });
      }
      let rate = (8 + speed * 26) * pitch;
      if (car) {
        // a car goes up through its gears: the revs climb in each one and drop back at the change. The wave turns once for every two times it fires
        let g = 0;
        while (g < 3 && speed >= GEARS[g + 1]) g++;
        rate = (speed < .03 ? 850 : 1300 + 1700 * (speed - GEARS[g]) / (GEARS[g + 1] - GEARS[g]) + g * 100) / 60 * pitch;
      }
      engine.out.gain.setTargetAtTime(on ? ENGINE * (car ? CAR : 1) * (.7 + speed * .5) : 0, t, .08);
      engine.fire.frequency.setTargetAtTime(rate, t, car ? .14 : .1);
      engine.by.gain.setTargetAtTime(rate * (car ? .012 : .05), t, .1);
      engine.air.gain.setTargetAtTime(car ? 8 + speed * 8 : 0, t, .1);
      engine.body.frequency.setTargetAtTime((car ? 300 + speed * 600 : 520 + speed * 1300) * wide, t, .1);
      for (const p of engine.pipes) p.pipe.frequency.setTargetAtTime(p.f * (1 + speed * (car ? .15 : .35)) * wide, t, .1);
      roadBed.g.gain.setTargetAtTime(rolling ? speed * speed * (car ? .03 : .01) : 0, t, .2);
      roadBed.f.frequency.setTargetAtTime(300 + speed * 500, t, .2);
    },
    // everything says it's coming in its own way: a bell on anything you push or pedal, a moped's little toots, a rubber bulb on a trike, and a car's long horn, lower on a truck
    honk(v = CP.Post.vehicle()) {
      if (!ctx) return;
      if (v.engine === false) {
        if (v.kind === 'walk') for (const when of [0, .24]) strike('ting', 1250, .06, when, 1.5);
        else if (v.kind === 'bicycle') for (let k = 0; k < 6; k++) strike('ting', 1850, .075 * (1 - k * .08), k * .05, .7, .6);
        else for (const when of [0, .15]) strike('ting', 2350, .075, when);
      } else if (v.kind === 'moped') {
        const [notes, len, gap, times] = MEEP[v.id] || MEEP.biscuit;
        for (let k = 0; k < times; k++) hornTone(notes, .06, len, k * gap, { bright: 3000, nose: 1700, open: .02 });
      } else if (v.kind === 'trike') {
        for (const when of [0, .21]) hornTone([v.id === 'posttrike' ? 330 : 392], .1, .13, when, { dark: 2000, bright: 900, nose: 1050, droop: .84, open: .12, attack: .018 });
      } else {
        const [notes, len] = BEEP[v.id] || BEEP.hatch;
        hornTone(notes, .06, len, 0, { bright: 2300, nose: 1150, open: .03 });
      }
    },
    // the cars on the road, at you
    carHorn() { hornTone([392, 494], .03, .3, 0, { bright: 2200, nose: 1100 }); },
    bell(kind) {
      if (kind === 'duck') { for (const when of [0, .18]) hornTone([420], .075, .13, when, { dark: 1500, bright: 1100, nose: 1250, droop: .8, open: .1 }); return; }
      if (kind === 'harbor') { [784, 988, 1175].forEach((f, k) => strike('bowl', f, .041, k * .09, .5)); return; }
      for (const when of [0, .13]) strike('ting', 2093, .057, when);
    },
    stamp() { tone(150, 60, .22, .16, 0, 'sine'); noise(1200, .7, .1, .07); },
    // a coin on the counter, and its two notes
    coin() { strike('coin', 3300, .035); strike('coin', 4150, .028, .07); strike('metal', 988, .06, 0, .5); strike('metal', 1319, .07, .08, .8); },
    baa() {
      if (!ctx) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      const base = 330 + Math.random() * 80;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(base, t);
      o.frequency.linearRampToValueAtTime(base * .86, t + .45);
      v.frequency.value = 13;
      vg.gain.value = 16;
      v.connect(vg).connect(o.frequency);
      f.type = 'bandpass';
      f.frequency.value = 1100;
      f.Q.value = 2.2;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.09, t + .05);
      g.gain.setValueAtTime(.09, t + .28);
      g.gain.linearRampToValueAtTime(.0005, t + .48);
      o.connect(f).connect(g).connect(sfx);
      o.start(t);
      v.start(t);
      o.stop(t + .5);
      v.stop(t + .5);
    },
    quack() { const f = 300 + Math.random() * 60; hornTone([f], .055, .09, 0, { dark: 1600, bright: 1000, nose: 1300, droop: .8, open: .09 }); hornTone([f * .9], .045, .11, .13, { dark: 1500, bright: 900, nose: 1200, droop: .78, open: .1 }); },
    // a small dog: a yip that jumps up and falls away, with a bit of breath in it
    wan() { hornTone([640], .05, .075, 0, { dark: 2600, bright: 1500, nose: 1500, droop: .68, open: .07, attack: .006 }); noise(1700, 1.1, .02, .05); },
    shutter() { noise(3400, .9, .12, .03); noise(1500, .8, .1, .05, .07); },
    page() { noise(1600, .8, .07, .16, 0, [[3800, .1]]); noise(900, .8, .04, .1, .1); },
    whoosh() { noise(300, .6, .22, 2.1, 0, [[1800, .9], [260, 2.1]]); },
    bump() { tone(120, 70, .14, .12, 0, 'sine'); noise(500, .7, .06, .07); },
    // a level crossing's bell, kan, kan, two notes in turn, for as long as the barriers are down or coming down. vol: from 0 out of earshot to 1 beside it
    crossingBell(vol, dt) {
      if (!ctx) return;
      bellAt -= dt;
      if (vol <= .02) { bellAt = 0; return; }
      if (bellAt > 0) return;
      bellAt = .38;
      bellHigh = !bellHigh;
      strike('ting', bellHigh ? 740 : 660, .035 * vol, 0, .5, .6);
    },
    // the train's horn: two short notes, the second higher, the way a country railcar toots before it moves off
    trainHorn(vol) {
      if (!ctx || vol <= .02) return;
      const v = .028 * vol, o = { dark: 500, bright: 1700, nose: 900, open: .06, attack: .03 };
      hornTone([440, 220], v, .24, 0, o);
      hornTone([554, 277], v, .48, .3, o);
    },
    // the wheels over a joint in the rail: ga-tan, two knocks close together
    clack(vol) {
      if (!ctx || vol <= .02) return;
      for (const [when, f] of [[0, 180], [.09, 150]]) { tone(f, f * .6, .06 * vol, .07, when, 'sine'); noise(900, .8, .025 * vol, .05, when); }
    },
    softBump() { tone(150, 100, .05, .08, 0, 'sine'); },
    // a seal pressed onto registered post: a soft thump of wood on paper
    hanko() { tone(130, 80, .09, .1, 0, 'sine'); strike('wood', 392, .05, 0, .25, .6); },
    // a letter thrown and caught: a note up a five-note scale, one higher for each throw inside a minute
    toss(chain = 0) { const f = [523, 587, 659, 784, 880, 1047, 1175, 1319][Math.min(7, chain)]; strike('metal', f, .04, .12, .7, 0); strike('wood', f * .5, .03, .12, .4); },
    // a drift that's held long enough to pay: two small bright ticks. And the boost as it's let go: a breath of air and a note going up
    driftReady() { strike('metal', 1568, .022, 0, .4, 0); strike('metal', 2093, .026, .07, .5, 0); },
    boost() { noise(900, .9, .045, .32, 0, [[2600, .3]]); tone(300, 620, .028, .2, 0, 'triangle'); },
    skid() { noise(2600, 1.4, .03, .12, 0, [[1700, .12]]); },
    // through a torii: a shrine's bowl, struck once, and its ring dying away
    gate() { strike('bowl', 880, .05); strike('bowl', 1320, .025, .05, .8); },
    // somebody talking: a soft tap on wood, as high as their voice
    // since 0.278v there are six kinds of voice (CONTENT.voices): gruff, a low hum under the wood; elder, hollow, with a deep note under it;
    // warm, the wood and a small note going up; bright, crisp, with a little bell on top; child, a bouncy chirp; dog, a tiny yip. mood: the
    // face they're making, a little higher when happy and lower when cross. emph: a big word, a little louder. With no style it's as it was
    blip(voice, style, mood, emph) {
      if (!style) { strike('wood', voice, .032, 0, .3, .35); return; }
      if (!ctx) return;
      const f = voice * (mood === 'happy' ? 1.06 : mood === 'grumpy' ? .92 : 1), v = emph ? 1.45 : 1;
      if (style === 'gruff') { strike('wood', f * .84, .028 * v, 0, .3, .35); tone(f * .42, f * .38, .016 * v, .06, 0, 'triangle'); }
      else if (style === 'elder') { strike('wood', f * .92, .028 * v, 0, .5, .16); tone(f * .25, f * .25, .014 * v, .08, 0, 'sine'); }
      else if (style === 'bright') { strike('wood', f * 1.04, .028 * v, 0, .24, .4); strike('metal', f * 2, .005 * v, 0, .3, 0); }
      else if (style === 'child') tone(f, f * 1.32, .026 * v, .05, 0, 'sine');
      else if (style === 'dog') tone(f * 1.3, f * .95, .028 * v, .04, 0, 'triangle');
      else { strike('wood', f, .03 * v, 0, .3, .35); tone(f, f * 1.1, .009 * v, .05, 0, 'triangle'); }
    },
    pickup() { strike('wood', 523, .045); strike('wood', 784, .045, .08); },
    drop() { [659, 880, 1047].forEach((f, k) => { strike('wood', f, .036, k * .07); strike('metal', f * 2, .012, k * .07, .6, 0); }); },
    // a job well done: a quick run up, and a bell on the top note
    fanfare() { [523, 659, 784, 1047].forEach((f, k) => strike('metal', f, .045, k * .1, k === 3 ? 1.3 : .7)); strike('bowl', 1047, .014, .3, .5, 0); },
    beacon() {
      noise(200, .5, .25, 2.4, 0, [[2200, 1.4], [500, 2.4]], 'lowpass');
      [262, 330, 392, 523, 659, 784].forEach((f, k) => strike('bowl', f, .04, .2 + k * .16, .8));
    },
    // a ship's horn: low, slow to speak, with air in it
    horn() { hornTone([147, 196, 98], .045, 1.3, 0, { dark: 260, bright: 620, nose: 380, open: .25, attack: .14, droop: .995 }); noise(300, .6, .015, 1.5, 0, null, 'lowpass'); },
    chime() { [1047, 1319, 1568].forEach((f, k) => strike('metal', f, .046, k * .08, .7)); },
    // a little tune for a present: up, a skip, and a bright landing
    jingle() { [[784, 0, .5], [988, .14, .5], [1175, .28, .5], [1568, .44, .7], [1319, .72, .5], [1568, .86, 1.4]].forEach(([f, at, long]) => strike('metal', f, .06, at, long)); },
    row() { noise(700, 1, .05, .35, 0, [[280, .35]]); },
  };
  return api;
})();
