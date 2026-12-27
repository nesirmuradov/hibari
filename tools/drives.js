/* Records smooth drives for a trailer (prompt 105): 1920×1080 at 60 frames a second, with the game's own sound and no music, no trail, no
   markers and no buttons. Nothing in the game changes. It's the next step on from tools/clips.js, which is for camera shots and clips with
   the screens in them.

   1. python3 tools/save-pictures.py <folder> 5348
   2. Open the game at 1920×1080 on a test address, with a finished save, and don't click anything: the sound mustn't have started.
   3. (0, eval)(await (await fetch('tools/drives.js?' + Date.now())).text());
      Drives.check(clip)                          tries the ride without drawing it, and says what it came near
      await Drives.look(clip, [0, .5, 1])         saves a few frames of it, as <id>_look0.png and on
      window.job = Drives.record('r1', [clip, ...])   saves every frame, then r1.wav and r1.json

   A clip: id, sec, veh, via (names of road points from assets/plan.js, in order), from (units along that road to start at), lane (map
   pixels left of the road's middle: 12 on a highway, 33 for the expressway's outside lane, about 6 on a lane), speed (units a second),
   clock (seconds into the day: 0 dawn, 100 midday, 290 sunset, 345 night), rain, snow, view (how much is in the picture, the short side in
   game pixels: 360 is the widest, 270 is closer), cam: { yaw: the way the camera looks, in radians; turn: how far it swings over the clip;
   follow: it keeps behind the vehicle instead, `yaw` off to one side; at: [x, y] where the vehicle sits in the picture, from 0 to 1 }.

   How it stays smooth and never hits anything. The vehicle is carried along one line, rounded twice, in the left lane, slowing for bends by
   how sharp they are, and leaning as it would. The camera is tied to it exactly, so it never swims about on the screen. The ride is first
   tried without drawing: any car that would come too close in the same lane is taken off the road before the clip begins, and it's tried
   again till nothing does. Oncoming traffic stays. Every frame that's recorded is checked the same way, and the result is in the notes */
