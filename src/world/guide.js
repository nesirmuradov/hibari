/* The way to everything you're carrying: a trail of little darts along the road for each one, in its own colour, flowing towards where
   it's going, so a turn shows up well before you get to it. It's also how far away each one is, for the bag, the tags on the road and the
   minimap. It keeps to the left of the road, like everyone else. */
'use strict';
CP.Guide = class {
  constructor(world) {
    this.world = world;
    this.trails = [];
    this.turn = 0;
    this.nextRoute = 0;
    // which trail is the one to follow: leadKey is its key, and pick is the one you chose yourself, if you did
    this.leadKey = null;
    this.pick = null;
    this.shared = '';
    CP.Stack.onList = (list, W, H, time) => this.mark(list, W, H, time);
    CP.bus.on('stationShut', () => this.noTrain());
  }
  // what wants a trail: everything in the bag. With nothing in the bag, the nearest place that has something for you
  wanted() {
    const post = CP.Post, folk = this.world.folk, m = this.world.moped, T = CONTENT.tuning.trail, out = [];
    for (const e of post.state.bag) {
      const p = post.parcelOf(e.id).puppy && post.state.mochi !== 'follow' ? folk.mochi : folk.people[post.job(e.id).to], via = this.byTrain(e.id, p);
      // favours (0.282v): a clue has no trail until you've found who it's for, and a photo's trail goes to its camera first
      const job = post.job(e.id);
      if (job.favour === 'clue' && !e.found) continue;
      if (job.favour === 'photo' && !e.snapped) { const cam = this.world.photos.list.find(q => q.id === job.photo); if (cam) { out.push({ key: e.id, x: cam.x, y: cam.y, colour: post.colourOf(e), icon: 'camera' }); continue; } }
      out.push({ key: e.id, x: via ? via.x : p.x, y: via ? via.y : p.y, colour: post.colourOf(e), icon: post.parcelOf(e.id).icon, train: !!via, way: via ? via.way : null });
    }
    // your first bigger bag, once you can pay for it
    const shed = post.wantsFirstVehicle() ? [{ key: 'shed', x: folk.shed.x, y: folk.shed.y, colour: T.shed, icon: 'wrench' }] : [];
    if (out.length || !post.state.opened) return [...out, ...shed];
    // Captain Nagi's lap of the bay, once he's had his letter: while you're still by Hibari Port, the trail shows you onto his pier, and
    // there's no trail at all while you're on it (prompt 22)
    const ferry = this.world.ferry, pier = ferry && ferry.ports.find(p => p.id === 'hibari');
    if (ferry && ferry.trip && ferry.trip.lap) return [];
    if (pier && !ferry.trip && ferry.lapReady(pier) && Math.hypot(pier.x - m.x, pier.y - m.y) < 30 * CP.U) return [{ key: 'lap', x: pier.x, y: pier.y, colour: T.pickup, icon: 'anchor' }, ...shed];
    let best = null, bd = 1e12;
    const consider = (x, y, icon) => {
      // no changing its mind between two that are about as near
      const d = Math.hypot(x - m.x, y - m.y) * (this.pickup && this.pickup.x === x && this.pickup.y === y ? .7 : 1);
      if (d < bd) { bd = d; best = { key: 'pickup', x, y, colour: T.pickup, icon }; }
    };
    if (post.inBox().length) for (const b of folk.openBoxes()) consider(b.x, b.y, 'letter');
    // (not for a favour: someone waiting for a lift has their ring, but nobody has to go, so there's no trail to them)
    for (const job of post.heldByAnyone()) { if (job.side) continue; const p = folk.people[job.source]; consider(p.x, p.y, 'give'); }
    this.pickup = best;
    if (best) out.push(best);
    return [...out, ...shed];
  }
  /* The first long ride, Mio's letter (b1), is the first ride on the train (prompt 22): while the train's the quicker way, the trail goes to
     Hibari station's platform, where the station map opens, and from Mizuno it goes on to the mill. Done once you're near Mizuno, however you
     got there. Gives where the trail goes instead, or nothing */
  byTrain(id, p) {
    const post = CP.Post, m = this.world.moped, R = this.world.railway, U = CP.U;
    if (id !== 'b1' || post.state.hints.trainRide || !R || R.aboard) return null;
    const loop = R.runs.find(r => r.rail.id === 'loop'), red = R.runs.find(r => r.rail.id === 'kagami'), from = loop && loop.stations.find(s => s.id === 'hibari'), to = red && red.stations.find(s => s.id === 'mizuno');
    if (!from || !to) return null;
    const d = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
    if (d(m.x, m.y, to.mid[0], to.mid[1]) < 30 * U) { post.state.hints.trainRide = true; post.save(); return null; }
    if (d(m.x, m.y, from.mid[0], from.mid[1]) + d(to.mid[0], to.mid[1], p.x, p.y) > d(m.x, m.y, p.x, p.y) * .85) return null;
    if (post.hintOnce('trainLesson')) CP.UI.hint(CONTENT.ui.hints.trainLesson, 9);
    return { x: from.mid[0], y: from.mid[1], way: from.way };
  }
  // shutting the station map without choosing a stop is a "not now": the lesson's over, and the trail goes by road. It used to keep pointing at
  // the platform you were standing on (the audit of 10 November, 1.3)
  noTrain() {
    const post = CP.Post;
    if (!post.carrying('b1') || post.state.hints.trainRide) return;
    post.state.hints.trainRide = true;
    post.save();
    CP.UI.note(CP.words(CONTENT.ui.hints.trainLater), 5);
  }
  /* The way to a platform: along the roads to where its paved way leaves them, then along the way, over the track and onto the platform. From
     on the way already, just the rest of it. want.way is the station's own way, [platform end, across the track, the road]. The trail used to
     cut along the track bed from the nearest road, inside the fence (the audit of 10 November, 1.2) */
  byWay(m, want) {
    const [a, b, r] = want.way, tail = [r, b, a, [want.x, want.y]];
    let from = -1, bd = 24;
    for (let k = 0; k < tail.length - 1; k++) {
      const [x0, y0] = tail[k], [x1, y1] = tail[k + 1], len2 = (x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0) || 1, u = CP.clamp(((m.x - x0) * (x1 - x0) + (m.y - y0) * (y1 - y0)) / len2, 0, 1), d = Math.hypot(m.x - x0 - (x1 - x0) * u, m.y - y0 - (y1 - y0) * u);
      if (d < bd) { bd = d; from = k; }
    }
    return from >= 0 ? [[m.x, m.y], ...tail.slice(from + 1)] : [[m.x, m.y], ...CP.Route.way(m.x, m.y, r[0], r[1]), b, a, [want.x, want.y]];
  }
  // turns a list of points into one with even steps and rounded corners, with the way to the left of it at each step
  trace(pts) {
    const T = CONTENT.tuning.trail, STEP = T.step, even = [];
    let left = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < .01) continue;
      while (left < len) { const t = left / len; even.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); left += STEP; }
      left -= len;
    }
    const end = pts[pts.length - 1];
    even.push(end[0], end[1]);
    const n = even.length / 2, xs = new Float32Array(n), ys = new Float32Array(n), nx = new Float32Array(n), ny = new Float32Array(n), R = 5;
    for (let k = 0; k < n; k++) {
      // the ends stay where they are
      const r = Math.min(R, k, n - 1 - k);
      let sx = 0, sy = 0;
      for (let q = -r; q <= r; q++) { sx += even[(k + q) * 2]; sy += even[(k + q) * 2 + 1]; }
      xs[k] = sx / (r * 2 + 1);
      ys[k] = sy / (r * 2 + 1);
    }
    for (let k = 0; k < n; k++) {
      const a = Math.max(0, k - 2), b = Math.min(n - 1, k + 2), dx = xs[b] - xs[a], dy = ys[b] - ys[a], len = Math.hypot(dx, dy) || 1;
      nx[k] = -dy / len;
      ny[k] = dx / len;
    }
    return { xs, ys, nx, ny, n, id: CP.Guide.made = (CP.Guide.made || 0) + 1 };
  }
  // the way there from here. Close by, it's straight at it
  route(t, want) {
    const m = this.world.moped, near = Math.hypot(want.x - m.x, want.y - m.y) < 110 && CP.Route.clear(m.x, m.y, want.x, want.y), pts = near ? [[m.x, m.y], [want.x, want.y]] : want.way ? this.byWay(m, want) : [[m.x, m.y], ...CP.Route.way(m.x, m.y, want.x, want.y)], line = this.trace(pts), length = (line.n - 1) * CONTENT.tuning.trail.step;
    // two ways about as long: stay with the one on the road already, or the trail would flick from one to the other
    if (t.line && t.off < 30 && want.x === t.x && want.y === t.y && length > t.left - 40 - t.left * .03) return;
    t.line = line;
    t.at = 0;
    t.off = 0;
    t.x = want.x;
    t.y = want.y;
    t.left = length;
    // a platform's way is narrow: this much of the end of the trail is ridden down the middle
    t.narrow = want.way ? CP.Route.lengthOf([want.way[2], want.way[1], want.way[0], [want.x, want.y]]) + 30 : 0;
  }
  /* The waypoint you put on the map yourself (prompt 84): a trail of its own, in red, beside whatever else wants one. It goes when you get
     there, and Auto, if it was taking you there, hands back */
  pinWant() {
    const post = CP.Post, pin = post.state.waypoint, m = this.world.moped, T = CONTENT.tuning.trail;
    if (!pin) return [];
    if (Math.hypot(pin.x - m.x, pin.y - m.y) < T.pinReach) {
      post.state.waypoint = null;
      post.save();
      const pilot = this.world.pilot;
      if (pilot.on && pilot.key === 'pin') pilot.stop(CONTENT.ui.waypoint.reached); else CP.UI.note(CONTENT.ui.waypoint.reached, 3);
      return [];
    }
    // somewhere no road goes yet, like an island that's still cut off: no trail straight across the sea, only the pin on the maps. Asked again
    // every few seconds, so a bridge that opens brings its trail
    const was = this.pinRoad;
    if (!was || was.x !== pin.x || was.y !== pin.y || this.world.clock > was.until) this.pinRoad = { x: pin.x, y: pin.y, until: this.world.clock + 3, road: this.roadTo(pin.x, pin.y) };
    if (!this.pinRoad.road) return [];
    return [{ key: 'pin', x: pin.x, y: pin.y, colour: T.pin, icon: 'pin' }];
  }
  // is there a way along the roads from here to (x, y), or is it close and clear? Route.way gives a straight line when there isn't, and it can
  // leave the road on the other side of the water from the pin, or from you, and go across the sea. So: a way between any of the roads near
  // each end, as long as the step off it at both ends stays on land
  roadTo(x, y) {
    const m = this.world.moped, L = CP.Land, w = this.world, R = CP.Route;
    if (Math.hypot(x - m.x, y - m.y) < 110 && R.clear(m.x, m.y, x, y)) return true;
    // from a to b, all of it on land or a road. last: the little way at the end that doesn't count, so a pin just off a beach still gets its trail
    const dry = (ax, ay, bx, by, last) => { const len = Math.hypot(bx - ax, by - ay); for (let d = 0; d < len - last; d += 6) { const px = ax + (bx - ax) * d / len, py = ay + (by - ay) * d / len; if (!L.onRoad(px, py) && L.shoreAt(px, py) < 0) return false; } return true; };
    // on a train or the ferry, which have you over the water, the step from you isn't asked
    const carried = (w.ferry && w.ferry.aboard) || (w.railway && w.railway.aboard);
    const froms = R.doors(m.x, m.y).filter(q => carried || dry(m.x, m.y, q.x, q.y, 0)), tos = R.doors(x, y).filter(q => dry(q.x, q.y, x, y, 20));
    for (const from of froms) for (const to of tos) if (R.between(from, to, x, y)) return true;
    return false;
  }
  // puts the waypoint at x, y (map pixels), or takes it away with null. A new one is the trail to follow, and where Auto goes
  setPin(x, y) {
    const post = CP.Post;
    post.state.waypoint = x === null ? null : { x, y };
    post.save();
    this.update(0);
    // and it's the one to follow straight away, so Auto switched on this moment doesn't set off along the one before
    if (x !== null) { this.world.pilot.follow('pin'); this.choose(); }
  }
  update(dt) {
    const m = this.world.moped, wants = [...this.wanted(), ...this.pinWant()], STEP = CONTENT.tuning.trail.step;
    this.trails = wants.map(want => {
      let t = this.trails.find(q => q.key === want.key);
      if (!t) { t = { key: want.key, line: null, at: 0, off: 0, left: 0, x: want.x, y: want.y }; this.route(t, want); } else if (Math.hypot(t.x - want.x, t.y - want.y) > 12) { t.line = null; this.route(t, want); }
      t.colour = want.colour;
      t.icon = want.icon;
      t.want = want;
      return t;
    });
    // how far along each one you've got
    for (const t of this.trails) {
      const { xs, ys, n } = t.line;
      let best = t.at, bd = 1e12;
      for (let k = Math.max(0, t.at - 10), e = Math.min(n, t.at + 48); k < e; k++) { const d = (xs[k] - m.x) * (xs[k] - m.x) + (ys[k] - m.y) * (ys[k] - m.y); if (d < bd) { bd = d; best = k; } }
      t.at = best;
      t.off = Math.sqrt(bd);
      t.left = (n - 1 - best) * STEP;
      // gone off it altogether, which is how you take another road
      if (t.off > 40) { this.route(t, t.want); }
    }
    // which roads you know, for the quiet trails: twice a second, the square of the map you're in, if you're on a road and it's a new one
    this.seenAt = (this.seenAt || 0) - dt;
    if (this.seenAt <= 0) {
      this.seenAt = .5;
      const key = CP.Post.seenKey(m.x, m.y);
      if (key !== this.seenIn && CP.Land.onRoad(m.x, m.y) && !this.world.story.moment) { this.seenIn = key; CP.Post.sawRoad(key); }
    }
    // and one at a time, each gets looked at again, in case there's a better way from here
    this.nextRoute -= dt;
    if (this.nextRoute <= 0 && this.trails.length) {
      this.nextRoute = .3;
      this.turn = (this.turn + 1) % this.trails.length;
      const t = this.trails[this.turn];
      this.route(t, t.want);
    }
    this.choose();
  }
  /* Which trail is the one to follow (the audit of 10 November, 3.1: with a full van, nine trails and nine distances covered the road). It's
     drawn in full, with its distance on the road. The others are small, and only show where they go another way, so the road ahead has one
     line on it and the turnings have one each. The one to follow is the one Auto's on. Or the one you chose, by its number or by clicking its
     address. Or else the nearest, and it only changes its mind for one that's clearly nearer. The way to the shed, once you can pay for your
     first vehicle, is always in full */
  choose() {
    const trails = this.trails, pilot = this.world.pilot, T = CONTENT.tuning.trail;
    if (this.pick && !trails.some(t => t.key === this.pick)) this.pick = null;
    let lead = (pilot.on && trails.find(t => t.key === pilot.key)) || trails.find(t => t.key === this.pick) || null;
    if (!lead) {
      const now = trails.find(t => t.key === this.leadKey), near = trails.reduce((best, t) => (!best || t.left < best.left ? t : best), null);
      lead = now && near.left > now.left * T.keep - T.keepBy ? now : near;
    }
    this.leadKey = lead ? lead.key : null;
    for (const t of trails) t.full = t === lead || t.key === 'shed';
    // where each small trail shows: not where it's on the same road as one in full, or as a small one before it. Only worked out again when
    // a trail has changed. A trail is cut into points every few pixels, and each point is looked up in a grid of what's taken
    const sig = trails.map(t => (t.full ? 'F' : 'f') + t.line.id).join();
    if (sig === this.shared) return;
    this.shared = sig;
    if (trails.length > 1 && CP.Post.hintOnce('lead')) this.world.story.later(11, () => { if (this.trails.length > 1) CP.UI.hint(CP.words(CONTENT.ui.hints.lead), 8); });
    const CELL = T.share, taken = new Set(), add = t => { const { xs, ys, n } = t.line; for (let k = 0; k < n; k++) taken.add(Math.floor(xs[k] / CELL) * 4096 + Math.floor(ys[k] / CELL)); };
    for (const t of trails) if (t.full) { t.show = null; add(t); }
    for (const t of trails) {
      if (t.full) continue;
      const { xs, ys, n } = t.line, show = t.show = new Uint8Array(n);
      for (let k = 0; k < n; k++) {
        const cx = Math.floor(xs[k] / CELL), cy = Math.floor(ys[k] / CELL);
        let free = 1;
        for (let j = -1; j <= 1 && free; j++) for (let i = -1; i <= 1; i++) if (taken.has((cx + i) * 4096 + cy + j)) { free = 0; break; }
        show[k] = free;
      }
      add(t);
    }
  }
  // you've said which address is next: its trail is the one to follow from now on, until it's delivered or you choose another
  follow(key) {
    if (this.trails.some(t => t.key === key)) this.pick = key;
  }
  // a place this far ahead of you along a trail
  ahead(t, by) {
    const { xs, ys, n } = t.line, f = Math.min(n - 1, t.at + by / CONTENT.tuning.trail.step) | 0;
    return { x: xs[f], y: ys[f] };
  }
  /* Quiet trails (0.281v): where along a trail the darts are left out. Only where the road's one you know (ridden twice or more), it's a
     road and not open ground or a shortcut, and no bend is coming: a turn of more than 28 degrees shows from 80 pixels before it to 30
     after. Worked out once for a line, and again when you've got to know more road. Nothing but the drawing reads it: the trail itself,
     Auto and the robots are as they were */
  quietOf(line) {
    const stamp = CP.Post.seenStamp || 0;
    if (line.hide && line.hideAt === stamp) return line.hide;
    const { xs, ys, n } = line, STEP = CONTENT.tuning.trail.step, hide = new Uint8Array(n), L = CP.Land, R = 6, before = Math.round(80 / STEP), after = Math.round(30 / STEP);
    for (let k = 0; k < n; k++) hide[k] = L.onRoad(xs[k], ys[k]) && CP.Post.knows(xs[k], ys[k]) ? 1 : 0;
    for (let k = R; k < n - R; k++) {
      const a = Math.atan2(ys[k] - ys[k - R], xs[k] - xs[k - R]), b = Math.atan2(ys[k + R] - ys[k], xs[k + R] - xs[k]), turn = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
      if (turn > .49) for (let q = Math.max(0, k - before); q <= Math.min(n - 1, k + after); q++) hide[q] = 0;
    }
    line.hide = hide;
    line.hideAt = stamp;
    return hide;
  }
  // the darts go in the list with everything else, so what stands in front of them hides them, and they lie on top of a bridge
  mark(list, W, H, time) {
    const trails = this.trails, world = this.world;
    // quiet: not while Auto drives (it shows you where it's going), and not for your first two deliveries
    const quiet = CP.Post.trailMode() === 'quiet' && !world.pilot.on && Object.keys(CP.Post.state.done).length >= 2;
    if (!trails.length || !CP.Post.trailsOn() || CP.Input.held || world.story.moment || world.lookAt) return;
    const S = CP.Stack, L = CP.Land, U = CP.U, T = CONTENT.tuning.trail, STEP = T.step, V = S.view, TILT = S.TILT, yaw = S.cam.yaw, full = trails.filter(t => t.full), count = full.length;
    trails.forEach(t => {
      // the ones in full share the road side by side, as they always did. A small one has the lane to itself, wherever it shows
      const i = full.indexOf(t), small = i < 0, { xs, ys, nx, ny, n } = t.line, off = small ? -T.lane : -T.lane + (count - 1) * 1.5 + (i - (count - 1) / 2) * T.apart, gap = T.spacing * (small ? T.smallGap : 1);
      if (small && (!t.show || t.show.length !== n)) return;
      // the parcels' and the pick-up's trails can go quiet; your own pin, the way to the shed and the way onto a platform never do
      const hide = quiet && !small && t.key !== 'pin' && t.key !== 'shed' && t.key !== 'lap' && !(t.want && t.want.way) ? this.quietOf(t.line) : null;
      // counted back from the far end, so they stay put when the way is worked out afresh
      const phase = (time * T.flow) % gap, last = t.left - T.clear;
      for (let a = gap - phase; a < last; a += gap) {
        const f = n - 1 - a / STEP, k = f | 0, u = f - k;
        if (small && !t.show[k]) continue;
        // a: how far this dart is from where you're going. The last 180 pixels always show
        if (hide && a > 180 && hide[k]) continue;
        const x = xs[k] + (xs[k + 1] - xs[k]) * u + nx[k] * off, y = ys[k] + (ys[k + 1] - ys[k]) * u + ny[k] * off, dx = x - V.cx, dy = y - V.cy, sx = V.ox + dx * V.cs - dy * V.sn;
        if (sx < -10 || sx > W + 10) continue;
        const depth = (dx * V.sn + dy * V.cs) * TILT;
        if (V.oy + depth < -40 || V.oy + depth > H + 80) continue;
        const z = L.heightAt(x, y) * U, sy = V.oy + depth - z;
        if (sy < -10 || sy > H + 10) continue;
        // it points along the road: the way to the left of it, turned a quarter
        list.push({ mark: CP.Guide.sprite(t.colour, Math.atan2(-nx[k], ny[k]) + yaw, TILT, small), sx: Math.round(sx), sy: Math.round(sy), key: depth, px: x, py: y, z });
      }
    });
  }
  // how far that is, in words
  static far(px) {
    const metres = px * CONTENT.tuning.trail.metres;
    return metres < 1000 ? `${Math.max(10, Math.round(metres / 10) * 10)} m` : `${(metres / 1000).toFixed(1)} km`;
  }
};
{
  // a dart pointing at an angle on the map, seen at the camera's tilt, with a dark edge so it reads on road, grass, sand or snow
  const SHAPE = [[4.6, 0], [-3.4, -4.8], [-1.4, 0], [-3.4, 4.8]], TURNS = 32, SIZE = 16, cache = new Map(), INK = '#2b2430';
  // small: a little one, for a trail that isn't the one you're following
  CP.Guide.sprite = (colour, angle, tilt = CP.Stack.TILT, small = false) => {
    const turn = ((Math.round(angle / (Math.PI * 2) * TURNS) % TURNS) + TURNS) % TURNS, key = colour + turn + tilt + (small ? 's' : ''), size = small ? CONTENT.tuning.trail.smallSize : 1;
    let c = cache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = SIZE;
    const g = c.getContext('2d'), a = turn / TURNS * Math.PI * 2, cs = Math.cos(-a), sn = Math.sin(-a), full = new Uint8Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      // back through the tilt and the turn, to see if this pixel is in the shape
      const px = (x + .5 - SIZE / 2) / size, py = (y + .5 - SIZE / 2) / tilt / size, qx = px * cs - py * sn, qy = px * sn + py * cs;
      let inside = false;
      for (let e = 0, f = SHAPE.length - 1; e < SHAPE.length; f = e++) if ((SHAPE[e][1] > qy) !== (SHAPE[f][1] > qy) && qx < SHAPE[e][0] + (qy - SHAPE[e][1]) / (SHAPE[f][1] - SHAPE[e][1]) * (SHAPE[f][0] - SHAPE[e][0])) inside = !inside;
      if (inside) full[y * SIZE + x] = 1;
    }
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const k = y * SIZE + x;
      if (full[k]) { g.fillStyle = colour; g.fillRect(x, y, 1, 1); } else if (full[k - 1] || full[k + 1] || full[k - SIZE] || full[k + SIZE]) { g.fillStyle = INK; g.fillRect(x, y, 1, 1); }
    }
    cache.set(key, c);
    return c;
  };
}
