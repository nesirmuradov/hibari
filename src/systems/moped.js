/* Whatever you're riding: Biscuit, or anything else from Genzo's shed. Quick to get going, a soft drift on turns, a gentle bounce off anything solid.
   Anything on two wheels with no turning circle rides the way Biscuit always has. Anything that needs room to turn steers like a car. How each one
   rides is in content.js (garage.classes and garage.vehicles), and how each one is built is in assets/vehicles.js. Positions are in map pixels.
   The model tilts into turns and bobs with the road, and on two wheels the rider leans from the hip too. */
'use strict';
/* The arcade feel (prompt 44): a test of a snappier, bouncier ride, beside the usual one. V switches it, and ?arcade=1 or ?arcade=0 in the
   address. Off unless chosen. It changes how things pick up, stop, turn and look, never their top speeds, so the Swift stamp is the same.
   The numbers are in content.js, garage.arcade */
CP.Arcade = {
  get on() { return !!CP.Unlocks.state.arcade; },
  toggle() { CP.Unlocks.setArcade(!this.on); CP.UI.note(this.on ? CONTENT.ui.arcadeOn : CONTENT.ui.arcadeOff, 4); },
  // a vehicle's feel, the arcade way
  feel(F) {
    const A = CONTENT.garage.arcade;
    return Object.assign({}, F, { pick: F.pick * A.pick, brake: A.brake, coast: F.coast * A.coast, turn: F.turn * A.turn, snap: F.snap * A.snap, hold: F.hold * A.hold, radius: F.radius * A.radius, lean: F.lean * A.lean, pivot: F.radius ? F.pivot : Math.max(F.pivot, A.pivot) });
  },
};
try { const q = new URLSearchParams(location.search).get('arcade'); if (q !== null) CP.Unlocks.setArcade(q !== '0'); } catch { /* the usual ride */ }
CP.Moped = class {
  constructor(world, x, y) {
    this.world = world;
    this.x = x; this.y = y; this.vx = 0; this.vy = 0;
    this.heading = 0;
    this.lean = 0;
    this.bumpCooling = 0;
    this.puffTimer = 0;
    const M = CP.Props.M, Models = MANIFEST.models;
    this.mat = new Float32Array(16);
    // hero: the one thing that nothing may hide, and that always has a little light on it after dark
    this.looks = new Map();
    this.bike = CP.Stack.item({ mesh: null, model: this.mat, hero: true });
    this.steer = 0;
    this.spin = 0;
    this.spinSide = 1;
    this.sliding = false;
    this.skidAt = 0;
    // how far the rider leans, in steps either way, and which picture of their legs is showing
    this.leanStep = 0;
    this.frame = 0;
    this.phase = 0;
    this.wobbleAt = 0;
    // the arcade feel: alt, how high the wheels are (in units), vz, how fast that's changing, and ground, the ground's height followed smoothly.
    // sq, how squashed it is (1 is not at all), and tip, how far it's rocked forward. drifting, which way (driftSide), for how long, and the
    // angle the back has stepped out by; boost, seconds of the boost left from a drift
    this.alt = null; this.vz = 0; this.ground = null; this.sq = 1; this.sqv = 0; this.tip = 0; this.tipv = 0; this.lastAlong = 0;
    this.drifting = false; this.driftSide = 0; this.driftFor = 0; this.driftAng = 0; this.boost = 0; this.dustAt = 0; this.turning = 0; this.lastDir = null;
    // the wind-up before setting off (prompt 47): seconds of it left, whether it was being pushed last frame, the change in speed felt so far,
    // and which way the rider's looking, in steps
    this.windup = 0; this.wasPushing = false; this.accS = 0; this.lookStep = 0; this.wasFast = false;
    // anything too big for a box rides strapped on top, where you can see it
    this.loadMat = new Float32Array(16);
    // what each parcel looks like tied on top, if it's too big for any box: sacks, unless it says otherwise
    this.loads = { sacks: CP.Props.make(m => Models.sacks(m, M, 0, 0, 0)) };
    for (const p of Object.values(CONTENT.parcels)) if (p.load && !this.loads[p.load]) this.loads[p.load] = CP.Props.make(m => Models[p.load](m, M, 0, 0, 0));
    this.load = CP.Stack.item({ mesh: this.loads.sacks, model: this.loadMat, hint: 1, hidden: true, casts: false });
    this.ride();
    CP.bus.on('post', () => this.repaint());
  }
  // gets on whatever the post says you're riding
  ride() {
    const P = CP.Post;
    this.v = P.vehicle();
    this.F = P.feel();
    this.A = CP.Arcade.feel(this.F);
    // how this one drifts: the arcade feel's numbers, with its own on top (0.279v), and how high it hops
    this.D = Object.assign({}, CONTENT.garage.arcade.drift, this.F.drift);
    this.hops = this.F.hopScale || 1;
    this.build = MANIFEST.vehicles[this.v.id];
    this.leans = this.v.kind === 'moped' || this.v.kind === 'bicycle';
    this.frame = 0;
    this.leanStep = 0;
    this.repaint();
  }
  // the vehicle as it looks just now: its paint, your helmet, the rider's lean and legs, what's aboard where you can see it, and a passenger.
  // Each one is made the first time it's needed, and only the most recent few are kept
  repaint() {
    const P = CP.Post, G = CONTENT.garage, state = P.state;
    if (!this.v || this.v.id !== state.vehicle) { if (this.v) { this.ride(); return; } }
    const vid = this.v.id, b = G.mopeds.find(q => q.id === state.moped) || G.mopeds[0], h = G.helmets.find(q => q.id === state.helmet) || G.helmets[0];
    const cargo = [], places = this.build.places;
    // who's riding with you: Hinata, or whoever a favour is giving a lift to (0.282v), in their own colours
    let passenger = false;
    for (const e of state.bag) {
      const def = P.parcelOf(e.id);
      if (def.passenger) passenger = P.job(e.id).rider || true;
      if (!e.at || e.at === 'top' || !places[e.at.place] || places[e.at.place].hidden) continue;
      const s = P.shapeOf(e.id) || [1, 1];
      cargo.push({ place: e.at.place, col: e.at.col, row: e.at.row, w: e.at.turn ? s[1] : s[0], h: e.at.turn ? s[0] : s[1], kind: def.icon === 'letter' ? 'letter' : def.icon === 'sack' ? 'sack' : def.meter || 'plain' });
    }
    // before Genzo's handed over the helmet, a straw hat
    const bare = !state.opened && !(this.world.story && this.world.story.helmetOn);
    const key = [vid, vid === 'biscuit' ? b.id : '', h.id, bare ? 'bare' : '', this.frame, this.leanStep, this.lookStep, passenger === true ? 1 : passenger || 0, cargo.map(q => `${q.place}.${q.col}.${q.row}.${q.w}${q.h}${q.kind}`).join(',')].join('|');
    let mesh = this.looks.get(key);
    if (!mesh) {
      const M = CP.Props.M, swap = { bike: ['bike' + b.id, b.body], bikeDark: ['bikeDark' + b.id, b.dark], helmet: ['helmet' + h.id, h.shell], helmetDark: ['helmetDark' + h.id, h.stripe] };
      // the passenger's model is Hinata's; anyone else riding gets their own coat, legs, skin and hair in her place
      const rider = typeof passenger === 'string' && MANIFEST.people[passenger];
      if (rider) Object.assign(swap, { hinataCoat: [passenger + 'RideCoat', rider.coat], hinataLegs: [passenger + 'RideLegs', rider.legs], hinataSkin: [passenger + 'RideSkin', rider.skin], hinataHat: [passenger + 'RideHat', rider.hatColor || rider.hair || [60, 48, 44]] });
      const paint = (name, rgb) => (swap[name] ? M(swap[name][0], swap[name][1]) : M(name, rgb));
      mesh = CP.Props.make(m => MANIFEST.vehicleLook(m, paint, vid, { frame: this.frame, lean: -this.leanStep * CONTENT.tuning.riderLean, look: this.lookStep * CONTENT.garage.arcade.look.head, cargo, passenger, bare }));
      this.looks.set(key, mesh);
      // the oldest goes, and its pictures with it (the review of 8 December: they stayed on the graphics card's books)
      if (this.looks.size > 40) { const old = this.looks.keys().next().value; CP.Stack.forgetMesh(this.looks.get(old)); this.looks.delete(old); }
    } else {
      // most recently used goes to the back of the queue
      this.looks.delete(key);
      this.looks.set(key, mesh);
    }
    this.bike.mesh = mesh;
    CP.Minimap.paintRider(b.body, b.dark, h.shell);
  }
  speed() { return Math.hypot(this.vx, this.vy); }
  // how it rides just now: its own feel, or the arcade one
  feel() { return CP.Arcade.on ? this.A : this.F; }
  // top speed on this kind of ground: r road, g grass, s sand, n snow, i ice
  topSpeed(type) {
    if (CP.Terrain.flying) return 300;
    return this.F.top * (type === 'r' ? 1 : this.F.on[type] || 1) * CP.Post.topFactor() * (this.boost > 0 ? this.D.boost : 1);
  }
  blocked(x, y) { return CP.Terrain.blockedBox(x, y, this.F.box[0], this.F.box[1]); }
  // clipping the edge of something small: if a little step to one side clears it, take that step instead of stopping.
  // (ax, ay) is the sideways direction. Long walls are too wide to clear, so they still stop you.
  slip(x, y, ax, ay, dt) {
    const drift = ax ? this.vx : this.vy, first = drift >= 0 ? 1 : -1;
    for (const off of [2, 4, 6, 8]) for (const side of [first, -first]) {
      if (this.blocked(x + ax * side * off, y + ay * side * off) || this.blocked(this.x + ax * side * off, this.y + ay * side * off)) continue;
      const step = Math.min(off, 80 * dt);
      this.x += ax * side * step;
      this.y += ay * side * step;
      return true;
    }
    return false;
  }
  // the nearest named point on a road you can ride to from the post office now: not one past a road block, not one past the fallen cedar
  // before the crew clear it, and not the old pier that's gone. The same roads a route keeps to, one way where they're one way
  rescueSpot() {
    const L = CP.Land, R = L.roads, U = CP.U, next = {}, cedar = !CP.Post.state.roads ? 'dbw|dbe' : null;
    for (const key of Object.keys(R.segs)) {
      if (R.closed.has(key) || key === cedar) continue;
      const [a, b] = key.split('|');
      (next[a] = next[a] || []).push(b);
      if (!R.oneWay.has(key)) (next[b] = next[b] || []).push(a);
    }
    const reach = new Set(['R1n']), todo = ['R1n'];
    while (todo.length) for (const n of next[todo.pop()] || []) if (!reach.has(n)) { reach.add(n); todo.push(n); }
    let best = null, far = Infinity;
    for (const name of reach) {
      const [x, y] = R.node[name], d = Math.hypot(x * U - this.x, y * U - this.y);
      if (d < far && L.onRoad(x * U, y * U)) { far = d; best = { x: x * U, y: y * U }; }
    }
    return best;
  }
  // with nothing to ride into, the nearest place a vehicle this size fits
  nearestOpen(x, y) {
    for (let r = 0; r < 80; r++) for (let k = 0; k < 16; k++) {
      const a = k / 16 * 6.283, px = x + Math.cos(a) * r * 4, py = y + Math.sin(a) * r * 4;
      if (!this.blocked(px, py)) return { x: px, y: py };
    }
    return { x, y };
  }
  // where the rider wants to go, as a direction on the map. With the camera that follows, the keys steer: left and right
  // turn, up goes, down brakes. Otherwise, and always on a touch stick, you push the way you want to go on screen.
  // keys: set when the keys are steering, as { steer, power }, for anything that steers like a car
  wish(dt) {
    this.keys = null;
    // a big moment: everything waits, even while the camera's off looking at something. Unless the scene has Pip ride somewhere
    if (this.world.story.moment) { this.steering = false; return this.world.story.drive || { x: 0, y: 0 }; }
    if (CP.Input.world && !CP.Input.held) { this.steering = false; return CP.Input.world; }
    const pilot = this.world.pilot;
    // Auto: two wheels go the way it says, and the bars sit straight. Anything that steers like a car keeps its steering, which turns it
    if (pilot.on) { this.steering = false; if (!this.F.radius) this.steer = 0; return pilot.way; }
    const raw = CP.Input.axis(), cam = this.world.camera, yaw = CP.Stack.cam.yaw, F = this.feel();
    if (cam.turns && !this.pushed()) {
      const power = raw.y < 0 ? -raw.y : raw.y > 0 ? -.34 * raw.y : 0;
      if (F.radius) { this.steering = true; this.keys = { steer: raw.x, power }; return { x: 0, y: 0 }; }
      const want = CP.clamp(raw.x + F.pull * Math.min(1, this.speed() / 60), -1, 1);
      this.steer += (want - this.steer) * (1 - Math.exp(-dt * F.snap));
      const moving = Math.min(1, this.speed() / 36), fast = this.along() < 0 ? -1 : 1;
      // coasting, with nothing pushing it round, it turns only as fast as it's rolling, and the way it's rolling turns with it (less so on ice),
      // like a bike leaned into a bend. It used to spin on the spot and slide on the way it was going, like a puck
      // (nearly still, it can turn on the spot again, like a trike or the rickshaw, 0.279v: only a bike that's really rolling is held to its roll)
      const turn = this.steer * dt * F.turn * (raw.y || this.speed() < 10 ? Math.max(F.pivot, moving) : moving) * fast * (this.drifting ? this.D.turn : 1);
      this.heading += turn;
      if (!raw.y) {
        // on ice the way it's rolling hardly follows, unless this vehicle has grip there (iceGrip)
        const a = turn * (CP.Terrain.surfaceAt(this.x, this.y) === 'i' ? Math.min(1, CONTENT.tuning.ice.coast * (F.iceGrip || 1)) : 1), c = Math.cos(a), s = Math.sin(a), vx = this.vx;
        this.vx = vx * c - this.vy * s;
        this.vy = vx * s + this.vy * c;
      }
      if (!raw.y && !raw.x) return { x: 0, y: 0 };
      this.steering = true;
      return { x: Math.cos(this.heading) * power, y: Math.sin(this.heading) * power };
    }
    this.steering = false;
    // with the camera that follows, straight up on the stick means straight on, so allow for the camera sitting to one side
    const turned = cam.turns ? yaw - cam.side : yaw, c = Math.cos(-turned), s = Math.sin(-turned);
    return { x: raw.x * c - raw.y * s, y: raw.x * s + raw.y * c };
  }
  along() { return this.vx * Math.cos(this.heading) + this.vy * Math.sin(this.heading); }
  // is something pushing it the way it wants to go, instead of the keys steering?
  pushed() { return CP.Input.joy.x || CP.Input.joy.y || CP.Input.force || CP.Input.world || this.world.pilot.on || !!(this.world.story && this.world.story.drive); }
  update(dt) {
    const T = CP.Terrain, F = this.feel(), type = T.surfaceAt(this.x, this.y), input = this.wish(dt), top = this.topSpeed(type), slide = this.drifting ? this.D.grip : 1;
    const onIce = type === 'i', I = CONTENT.tuning.ice, iceGrip = F.iceGrip || 1, ice = k => (onIce ? Math.min(1, I[k] * iceGrip) : 1);
    let pushing, along;
    if (!F.radius) {
      // two wheels, the way Biscuit has always ridden: quick to speed up, a little slower to change direction, which is the drift
      const way = F.pull && (input.x || input.y) && !this.steering ? (() => { const a = F.pull * .6 * Math.min(1, this.speed() / 60), c = Math.cos(a), s = Math.sin(a); return { x: input.x * c - input.y * s, y: input.x * s + input.y * c }; })() : input;
      const wantX = way.x * top, wantY = way.y * top;
      pushing = way.x || way.y;
      const wind = this.wind(pushing, top);
      along = this.vx * way.x + this.vy * way.y;
      // on ice there's next to nothing to hold on to, least of all when you brake
      const grip = (!pushing ? F.coast : (along < top * .4 ? 9 : 5) * F.pick * CP.Post.pickUpFactor() * (along < 0 ? F.brake || 1 : slide * wind)), k = 1 - Math.exp(-grip * (!pushing ? ice('coast') : along < 0 ? ice('brake') : ice('go')) * dt);
      this.vx += (wantX - this.vx) * k;
      this.vy += (wantY - this.vy) * k;
    } else {
      // anything that needs room to turn: it goes where it's pointing, and the steering turns it, more slowly the slower it's going
      let steer = 0, power = 0;
      if (this.keys) { steer = this.keys.steer; power = this.keys.power; } else {
        const mag = Math.min(1, Math.hypot(input.x, input.y));
        if (mag > .05) {
          const off = Math.atan2(Math.sin(Math.atan2(input.y, input.x) - this.heading), Math.cos(Math.atan2(input.y, input.x) - this.heading));
          // pushed the way it's facing, or near enough, it goes, and turns. Pushed backwards, it backs up
          if (Math.abs(off) > 2.4 && this.speed() < 40) { power = -.34 * mag; steer = CP.clamp(-Math.atan2(Math.sin(off + Math.PI), Math.cos(off + Math.PI)) * 2.2, -1, 1); } else { power = mag * (Math.abs(off) > 1.2 ? .45 : 1); steer = CP.clamp(off * 2.2, -1, 1); }
        }
      }
      const want = CP.clamp(steer + F.pull * Math.min(1, this.speed() / 60), -1, 1);
      this.steer += (want - this.steer) * (1 - Math.exp(-dt * F.snap));
      const fx = Math.cos(this.heading), fy = Math.sin(this.heading);
      along = this.vx * fx + this.vy * fy;
      let side = -this.vx * fy + this.vy * fx;
      const speed = Math.hypot(along, side), backwards = along < -.5 ? -1 : 1;
      // its turning circle sets how fast it can turn at this speed, but never below its pivot, so a trike or the rickshaw can still turn when hardly moving
      const rate = Math.max(F.turn * F.pivot, Math.min(F.turn * Math.min(1, speed / 36), speed / F.radius)) * (this.drifting ? this.D.turn : 1);
      this.heading += this.steer * dt * rate * backwards;
      pushing = power !== 0;
      const wind = this.wind(pushing, top);
      const braking = power * along < 0, grip = !pushing ? F.coast : braking ? 9 * (F.brake || 1) : (along * power < top * .4 ? 9 : 5) * F.pick * CP.Post.pickUpFactor() * wind;
      const k = 1 - Math.exp(-grip * (!pushing ? ice('coast') : braking ? ice('brake') : ice('go')) * dt);
      along += (power * top - along) * k;
      side *= Math.exp(-F.hold * slide * ice('coast') * dt);
      const nx = Math.cos(this.heading), ny = Math.sin(this.heading);
      this.vx = along * nx - side * ny;
      this.vy = along * ny + side * nx;
      along = along * power < 0 ? -1 : 1;
    }
    // move one axis at a time, so walls can be slid along
    let hit = 0;
    if (this.blocked(this.x, this.y)) {
      let open = this.nearestOpen(this.x, this.y);
      // nowhere near: out at sea, with Free Ride just switched off. Back to the nearest point on the roads, and somewhere there it fits
      if (this.blocked(open.x, open.y)) {
        const best = this.rescueSpot();
        if (best) { this.world.teleport(best.x, best.y); open = this.nearestOpen(this.x, this.y); }
      }
      this.x = open.x; this.y = open.y;
    }
    // in steps of five pixels at most (0.279v), so that something quick in a long frame, a boost at 350 a second say, can't pass clean
    // through a fence or a barrier. At the usual pace and sixty frames a second that's one step, as it always was
    const steps = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vy) * dt / 5)), h = dt / steps;
    for (let s = 0; s < steps; s++) {
      const nx = this.x + this.vx * h;
      if (!this.blocked(nx, this.y)) this.x = nx;
      else if (!this.slip(nx, this.y, 0, 1, h)) { hit = Math.max(hit, Math.abs(this.vx)); this.vx *= -.3; }
      const ny = this.y + this.vy * h;
      if (!this.blocked(this.x, ny)) this.y = ny;
      else if (!this.slip(this.x, ny, 1, 0, h)) { hit = Math.max(hit, Math.abs(this.vy)); this.vy *= -.3; }
    }
    this.bumpCooling = Math.max(0, this.bumpCooling - dt);
    if (hit > 14 && this.bumpCooling <= 0) this.bump(hit / top);
    // face where we are going, leaning into the turn
    const speed = this.speed();
    let lean = 0;
    if (F.radius || this.steering || (this.world.camera.turns && !this.pushed())) lean = this.steer * Math.min(1, speed / 40);
    else if (speed > 3) {
      const target = Math.atan2(this.vy, this.vx), diff = Math.atan2(Math.sin(target - this.heading), Math.cos(target - this.heading));
      this.heading += diff * Math.min(1, dt * 10);
      lean = CP.clamp(diff * 1.1, -1, 1) * Math.min(1, speed / 26);
    }
    this.lean += (lean - this.lean) * (1 - Math.exp(-dt * 9));
    // brake on the ice, or let go, and it keeps on going, with its tail swinging out
    const sliding = onIce && speed > 26 && (!pushing || along < 0) && iceGrip < 1.5;
    if (sliding && !this.sliding) this.spinSide = this.steer ? Math.sign(this.steer) : Math.random() < .5 ? -1 : 1;
    this.sliding = sliding;
    this.spin += ((sliding ? this.spinSide * Math.min(.6, speed / top * .85) : 0) - this.spin) * (1 - Math.exp(-dt * 4));
    this.arcade(dt, speed, top, pushing, onIce, type);
    if (onIce && !CP.Input.held && CP.Post.hintOnce('ice')) CP.UI.hint(CONTENT.ui.hints.ice, 4);
    this.pose(dt, speed);
    this.place(dt, speed, type);
  }
  // back to the usual: on the ground, not squashed, not drifting
  calm() {
    this.alt = null; this.ground = null; this.vz = 0; this.sq = 1; this.sqv = 0; this.tip = 0; this.tipv = 0;
    this.drifting = false; this.driftCharged = false; this.driftFor = 0; this.driftAng = 0; this.boost = 0; this.lastDir = null; this.windup = 0; this.accS = 0;
    if (this.lookStep) { this.lookStep = 0; this.repaint(); }
  }
  // the wind-up: setting off from nearly still, it crouches a moment first and hardly picks up, then lurches away. Gives the share of its
  // usual pick-up for now
  wind(pushing, top) {
    const was = this.wasPushing;
    this.wasPushing = !!pushing;
    // (not for a test drive either: the play robot rides as it always has, 0.279v)
    if (!CP.Arcade.on || CP.Terrain.flying || CP.Input.world) { this.windup = 0; return 1; }
    const W = CONTENT.garage.arcade.windup;
    if (pushing && !was && this.speed() < top * W.below && !this.world.story.moment) { this.windup = W.time; this.tipv += W.lean * 10; }
    return this.windup > 0 ? W.hold : 1;
  }
  // the arcade feel's drift, and the springs that squash it and rock it
  arcade(dt, speed, top, pushing, onIce, type) {
    if (!CP.Arcade.on || CP.Terrain.flying || !dt) { if (this.alt !== null || this.drifting || this.sq !== 1) this.calm(); return; }
    const A = CONTENT.garage.arcade, D = this.D, S = A.squash, P = A.tip, life = this.world.life;
    // how hard it's turning: the steering, with the keys, or else how fast the way it's going is swinging round
    const dir = Math.atan2(this.vy, this.vx);
    let turning = this.steer;
    if (!(this.steering && this.keys) && !(this.steering && !this.F.radius)) {
      const swing = this.lastDir === null || speed < 8 ? 0 : Math.atan2(Math.sin(dir - this.lastDir), Math.cos(dir - this.lastDir)) / dt;
      turning = CP.clamp(swing / (this.feel().turn || 3), -1, 1);
    }
    this.lastDir = speed < 8 ? null : dir;
    this.turning += (turning - this.turning) * (1 - Math.exp(-dt * 12));
    const along = this.along(), you = !this.world.pilot.on && !this.world.story.moment && this.v.kind !== 'walk' && !CP.Input.world;
    const can = you && !onIce && pushing && along > speed * .5 && speed > D.speed * top;
    if (!this.drifting && can && Math.abs(this.turning) > D.from) {
      this.drifting = true; this.driftCharged = false; this.driftFor = 0; this.driftSide = Math.sign(this.turning);
      if (this.alt !== null && this.alt - this.ground < .05) { this.vz = A.hop.drift * this.hops; this.sq = 1.08; }
    } else if (this.drifting && (!can || Math.abs(this.turning) < .3 || Math.sign(this.turning) !== this.driftSide)) {
      if (this.driftFor > D.charge) {
        // let go of a charged drift: it kicks back, pops up, and goes, with smoke and gold behind it and a breath of air
        this.boost = D.boostFor;
        this.tipv -= 2.4; this.sqv += 2;
        const bx = this.x - Math.cos(this.heading) * 10, by = this.y - Math.sin(this.heading) * 10;
        for (let k = 0; k < 5; k++) life.puff(bx, by, speed);
        life.spark(bx, by, 4);
        CP.Audio.boost();
      }
      this.drifting = false; this.driftCharged = false;
    }
    if (this.drifting) {
      this.driftFor += dt;
      // held long enough to pay: gold off the back wheel and two bright ticks say so (0.279v)
      if (!this.driftCharged && this.driftFor >= D.charge) {
        this.driftCharged = true;
        life.spark(this.x - Math.cos(this.heading) * 8, this.y - Math.sin(this.heading) * 8, 4);
        CP.Audio.driftReady();
      }
      this.dustAt -= dt;
      if (this.dustAt <= 0) {
        this.dustAt = .05;
        const back = this.F.radius > 20 ? 14 : 8, bx = this.x - Math.cos(this.heading) * back, by = this.y - Math.sin(this.heading) * back;
        life.fleck(bx, by, type === 'g' ? 'grass' : type === 'n' ? 'wake' : 'dust', this.vx * .3, this.vy * .3);
        if (this.driftFor % .2 < dt) CP.Audio.skid();
      }
    }
    // a little gold trailing while the boost lasts
    if (this.boost > 0) { this.boostAt = (this.boostAt || 0) - dt; if (this.boostAt <= 0) { this.boostAt = .07; life.spark(this.x - Math.cos(this.heading) * 9, this.y - Math.sin(this.heading) * 9, 1); } }
    this.boost = Math.max(0, this.boost - dt);
    this.driftAng += ((this.drifting ? this.driftSide * D.slip : 0) - this.driftAng) * (1 - Math.exp(-dt * 9));
    // rocking: back as it picks up, forward as it brakes, felt over a moment so it builds, then swinging past level and back (prompt 47)
    const W = A.windup, acc = (along - this.lastAlong) / dt, carShare = this.F.radius ? P.car : 1;
    this.lastAlong = along;
    this.accS += (acc - this.accS) * (1 - Math.exp(-dt * P.smooth));
    let want = this.accS > 0 ? -P.go * Math.min(1, this.accS / (top * 2.5)) : P.brake * Math.min(1, -this.accS / (top * 2.5)), squat = 1;
    // a sharp brake from speed: a nod forward on top, and a squash
    const fast = speed > top * .5;
    if (this.wasFast && acc < -top * 3) { this.tipv += W.dive * .5; this.sqv -= W.pop * .5; }
    this.wasFast = fast && acc > -top * 3;
    // the wind-up: crouched and leaning forward, then let go, it kicks back and pops up
    if (this.windup > 0) {
      this.windup -= dt;
      want = W.lean; squat = W.crouch;
      if (this.windup <= 0) {
        this.tipv -= W.kick; this.sqv += W.pop;
        for (let k = 0; k < 3; k++) life.puff(this.x - Math.cos(this.heading) * 8, this.y - Math.sin(this.heading) * 8, top * .5);
      }
    }
    this.tipv += (P.spring * (CP.clamp(want, -P.most, P.most) * carShare - this.tip) - P.damp * this.tipv) * dt;
    this.tip = CP.clamp(this.tip + this.tipv * dt, -P.most, P.most);
    // squash and stretch, springing back to 1: a little taller in the air, and squatting as it rocks
    const air = this.alt !== null && this.alt - this.ground > .05;
    this.sqv += (S.spring * ((air ? 1 + S.stretch : squat) - Math.abs(this.tip) * S.couple - this.sq) - S.damp * this.sqv) * dt;
    this.sq = CP.clamp(this.sq + this.sqv * dt, 1 - S.most, 1.15);
  }
  // how high the wheels are: on the ground, or with the arcade feel, thrown up off a crest or a bump and falling back with a squash
  lift(dt, z) {
    if (!CP.Arcade.on || CP.Terrain.flying || !dt) return z;
    const H = CONTENT.garage.arcade.hop, S = CONTENT.garage.arcade.squash;
    // a big jump in the ground's height is a teleport, or getting off the train: just go there
    if (this.alt === null || Math.abs(z - this.ground) > 1.5) { this.alt = this.ground = z; this.vz = 0; return z; }
    const was = this.ground;
    this.ground += (z - this.ground) * (1 - Math.exp(-dt * H.smooth));
    const rate = (this.ground - was) / dt;
    this.vz -= H.gravity * dt;
    this.alt += this.vz * dt;
    if (this.alt <= this.ground) {
      const hit = rate - this.vz;
      if (hit > 1.4) this.sq = Math.min(this.sq, 1 - Math.min(S.most, hit * S.land));
      this.alt = this.ground;
      // riding with the ground: up a slope it carries the slope's speed upward, so the top of a rise throws it into the air
      // (less for something heavy, more for a unicycle: hopScale)
      this.vz = Math.min(H.most, rate) * (rate > 0 ? this.hops : 1);
    }
    // never below the real ground
    return Math.max(z, this.alt);
  }
  // carried along on something else, the train's post wagon: no steering and no lean, just where it's put
  carry(x, y, z, yaw) {
    this.x = x; this.y = y; this.vx = this.vy = 0; this.heading = yaw; this.lean = 0; this.steer = 0; this.spin = 0;
    this.calm();
    this.mat[7] = 1; this.mat[8] = 0; this.mat[9] = 0;
    CP.Stack.pose(this.mat, x / CP.U, y / CP.U, z, yaw, 0, 0, CONTENT.tuning.mopedSize);
    const rack = CP.Post.rack(), top = this.build.top;
    this.load.hidden = !rack;
    if (rack) { this.load.mesh = this.loads[rack]; CP.Stack.pose(this.loadMat, x / CP.U + Math.cos(yaw) * top[0], y / CP.U + Math.sin(yaw) * top[0], z + top[1], yaw + 1.57, 0, 0, .72); }
  }
  // which picture is showing: the rider's lean, in steps, and their legs going round
  pose(dt, speed) {
    const F = this.feel();
    let step = 0, frame = 0;
    if (this.leans) {
      // a little give either side of each step, so that it doesn't flicker between two. A model's y runs to its right on the map, so turning right
      // is a lean towards +y, which is a negative turn about its length
      const want = CP.clamp(this.lean * F.lean * 2.2, -2, 2);
      step = Math.abs(want - this.leanStep) > .65 ? Math.round(want) : this.leanStep;
    }
    // with the arcade feel, a rider on two wheels looks into the turn: from the steering, so they look before the bike leans (prompt 47)
    let look = 0;
    if (this.leans && CP.Arcade.on && speed > 6) {
      const L = CONTENT.garage.arcade.look, turn = this.steering ? this.steer : this.turning;
      look = Math.abs(turn) > L.from ? Math.sign(turn) : Math.abs(turn) > L.from * .5 ? this.lookStep : 0;
    }
    if (look !== this.lookStep) { this.lookStep = look; this.repaint(); }
    if (this.build.frames > 1) {
      this.phase += speed * (F.cadence || .05) * dt;
      frame = Math.floor(this.phase) % this.build.frames;
    }
    if (step !== this.leanStep || frame !== this.frame) { this.leanStep = step; this.frame = frame; this.repaint(); }
  }
  bump(strength) {
    this.bumpCooling = .7;
    if (CP.Arcade.on && this.alt !== null && this.alt - this.ground < .05) { this.vz = CONTENT.garage.arcade.hop.bump * this.hops; this.sq = .82; }
    CP.Audio.bump();
    this.world.shake(strength);
    this.world.life.burst(this.x, this.y);
    // you can't be blamed for what you weren't steering
    if (!this.world.pilot.on) CP.Post.bump();
  }
  place(dt, speed, type) {
    const F = this.feel(), t = this.world.clock, U = CP.U, life = this.world.life, L = CP.Land;
    const z = this.lift(dt, L.heightAt(this.x, this.y)), bump = speed > 6 ? Math.abs(Math.sin(t * 13)) * F.bob : 0;
    // an unsteady ride: a wobble, and a little jitter, that the lean goes along with
    const wob = F.wobble ? Math.sin(t * F.wobbleRate) * F.wobble * (F.idle ? 1 : Math.min(1, speed / 60)) : 0, jit = F.jitter ? Math.sin(t * 7.3) * F.jitter * Math.min(1, speed / 80) : 0;
    // on two wheels the lean is a true tilt to the side (prompt 78), up to 25° in a hard turn: the old sideways nudge hardly showed from behind,
    // where the follow camera sits. Anything else keeps the nudge
    const tilt = this.leans ? CP.clamp(this.lean * F.lean, -1, 1) * CONTENT.tuning.bikeTilt : 0;
    CP.Stack.pose(this.mat, this.x / U, this.y / U, z + bump, this.heading + this.spin + this.driftAng + jit, 0, (this.leans ? 0 : this.lean * F.lean) + wob + this.spin * .5, CONTENT.tuning.mopedSize);
    this.mat[9] = Math.sin(tilt);
    // the painter reads these two for the one thing nothing hides: how squashed it is, and how far it's rocked forward
    this.mat[7] = this.sq; this.mat[8] = this.tip;
    const rack = CP.Post.rack(), top = this.build.top;
    this.load.hidden = !rack;
    if (rack) this.load.mesh = this.loads[rack];
    if (rack) CP.Stack.pose(this.loadMat, this.x / U + Math.cos(this.heading) * top[0], this.y / U + Math.sin(this.heading) * top[0], z + bump + top[1], this.heading + 1.57, 0, this.lean, .72);
    // ice flying off the wheels in a slide
    this.skidAt -= dt;
    if (this.sliding && this.skidAt <= 0) {
      this.skidAt = .07;
      life.fleck(this.x - Math.cos(this.heading) * 7, this.y - Math.sin(this.heading) * 7, 'wake', this.vx, this.vy);
      CP.Audio.skid();
    }
    // exhaust behind, flecks of grass, dust or snow off the wheels
    this.puffTimer -= dt;
    if (speed > 6 && this.puffTimer <= 0) {
      this.puffTimer = .1 + (1 - Math.min(1, speed / F.top)) * .12;
      const back = F.radius > 20 ? 16 : 9, bx = this.x - Math.cos(this.heading) * back, by = this.y - Math.sin(this.heading) * back;
      if (F.puffs) life.puff(bx, by, speed);
      if (type === 's' || (type === 'r' && L.onShortcut(this.x, this.y) && L.snowAt(this.x, this.y) < .5)) life.fleck(bx, by, 'dust', this.vx, this.vy);
      else if (type === 'g') life.fleck(bx, by, 'grass', this.vx, this.vy);
      else if (type === 'n' || type === 'i') life.fleck(bx, by, 'wake', this.vx, this.vy);
    }
  }
};
