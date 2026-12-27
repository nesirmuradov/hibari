/* Records short clips of the game with its own sound, for trailers and posts (prompt 69). Nothing in the game changes.

   1. python3 tools/save-pictures.py <folder> 5348
   2. Open the game on a test address at 1920×1080 and don't click anything: the sound mustn't have started yet.
   3. (0, eval)(await (await fetch('tools/clips.js?' + Date.now())).text());
      window.__b = Clips.batch('b1', [ { id: 'c01', sec: 5, at: [x, y], ... }, ... ]);   then   await window.__b

   The picture is set to exactly 640×360 (tripled, it's 1920×1080 with crisp pixels). Each frame is drawn with everything built and saved as
   <id>_f0000.png and on. The sound is the game's own (no music), made in an offline audio context that stops at every frame while the game
   takes its step, so sound and picture match to the frame. Each clip has a second before it that isn't kept, so the sound of the last place
   has faded. The whole batch's sound is <tag>.wav, and <tag>.json says where each clip starts in it.

   A clip: id, sec, at: [x, y] in units, clock (seconds into the day: 0 is dawn, 100 midday, 300 sunset, 360 night), rain (a rainy day),
   snow (snow falling), ride (Pip's in the picture and the camera follows him; otherwise he's hidden and nothing fades out of the way),
   veh (his vehicle), heading, route ([[x, y], ...] he rides along), cam (t => what the camera does, t from 0 to 1), each (t => anything else).
   path ([[x, y], ...]) instead of route: he's carried along a smooth line through the points, in the left lane (lane: how far left of the
   line, in units), at speed units a second, so he never gets stuck; traffic on that road is taken away for the clip (prompt 70).
   ui: the game's words, cards, maps and buttons are in the picture too, drawn from the page into each frame (1920×1080 frames) */
