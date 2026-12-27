/* The small things that keep the land alive: windmills' sails, chimney smoke, sheep, gulls, spray from the waterfall, puffs of
   exhaust. Traffic has its own file. Positions are in map pixels; the painter is told in world units. */
'use strict';
// the ferry was 1.2 till prompt 19, when it was made smaller
const HULL_SIZE = { sail: 1.8, fishing: 1.5, row: 1.6, ferry: .9 };
// a ferry is two pieces (prompt 20): the hull, posed here, and the cabin, posed at its own middle, a little way back along the boat, rocking
// with it
CP.poseFerry = (hull, top, x, y, z, yaw, pitch, roll) => {
  const s = HULL_SIZE.ferry, back = MANIFEST.models.ferryCabin * s;
  CP.Stack.pose(hull, x, y, z, yaw, pitch, roll, s);
  CP.Stack.pose(top, x + Math.cos(yaw) * back, y + Math.sin(yaw) * back, z, yaw, pitch, roll, s);
};
CP.Life = class {
  constructor(world) {
    this.world = world;
    const U = CP.U, M = CP.Props.M, Models = MANIFEST.models, make = CP.Props.make;
    const look = (id, ...args) => make(m => Models[id](m, M, ...args));
    this.sails = CP.Props.mills.map((m, k) => {
      const model = new Float32Array(16);
      CP.Stack.item({ mesh: k === 0 ? (this.sailMesh = look('sails')) : this.sailMesh, model, at: [m.x, m.y], reach: 6 });
      return { x: m.x, y: m.y, z: m.z, model, turn: k * 1.2 };
    });
    // the mill's wheel: a few pictures of it, one after another, once Mio has set it going
    this.wheelFrames = [0, 1, 2, 3].map(f => look('waterWheel', f / 4 * Math.PI / 6));
    this.wheels = CP.Props.wheels.map(w => {
      const model = new Float32Array(16);
      return { ...w, model, item: CP.Stack.item({ mesh: this.wheelFrames[0], model, hint: 1 }) };
    });
    // boats: some sail round the bay for ever, some are tied up and only rock
    const hulls = { sail: look('sailboat'), fishing: look('fishingBoat'), row: look('rowboat') };
    this.sailing = PLAN.sails.map(s => {
      const line = CP.Land.spline([...s.line, s.line[0]], 1, true), model = new Float32Array(16), item = CP.Stack.item({ mesh: hulls.sail, model, at: [0, 0], reach: 7 });
      let length = 0;
      const marks = line.map((p, k) => { if (k) length += Math.hypot(p[0] - line[k - 1][0], p[1] - line[k - 1][1]); return length; });
      return { line, marks, length, model, item, speed: s.speed / U, at: Math.random() * length };
    });
    this.tied = PLAN.moored.map((b, k) => {
      const model = new Float32Array(16);
      CP.Stack.pose(model, b.x, b.y, b.z || 0, b.yaw, 0, 0, HULL_SIZE[b.kind]);
      CP.Stack.item({ mesh: hulls[b.kind], model, at: [b.x, b.y], reach: 8 });
      return { ...b, model, z: b.z || 0, phase: k * 1.3 };
    });
    // the ferry, tied up until there's somebody to carry
    {
      const F = PLAN.ferry, line = CP.Land.spline([...F.line, F.line[0]], 1, true), model = new Float32Array(16);
      let length = 0;
      const marks = line.map((p, k) => { if (k) length += Math.hypot(p[0] - line[k - 1][0], p[1] - line[k - 1][1]); return length; });
      const topModel = new Float32Array(16);
      this.ferry = { ...F, line, marks, length, model, topModel, at: 0, speed: F.speed / U, item: CP.Stack.item({ mesh: look('ferryHull'), model, at: [F.x, F.y], reach: 12 }) };
      this.ferry.top = CP.Stack.item({ mesh: look('ferryTop'), model: topModel, at: [F.x, F.y], reach: 12, over: this.ferry.item });
    }
    // townsfolk: strolling up and down the pavements, or stopped at a stall
    const FOLK = ['rosa', 'bo', 'fen', 'tilly', 'pell', 'boyA', 'tam', 'pim', 'nell', 'girlA', 'nim', 'coco', 'gus', 'mira'];
    this.folkSets = FOLK.map(id => {
      const set = CP.Stack.copies(14);
      CP.Stack.item({ mesh: look('person', id, MANIFEST.people[id]), set, reach: 40 });
      return set;
    });
    this.folk = [];
    // someone who looks a particular way
    const looks = {}, setFor = id => {
      if (!looks[id]) {
        looks[id] = CP.Stack.copies(14);
        CP.Stack.item({ mesh: look('person', id, MANIFEST.people[id]), set: looks[id], reach: 40 });
        this.folkSets.push(looks[id]);
      }
      return looks[id];
    };
    const stroll = (road, n, side, crowd) => {
      const person = { road, n, side, crowd, dir: CP.hash(n, side) < .5 ? 1 : -1, pace: (11 + CP.hash(n, 3) * 7) / 5, set: crowd && crowd.look ? setFor(crowd.look) : this.folkSets[this.folk.length % FOLK.length], phase: this.folk.length * 1.7, x: 0, y: 0, yaw: 0, dodge: 0, hop: 0 };
      this.placeFolk(person);
      if (!CP.Terrain.blocked(person.x, person.y)) this.folk.push(person);
    };
    for (const road of CP.Land.roads.lines) {
      if (road.kind !== 'street' || road.ring) continue;
      for (let n = 5, k = 0; n < road.line.length - 5; n += 22 + Math.floor(CP.hash(n, k) * 36), k++) if (!road.wet[n]) stroll(road, n, k % 2 ? 1 : -1);
    }
    // and the people who only come out once their place has woken up
    for (const crowd of PLAN.crowds) {
      let placed = 0, k = 0;
      for (const road of CP.Land.roads.lines) {
        if (road.ring || road.kind === 'pier') continue;
        for (let n = 3; n < road.line.length - 3 && placed < crowd.count; n += 7 + Math.floor(CP.hash(n, crowd.x + crowd.count) * 12), k++) {
          const [x, y] = road.line[n], before = this.folk.length;
          if (Math.hypot(x / U - crowd.x, y / U - crowd.y) > crowd.r || road.wet[n]) continue;
          stroll(road, n, k % 2 ? 1 : -1, crowd);
          if (this.folk.length > before) placed++;
        }
      }
      for (const [x, y, yaw] of crowd.spots || []) this.folk.push({ still: true, crowd, set: crowd.look ? setFor(crowd.look) : this.folkSets[this.folk.length % FOLK.length], phase: this.folk.length * 1.7, x: x * U, y: y * U, yaw, dodge: 0, hop: 0 });
    }
    for (const s of CP.Props.stalls) if (CP.hash(s.x, s.y) < .7) this.folk.push({ still: true, set: this.folkSets[this.folk.length % FOLK.length], phase: this.folk.length * 1.7, x: s.x * U, y: s.y * U, yaw: -Math.PI / 2, dodge: 0, hop: 0 });
    // sheep
    this.sheep = [];
    for (const [fx, fy] of PLAN.flocks) for (let k = 0; k < 7; k++) {
      const x = (fx + (CP.hash(fx, k) - .5) * 14) * U, y = (fy + (CP.hash(fy, k + 9) - .5) * 10) * U;
      if (CP.Terrain.blocked(x, y) || CP.Land.onRoad(x, y)) continue;
      this.sheep.push({ x, y, homeX: x, homeY: y, tx: x, ty: y, wait: 1 + k % 4, hop: 0, hopTime: 0, hopLeft: 0, walking: false, yaw: k % 2 ? 0 : Math.PI, range: 44, phase: k * 1.7 });
    }
    this.sheepSet = CP.Stack.copies(this.sheep.length);
    this.sheepSet.count = this.sheep.length;
    CP.Stack.item({ mesh: look('sheep'), set: this.sheepSet });
    const gullUp = look('gull', .28), gullDown = look('gull', -.18);
    this.gullsUp = CP.Stack.copies(6);
    this.gullsDown = CP.Stack.copies(6);
    CP.Stack.item({ mesh: gullUp, set: this.gullsUp });
    CP.Stack.item({ mesh: gullDown, set: this.gullsDown });
    // little things that fly off and fade
    this.bits = [];
    this.bitSets = {};
    for (const [kind, paint] of Object.entries({ puff: 'smoke', dust: 'dust', grass: 'fleck', wake: 'wake', gold: 'gold' })) {
      const set = CP.Stack.copies(90);
      CP.Stack.item({ mesh: make(m => m.ball([0, 0, 0], 1, M(paint), { level: 1 })), set, casts: false });
      this.bitSets[kind] = set;
    }
    this.mistAt = 0;
    this.mistNext = 0;
  }
  // where someone on a pavement stands: out from the middle of the road, past the kerb
  placeFolk(p) {
    const line = p.road.line, n = Math.floor(p.n), a = line[n], b = line[n + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, reach = p.road.half + 8.5;
    p.x = a[0] - dy / len * reach * p.side;
    p.y = a[1] + dx / len * reach * p.side;
    p.yaw = Math.atan2(dy * p.dir, dx * p.dir);
  }
  updateFolk(dt, t) {
    const moped = this.world.moped, U = CP.U, L = CP.Land, camX = CP.Stack.cam.x * U, camY = CP.Stack.cam.y * U;
    for (const set of this.folkSets) set.count = 0;
    for (const p of this.folk) {
      // out of sight, they wait: only those near the camera walk at all
      if (Math.abs(p.x - camX) > 460 || Math.abs(p.y - camY) > 420) continue;
      if (p.crowd && (!CP.Post.did(p.crowd.after) || (p.crowd.until && CP.Post.did(p.crowd.until)))) continue;
      const rx = p.x - moped.x, ry = p.y - moped.y, near = Math.hypot(rx, ry) || 1;
      // step aside for Biscuit
      p.dodge += (Math.max(0, 22 - near) - p.dodge) * Math.min(1, dt * 8);
      p.hop = Math.max(0, p.hop - dt);
      if (p.crowd && p.crowd.cheer > near && p.hop <= 0 && Math.random() < dt * 2.4) p.hop = .3;
      if (!p.still && near > 26) {
        const next = p.n + p.dir * p.pace * dt, line = p.road.line, ahead = line[Math.floor(next + p.dir * 2)];
        const step = { road: p.road, n: Math.max(0, Math.min(line.length - 2, next + p.dir * 2)), side: p.side, dir: p.dir };
        this.placeFolk(step);
        const strayed = p.crowd && Math.hypot(step.x / U - p.crowd.x, step.y / U - p.crowd.y) > p.crowd.r;
        if (!ahead || strayed || CP.Terrain.blocked(step.x, step.y) || p.road.wet[Math.floor(next)]) p.dir = -p.dir;
        else p.n = next;
        this.placeFolk(p);
      }
      const set = p.set;
      if (set.count >= set.capacity) continue;
      const x = p.x + rx / near * p.dodge, y = p.y + ry / near * p.dodge, walking = !p.still && near > 26, bob = walking ? Math.abs(Math.sin(t * 6.5 + p.phase)) * .05 : Math.sin(t * 1.2 + p.phase) * .006, jump = p.hop > 0 ? Math.sin(p.hop / .3 * Math.PI) * .3 : 0;
      set.put(set.count++, x / U, y / U, L.heightAt(x, y) + bob + jump, p.yaw, .72, p.phase, Math.sin(p.phase * 3) * .05);
    }
    for (const set of this.folkSets) set.sync();
  }
  bit(kind, x, y, z, vx, vy, vz, life, size, drop = 0, grow = 1) {
    if (this.bits.length > 240) return;
    this.bits.push({ kind, x, y, z, vx, vy, vz, life, age: 0, size, drop, grow });
  }
  puff(x, y, speed) {
    this.bit('puff', x, y, CP.Land.heightAt(x, y) + .24, (Math.random() - .5) * 6, (Math.random() - .5) * 6, .5 + Math.random() * .3, .42 + speed * .003, .06, 0, 2.4);
  }
  fleck(x, y, kind, vx, vy) {
    const n = kind === 'wake' ? 3 : 2, z = CP.Land.heightAt(x, y) + .06;
    for (let k = 0; k < n; k++) this.bit(kind, x + (Math.random() - .5) * 6, y + (Math.random() - .5) * 4, z, -vx * .12 + (Math.random() - .5) * 14, -vy * .12 + (Math.random() - .5) * 14, 1.1 + Math.random() * .8, .35 + Math.random() * .2, .05, 5, .6);
    if (kind === 'dust') this.bit('dust', x, y, z + .1, (Math.random() - .5) * 8, (Math.random() - .5) * 8, .3, .5, .12, 0, 2.4);
  }
  // gold sparks: a drift that's charged, a boost, a letter well thrown (0.279v)
  spark(x, y, n = 4) {
    const z = CP.Land.heightAt(x, y) + .3;
    for (let k = 0; k < n; k++) this.bit('gold', x + (Math.random() - .5) * 6, y + (Math.random() - .5) * 6, z, (Math.random() - .5) * 34, (Math.random() - .5) * 26, 1.4 + Math.random() * 1.2, .42 + Math.random() * .2, .07, 4, .5);
  }
  burst(x, y) {
    const z = CP.Land.heightAt(x, y) + .2;
    for (let k = 0; k < 7; k++) this.bit('dust', x, y, z, (Math.random() - .5) * 42, (Math.random() - .5) * 30, .9 + Math.random() * 1.2, .45, .09, 4, 1.8);
  }
  hopAside(s, mx, my) {
    const a = Math.atan2(s.y - my, s.x - mx) + (Math.random() - .5) * .8;
    for (let dist = 34; dist > 10; dist -= 6) {
      const tx = s.x + Math.cos(a) * dist, ty = s.y + Math.sin(a) * dist;
      if (!CP.Terrain.blocked(tx, ty)) {
        s.hopFrom = { x: s.x, y: s.y };
        s.hopTo = { x: tx, y: ty };
        s.hopTime = s.hopLeft = .32;
        s.tx = tx; s.ty = ty;
        s.wait = 3 + Math.random() * 4;
        s.walking = false;
        s.yaw = Math.atan2(ty - s.y, tx - s.x);
        return;
      }
    }
  }
  // the horn startles sheep too
  startle(mx, my) {
    let any = false;
    for (const s of this.sheep) if (Math.hypot(s.x - mx, s.y - my) < 80) { this.hopAside(s, mx, my); any = true; }
    for (const p of this.folk) if (Math.hypot(p.x - mx, p.y - my) < 90) p.hop = .3;
    if (any) CP.Audio.baa();
  }
  update(dt, t) {
    const U = CP.U, L = CP.Land, moped = this.world.moped;
    this.updateFolk(dt, t);
    for (const s of this.sails) {
      CP.Stack.pose(s.model, s.x, s.y, s.z, Math.PI / 2, 0, 0, 1);
    }
    for (const w of this.wheels) {
      if (CP.Post.did('b1')) w.item.mesh = this.wheelFrames[Math.floor(t * 7) % this.wheelFrames.length];
      CP.Stack.pose(w.model, w.x / U, w.y / U, w.z - MANIFEST.wheelMiddle, Math.PI / 2, 0, 0, 1);
    }
    for (const b of this.sailing) {
      b.at = (b.at + b.speed * dt) % b.length;
      let k = b.line.findIndex((_, q) => b.marks[q] > b.at);
      if (k < 1) k = 1;
      const p = b.line[k - 1], q = b.line[k], f = (b.at - b.marks[k - 1]) / (b.marks[k] - b.marks[k - 1] || 1), x = CP.lerp(p[0], q[0], f), y = CP.lerp(p[1], q[1], f);
      CP.Stack.pose(b.model, x, y, Math.sin(t * 1.3 + b.at) * .05, Math.atan2(q[1] - p[1], q[0] - p[0]), Math.sin(t * .9) * .03, Math.sin(t * .7 + b.at) * .05, HULL_SIZE.sail);
      b.item.at[0] = x; b.item.at[1] = y;
    }
    {
      const b = this.ferry;
      if (!CP.Post.did(b.until)) CP.poseFerry(b.model, b.topModel, b.x, b.y, Math.sin(t * 1.1) * .03, b.yaw, Math.sin(t * .8) * .01, Math.sin(t * .6) * .02);
      else {
        b.at = (b.at + b.speed * dt) % b.length;
        let k = b.line.findIndex((_, q) => b.marks[q] > b.at);
        if (k < 1) k = 1;
        const p = b.line[k - 1], q = b.line[k], f = (b.at - b.marks[k - 1]) / (b.marks[k] - b.marks[k - 1] || 1), x = CP.lerp(p[0], q[0], f), y = CP.lerp(p[1], q[1], f);
        CP.poseFerry(b.model, b.topModel, x, y, Math.sin(t * 1.1 + b.at) * .03, Math.atan2(q[1] - p[1], q[0] - p[0]), Math.sin(t * .8) * .01, Math.sin(t * .6 + b.at) * .02);
        b.item.at[0] = b.top.at[0] = x; b.item.at[1] = b.top.at[1] = y;
      }
    }
    for (const b of this.tied) CP.Stack.pose(b.model, b.x, b.y, b.z + Math.sin(t * 1.1 + b.phase) * .03, b.yaw, Math.sin(t * .8 + b.phase) * .02, Math.sin(t * .6 + b.phase) * .03, HULL_SIZE[b.kind]);
    this.sheep.forEach((s, n) => {
      if (s.hopLeft > 0) {
        s.hopLeft -= dt;
        const k = 1 - Math.max(0, s.hopLeft) / s.hopTime;
        s.x = CP.lerp(s.hopFrom.x, s.hopTo.x, k);
        s.y = CP.lerp(s.hopFrom.y, s.hopTo.y, k);
        s.hop = Math.sin(k * Math.PI) * .4;
      } else {
        s.hop = 0;
        if (s.wait > 0) {
          s.wait -= dt;
          s.walking = false;
          if (s.wait <= 0) {
            const a = Math.random() * 6.283, d = Math.random() * s.range, tx = s.homeX + Math.cos(a) * d, ty = s.homeY + Math.sin(a) * d;
            if (!CP.Terrain.blocked(tx, ty) && !L.onRoad(tx, ty)) { s.tx = tx; s.ty = ty; s.walking = true; } else s.wait = 1;
          }
        } else {
          const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
          if (d < 1) s.wait = 1.5 + Math.random() * 4;
          else {
            s.x += dx / d * 9 * dt;
            s.y += dy / d * 9 * dt;
            const wants = Math.atan2(dy, dx);
            s.yaw += Math.atan2(Math.sin(wants - s.yaw), Math.cos(wants - s.yaw)) * Math.min(1, dt * 5);
          }
        }
      }
      const walk = s.walking ? Math.abs(Math.sin(t * 7 + s.phase)) * .03 : 0;
      this.sheepSet.put(n, s.x / U, s.y / U, L.heightAt(s.x, s.y) + s.hop + walk, s.yaw, .88, s.phase, Math.sin(s.phase * 3) * .05);
      if (s.hopLeft <= 0 && Math.hypot(s.x - moped.x, s.y - moped.y) < 7 && moped.speed() > 8) {
        moped.vx *= .65;
        moped.vy *= .65;
        this.hopAside(s, moped.x, moped.y);
        // a bump like any other, once in a while however long a sheep's stuck against you, and never blamed on you under Auto
        if (moped.bumpCooling <= 0) { moped.bump(.2); CP.Audio.baa(); }
      }
    });
    this.sheepSet.sync();
    for (const c of CP.Props.chimneys) {
      if (c.after && !CP.Post.did(c.after)) continue;
      c.timer -= dt;
      if (c.timer <= 0) {
        c.timer = 1.4 + Math.random() * 1.2;
        if (Math.abs(c.x - moped.x) < 500 && Math.abs(c.y - moped.y) < 500) this.bit('puff', c.x, c.y, c.z, 2 + Math.random() * 2, -1 + Math.random() * 2, .42, 2.2, .07, 0, 3);
      }
    }
    // spray where the water lands, at the foot of the falls and on the ledge halfway down
    this.mistAt -= dt;
    const mists = CP.Props.mists, mist = mists[this.mistNext++ % mists.length];
    if (mist && this.mistAt <= 0 && Math.abs(mist.x - moped.x) < 600 && Math.abs(mist.y - moped.y) < 600) {
      this.mistAt = .025;
      this.bit('wake', mist.x + (Math.random() - .5) * mist.wide * 2, mist.y + (Math.random() - .5) * 14, mist.z, (Math.random() - .5) * 18, (Math.random() - .5) * 10 + 8, .7 + Math.random() * 1, .5 + Math.random() * .4, .05 + Math.random() * .05, 0, 3.4);
    }
    const up = this.gullsUp, down = this.gullsDown;
    up.count = down.count = 0;
    for (let g = 0; g < 6; g++) {
      const [hx, hy] = PLAN.gulls[g], x = (hx + Math.cos(t * .12 + g * 2) * 34) * U, y = (hy + Math.sin(t * .17 + g) * 22) * U, set = Math.floor(t * 4 + g * 3) % 2 ? up : down;
      set.put(set.count++, x / U, y / U, 5.2 + Math.sin(t * .6 + g) * .6, Math.cos(t * .4 + g) * .3, .82);
    }
    up.sync();
    down.sync();
    for (const set of Object.values(this.bitSets)) set.count = 0;
    for (const b of this.bits) {
      b.age += dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.vz -= b.drop * dt;
      const k = b.age / b.life, set = this.bitSets[b.kind];
      if (k < 1 && set.count < set.capacity) set.put(set.count++, b.x / U, b.y / U, Math.max(b.z, .02), 0, b.size * CP.lerp(1, b.grow, k), 0, 0, Math.min(1, (1 - k) * 2));
    }
    this.bits = this.bits.filter(b => b.age < b.life);
    for (const set of Object.values(this.bitSets)) set.sync();
  }
};
