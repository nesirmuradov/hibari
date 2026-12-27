/* Auto: whatever you're riding drives itself, along a trail at an easy pace, keeping left, slowing for whatever's ahead, and beeping at anything
   slow. Any steering key hands it straight back. It only says where it wants to go, the same as your hands do, so it rides by all the same rules,
   and anything with four wheels still needs room to turn. On Biscuit it's Biscuit driving: forty years on these roads, and she knows the way */
'use strict';
CP.Pilot = class {
  constructor(world) {
    this.world = world;
    this.on = false;
    this.key = null;       // the trail it's on: the id of something in the bag, or 'pickup'
    this.way = { x: 0, y: 0 };
    this.aim = 0;
    this.lane = 0;
    this.held = false;
    this.slow = 0;
    this.pass = 0;
    this.crossing = false;
    this.beepAt = 0;
    this.lost = 0;
    this.tries = 0;
    this.drift = 0;
    this.back = 0;
    this.checkAt = 0;
    this.lastX = 0;
    this.lastY = 0;
  }
  // somewhere to go first, if you've got a preference. Otherwise it's whichever is nearest
  start(key = null) {
    const G = this.world.guide, W = CONTENT.ui.pilot, m = this.world.moped;
    if (!G.trails.length) { CP.UI.note(W.nowhere); return; }
    const raw = CP.Input.axis(), was = this.on;
    // a key that's down already doesn't count as taking over. A new one does
    this.held = !!(raw.x || raw.y);
    this.on = true;
    this.key = key;
    if (key) this.world.guide.follow(key);
    if (!was) {
      this.aim = m.speed() > 12 ? Math.atan2(m.vy, m.vx) : m.heading;
      this.lane = 0;
      this.slow = this.pass = this.lost = this.tries = this.drift = this.back = this.waiting = 0;
      this.lastLine = null;
      this.checkAt = CONTENT.tuning.pilot.check;
      this.lastX = m.x;
      this.lastY = m.y;
      const first = CP.Post.hintOnce('pilot');
      const biscuit = CP.Post.state.vehicle === 'biscuit';
      CP.UI.note(first ? CP.words(biscuit ? W.onBiscuit : W.on) : biscuit ? W.drivingBiscuit : W.driving, first ? 5 : 1.6);
    }
    CP.bus.emit('pilot');
  }
  stop(words) {
    if (!this.on) return;
    this.on = false;
    this.key = null;
    this.way.x = this.way.y = 0;
    CP.UI.note(words || CONTENT.ui.pilot.you, words ? 3.4 : 1.6);
    CP.bus.emit('pilot');
  }
  toggle() { if (this.on) this.stop(); else this.start(); }
  // a key pressed while riding. Steering takes over, and a number says which thing in the bag is next, whoever's driving
  pressed(e) {
    if (e.code === 'KeyG') { this.toggle(); return; }
    if (e.code.startsWith('Digit')) { const entry = CP.Post.state.bag[+e.code.slice(5) - 1]; if (entry) this.follow(entry.id); return; }
    if (!this.on) return;
    if (CP.Pilot.STEER.has(e.code)) { this.stop(); }
  }
  // that one next: its trail is the one to follow, and it's where Auto goes
  follow(key) {
    this.world.guide.follow(key);
    if (!this.on || this.key === key) return;
    this.key = key;
    CP.bus.emit('pilot');
  }
  update(dt) {
    if (!this.on) return;
    const world = this.world, input = CP.Input, m = world.moped, raw = input.axis(), T = CONTENT.tuning.pilot;
    if (raw.x || raw.y) { if (!this.held) { this.stop(); return; } } else this.held = false;
    this.way.x = this.way.y = 0;
    if (input.held || world.story.moment || world.lookAt) return;
    const trails = world.guide.trails;
    let t = trails.find(q => q.key === this.key);
    if (!t) {
      // with nowhere chosen, it takes the trail that's drawn in full: the nearest, give or take
      t = trails.find(q => q.key === world.guide.leadKey) || trails.reduce((best, q) => (!best || q.left < best.left ? q : best), null);
      // a moment's grace, because what comes next can take that long to appear
      if (!t) { this.lost += dt; if (this.lost > T.grace) this.stop(CONTENT.ui.pilot.done); return; }
      this.key = t.key;
      if (trails.length > 1 && CP.Post.hintOnce('pilotChoose')) world.story.later(5.4, () => { if (this.on) CP.UI.note(CP.words(CONTENT.ui.pilot.choose), 4.5); });
      CP.bus.emit('pilot');
    }
    this.lost = 0;
    // at a post box with nothing taken, there's nothing more it can do for you
    if (t.key === 'pickup' && !CP.Post.state.bag.length && world.folk.boxes.some(q => q.inside && q.x === t.x && q.y === t.y)) { this.stop(CONTENT.ui.pilot.here); return; }
    if (t.key === 'shed' && CP.Post.wantsFirstVehicle() && world.folk.shed.inside) { this.stop(CONTENT.ui.pilot.here); return; }
    if (t.key === 'lap' && t.left < CP.U) { this.stop(CONTENT.ui.pilot.here); return; }
    // on the platform the trail was leading to: that's as far as it goes, and the station's map takes over
    if (t.want && t.want.train && t.left < 3 * CP.U && world.railway.platformUnder(m.x, m.y)) { this.stop(CONTENT.ui.pilot.here); return; }
    const { xs, ys, nx, ny, n } = t.line, speed = m.speed(), step = CONTENT.tuning.trail.step, at = t.at, ends = t.left < T.ease, F = m.F, car = F.radius > 0;
    // keeps left, and goes out to the middle to get past something. It comes in to the middle for the very end of a trail too
    this.pass = Math.max(0, this.pass - dt);
    const lane = this.pass > 0 || ends || t.left < (t.narrow || 0) ? 0 : -T.lane;
    this.lane += (lane - this.lane) * (1 - Math.exp(-dt * 3));
    // anything that needs room to turn looks further ahead, so it starts its turns in time
    /* It never cuts a corner that has something solid in it (0.253v). It aims at a point a little way along the trail, and where the trail
       turned beside a signpost that was straight at the post: it bumped, backed off, aimed at the same point and bumped again, three times,
       and gave up. That was "can't see a way through" by the road north of the scarecrow. Now, if the straight way to where it's looking
       isn't clear, it looks half as far ahead, and half again, and keeps to the trail's own line instead of its lane */
    let reach = (T.look + speed * T.lookSpeed + (car ? F.radius * T.carLook : 0)) / step, side = this.lane, tx = 0, ty = 0;
    for (let k = 0; k < 4; k++) {
      const f = Math.min(n - 1, at + Math.max(2, reach)) | 0;
      tx = xs[f] + nx[f] * side;
      ty = ys[f] + ny[f] * side;
      if (this.clearTo(tx, ty)) break;
      reach /= 2;
      side = 0;
    }
    const want = Math.atan2(ty - m.y, tx - m.x), off = Math.atan2(Math.sin(want - this.aim), Math.cos(want - this.aim)), limit = T.turn * dt;
    this.aim += CP.clamp(off, -limit, limit);
    // easy does it into a bend, braking in good time, and until it's facing the right way
    let bend = T.pace;
    for (let k = at + 2, d = step * 2; k < n && d < T.bendReach; k += 4, d += step * 4) {
      const q = Math.atan2(-nx[k], ny[k]) - this.aim;
      bend = Math.min(bend, T.pace * (1 - T.corner * Math.min(1, Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) / 1.6)) + d * T.bendBrake);
    }
    // and it can only turn so tight, and so quickly: slow enough to get round each bend ahead at all
    if (car) for (let k = at + 2, d = step * 2; k < n && d < T.bendReach * 1.5; k += 2, d += step * 2) {
      const q = Math.abs(CP.Pilot.wrap(Math.atan2(-nx[k], ny[k]) - this.aim));
      if (q > .2) bend = Math.min(bend, Math.max(T.crawl, F.turn * (d + F.radius) / q * T.carCorner));
    }
    let pace = bend * (1 - T.facing * Math.min(1, Math.abs(off) / 1.4));
    const clear = this.ahead(t, speed);
    // held up by traffic: a beep, and everything close by moves over. What's only crossing gets longer, because a beep makes it take longer
    if (clear < pace * .55) this.slow += dt; else this.slow = Math.max(0, this.slow - dt * 2);
    if (this.slow > (this.crossing ? T.patienceCrossing : T.patience) && world.clock > this.beepAt) {
      world.honk();
      this.beepAt = world.clock + T.beepEvery;
      this.pass = CONTENT.tuning.yieldSeconds;
      this.slow = 0;
    }
    pace = Math.min(pace, clear);
    // held up for a very long time, by whatever it is: it says so and hands back, instead of sitting there switched on (the audit of 10 November, 2.4)
    this.waiting = clear < T.pace * .2 && speed < 6 ? (this.waiting || 0) + dt : 0;
    if (this.waiting > T.waitMost) { this.stop(CONTENT.ui.pilot.waited); return; }
    // not getting anywhere with nothing in the way: back off a little and try again, and if that doesn't do it, say so
    this.checkAt -= dt;
    if (this.back > 0) {
      this.back -= dt;
      this.way.x = Math.cos(this.backAim) * (car ? 1 : T.backPower);
      this.way.y = Math.sin(this.backAim) * (car ? 1 : T.backPower);
      if (this.back <= 0) { this.aim = m.heading; this.lastX = m.x; this.lastY = m.y; this.checkAt = T.check; }
      return;
    }
    if (this.checkAt <= 0) {
      // getting somewhere means getting nearer along the trail than it has been yet, not just moving: pushing at a fence, it backed off
      // and came back each time, which passed for riding, and it never gave the bars back (the audit of 10 November, 2.4)
      const moved = Math.hypot(m.x - this.lastX, m.y - this.lastY), best = this.lastLine === t.line ? this.bestLeft : Infinity;
      this.bestLeft = Math.min(best, t.left);
      this.lastLine = t.line;
      if (moved > T.moved && t.left < best - T.moved * .5) this.tries = this.drift = 0;
      // moving, but no nearer yet: it may only be turning round, when a hand-over has left it facing the wrong way. That gets a few more
      // looks before it counts as stuck. Backing off at the first look undid the turn each time, and three of those was "can't see a way
      // through", with nothing in the way at all (0.253v: leaving Mio's mill on the kick scooter)
      else if (moved > T.moved && ++this.drift < T.drift) { /* give it time */ }
      else if (clear > T.pace * .5) {
        this.drift = 0;
        this.tries++;
        if (this.tries > (car ? T.carTries : T.tries)) { this.stop(CONTENT.ui.pilot.stuck); return; }
        this.back = T.backFor * (car ? T.carBack : 1);
        // two wheels just back off a little to one side. Four back up turning the other way, so the nose swings round to where it's going:
        // the turn in three goes
        this.backAim = car ? m.heading + Math.PI + Math.sign(CP.Pilot.wrap(want - m.heading) || 1) * .6 : want + Math.PI + (this.tries % 2 ? 1 : -1) * T.backSide;
        return;
      }
      this.lastX = m.x;
      this.lastY = m.y;
      this.checkAt = T.check;
    }
    const top = m.topSpeed(CP.Terrain.surfaceAt(m.x, m.y)), power = Math.min(1, pace / top);
    // four wheels go forward round a turn at full lock instead of backing towards what's behind them
    let toward = this.aim;
    if (car) { const o = CP.Pilot.wrap(this.aim - m.heading); if (Math.abs(o) > T.carLock) toward = m.heading + Math.sign(o) * T.carLock; }
    this.way.x = Math.cos(toward) * power;
    this.way.y = Math.sin(toward) * power;
  }
  // is the straight way from here to a place clear of anything solid, for what you're riding? Looked at every few pixels of the way
  clearTo(x, y) {
    const m = this.world.moped, dx = x - m.x, dy = y - m.y, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 5));
    for (let k = 1; k <= steps; k++) if (m.blocked(m.x + dx * k / steps, m.y + dy * k / steps)) return false;
    return true;
  }
  // how fast it can go for what's on its line up ahead, and for what's about to cross it
  ahead(t, speed) {
    const T = CONTENT.tuning.pilot, step = CONTENT.tuning.trail.step, { xs, ys, nx, ny, n } = t.line, m = this.world.moped, reach = T.reach + speed * T.reachSpeed, narrow = this.pass > 0, lane = this.lane, hx = Math.cos(this.aim), hy = Math.sin(this.aim);
    let most = 1e9;
    this.crossing = false;
    // a level crossing with its barriers down, or coming down, somewhere along the trail ahead: stop short of it
    for (const x of CP.Rail.crossings) {
      if (!x.closed || Math.hypot(x.x - m.x, x.y - m.y) > 260) continue;
      // already on the rails, or past the barrier before it's shut: keep going and get off it, like the traffic does. It used to stop dead
      // where it was, and then it and the train waited for each other for ever (the audit of 10 November, 1.1)
      const hw = m.F.box[0], along = Math.abs((m.x - x.x) * Math.cos(x.roadAngle) + (m.y - x.y) * Math.sin(x.roadAngle));
      if (CP.Rail.onTrack(x, m.x, m.y, hw) || (!x.boxes && along < x.gate + hw + 4.5)) continue;
      for (let k = t.at + 1, d = step; k < n && d < 260; k += 2, d += step * 2) {
        if (Math.hypot(xs[k] - x.x, ys[k] - x.y) > x.half + 6) continue;
        most = Math.min(most, Math.max(0, d - CP.Land.rails.half - 24) * T.brake);
        break;
      }
    }
    // a lift bridge's barriers down, or coming down: stop short of the one across the way in, like the traffic does, and go on when it's up.
    // Already between the barriers, it keeps going and gets off: the span can't go up till nobody's on it, and the far barrier only shuts the
    // other lane. A barrier only counts if the trail goes through it towards the span, not away. Between the barriers with the span up (ridden
    // round a barrier), it's the span's end that's in the way. wide: as far as the corner of what you're riding reaches, past a barrier's edge.
    // short: how far back it stops, a little further for something big, so its corner doesn't touch
    const U = CP.U, corner = Math.hypot(m.F.box[0], m.F.box[1]), wide = 4.5 + corner, short = Math.max(10, 4 + corner);
    for (const lift of this.world.ferry.lifts) {
      if (!lift.on || !lift.gates.some(g => g.closed) || Math.hypot(lift.cx * U - m.x, lift.cy * U - m.y) > 600) continue;
      const c = Math.cos(lift.yaw), s = Math.sin(lift.yaw), axis = (x, y) => (x / U - lift.cx) * c + (y / U - lift.cy) * s, mine = axis(m.x, m.y);
      const between = Math.abs(mine) < lift.long + lift.back - .3 && Math.abs(-(m.x / U - lift.cx) * s + (m.y / U - lift.cy) * c) < lift.half + .8;
      for (const g of between ? lift.ends : lift.gates) {
        if (!g.closed || axis(g.x, g.y) * mine <= 0) continue;
        for (let k = t.at + 1, d = step; k < n && d < 260; k += 2, d += step * 2) {
          const px = xs[k] + nx[k] * lane, py = ys[k] + ny[k] * lane;
          if (Math.abs(axis(px, py)) >= Math.abs(mine) || !g.line.some(([gx, gy]) => Math.hypot(gx - px, gy - py) < wide)) continue;
          most = Math.min(most, Math.max(0, d - short) * T.brake);
          break;
        }
      }
    }
    for (const c of this.world.traffic.cars) {
      const rx = c.x - m.x, ry = c.y - m.y;
      if (rx * rx + ry * ry > T.watchFar * T.watchFar) continue;
      const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), wide = (c.kind === 'bus' || c.kind === 'truck' ? 9 : c.kind === 'scooter' ? 5 : 8) + (narrow ? T.roomPassing : T.room), r2 = wide * wide;
      for (let k = t.at + 1, d = step; k < n && d < reach; k += 2, d += step * 2) {
        const px = xs[k] + nx[k] * lane, py = ys[k] + ny[k] * lane;
        let hit = false;
        for (const q of [-1, 0, 1]) { const ex = c.x + cs * c.half * q - px, ey = c.y + sn * c.half * q - py; if (ex * ex + ey * ey < r2) hit = true; }
        if (!hit) continue;
        // something going the same way only needs following
        const share = cs * ny[k] - sn * nx[k], room = Math.max(0, c.speed * share) + Math.max(0, d - T.gap) * T.brake;
        if (room < most) { most = room; this.crossing = Math.abs(share) < .7 && c.speed > 8; }
        break;
      }
      if (narrow) continue;
      // where this one and Biscuit will each be in a moment. If that's too close, and they aren't just passing on the same road, it goes first
      const p = c.path, past = T.room + c.half * .7, now = hx * cs + hy * sn;
      for (let w = T.watchFrom; w <= T.watch; w += .25) {
        const by = Math.max(speed, T.pace * .5) * w, k = t.at + by / step | 0;
        if (k >= n) break;
        const i = ((c.s + c.speed * w) / p.step | 0) % p.n, ox = p.xs[i] - p.dy[i] * c.side - xs[k] - nx[k] * lane, oy = p.ys[i] + p.dx[i] * c.side - ys[k] - ny[k] * lane;
        if (ox * ox + oy * oy > past * past) continue;
        const then = p.dx[i] * ny[k] - p.dy[i] * nx[k];
        if (Math.abs(now) > .85 && Math.abs(then) > .85 && (Math.abs(oy * p.dx[i] - ox * p.dy[i]) > wide || (then > 0 && rx * hx + ry * hy < 0))) continue;
        const room = by / (w + (c.half * 2 + T.gap * 2) / Math.max(c.speed, 30));
        if (room < most) { most = room; this.crossing = true; }
        break;
      }
    }
    return most;
  }
};
// an angle, brought round to between -pi and pi
CP.Pilot.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
CP.Pilot.STEER = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD']);
