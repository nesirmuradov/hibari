/* Traffic: cars, vans, buses, trucks and tractors going round fixed routes for ever. Each keeps its distance from whatever is in
   front of it and slows for Biscuit. Honk, and everything close by moves over to the edge of the road and carries on, to give you the road. */
'use strict';
CP.Traffic = class {
  constructor(world) {
    this.world = world;
    const M = CP.Props.M, Models = MANIFEST.models, make = CP.Props.make;
    // one set of copies for each look of vehicle
    const LOOKS = { car: ['carRed', 'carBlue', 'carCream', 'carTeal', 'carGold', 'carPink', 'carLilac'], van: ['vanWhite', 'carTeal'], bus: ['busYellow', 'busOrange'], truck: ['truckGreen', 'carBlue'], tractor: ['tractorRed'], scooter: ['carRed', 'carTeal', 'carBlue', 'truckGreen', 'carGold'], forklift: ['craneYellow', 'roofOrange'] };
    this.sets = {};
    // things across the road, in map pixels: nobody can get past, so everybody turns round and goes back
    this.walls = [];
    for (const [kind, paints] of Object.entries(LOOKS)) this.sets[kind] = paints.map(p => {
      const set = CP.Stack.copies(24);
      CP.Stack.item({ mesh: make(m => Models[kind](m, M, p)), set });
      return set;
    });
    const LEN = { car: 13, van: 15, bus: 28, truck: 23, tractor: 13, scooter: 8, forklift: 12 };
    this.cars = [];
    let n = 0;
    for (const route of PLAN.routes) {
      // everybody keeps to the left, as they do in Japan. A lane is measured out from the middle of the road, and left of the way you're going is below zero
      const lane = -route.lane;
      const add = reverse => {
        const path = this.buildPath(route, reverse);
        // the way back along the same roads, for when one's shut. It's worked out now, while nothing is
        path.other = this.buildPath(route, !reverse);
        path.other.other = path;
        const count = route.kinds.length;
        route.kinds.forEach((kind, k) => {
          const look = n++ % this.sets[kind].length;
          this.cars.push({
            path, kind, look, half: LEN[kind], lane, after: route.after, cruise: route.speed * (.9 + CP.hash(n, 3) * .2), s: path.length * (k + CP.hash(n, 7) * .5) / count,
            speed: 0, side: lane, yield: 0, x: 0, y: 0, yaw: 0, stuck: 0, ignore: 0, beep: 0,
          });
        });
      };
      add(false);
      if (route.back) add(true);
    }
    for (let k = 0; k < 30; k++) this.update(1 / 30);
  }
  // a route's pieces joined into one smooth closed path, with its corners rounded
  buildPath(route, reverse) {
    const L = CP.Land, segs = L.roads.segs, via = reverse ? route.via.slice().reverse() : route.via.slice(), pts = [];
    // a shuttle goes there and back, turning round at each end. Anything else carries on round to where it started
    const stops = route.shuttle ? [...via, ...via.slice(0, -1).reverse()] : [...via, via[0]];
    const piece = (a, b) => segs[a + '|' + b] || segs[b + '|' + a].slice().reverse();
    for (let k = 0; k < stops.length - 1; k++) {
      const names = L.pathBetween(stops[k], stops[k + 1]);
      for (let q = 0; q < names.length - 1; q++) pts.push(...piece(names[q], names[q + 1]));
    }
    // even steps along the way
    const step = 4, even = [];
    let left = 0;
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < .01) continue;
      while (left < len) { const t = left / len; even.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); left += step; }
      left -= len;
    }
    // rounding: each point moves to the middle of its neighbours
    const R = 7, n = even.length, xs = new Float32Array(n), ys = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      let sx = 0, sy = 0;
      for (let q = -R; q <= R; q++) { const p = even[(k + q + n) % n]; sx += p[0]; sy += p[1]; }
      xs[k] = sx / (R * 2 + 1);
      ys[k] = sy / (R * 2 + 1);
    }
    const dx = new Float32Array(n), dy = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      const ax = xs[(k + 3) % n] - xs[(k - 3 + n) % n], ay = ys[(k + 3) % n] - ys[(k - 3 + n) % n], len = Math.hypot(ax, ay) || 1;
      dx[k] = ax / len;
      dy[k] = ay / len;
    }
    // a lane wider than a two-lane road's, out on the expressway, is only kept on the expressway: on any other road the same traffic keeps
    // to the ordinary lane. Before prompt 19 it kept 2 units out everywhere, which on a two-lane road was beside it: on the verge, the cliff
    // edge and the railway
    let lanes = null;
    if (route.lane > 12) {
      const fast = L.roads.lines.filter(r => r.kind === 'expressway').flatMap(r => r.line), U = CP.U;
      lanes = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        let near = Infinity;
        for (const [x, y] of fast) { const d = (x - xs[k]) ** 2 + (y - ys[k]) ** 2; if (d < near) near = d; }
        lanes[k] = -(Math.sqrt(near) < 1.6 * U ? route.lane : 12);
      }
    }
    return { xs, ys, dx, dy, n, step, length: n * step, lanes };
  }
  // the road's shut: this one turns round where it is, and goes back the way it came
  turnBack(c) {
    const p = c.path, i = Math.floor(c.s / p.step) % p.n;
    const o = p.other;
    let best = -1, bd = 1600;
    for (let k = 0; k < o.n; k++) {
      if (o.dx[k] * p.dx[i] + o.dy[k] * p.dy[i] > -.5) continue;
      const ax = o.xs[k] - p.xs[i], ay = o.ys[k] - p.ys[i], d = ax * ax + ay * ay;
      if (d < bd) { bd = d; best = k; }
    }
    if (best < 0) return;
    c.path = o;
    c.s = best * o.step;
    // the same spot on the road, seen from the other way
    c.side = -c.side;
    c.speed = 0;
    c.ignore = 1;
  }
  // honk: everything close by moves over to the edge for a moment, and keeps going. Up to 0.270v it slowed to a crawl as well, which looked like
  // stopping (prompt 80)
  honk(x, y) {
    let told = 0;
    for (const c of this.cars) {
      // (with the express bell from Island works the horn carries further, and they keep over for longer)
      const T = CONTENT.tuning, bell = CP.Post.hasUpgrade('upgradeExpressBell');
      if (!c.off && Math.hypot(c.x - x, c.y - y) < T.honkReach * (bell ? T.bellReach : 1)) {
        c.yield = T.yieldSeconds * (bell ? T.bellSeconds : 1);
        told++;
      }
    }
    return told;
  }
  update(dt) {
    const moped = this.world.moped, cars = this.cars, sets = this.sets, U = CP.U, L = CP.Land;
    // inWay: Biscuit's down on the road, for cars to wait behind; not on a train or the ferry, or up in the air.
    // touchable: and can be honked at and shoved as well, which a big moment isn't
    const w = this.world, inWay = !(w.railway && w.railway.aboard) && !(w.ferry && w.ferry.aboard) && !CP.Terrain.flying, touchable = inWay && !(w.story && w.story.moment);
    for (const group of Object.values(sets)) for (const set of group) set.count = 0;
    const lifts = (CP.world && CP.world.ferry && CP.world.ferry.lifts || []).filter(q => q.on && q.down + q.raise > 0);
    for (const c of cars) {
      // a road that hasn't opened yet has nobody on it
      c.off = !!c.after && !CP.Post.did(c.after);
      if (c.off) continue;
      const p = c.path, i = Math.floor(c.s / p.step) % p.n, dirX = p.dx[i], dirY = p.dy[i], mine = c.half + 8;
      c.yield = Math.max(0, c.yield - dt);
      c.ignore = Math.max(0, c.ignore - dt);
      let want = c.yield > 0 ? c.cruise * CONTENT.tuning.yieldPace : c.cruise, blockedByRider = false;
      // clearing: it has to get off a shut level crossing, or it's in the way of somebody who has to (told by whoever's behind it, a frame ago)
      let clearing = !!c.pressed;
      c.pressed = false;
      // what's ahead? Anything in the way sets how fast this one can go
      const look = 22 + c.speed * .9 + c.half;
      let queued = false, shut = false;
      for (const w of this.walls) {
        const rx = w.x - c.x, ry = w.y - c.y, f = rx * dirX + ry * dirY, side = -rx * dirY + ry * dirX;
        if (f > 0 && f < look + 30 && Math.abs(side) < 40) { want = Math.min(want, Math.max(0, (f - c.half - 20) * 1.4)); queued = true; if (f < c.half + 46) shut = true; }
      }
      // a lift bridge's barriers down, or coming down, and the span's ends while it's up: whoever's heading for the span stops short of them
      // and waits. Whoever's already past, on the way off, keeps going
      for (const lift of lifts) if ((lift.cx * U - c.x) * dirX + (lift.cy * U - c.y) * dirY > 0) for (const x of lift.gates.concat(lift.ends)) {
        if (!x.closed) continue;
        const rx = x.x - c.x, ry = x.y - c.y, f = rx * dirX + ry * dirY, side = -rx * dirY + ry * dirX;
        if (f > c.half + 10 && f < look + 70 && Math.abs(side) < 30) { want = Math.min(want, Math.max(0, (f - c.half - 22) * 1.4)); queued = true; }
      }
      // a level crossing with its barriers down, or coming down: everyone stops short of it and waits
      for (const x of CP.Rail.crossings) {
        if (!x.closed) continue;
        const rx = x.x - c.x, ry = x.y - c.y, f = rx * dirX + ry * dirY, side = -rx * dirY + ry * dirX;
        // already on it or nearly: keep going and get off it
        if (f > c.half + CP.Land.rails.half + 10 && f < look + 70 && Math.abs(side) < 30) { want = Math.min(want, Math.max(0, (f - c.half - CP.Land.rails.half - 22) * 1.4)); queued = true; }
        // any part of it over the rails
        if (Math.abs(f) < c.half + CP.Land.rails.half + 6 && Math.abs(side) < 30) clearing = true;
      }
      if (c.ignore <= 0) for (const o of cars) {
        if (o === c || o.off) continue;
        const rx = o.x - c.x, ry = o.y - c.y;
        if (Math.abs(rx) > look + 30 || Math.abs(ry) > look + 30) continue;
        const f = rx * dirX + ry * dirY, side = -rx * dirY + ry * dirX;
        if (f > 0 && f < look + o.half && Math.abs(side) < 9) {
          const room = Math.max(0, (f - c.half - o.half - 5) * 1.4);
          if (room < want) { want = room; if (o.queued) queued = true; if (clearing) o.pressed = true; }
        }
      }
      c.queued = queued;
      const rx = moped.x - c.x, ry = moped.y - c.y, f = rx * dirX + ry * dirY, side = -rx * dirY + ry * dirX;
      // a bigger vehicle than Biscuit needs more room
      const wideX = moped.F ? moped.F.box[0] - 3 : 0, wideY = moped.F ? moped.F.box[1] - 2.2 : 0;
      /* Honked at, with you right in its way: it squeezes past you slowly, as it always did, which is what keeps a busy junction from locking up
         with Auto in the middle of it. Anything else that's been honked at keeps going at its own pace (prompt 80; the first try at it held these
         ones up behind you, and the Auto robot sat in a jam in Old Town for an hour of game time) */
      if (inWay && f > 0 && f < look + 8 + wideX && Math.abs(side) < 11 + wideY && c.yield > 0) want = Math.min(want, c.cruise * .22);
      else if (inWay && f > 0 && f < look + 8 + wideX && Math.abs(side) < 11 + wideY) {
        want = Math.min(want, Math.max(0, (f - c.half - 9 - wideX) * 1.4));
        blockedByRider = true;
        /* Held up by you, with a shut level crossing to get off, or with somebody behind who has: nobody sits on the rails with a train
           coming, so it pulls over and squeezes past you, the way it does when you honk. Stop at a barrier on the wrong side of the road and
           the oncoming queue used to wait for you, on the rails. The train waited for them, the barrier stayed down, and you waited for the
           barrier (0.250v: the robot's parcel van, at the crossing in Old Town) */
        if (clearing && c.speed < 8) c.yield = CONTENT.tuning.yieldSeconds;
      }
      // pull over while yielding: towards the edge of the road
      const lane = p.lanes ? p.lanes[i] : c.lane, wantSide = c.yield > 0 ? lane - 6 : lane;
      c.side += (wantSide - c.side) * (1 - Math.exp(-dt * 4));
      const rate = want < c.speed ? 5 : 1.4;
      c.speed += (want - c.speed) * (1 - Math.exp(-dt * rate));
      if (c.speed < 4 && !blockedByRider && c.yield <= 0 && !c.queued) {
        // stuck at a crossing with somebody else: after a moment, one of them just goes
        c.stuck += dt;
        if (c.stuck > 2.4) { c.ignore = 1.6; c.stuck = 0; }
      } else c.stuck = 0;
      // a driver stuck behind you for a while says so; not in a big moment, when it just waits
      if (blockedByRider && touchable && c.speed < 8) {
        c.beep += dt;
        if (c.beep > 2.2) { c.beep = 0; if (Math.hypot(rx, ry) < 240) CP.Audio.carHorn(); }
      } else c.beep = 0;
      if (shut && c.speed < 36) this.turnBack(c);
      const q = c.path;
      c.s = (c.s + c.speed * dt) % q.length;
      const j = Math.floor(c.s / q.step) % q.n, k = (j + 1) % q.n, t = c.s / q.step - Math.floor(c.s / q.step), mx = CP.lerp(q.xs[j], q.xs[k], t), my = CP.lerp(q.ys[j], q.ys[k], t);
      c.x = mx - q.dy[j] * c.side;
      c.y = my + q.dx[j] * c.side;
      const wantYaw = Math.atan2(q.dy[j], q.dx[j]);
      c.yaw = c.yaw === 0 && !c.seen ? wantYaw : c.yaw + Math.atan2(Math.sin(wantYaw - c.yaw), Math.cos(wantYaw - c.yaw)) * Math.min(1, dt * 7);
      c.seen = true;
      const set = sets[c.kind][c.look];
      if (set.count < set.capacity) set.put(set.count++, c.x / U, c.y / U, L.heightAt(c.x, c.y), c.yaw);
      // touching Biscuit: a soft shove, nobody's hurt. Not while you're on a train or the ferry, up in the air, or in a big moment
      if (moped.hitTime === undefined) moped.hitTime = 0;
      const ax = moped.x - c.x, ay = moped.y - c.y, along = ax * Math.cos(c.yaw) + ay * Math.sin(c.yaw), across = -ax * Math.sin(c.yaw) + ay * Math.cos(c.yaw), halfW = c.kind === 'bus' || c.kind === 'truck' ? 9 : c.kind === 'scooter' ? 5 : 8;
      if (touchable && Math.abs(along) < c.half + 2 + wideX && Math.abs(across) < halfW + wideY) {
        const push = (halfW + wideY - Math.abs(across)) * Math.sign(across || 1), px = -Math.sin(c.yaw), py = Math.cos(c.yaw);
        if (!moped.blocked(moped.x + px * push, moped.y + py * push)) { moped.x += px * push; moped.y += py * push; }
        moped.vx += Math.cos(c.yaw) * c.speed * dt * 4;
        moped.vy += Math.sin(c.yaw) * c.speed * dt * 4;
        if (moped.bumpCooling <= 0 && moped.speed() + c.speed > 30 && !this.world.pilot.on) moped.bump(.3);
      }
    }
    for (const group of Object.values(sets)) for (const set of group) set.sync();
  }
};
