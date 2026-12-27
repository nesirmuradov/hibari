/* The ride: Biscuit, the traffic, and the camera. The camera that follows is the main one; the fixed one opens up at the end of the game. */
'use strict';
CP.World = class {
  constructor() {
    CP.world = this;
    this.clock = 0;
    this.shakeLeft = 0;
    // back where you left off, or at the start
    // a new game starts out on the road, for the opening ride in to the shed
    const s = CP.Post.state.opened ? PLAN.start : PLAN.opening.from, was = CP.Post.state.opened && CP.Post.state.where, x0 = was ? was.x : s.x * CP.U, y0 = was ? was.y : s.y * CP.U;
    this.camX = x0;
    this.camY = y0;
    this.pilot = new CP.Pilot(this);
    this.moped = new CP.Moped(this, x0, y0);
    this.moped.heading = was ? was.heading : s.heading;
    this.life = new CP.Life(this);
    this.traffic = new CP.Traffic(this);
    this.folk = new CP.Folk(this);
    this.story = new CP.Story(this);
    this.guide = new CP.Guide(this);
    this.gates = new CP.Gates(this);
    this.pages = new CP.Pages(this);
    this.photos = new CP.Photos(this);
    this.railway = new CP.Railway(this);
    this.ferry = new CP.Ferry(this);
    CP.Changes.setUp();
    const saved = CP.Unlocks.state;
    this.setCamera(saved.finished ? saved.camera : CONTENT.tuning.camera);
    CP.bus.on('key', e => this.key(e));
  }
  setCamera(k) {
    const list = CONTENT.cameras, c = list[((k % list.length) + list.length) % list.length];
    this.cameraAt = list.indexOf(c);
    this.camera = c;
    this.placeCamera(0);
  }
  // the camera goes off to look at something, and comes back with null. yaw: which way it looks, if it matters: 0 looks north
  look(x, y, yaw) {
    this.lookAt = x === null ? null : { x, y, yaw };
    // while it's looking at something else, nothing needs to get out of Biscuit's way
    CP.Stack.elsewhere = x !== null;
    this.placeCamera(0);
  }
  key(e) {
    // on the train or the ferry: Space or Enter gets you to your stop, and the map still opens
    if (this.railway.aboard) { if (e.code === 'Space' || e.code === 'Enter') this.railway.skip(); else if (e.code === 'KeyM') CP.UI.toggleMap(); return; }
    if (this.ferry.aboard) { if (e.code === 'Space' || e.code === 'Enter') this.ferry.skip(); else if (e.code === 'KeyM') CP.UI.toggleMap(); return; }
    // Space throws a plain letter to someone you're riding past; with nobody to throw to, it's the horn, as ever
    if (e.code === 'Space' && !this.story.tryToss()) this.honk();
    if (e.code === 'KeyM') CP.UI.toggleMap();
    if (e.code === 'KeyF') this.toggleFreeRide();
    if (e.code === 'KeyV') CP.Arcade.toggle();
    this.pilot.pressed(e);
  }
  // going anywhere: a reward for finishing with every collectible
  toggleFreeRide() {
    const saved = CP.Unlocks.state;
    if (!saved.freeRide) { CP.UI.note(saved.everything ? CONTENT.ui.freeOffNow : CONTENT.ui.freeLocked); return; }
    CP.Terrain.flying = !CP.Terrain.flying;
    CP.UI.note(CP.Terrain.flying ? CONTENT.ui.freeOn : CONTENT.ui.freeOff);
  }
  honk() {
    const m = this.moped;
    CP.Audio.honk();
    const told = this.traffic.honk(m.x, m.y);
    this.life.startle(m.x, m.y);
    CP.UI.honked(told);
  }
  // goes straight to a place, for looking round the map
  teleport(x, y) {
    const m = this.moped, spot = CP.Terrain.nearestOpen(x, y);
    m.x = spot.x; m.y = spot.y; m.vx = m.vy = 0;
    this.camX = m.x; this.camY = m.y;
    // Mochi comes too, if he's at your heels: left where he was, he'd sit down out of reach, at sea if that's where you came from (0.277v)
    if (this.folk && this.folk.mochi && CP.Post.state.mochi === 'follow') { this.folk.mochi.x = m.x - 10; this.folk.mochi.y = m.y; }
    this.placeCamera(0);
    CP.Stack.prepare(m.x, m.y);
  }
  // carried by a train or the ferry, or riding free over anything: not a place to be remembered at
  adrift() { return !!((this.railway && this.railway.aboard) || (this.ferry && this.ferry.aboard) || CP.Terrain.flying); }
  shake(strength) {
    this.shakeLeft = .18 + strength * .1;
  }
  placeCamera(dt) {
    const m = this.moped, S = CP.Stack, cam = S.cam, c = this.camera, k = dt ? 1 - Math.exp(-4 * dt) : 1;
    if (this.lookAt) {
      cam.x = this.lookAt.x / CP.U;
      cam.y = this.lookAt.y / CP.U;
      cam.z = CP.Land.heightAt(this.lookAt.x, this.lookAt.y);
      cam.yaw = this.lookAt.yaw ?? -Math.PI / 2 + .42;
      cam.shake = 0;
      return;
    }
    // near a great view, the camera leans towards it as you ride that way
    let leanX = 0, leanY = 0;
    const fx = Math.cos(m.heading), fy = Math.sin(m.heading);
    for (const [vx, vy, reach, full, most] of PLAN.vistas) {
      const dx = vx * CP.U - m.x, dy = vy * CP.U - m.y, d = Math.hypot(dx, dy) || 1, near = CP.clamp((reach * CP.U - d) / ((reach - full) * CP.U), 0, 1), facing = c.turns ? Math.max(0, (dx * fx + dy * fy) / d) : 1;
      leanX += dx / d * near * facing * most * CP.U;
      leanY += dy / d * near * facing * most * CP.U;
    }
    this.camX += (m.x + m.vx * c.lead + leanX - this.camX) * k;
    this.camY += (m.y + m.vy * c.lead + leanY - this.camY) * k;
    // and it rises and falls with the ground, so Biscuit stays in the same place on screen
    cam.z = (cam.z || 0) + ((m.mat[2] || 0) - (cam.z || 0)) * (dt ? 1 - Math.exp(-3 * dt) : 1);
    // riding the train or the ferry, left and right turn the camera round you, to look about, the way they'd turn you on the road, and it keeps
    // looking that way till you get off (prompt 18)
    if ((this.railway && this.railway.aboard) || (this.ferry && this.ferry.aboard)) {
      const In = CP.Input, turn = (In.isDown('ArrowRight') || In.isDown('KeyD') ? 1 : 0) - (In.isDown('ArrowLeft') || In.isDown('KeyA') ? 1 : 0);
      this.gaze = CP.clamp((this.gaze || 0) - turn * dt * 1.6, -Math.PI, Math.PI);
    } else this.gaze = 0;
    // it swings round behind Biscuit a little late and a little to one side, which is what shows the world off
    const want = (c.turns ? -Math.PI / 2 - m.heading + c.side : 0) + this.gaze, off = Math.atan2(Math.sin(want - cam.yaw), Math.cos(want - cam.yaw));
    cam.yaw += off * (dt ? 1 - Math.exp(-(c.turns ? c.swing : 3) * dt) : 1);
    if (this.shakeLeft > 0) this.shakeLeft -= dt;
    cam.shake = this.shakeLeft > 0 ? 1 : 0;
    cam.x = this.camX / CP.U;
    cam.y = this.camY / CP.U;
  }
  /* The title card's camera (prompt 80). For a new game it shows the island: it starts where you are, then goes round PLAN.tour, turning
     slowly at each place for a few seconds and fading to the next. With a game going, it turns slowly round you where you are. Nothing else
     moves, as the card is the pause. Each next place is built while the camera's at the one before (CP.Stack.ahead), and the fade waits for it,
     a few seconds at most. kind: 'tour', 'orbit', or null to put the camera back behind you */
  showcase(kind) {
    const S = CP.Stack, m = this.moped, U = CP.U;
    if (!kind) {
      const s = this.show;
      if (!s) return;
      this.show = null;
      S.ahead = null;
      if (S.canvas) S.canvas.style.filter = '';
      this.camX = m.x;
      this.camY = m.y;
      this.placeCamera(0);
      // back where you are, all at once, if the tour went anywhere
      if (s.moved) S.prepare(m.x, m.y);
      CP.Look.update(10, m.x, m.y);
      return;
    }
    const spots = [[m.x / U, m.y / U, S.cam.yaw], ...(kind === 'tour' ? PLAN.tour : [])];
    this.show = { kind, spots, at: 0, t: 0, phase: 'hold', fade: 1, moved: false };
    if (spots.length > 1) S.ahead = { x: spots[1][0] * U, y: spots[1][1] * U };
  }
  showcaseStep(dt) {
    const s = this.show;
    if (!s) return;
    const S = CP.Stack, cam = S.cam, U = CP.U, T = CONTENT.tuning.showcase;
    s.t += dt;
    cam.yaw += dt * (s.kind === 'orbit' ? T.orbitTurn : T.tourTurn);
    if (s.kind === 'orbit' || s.spots.length < 2) return;
    // ready: the next place is built, or it's waited long enough
    const a = S.ahead, ready = !a || (a.tiles && a.ti >= a.tiles.length && a.oi >= a.things.length);
    if (s.phase === 'hold' && s.t > T.stay && (ready || s.t > T.stay + T.wait)) { s.phase = 'out'; s.fade = 1; }
    if (s.phase === 'out') {
      s.fade = Math.max(0, s.fade - dt / T.fade);
      if (s.fade <= 0) {
        // dark: on to the next place, built at once if it isn't yet
        s.at = (s.at + 1) % s.spots.length;
        const [x, y, yaw] = s.spots[s.at], next = s.spots[(s.at + 1) % s.spots.length];
        cam.x = x;
        cam.y = y;
        cam.z = CP.Land.heightAt(x * U, y * U);
        cam.yaw = yaw;
        S.prepare(x * U, y * U);
        S.ahead = { x: next[0] * U, y: next[1] * U };
        CP.Look.update(10, x * U, y * U);
        s.moved = true;
        s.phase = 'in';
        s.t = 0;
      }
    } else if (s.phase === 'in') {
      s.fade = Math.min(1, s.fade + dt / T.fade);
      if (s.fade >= 1) s.phase = 'hold';
    }
    CP.Look.update(dt, cam.x * U, cam.y * U);
    if (S.canvas) S.canvas.style.filter = s.fade < 1 ? `brightness(${s.fade.toFixed(3)})` : '';
  }
  // Biscuit's tyres leave a line in the snow that stays, and a slide leaves one on the ice
  tracks() {
    const m = this.moped, S = CP.Stack;
    const under = CP.Terrain.surfaceAt(m.x, m.y);
    if (m.speed() < 8 || !(under === 'n' || (under === 'i' && m.sliding))) { this.trackX = this.trackY = null; return; }
    const tx = this.trackX ?? m.x, ty = this.trackY ?? m.y, gap = Math.hypot(m.x - tx, m.y - ty);
    if (gap > 40) { this.trackX = m.x; this.trackY = m.y; return; }
    for (let k = 1; k <= gap; k++) S.mark(tx + (m.x - tx) * k / gap, ty + (m.y - ty) * k / gap);
    if (gap >= 1 || this.trackX === null || this.trackX === undefined) { this.trackX = m.x; this.trackY = m.y; }
  }
  update(dt) {
    const m = this.moped;
    this.clock += dt;
    this.pilot.update(dt);
    if (!this.railway.aboard && !this.ferry.aboard) m.update(dt);
    this.traffic.update(dt);
    this.railway.update(dt);
    this.ferry.update(dt);
    // one bell a frame: the louder of the crossings' and the lift bridges'
    CP.Audio.crossingBell(Math.max(this.railway.bell || 0, ...this.ferry.lifts.map(l => (l.on && l.bell) || 0)), dt);
    this.life.update(dt, this.clock);
    this.folk.update(dt, this.clock);
    this.story.update(dt);
    this.photos.update();
    this.guide.update(dt);
    this.gates.update(dt);
    this.pages.update(dt, this.clock);
    CP.Sky.update(dt);
    this.placeCamera(dt);
    CP.Look.update(dt, this.lookAt ? this.lookAt.x : m.x, this.lookAt ? this.lookAt.y : m.y);
    this.tracks();
    // quiet on a train or the ferry, while a card or the map is open, and while the camera's away somewhere else. In a big moment Biscuit just
    // idles on, so the words that come up in it don't keep cutting the engine and starting it again; a card in it (a letter) still quiets it
    const own = !this.railway.aboard && !this.ferry.aboard && !this.lookAt && (this.story.moment || !CP.Input.held) && !CP.UI.panelOpen();
    // and no tyres on the road while riding free over the sea
    CP.Audio.setEngine(own ? Math.min(1, m.speed() / m.F.top) : 0, own && m.F.puffs, m.F.pitch, undefined, own && !CP.Terrain.flying);
    CP.Music.update(dt, m.x, m.y);
    CP.Audio.ambient(dt, m.x, m.y);
    CP.UI.track(this, dt);
  }
};
