/* Checks the music without anyone having to listen to it. Paste into the console, or: (0, eval)(await (await fetch('tools/check-music.js')).text()); then CP.CheckMusic.scores(),
   await CP.CheckMusic.sounds(), and await CP.CheckMusic.loudness().
   scores: every bar adds up, every note can be read, and what the tune plays on a strong beat belongs to the chord, or is a note that's easy to pass through.
   sounds: every instrument is in tune, loops with no click, and isn't silent.
   loudness: every piece at every level, for how loud it gets and how many notes sound at once. */
'use strict';
CP.CheckMusic = {
  scores() {
    const M = CP.Music._, out = { pieces: 0, notes: 0, bars: [], unread: [], clashes: [], ranges: {}, unknown: [], chordBars: [] };
    const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pcOf = s => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12, baseOf = s => s.replace(/\d+$/, '');
    const SHAPES = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6] };
    const tonesOf = name => { const m = /^([A-G][#b]?)(maj7|m7|m|7|dim)?(?:\/([A-G][#b]?))?$/.exec(name); if (!m) return null; const r = pcOf(m[1]); return SHAPES[m[2] || ''].map(v => (r + v) % 12); };
    for (const s of M.SCORES) {
      out.pieces++;
      const sections = s.form.split(' ');
      for (const [sec, text] of Object.entries(s.chords)) {
        for (const bar of text.split('|')) for (const c of bar.trim().split(/\s+/)) if (!tonesOf(c)) out.unread.push(`${s.id} chord ${c}`);
      }
      for (const sec of new Set(sections)) if (!s.chords[sec] && !s.chords[baseOf(sec)]) out.unread.push(`${s.id} has no chords for ${sec}`);
      for (const [name, line] of Object.entries(s.tunes)) {
        const inst = line.inst || name;
        if (!M.INSTRUMENTS[inst]) out.unknown.push(`${s.id} ${inst}`);
        for (const sec of Object.keys(line)) {
          if (['from', 'to', 'vel', 'oct', 'inst', 'day'].includes(sec)) continue;
          const bars = line[sec].split('|'), chordText = s.chords[sec] || s.chords[baseOf(sec)], chordBars = chordText ? chordText.split('|') : [];
          if (bars.length !== chordBars.length) out.chordBars.push(`${s.id} ${name} ${sec}: ${bars.length} bars of tune, ${chordBars.length} of chords`);
          bars.forEach((bar, b) => {
            let t = 0;
            for (const word of bar.trim().split(/\s+/)) {
              const [n, len] = word.split('/'), d = parseFloat(len);
              if (!(d > 0)) out.unread.push(`${s.id} ${name} ${sec} bar ${b + 1}: ${word}`);
              if (n !== 'r' && n !== '-') {
                out.notes++;
                const m = /^([A-G][#b]?)(-?\d)$/.exec(n);
                if (!m) { out.unread.push(`${s.id} ${name} ${sec} bar ${b + 1}: ${word}`); t += d; continue; }
                // notes on the strong beats, held for a beat or more, ought to belong to the chord
                if (chordBars[b] && d >= 1 && t % (s.beats === 3 ? 3 : 2) === 0) {
                  const names = chordBars[b].trim().split(/\s+/), c = names[Math.min(names.length - 1, Math.floor(t / s.beats * names.length))], tones = tonesOf(c), pc = pcOf(m[1]);
                  if (tones && !tones.includes(pc)) {
                    const worst = tones.some(v => (pc - v + 12) % 12 === 1 || (pc - v + 12) % 12 === 11);
                    out.clashes.push({ where: `${s.id} ${name} ${sec} bar ${b + 1} beat ${t + 1}`, note: n, chord: c, worst });
                  }
                }
              }
              t += d;
            }
            if (Math.abs(t - s.beats) > 1e-6) out.bars.push(`${s.id} ${name} ${sec} bar ${b + 1} has ${t} beats`);
          });
        }
      }
      for (const [inst, style] of s.backing) if (!M.INSTRUMENTS[inst]) out.unknown.push(`${s.id} ${inst}`);
      for (const e of M.planOf(s).ev) {
        const r = out.ranges[e.inst] || (out.ranges[e.inst] = [999, -999]);
        r[0] = Math.min(r[0], e.midi); r[1] = Math.max(r[1], e.midi);
      }
    }
    out.worst = out.clashes.filter(c => c.worst);
    out.passing = out.clashes.length - out.worst.length;
    delete out.clashes;
    return out;
  },
  // is it in tune? Counts the turns of the wave in a stretch of it, and sees that the join in the loop doesn't jump
  async sounds() {
    const M = CP.Music._, out = {};
    for (const [name, I] of Object.entries(M.INSTRUMENTS)) {
      const roots = I.perc ? [0] : [48, 60, 72].map(n => M.rootOf(I, n));
      out[name] = [];
      for (const root of roots) {
        const t0 = performance.now(), S = M.finish(M.stepsOf(name, root)), ms = performance.now() - t0, d = S.left, r = { root, ms: Math.round(ms) };
        let top = 0, sum = 0;
        for (let i = 0; i < d.length; i++) { top = Math.max(top, Math.abs(d[i])); sum += d[i] * d[i]; }
        r.peak = +top.toFixed(2);
        r.rms = +Math.sqrt(sum / d.length).toFixed(3);
        r.seconds = +(d.length / 32000).toFixed(2);
        if (S.loopEnd) {
          const a = Math.round(S.loopStart * 32000), b = Math.round(S.loopEnd * 32000) - 1;
          r.join = +Math.abs(d[b] - d[a]).toFixed(3);
          // the biggest step anywhere in the steady part, to compare with the step at the join
          let step = 0;
          for (let i = a + 1; i <= b; i++) step = Math.max(step, Math.abs(d[i] - d[i - 1]));
          r.biggestStep = +step.toFixed(3);
        }
        if (!I.perc) {
          // the fundamental: tries each length of period near the one it should be, and takes the best match
          const want = 32000 / (S.freq), from = S.loopEnd ? Math.round(S.loopStart * 32000) : 400, N = Math.min(8000, d.length - from - Math.ceil(want * 1.1) - 1);
          let best = 0, bestP = want;
          for (let p = Math.floor(want * .94); p <= Math.ceil(want * 1.06); p += .25) {
            let c = 0, e1 = 0, e2 = 0;
            for (let i = 0; i < N; i++) { const q = from + i + p, k = Math.floor(q), f = q - k, y = d[k] + (d[k + 1] - d[k]) * f; c += d[from + i] * y; e1 += d[from + i] * d[from + i]; e2 += y * y; }
            const v = c / Math.sqrt(e1 * e2 || 1);
            if (v > best) { best = v; bestP = p; }
          }
          r.cents = Math.round(1200 * Math.log2(want / bestP));
          r.match = +best.toFixed(2);
        }
        out[name].push(r);
      }
      await new Promise(k => setTimeout(k, 0));
    }
    return out;
  },
  // the tune against what's behind it, and how the sound is shared out from low to high. Compares thirty seconds of each
  async balance(ids) {
    const M = CP.Music._, out = [], fft = (re, im) => {
      const n = re.length;
      for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
      for (let len = 2; len <= n; len <<= 1) {
        const w = -2 * Math.PI / len, wr = Math.cos(w), wi = Math.sin(w);
        for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const q = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = q; } }
      }
    };
    for (const s of M.SCORES) {
      if (ids && !ids.includes(s.id)) continue;
      const start = { seconds: 45 }, lead = await M.measure(s.id, 3, true, 1.5, { ...start, only: 'lead' }), back = await M.measure(s.id, 3, true, 1.5, { ...start, only: 'back' }), all = await M.measure(s.id, 3, true, 1.5, { ...start, keep: true });
      const d = all.render.getChannelData(0), N = 8192, bands = [60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000], pw = new Array(bands.length).fill(0), hz = 44100 / N;
      for (let at = 0; at + N <= d.length; at += N * 2) {
        const re = new Float64Array(N), im = new Float64Array(N);
        for (let i = 0; i < N; i++) re[i] = d[at + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / N));
        fft(re, im);
        for (let i = 1; i < N / 2; i++) { const f = i * hz, p = re[i] * re[i] + im[i] * im[i]; let b = bands.findIndex(v => f < v); if (b >= 0) pw[b] += p; }
      }
      const top = Math.max(...pw);
      out.push({ id: s.id, rms: all.rms, peak: all.peak, leadOverBack: +(20 * Math.log10((lead.rms || 1e-6) / (back.rms || 1e-6))).toFixed(1), bandsDb: pw.map(p => Math.round(10 * Math.log10((p || 1e-9) / top))).join(' ') });
      await new Promise(k => setTimeout(k, 0));
    }
    return out;
  },
  async loudness(ids, levels = [1, 2, 3]) {
    const M = CP.Music._, out = [];
    for (const s of M.SCORES) {
      if (ids && !ids.includes(s.id)) continue;
      for (const lv of s.region ? levels : [3]) out.push(await M.measure(s.id, lv));
      await new Promise(k => setTimeout(k, 0));
    }
    return out;
  },
};