'use strict';
window.Drives = (() => {
  const PORT = 5348, FPS = 60, Q = 128 / 44100, U = CP.U, TAU = Math.PI * 2;
  const post = (name, body) => fetch(`http://127.0.0.1:${PORT}/${name}`, { method: 'POST', body });
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const ease = t => t * t * (3 - 2 * t);
  // the same dice every time, so a ride that's been tried is the ride that's recorded
  const dice = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const realRandom = Math.random;
  /* ---------- the line ---------- */
  const blur = (a, r) => { const n = a.length, out = new Float64Array(n); for (let k = 0; k < n; k++) { const q = Math.min(r, k, n - 1 - k); let s = 0; for (let j = -q; j <= q; j++) s += a[k + j]; out[k] = s / (q * 2 + 1); } return out; };
  function lineOf(c) {
    const L = CP.Land, segs = L.roads.segs, pts = [], STEP = 2;
    for (let k = 0; k < c.via.length - 1; k++) {
      const names = L.pathBetween(c.via[k], c.via[k + 1]);
      for (let q = 0; q < names.length - 1; q++) pts.push(...(segs[names[q] + '|' + names[q + 1]] || segs[names[q + 1] + '|' + names[q]].slice().reverse()));
    }
    let xs = [], ys = [], left = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < .01) continue;
      while (left < len) { xs.push(a[0] + (b[0] - a[0]) * left / len); ys.push(a[1] + (b[1] - a[1]) * left / len); left += STEP; }
      left -= len;
    }
    // round the road's middle, step out into the left lane, and round that too
    const soft = c.soft || 16;
    xs = blur(blur(xs, soft), soft); ys = blur(blur(ys, soft), soft);
    const n = xs.length, lane = c.lane === undefined ? 12 : c.lane, ax = new Float64Array(n), ay = new Float64Array(n);
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 2), b = Math.min(n - 1, k + 2), dx = xs[b] - xs[a], dy = ys[b] - ys[a], len = Math.hypot(dx, dy) || 1; ax[k] = xs[k] + dy / len * lane; ay[k] = ys[k] - dx / len * lane; }
    const X = blur(blur(ax, soft), soft), Y = blur(blur(ay, soft), soft), D = new Float64Array(n), H = new Float64Array(n), C = new Float64Array(n);
    for (let k = 1; k < n; k++) D[k] = D[k - 1] + Math.hypot(X[k] - X[k - 1], Y[k] - Y[k - 1]);
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 3), b = Math.min(n - 1, k + 3), h = Math.atan2(Y[b] - Y[a], X[b] - X[a]); H[k] = k ? H[k - 1] + wrap(h - H[k - 1]) : h; }
    const HS = blur(blur(H, 8), 8);
    for (let k = 0; k < n; k++) { const a = Math.max(0, k - 6), b = Math.min(n - 1, k + 6); C[k] = (HS[b] - HS[a]) / ((D[b] - D[a]) || 1); }
    const Z = blur(blur(Array.from(X, (x, k) => L.heightAt(x, Y[k])), 10), 10);
    return { n, X, Y, D, H: HS, C: blur(C, 10), Z };
  }
  // where it is at every frame, worked out before anything moves: as fast as `speed` on the straight, slower in a bend
  function plan(c) {
    const P = lineOf(c), top = c.speed * U, grip = (c.grip || 7) * U, V = new Float64Array(P.n), frames = Math.round(c.sec * FPS), pre = Math.round((c.pre || 1) * FPS), at = [];
    for (let k = 0; k < P.n; k++) V[k] = Math.min(top, Math.sqrt(grip / Math.max(1e-6, Math.abs(P.C[k]))));
    const acc = 2.4 * U;
    for (let k = 1; k < P.n; k++) V[k] = Math.min(V[k], Math.sqrt(V[k - 1] ** 2 + 2 * acc * (P.D[k] - P.D[k - 1])));
    for (let k = P.n - 2; k >= 0; k--) V[k] = Math.min(V[k], Math.sqrt(V[k + 1] ** 2 + 2 * acc * (P.D[k + 1] - P.D[k])));
    const VS = blur(blur(V, 40), 40);
    let s = (c.from || 0) * U, k = 0;
    const val = (A, f) => A[k] + (A[Math.min(P.n - 1, k + 1)] - A[k]) * f;
    for (let i = 0; i < pre + frames; i++) {
      while (k < P.n - 2 && P.D[k + 1] < s) k++;
      const f = Math.max(0, Math.min(1, (s - P.D[k]) / ((P.D[k + 1] - P.D[k]) || 1))), v = val(VS, f);
      at.push({ x: val(P.X, f), y: val(P.Y, f), h: val(P.H, f), c: val(P.C, f), z: val(P.Z, f), v });
      s += v / FPS;
    }
    return { at, pre, frames, long: P.D[P.n - 1] / U, went: (s / U) - (c.from || 0), over: s > P.D[P.n - 1] };
  }
  /* ---------- everything that moves, remembered ---------- */
  // the cars, the trains and who has which track, the crossings, the boats, the lift bridges and the people out walking, as they are just now,
  // and a way to put them all back. So a ride can be tried, and tried again, and then recorded, with the same train going by each time
  function remember() {
    const w = CP.world, things = [], lists = [], add = o => { if (o && typeof o === 'object') things.push([o, { ...o }]); }, all = a => { if (a) for (const o of a) add(o); };
    all(allCars);
    add(w.railway); all(CP.Rail.crossings);
    for (const run of w.railway.runs) { add(run); all(run.trains); all(run.stretches); all(run.crossings); for (const t of run.tracks) lists.push([t, t.slice()]); lists.push([run.trains, run.trains.slice()]); }
    add(w.ferry); for (const l of w.ferry.lifts || []) { add(l); all(l.gates); all(l.ends); }
    all(w.life.folk); all(w.life.sheep); all(w.life.sails); add(w.life.ferry); all(Object.values(w.folk.people));
    const clock = w.clock, T = CP.Terrain, gates = [...CP.Rail.crossings, ...(w.ferry.lifts || []).flatMap(l => l.gates)];
    // a barrier that's down is solid, as boxes kept apart from it: whatever's down now goes first, so none is left behind with nothing to
    // take it away, and any that was down then is put down again by the crossing itself on the next step
    const lift = () => { for (const g of gates) if (g.boxes) { for (const b of g.boxes) T.removeBox(b); g.boxes = null; } };
    return () => { lift(); for (const [o, v] of things) Object.assign(o, v); for (const g of gates) g.boxes = null; for (const [a, v] of lists) { a.length = 0; a.push(...v); } w.clock = clock; };
  }
  /* ---------- the stage ---------- */
  let was = null, allCars = null, allFolk = null;
  function stage(c) {
    const w = CP.world, S = CP.Stack, m = w.moped;
    if (CP.UI.titleUp && CP.UI.titleUp()) CP.UI.closePanel();
    if (!was) was = { update: m.update, place: w.placeCamera, list: S.onList, ground: S.onGround, top: S.onTop, save: CP.Post.save, chatter: w.story.chatter };
    if (!allCars) { allCars = w.traffic.cars.slice(); allFolk = w.life.folk.slice(); }
    CP.paused = true;
    CP.leaving = true;
    CP.Post.save = () => {};
    // no trail, no rings, no marks over heads, nobody starting a chat
    S.onList = S.onGround = S.onTop = null;
    w.story.chatter = () => {};
    // the game makes whatever's in front of you see-through. In a film that looks like a fault, so nothing fades here, and the camera's put
    // where nothing much gets in the way instead (see, below)
    S.elsewhere = true;
    CP.Post.state.bag = [];
    if (S.viewShort !== (c.view || 360) || S.width !== Math.ceil(innerWidth / S.scale)) { S.viewShort = c.view || 360; CP.fit(); }
    if (CP.Post.state.vehicle !== c.veh) { if (!CP.Post.state.vehicles.includes(c.veh)) CP.Post.state.vehicles.push(c.veh); CP.Post.state.vehicle = c.veh; m.ride(); }
    if (c.paint) { CP.Post.state.moped = c.paint; m.ride(); }
    if (c.helmet) { CP.Post.state.helmet = c.helmet; m.repaint(); }
  }
  function unstage() {
    const w = CP.world, S = CP.Stack, m = w.moped;
    if (!was) return;
    delete m.update; delete m.lift; delete w.placeCamera; delete w.story.chatter;
    m.ride();
    S.onList = was.list; S.onGround = was.ground; S.onTop = was.top; S.elsewhere = false;
    if (allCars) { w.traffic.cars = allCars; w.life.folk = allFolk; }
    Math.random = realRandom;
    was = null;
  }
  // puts everything where the clip begins. gone: the cars taken off the road
  function begin(c, p, gone) {
    const w = CP.world, m = w.moped, st = CP.Post.state, T = w.traffic, cam = CP.Stack.cam;
    Math.random = dice(c.seed || 7);
    T.cars = allCars.slice();
    w.life.folk = allFolk.slice();
    // a rainy day or a dry one, long enough for the ground to be wet or dry. The cars start from the same places every time
    if (!c._back) {
      const day = c.rain ? 6 : 7;
      st.clock = day * 420 + 60;
      m.update = () => {};
      m.x = p.at[0].x; m.y = p.at[0].y;
      CP.Terrain.flying = true;
      // later: start this many seconds on, for another train or other cars
      for (let k = 0; k < 480 + (c.later || 0) * 30; k++) CP.step(1 / 30);
      CP.Terrain.flying = false;
      c._back = remember();
    }
    c._back();
    T.cars = allCars.filter((q, k) => !gone.has(k));
    // and anyone out walking who'd be brushed past
    w.life.folk = allFolk.filter((q, k) => !gone.has('f' + k));
    // the weather isn't part of what's put back: the right day, long enough for the ground to be wet or dry, and for what falls here to fall
    // (snow, petals, leaves). Then the time of day the clip wants
    st.clock = (c.rain ? 6 : 7) * 420 + 60;
    for (let k = 0; k < 40; k++) { CP.Sky.update(.5); CP.Look.update(.5, p.at[0].x, p.at[0].y); }
    st.clock = (c.rain ? 6 : 7) * 420 + (c.clock === undefined ? 100 : c.clock);
    w.lookAt = null;
    m.calm();
    Object.assign(m, { steer: 0, lean: 0, spin: 0, sliding: false, windup: 0, boost: 0, drifting: false });
    c._i = -1;
    let yaw = null;
    const follow = c.cam && c.cam.follow;
    // it rides at the height of its own line, with no rattle off planks and small bumps: a pixel up and down is four on the screen
    m.F = Object.assign({}, m.F, { bob: 0 }); m.A = Object.assign({}, m.A, { bob: 0 });
    m.lift = () => p.at[Math.min(p.at.length - 1, Math.max(0, c._i))].z;
    // carried along the line
    m.update = dt => {
      const q = p.at[Math.min(p.at.length - 1, Math.max(0, c._i))], F = m.feel(), speed = q.v;
      m.x = q.x; m.y = q.y; m.heading = q.h;
      m.vx = Math.cos(q.h) * q.v; m.vy = Math.sin(q.h) * q.v;
      const want = CP.clamp(q.c * q.v / (F.turn || 3) * 1.5, -1, 1);
      m.steering = true;
      m.steer += (want - m.steer) * (1 - Math.exp(-dt * 5));
      m.turning = m.steer;
      m.lean += (m.steer * Math.min(1, speed / 40) - m.lean) * (1 - Math.exp(-dt * 7));
      m.spin = 0; m.driftAng = 0; m.sq = 1; m.tip = 0; m.alt = null;
      m.pose(dt, speed);
      m.place(dt, speed, CP.Terrain.surfaceAt(m.x, m.y));
    };
    // the camera's tied to it: always the same place in the picture
    w.placeCamera = () => {
      const i = Math.min(p.at.length - 1, Math.max(0, c._i)), q = p.at[i], t = Math.max(0, (i - p.pre) / p.frames), C = c.cam || {}, at = C.at || [.5, .62], S = CP.Stack;
      const aim = (follow ? -Math.PI / 2 - q.h : 0) + (C.yaw || 0) + (C.turn || 0) * ease(Math.min(1, t));
      if (yaw === null) yaw = aim; else if (follow) yaw += wrap(aim - yaw) * (1 - Math.exp(-1.5 / FPS)); else yaw = aim;
      // how far from the vehicle the middle of the view is, on the screen, turned back onto the map
      const sx = (.5 - at[0]) * S.width, sy = (S.anchor - at[1]) * S.height / S.TILT, cs = Math.cos(yaw), sn = Math.sin(yaw);
      cam.x = (q.x + sx * cs + sy * sn) / U; cam.y = (q.y - sx * sn + sy * cs) / U; cam.z = q.z; cam.yaw = yaw; cam.shake = 0;
      w.camX = q.x; w.camY = q.y;
    };
    m.update(1 / FPS);
    w.placeCamera();
    CP.Stack.prepare(m.x, m.y);
  }
  function tick(c) {
    c._i++;
    CP.step(1 / FPS);
    if (c.snow) CP.Look.now.snow = c.snow === true ? .9 : c.snow;
    const f = CP.world.folk;
    f.rings.length = 0; f.marks.length = 0;
  }
  // what the vehicle's near just now. Cars by lane: ahead or behind in the same lane matters, the oncoming lane doesn't
  function near(c) {
    const w = CP.world, m = w.moped, cs = Math.cos(m.heading), sn = Math.sin(m.heading), box = m.F.box, long = Math.max(8, box[0] * 2.1), wide = Math.max(4, box[1] * 1.5), out = { cars: [], walkers: [], solid: false, folk: 0, crossing: false };
    for (const q of w.traffic.cars) {
      if (q.off) continue;
      const rx = q.x - m.x, ry = q.y - m.y, f = rx * cs + ry * sn, s = -rx * sn + ry * cs;
      // a bus, a truck or a van is wider than a car, and wants more room beside it
      // room: more again, whichever way it's going, if the clip asks for it
      if (Math.abs(s) < wide + (q.kind === 'car' || q.kind === 'scooter' ? 8 : 17) + (c.room || 0) && Math.abs(f) < q.half + long + (c.gap || 16)) out.cars.push({ k: allCars.indexOf(q), f: Math.round(f), s: Math.round(s) });
    }
    out.solid = CP.Terrain.blockedBox(m.x, m.y, box[0], box[1]);
    for (const q of Object.values(w.folk.people)) if (!q.off && !q.thing && Math.hypot(q.x - m.x, q.y - m.y) < 16) out.folk++;
    for (const q of w.life.folk) if (!(q.crowd && !CP.Post.did(q.crowd.after)) && Math.hypot(q.x - m.x, q.y - m.y) < 10 + box[0]) { out.folk++; out.walkers.push('f' + allFolk.indexOf(q)); }
    // a level crossing with its barriers down, or a train on it, anywhere near
    for (const x of CP.Rail.crossings) if (x.closed && Math.hypot(x.x - m.x, x.y - m.y) < 84) out.crossing = true;
    for (const l of (w.ferry.lifts || [])) for (const g of l.gates) if (g.closed && Math.hypot(g.x - m.x, g.y - m.y) < 60) out.crossing = true;
    return out;
  }
  // tries the ride, again and again, taking off each car that would be in the way, till nothing is
  function check(c) {
    let said = null;
    // if a train's in the way, the clip starts a little later, till it isn't
    for (let k = 0; k < 14; k++) {
      c._gone = new Set(); c._back = null;
      said = attempt(c);
      if (!said.crossing && !said.solid) break;
      c.later = (c.later || 0) + 4;
    }
    said.later = c.later || 0;
    return said;
  }
  function attempt(c, most = 14) {
    stage(c);
    const p = plan(c), gone = c._gone, said = { id: c.id, went: +p.went.toFixed(1), road: +p.long.toFixed(1), over: p.over };
    for (let tries = 0; tries < most; tries++) {
      begin(c, p, gone);
      let hit = 0, solid = [], folk = 0, crossing = 0, seen = new Set(), slow = 1e9, fast = 0, turnMost = 0, lastH = null;
      for (let i = 0; i < p.at.length; i++) {
        tick(c);
        const n = near(c), q = p.at[i];
        for (const k of n.cars.map(q => q.k).concat(n.walkers)) { if (!gone.has(k)) hit++; gone.add(k); }
        if (n.solid) solid.push([+(q.x / U).toFixed(1), +(q.y / U).toFixed(1)]);
        folk += n.folk; if (n.crossing) crossing++;
        slow = Math.min(slow, q.v / U); fast = Math.max(fast, q.v / U);
        if (lastH !== null) turnMost = Math.max(turnMost, Math.abs(q.h - lastH) * FPS);
        lastH = q.h;
        for (const o of CP.world.traffic.cars) if (!o.off && Math.hypot(o.x - q.x, o.y - q.y) < 170) seen.add(o);
      }
      Object.assign(said, { tries: tries + 1, taken: gone.size, carsSeen: seen.size, solid: solid.length, solidAt: solid[0], folk, crossing, speed: [+slow.toFixed(1), +fast.toFixed(1)], turn: +turnMost.toFixed(2) });
      if (!hit) break;
    }
    c._plan = p;
    return said;
  }
  const draw = () => { CP.Stack.sync = true; CP.draw(); CP.Stack.sync = false; };
  /* How much of the vehicle can be seen, from 0 to 1, at n moments along the clip: the picture's drawn with it and without it, and what
     changes is what shows. The world stands still meanwhile. aim tries other ways for the camera to look, and gives the clearest few:
     the share of the ride it's mostly hidden for, and the average */
  function see(c, n = 24) {
    const p = c._plan, S = CP.Stack, m = CP.world.moped, now = CP.Look.now, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), at = (c.cam && c.cam.at) || [.5, .62], R = 36, out = [];
    cv.width = cv.height = R * 2;
    const grab = () => { draw(); g.drawImage(S.canvas, Math.round(at[0] * S.width) - R, Math.round(at[1] * S.height) - R - 8, R * 2, R * 2, 0, 0, R * 2, R * 2); return g.getImageData(0, 0, R * 2, R * 2).data; };
    const kept = { ...now };
    for (let k = 0; k < n; k++) {
      c._i = p.pre + Math.round(k / (n - 1) * (p.frames - 1));
      m.update(1 / FPS); CP.world.placeCamera();
      Object.assign(now, { rain: 0, snow: 0, petals: 0, leaves: 0 });
      m.bike.hidden = true; const a = grab(); m.bike.hidden = false; const b = grab();
      let d = 0;
      for (let q = 0; q < a.length; q += 4) if (Math.abs(a[q] - b[q]) + Math.abs(a[q + 1] - b[q + 1]) + Math.abs(a[q + 2] - b[q + 2]) > 120) d++;
      out.push(d);
    }
    Object.assign(now, kept);
    return out;
  }
  function aim(c, yaws, turns, n = 20) {
    stage(c);
    if (!c._plan) check(c);
    const was = { ...c.cam }, rows = [];
    let full = 0;
    for (const yaw of yaws) for (const turn of turns) { c.cam = { ...was, yaw, turn }; begin(c, c._plan, c._gone); const v = see(c, n); full = Math.max(full, ...v); rows.push({ yaw, turn, v }); }
    c.cam = was;
    for (const r of rows) { const f = r.v.map(q => q / full); r.hid = f.filter(q => q < .35).length / f.length; r.mean = f.reduce((a, b) => a + b, 0) / f.length; delete r.v; }
    return rows.sort((a, b) => a.hid - b.hid || b.mean - a.mean).slice(0, 6).map(r => `yaw ${r.yaw.toFixed(2)} turn ${r.turn.toFixed(2)} hidden ${(r.hid * 100).toFixed(0)}% seen ${r.mean.toFixed(2)}`);
  }
  async function look(c, ts = [0, .5, 1]) {
    stage(c);
    const said = c._plan ? null : check(c), p = c._plan;
    begin(c, p, c._gone);
    const want = ts.map(t => p.pre + Math.min(p.frames - 1, Math.round(t * p.frames)));
    for (let i = 0; i < p.at.length; i++) {
      tick(c);
      const k = want.indexOf(i);
      if (k < 0) continue;
      draw();
      await post(`${c.id}_look${k}.png`, CP.Stack.canvas.toDataURL('image/png'));
    }
    return said;
  }
  /* ---------- recording ---------- */
  function wav(buf) {
    const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, n = L.length, out = new DataView(new ArrayBuffer(44 + n * 4));
    const text = (at, s) => { for (let i = 0; i < s.length; i++) out.setUint8(at + i, s.charCodeAt(i)); };
    text(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true);
    out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); text(36, 'data'); out.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { out.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    return new Blob([out.buffer], { type: 'audio/wav' });
  }
  const dataUrl = blob => new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
  async function record(tag, clips) {
    if (CP.Audio.ready) throw new Error('Reload the page first, and don\'t click: the sound has already started.');
    const R = Drives.progress = { at: '', frame: 0, notes: [] };
    for (const c of clips) if (!c._plan) R.notes.push(check(c));
    let total = .5;
    for (const c of clips) total += c._plan.at.length / FPS;
    const off = new OfflineAudioContext(2, Math.ceil((total + .5) * 44100), 44100), real = window.AudioContext;
    off.resume = () => Promise.resolve();
    window.AudioContext = function () { return off; };
    CP.Post.state.sound = true;
    CP.Audio.unlock();
    window.AudioContext = real;
    CP.Audio.setMuted(false);
    // the game's own sounds only
    CP.Music.update = () => {};
    const jobs = [], marks = [], at = k => Math.round((k + 1) / FPS / Q) * Q;
    for (const c of clips) {
      const p = c._plan, bad = { id: c.id, frames: p.frames, cars: 0, solid: 0, folk: 0, crossing: 0 };
      p.at.forEach((_, i) => jobs.push(async k => {
        if (i === 0) { stage(c); begin(c, p, c._gone); R.at = c.id; }
        tick(c);
        const n = near(c), f = i - p.pre;
        if (f < 0) return;
        if (f === 0) marks.push({ id: c.id, start: +at(k).toFixed(5), frames: p.frames });
        bad.cars += n.cars.length; bad.solid += n.solid ? 1 : 0; bad.folk += n.folk; bad.crossing += n.crossing ? 1 : 0;
        draw();
        await post(`${c.id}_f${String(f).padStart(4, '0')}.png`, CP.Stack.canvas.toDataURL('image/png'));
        R.frame = f;
        if (f === p.frames - 1) R.notes.push(bad);
      }));
    }
    const step = k => off.suspend(at(k)).then(async () => {
      try { await jobs[k](k); } catch (err) { R.error = String(err && err.stack || err).slice(0, 400); }
      if (k + 1 < jobs.length) step(k + 1);
      OfflineAudioContext.prototype.resume.call(off);
    });
    step(0);
    const buf = await off.startRendering();
    await post(`${tag}.wav`, await dataUrl(wav(buf)));
    await post(`${tag}.json`, await dataUrl(new Blob([JSON.stringify({ marks, notes: R.notes })], { type: 'application/json' })));
    unstage();
    R.done = true;
    return R;
  }
  return { check, look, record, plan, unstage, see, aim, progress: null };
})();