'use strict';
window.Clips = (() => {
  const PORT = 5348, Q = 128 / 44100, FPS = 30;
  const post = (name, body) => fetch(`http://127.0.0.1:${PORT}/${name}`, { method: 'POST', body });
  function wav(buf) {
    const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, n = L.length, out = new DataView(new ArrayBuffer(44 + n * 4));
    const text = (at, s) => { for (let i = 0; i < s.length; i++) out.setUint8(at + i, s.charCodeAt(i)); };
    text(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); text(36, 'data'); out.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    return new Blob([out.buffer], { type: 'audio/wav' });
  }
  const dataUrl = blob => new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
  // what the camera does: turn round a spot, slide from one spot to another, or keep up with something that moves (get gives map pixels)
  const H = {
    orbit: (x, y, yaw0, turn) => t => { CP.world.lookAt = { x: x * CP.U, y: y * CP.U, yaw: yaw0 + turn * t }; },
    pan: (x0, y0, x1, y1, yaw0, turn = 0) => t => { const s = t * t * (3 - 2 * t); CP.world.lookAt = { x: (x0 + (x1 - x0) * s) * CP.U, y: (y0 + (y1 - y0) * s) * CP.U, yaw: yaw0 + turn * t }; },
    follow: (get, yaw0, turn = 0) => t => { const [x, y] = get(); CP.world.lookAt = { x, y, yaw: yaw0 + turn * t }; },
  };
  // steering along a route, towards the next point till it's close
  function steer(pts) {
    let k = 1;
    return () => {
      const m = CP.world.moped, p = pts[Math.min(k, pts.length - 1)], dx = p[0] * CP.U - m.x, dy = p[1] * CP.U - m.y, d = Math.hypot(dx, dy) || 1;
      if (d < 3 * CP.U && k < pts.length - 1) k++;
      CP.Input.world = { x: dx / d, y: dy / d };
    };
  }
  // a smooth line through the points (Catmull-Rom), as points a tenth of a unit apart, with the distance along it
  function line(pts) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 10));
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t, f = (a, b, c2, d) => .5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    let d = 0;
    return out.map((p, i) => { if (i) d += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); return { x: p[0], y: p[1], d }; });
  }
  function along(L, dist, lane) {
    let i = 1;
    while (i < L.length - 1 && L[i].d < dist) i++;
    const a = L[i - 1], b = L[i], f = Math.max(0, Math.min(1, (dist - a.d) / ((b.d - a.d) || 1))), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f, h = Math.atan2(b.y - a.y, b.x - a.x);
    // left of the way you're going, as they drive in Japan
    return { x: x + Math.sin(h) * lane, y: y - Math.cos(h) * lane, h };
  }
  let parked = null;
  function clearRoad(L) {
    const T = CP.world.traffic;
    if (!parked) parked = T.cars.slice();
    T.cars = parked.filter(car => !L.some((p, i) => i % 20 === 0 && Math.hypot(car.x / CP.U - p.x, car.y / CP.U - p.y) < 14));
  }
  function setup(c) {
    const w = CP.world, m = w.moped, st = CP.Post.state, day = c.rain ? 6 : 7;
    // the weather first: a rainy day, or a dry one, long enough for the ground to be wet or dry
    st.clock = day * 420 + 100;
    for (let i = 0; i < 450; i++) CP.step(1 / FPS);
    st.clock = day * 420 + (c.clock ?? 100);
    const veh = c.veh || 'kick';
    if (m.v.id !== veh) { st.vehicle = veh; m.ride(); }
    CP.Terrain.flying = false;
    CP.Input.world = null;
    w.lookAt = null;
    w.teleport(c.at[0] * CP.U, c.at[1] * CP.U);
    if (c.heading !== undefined) m.heading = c.heading;
    else if (c.route && c.route.length > 1) m.heading = Math.atan2(c.route[1][1] - c.route[0][1], c.route[1][0] - c.route[0][0]);
    c._steer = c.route ? steer(c.route) : null;
    if (parked) { CP.world.traffic.cars = parked; parked = null; }
    if (c.path) {
      c._line = line(c.path); c._s = 0;
      clearRoad(c._line);
      const p = along(c._line, 0, c.lane ?? 1);
      m.x = p.x * CP.U; m.y = p.y * CP.U; m.heading = p.h;
      w.camX = m.x; w.camY = m.y;
    }
  }
  // carried along the line: where he is, which way he faces, and how fast, so his engine and his wheels go with it
  function carry(c) {
    const m = CP.world.moped, sp = c.speed || 10, end = c._line[c._line.length - 1].d;
    c._s = Math.min(end, c._s + sp / FPS);
    const p = along(c._line, c._s, c.lane ?? 1);
    m.x = p.x * CP.U; m.y = p.y * CP.U; m.heading = p.h;
    m.vx = Math.cos(p.h) * sp * CP.U; m.vy = Math.sin(p.h) * sp * CP.U;
    // at the end of the line he stops there, and the game has him from then on (a train or the ferry can carry him off)
    if (c._s >= end) { m.vx = m.vy = 0; c._line = null; c.arrived = true; }
  }
  // one step of a clip: t from 0 to 1 over the frames that are kept
  function tick(c, t) {
    const w = CP.world, m = w.moped;
    if (c._steer) c._steer();
    if (c.cam) c.cam(t);
    if (c.each) c.each(t, c);
    if (c._line) carry(c);
    CP.step(1 / FPS);
    if (c._line) { const m = CP.world.moped, p = along(c._line, c._s, c.lane ?? 1); m.x = p.x * CP.U; m.y = p.y * CP.U; m.heading = p.h; }
    if (c.snow) CP.Look.now.snow = c.snow === true ? .9 : c.snow;
    m.bike.hidden = !c.ride;
    CP.Stack.elsewhere = !c.ride;
  }
  // the page's interface as a picture: a copy of it, with its own styles and the game's font, drawn through an SVG
  let FONT = null, CSS = null;
  async function ready() {
    if (FONT) return;
    const css = await (await fetch('https://fonts.googleapis.com/css2?family=DotGothic16&display=swap')).text(), blocks = css.split('@font-face').slice(1);
    const latin = blocks.find(b => /U\+0000-00FF/.test(b)) || blocks[blocks.length - 1], buf = new Uint8Array(await (await fetch(latin.match(/url\((https:[^)]+)\)/)[1])).arrayBuffer());
    let bin = '';
    for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
    FONT = `@font-face{font-family:'DotGothic16';src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2');}`;
    CSS = (await (await fetch('src/ui.css?' + Date.now())).text()).replace(/:root/g, 'div.root');
  }
  async function uiShot() {
    const ui = document.getElementById('ui'), clone = ui.cloneNode(true), from = ui.querySelectorAll('canvas'), to = clone.querySelectorAll('canvas');
    from.forEach((cv, i) => { const r = cv.getBoundingClientRect(), img = document.createElement('img'); img.src = cv.width && cv.height ? cv.toDataURL() : ''; img.className = cv.className; img.id = cv.id; img.setAttribute('style', (cv.getAttribute('style') || '') + `;width:${r.width}px;height:${r.height}px`); to[i].replaceWith(img); });
    const root = (document.documentElement.getAttribute('style') || '').replace(/"/g, "'"), body = new XMLSerializer().serializeToString(clone);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><foreignObject x="0" y="0" width="1920" height="1080"><div xmlns="http://www.w3.org/1999/xhtml" class="root" style="${root};position:relative;width:1920px;height:1080px;overflow:hidden"><style>${FONT}${CSS}</style>${body}</div></foreignObject></svg>`;
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    return img;
  }
  async function frame(name, ui) {
    CP.Stack.sync = true; CP.draw(); CP.Stack.sync = false;
    if (!ui) { await post(name, CP.Stack.canvas.toDataURL('image/png')); return; }
    if (CP.UI.drawMap) CP.UI.drawMap();
    const out = document.createElement('canvas');
    out.width = 1920; out.height = 1080;
    const g = out.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(CP.Stack.canvas, 0, 0, 1920, 1080);
    g.drawImage(await uiShot(), 0, 0);
    await post(name, out.toDataURL('image/png'));
  }
  async function batch(tag, clips, { pre = 1 } = {}) {
    if (CP.Audio.ready) throw new Error('Reload the page first, and don\'t click: the sound has already started.');
    if (clips.some(c => c.ui)) await ready();
    CP.Stack.viewShort = 360; CP.fit();
    if (CP.UI.titleUp && CP.UI.titleUp()) CP.UI.closePanel();
    CP.paused = true;
    CP.Post.state.sound = true;
    let total = .5;
    for (const c of clips) total += pre + c.sec;
    const off = new OfflineAudioContext(2, Math.ceil((total + .5) * 44100), 44100), real = window.AudioContext;
    off.resume = () => Promise.resolve();
    window.AudioContext = function () { return off; };
    CP.Audio.unlock();
    window.AudioContext = real;
    CP.Audio.setMuted(false);
    // no music: only the game's own sounds
    CP.Music.update = () => {};
    // every frame of the batch in turn, each at its own moment of the sound
    const jobs = [], marks = [];
    for (const c of clips) {
      const n = Math.round(c.sec * FPS), p = Math.round(pre * FPS);
      jobs.push(async () => { setup(c); tick(c, 0); });
      for (let i = 1; i < p; i++) jobs.push(async () => tick(c, 0));
      for (let i = 0; i < n; i++) jobs.push(async k => { if (i === 0) marks.push({ id: c.id, start: +at(k).toFixed(5), frames: n }); tick(c, i / n); await frame(`${c.id}_f${String(i).padStart(4, '0')}.png`, c.ui); });
    }
    const at = k => Math.round((k + 1) / FPS / Q) * Q;
    const step = k => off.suspend(at(k)).then(async () => {
      try { await jobs[k](k); } catch (err) { console.error(err); }
      if (k + 1 < jobs.length) step(k + 1);
      OfflineAudioContext.prototype.resume.call(off);
    });
    step(0);
    const buf = await off.startRendering();
    CP.Input.world = null;
    if (parked) { CP.world.traffic.cars = parked; parked = null; }
    await post(`${tag}.wav`, await dataUrl(wav(buf)));
    await post(`${tag}.json`, await dataUrl(new Blob([JSON.stringify(marks)], { type: 'application/json' })));
    return marks;
  }
  // the points of a road on the map that starts and ends nearest these (units), for path
  function road(from, to) {
    const P = n => PLAN.nodes[n], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    let best = null;
    for (const w of PLAN.ways) {
      const pts = w.nodes.filter(P).map(P);
      if (pts.length < 2) continue;
      for (const way of [pts, [...pts].reverse()]) { const e = d(way[0], from) + d(way[way.length - 1], to); if (!best || e < best.e) best = { e, way }; }
    }
    return best.way.map(p => [p[0], p[1]]);
  }
  return { batch, H, steer, road, uiShot };
})();
