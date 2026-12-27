/* Records the music and the sound effects into files, with nobody playing, so they can be listened to and compared.
   1. python3 tools/save-pictures.py <folder> 5333
   2. Open the game on a test address and don't click anything (the effects need a page whose sound hasn't started yet).
   3. (0, eval)(await (await fetch('tools/listen.js?' + Date.now())).text());
      window.__r = Listen.tunes('new', 40);   then   await window.__r      (one .wav for each tune, the first 40 seconds, with the whole band)
      window.__e = Listen.effects('new');     then   await window.__e      (every sound effect, one after another, in one .wav)
   The files are .wav, 44.1 kHz stereo: they can be listened to, or given to another music tool as the tune to follow. */
'use strict';
window.Listen = (() => {
  const PORT = 5333;
  function wav(buf, seconds) {
    const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, n = Math.min(L.length, Math.floor((seconds || 1e9) * buf.sampleRate)), out = new DataView(new ArrayBuffer(44 + n * 4));
    const text = (at, s) => { for (let i = 0; i < s.length; i++) out.setUint8(at + i, s.charCodeAt(i)); };
    text(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); text(36, 'data'); out.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) {
      out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true);
      out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true);
    }
    return new Blob([out.buffer], { type: 'audio/wav' });
  }
  async function post(name, blob) {
    const url = await new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
    await fetch(`http://127.0.0.1:${PORT}/${name}`, { method: 'POST', body: url });
  }
  async function tune(id, tag, seconds = 40, level = 3) {
    const r = await CP.Music._.measure(id, level, true, CP.Music._.ROOM || 1.5, { seconds, keep: true }), render = r.render;
    delete r.render;
    await post(`${tag}-${id}.wav`, wav(render, seconds));
    return r;
  }
  const note = (name, what) => post(name, new Blob([JSON.stringify(what)], { type: 'application/json' }));
  async function tunes(tag, seconds = 40, ids = null, level = 3) {
    const out = [];
    for (const s of CP.Music._.SCORES) {
      if (ids && !ids.includes(s.id)) continue;
      out.push({ ...await tune(s.id, tag, seconds, level), title: s.title, region: s.region });
      await new Promise(k => setTimeout(k, 0));
    }
    await note(`${tag}-tunes.json`, out);
    return JSON.stringify(out);
  }
  // what to play, and how long to leave for it. A list of calls plays them a little apart
  const EFFECTS = [
    ['pickup', 1], ['drop', 1.1], ['fanfare', 1.6], ['coin', 1.1], ['chime', 1.3], ['jingle', 2.2], ['stamp', .9], ['page', .8], ['softBump', .7],
    ['talk', 1.6],
    ['gate', 1.8], ['bell', 1.2], ['bell harbor', 1.6, A => A.bell('harbor')], ['bell duck', 1, A => A.bell('duck')],
    ...['kick', 'cargobike', 'jinriki', 'postscoot', 'biscuit', 'sidecar', 'cafe', 'tuktuk', 'posttrike', 'keitruck', 'parcelvan', 'jeep', 'hatch', 'convertible', 'rally', 'keisports'].map(id => ['honk ' + id, 1.1, A => A.honk(CONTENT.garage.vehicles.find(v => v.id === id))]),
    ['carHorn', 1], ['trainHorn', 1.4, A => A.trainHorn(1)], ['horn', 2], ['clack', .8, A => A.clack(1)],
    ['bump', .8], ['skid', .7], ['whoosh', 2.6], ['shutter', .8], ['row', .9], ['baa', 1], ['quack', .9], ['wan', .8], ['beacon', 3.4],
  ];
  // every effect into one recording. The page's sound mustn't have started yet: the game's sound is given this recording to play into instead of the speakers
  async function effects(tag) {
    if (CP.Audio.ready) throw new Error('Reload the page first, and don\'t click: the sound has already started.');
    let total = 1;
    for (const e of EFFECTS) total += e[1];
    total += 16;
    const off = new OfflineAudioContext(2, Math.ceil(total * 44100), 44100), real = window.AudioContext, marks = [];
    off.resume = () => Promise.resolve();
    window.AudioContext = function () { return off; };
    CP.Audio.unlock();
    window.AudioContext = real;
    let t = .5;
    // the game goes on running while this is made, and would play its music and its own engine into the recording. Only what's asked for here gets through
    const A = CP.Audio, kept = { update: CP.Music.update, ambient: A.ambient, setEngine: A.setEngine };
    let mine = false;
    CP.Music.update = () => {};
    A.ambient = () => {};
    A.setEngine = (...a) => { if (mine) kept.setEngine.apply(A, a); };
    const at = (when, what) => off.suspend(Math.floor(when * 44100 / 128) * 128 / 44100).then(() => { mine = true; try { what(); } catch (err) { marks.push('failed: ' + err.message); } mine = false; OfflineAudioContext.prototype.resume.call(off); });
    for (const [name, len, call] of EFFECTS) {
      marks.push([name, +t.toFixed(2)]);
      // somebody talking: a run of the little sounds their words make
      if (name === 'talk') [330, 392, 262, 440, 349, 330, 294, 392].forEach((v, k) => at(t + k * .09, () => CP.Audio.blip(v)));
      else at(t, () => call ? call(CP.Audio) : CP.Audio[name]());
      t += len;
    }
    // the engines: standing, pulling away, faster, flat out, and off. A moped, then a car
    for (const [name, pitch, kind] of [['engine moped', 1, 'moped'], ['engine car', .85, 'car']]) {
      marks.push([name, +t.toFixed(2)]);
      [[0, 0], [1.2, .15], [2.2, .35], [3.2, .55], [4.2, .8], [5.2, 1], [7, -1]].forEach(([d, speed]) => at(t + d, () => CP.Audio.setEngine(Math.max(0, speed), speed >= 0, pitch, kind)));
      t += 7.6;
    }
    const r = await off.startRendering();
    CP.Music.update = kept.update;
    A.ambient = kept.ambient;
    A.setEngine = kept.setEngine;
    await post(`${tag}-effects.wav`, wav(r));
    await note(`${tag}-effects.json`, marks);
    return JSON.stringify(marks);
  }
  return { tune, tunes, effects, wav, post };
})();
