/* The ferry: Captain Nagi's boat, which runs between its ports once he has passengers again (job n2): Minato Harbour, Hibari Port, Shimizu
   Port and Miharashi Port. Ride onto a port's pier and press E, and the map opens on the ferry's ports. Pick one, and your ferry comes in to
   the pier, you ride aboard, and it sails you there along its sea roads (PLAN.ferry.sea), which meet like roads do: from Minato's harbour
   west under the loop line's hump and the expressway, up Kojima Bay, under the Wajima lift bridge and through the Sakura channel into the
   middle sea; from there west under the yellow line's high bridge into Hibari's bay, or north up the Tobishima strait under the causeway's
   lift bridge to Shimizu, and on along the north to Miharashi. Out at sea it's a slow cruise with you aboard, so you can watch the coast go
   by (left and right look around), and slow by the piers, but quick when it comes to fetch you or goes off again. It waits for each lift
   bridge to go up. Space, Enter or Skip takes you straight there. Minato's own ferry, sailing round the outer harbour, is out of sight while
   yours is out, and a trip that ends at Minato hands it back. Where the ports are is in assets/plan.js (ports), and the words are in
   content.js (ui.ferry). See design/map-trains-ferry.md and design/sakura-channel.md */
'use strict';
CP.Ferry = class {
  constructor(world) {
    this.world = world;
    const U = CP.U, M = CP.Props.M, Models = MANIFEST.models, ops = [];
    // a smooth line through some points, in units, with how far along it each point is
    this.pathOf = pts => {
      const line = CP.Land.spline(pts, .5), marks = [0];
      for (let k = 1; k < line.length; k++) marks.push(marks[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
      return { line, marks, length: marks[marks.length - 1], lifts: [] };
    };
    // the sea roads, as a network: each point, and the points it joins. Where two roads share a point, they meet there
    const nodes = new Map(), key = ([x, y]) => x + ',' + y, add = p => { if (!nodes.has(key(p))) nodes.set(key(p), { p, next: [] }); return nodes.get(key(p)); };
    for (const line of Object.values(PLAN.ferry.sea)) line.forEach((p, k) => { const n = add(p); if (k) { const m = add(line[k - 1]); if (!n.next.includes(m)) { n.next.push(m); m.next.push(n); } } });
    this.nodes = nodes;
    const nodeAt = ([x, y]) => { let best = null, far = Infinity; for (const n of nodes.values()) { const d = Math.hypot(n.p[0] - x, n.p[1] - y); if (d < far) { far = d; best = n; } } return best; };
    // every sea road, smooth, for the maps
    this.paths = Object.values(PLAN.ferry.sea).map(line => this.pathOf(line));
    // each port: where you stand to call it, and its berth, a point of the network
    this.ports = PLAN.ports.map((p, i) => ({ ...p, i, x: p.at[0] * U, y: p.at[1] * U, node: nodeAt(p.berth) }));
    // a sign at each new port, and somewhere to wait. Minato has its own quay
    for (const p of this.ports) {
      const m = new CP.Mesh();
      if (p.sign) {
        const [x, y, yaw] = p.sign;
        Models.portSign(m, M, x, y, CP.Land.groundAt(x, y), { yaw });
        CP.Terrain.addBox(x * U - 2, y * U - 2, 4, 4);
      }
      if (p.shelter) {
        const [x, y] = p.shelter;
        Models.shelter(m, M, x, y, CP.Land.groundAt(x, y - 1));
        for (const [a, b] of [[-1.5, -2.2], [1.5, -2.2], [-1.5, 0], [1.5, 0]]) CP.Terrain.addBox((x + a) * U - 1.5, (y + b) * U - 1.5, 3, 3);
      }
      ops.push(...m.ops);
    }
    if (ops.length) CP.Stack.addStatic(ops);
    // your ferry: a boat of its own, the same as Minato's, out of sight till it's called. Its hull, and its cabin as a piece of its own, so you
    // on the foredeck go behind the cabin when it's nearer (prompt 20)
    this.model = new Float32Array(16);
    this.topModel = new Float32Array(16);
    this.item = CP.Stack.item({ mesh: world.life.ferry.item.mesh, model: this.model, at: [0, 0], reach: 12, hidden: true });
    this.top = CP.Stack.item({ mesh: world.life.ferry.top.mesh, model: this.topModel, at: [0, 0], reach: 12, hidden: true });
    // the cabin stands on the deck, so it always goes on after it
    this.top.over = this.item;
    // where the harbour's sea road meets the loop Minato's ferry sails round, so a trip that ends there hands the boat back to it
    const loop = world.life.ferry, [hx, hy] = PLAN.ferry.handBack;
    let best = 0, far = Infinity;
    loop.line.forEach(([x, y], k) => { const d = Math.hypot(x - hx, y - hy); if (d < far) { far = d; best = k; } });
    this.handBack = loop.marks[best];
    this.handNode = nodeAt(PLAN.ferry.handBack);
    // the lift bridges it passes under (prompt 17, and Wajima's in prompt 19)
    this.lifts = CP.Land.roads.lifts.map(l => new CP.Lift(world, l));
    this.lift = this.lifts[0] || null;
    this.trip = null;     // the trip you've called: its runs, which it's on, how far along and how fast, from when you pick a port till the boat's gone
    this.aboard = false;  // you're on it, and it carries you
    this.time = 0;
  }
  // has Captain Nagi got his passengers, and is this port open: the ferry never takes you round a road block
  running() { return CP.Post.did(PLAN.ferry.until); }
  isOpen(p) { return this.running() && (!p.until || CP.Post.did(p.until)); }
  // E at a port: the map opens on the ferry's ports, with the ones you can go to lit up and numbered. Before the ferry runs, Nagi's sign says so
  open(port) {
    const F = CONTENT.ui.ferry;
    if (this.trip) return;
    // Captain Nagi's lap of the bay, once you've brought him his letter (prompt 22)
    if (this.lapReady(port)) { CP.UI.hint(CP.words(CONTENT.ui.hints.ferryLesson), 7); this.lap(port); return; }
    if (!this.running()) { CP.UI.hint(F.resting, 5); return; }
    const stops = this.ports.filter(p => p !== port && this.isOpen(p)).map(p => ({ port: p, i: p.i }));
    if (!stops.length) { CP.UI.hint(F.nowhere, 4); return; }
    CP.UI.ferryMap({ port, i: port.i }, stops, stop => this.call(port, stop.port));
  }
  /* The first ride on the ferry (prompt 22): Genzo's letter to Captain Nagi at Hibari Port (a4), and as thanks, once round Hibari's bay and
     back to the same pier (PLAN.ferry.lap), before the ferry runs for real. In along the way out of the bay, the lap, and away again */
  lapReady(port) { const h = CP.Post.state.hints, nagi = this.world.folk && this.world.folk.people.nagiPort; return port.id === 'hibari' && CP.Post.did('a4') && !h.nagiLap && !h.nagiGone && !!nagi && !nagi.away(); }
  lap(port) {
    if (this.trip) return;
    const TN = CONTENT.tuning.ferry, a = port.node, paths = [this.pathOf(this.walk(a, null, TN.approach).reverse().map(n => n.p)), this.pathOf(PLAN.ferry.lap), this.pathOf(this.walk(a, null, TN.leave).map(n => n.p))];
    for (const p of paths) this.liftsOn(p);
    const runs = [{ path: paths[0], s0: 0, s1: paths[0].length, then: 'board', quick: true }, { path: paths[1], s0: 0, s1: paths[1].length, then: 'land', quick: true }, { path: paths[2], s0: 0, s1: paths[2].length, then: 'gone', quick: true }];
    this.trip = { from: port, to: port, runs, k: 0, s: 0, v: TN.speed, t: 0, stage: 'move', yaw: 0, x: 0, y: 0, lap: true };
    this.trip.yaw = this.heading(this.trip, runs[0], 0);
    this.world.life.ferry.item.hidden = this.world.life.ferry.top.hidden = true;
    this.item.hidden = this.top.hidden = false;
    this.world.pilot.stop();
    CP.Audio.trainHorn(.5);
    this.place();
  }
  // the points of the network from node a to node b, in order
  route(a, b) {
    const prev = new Map([[a, null]]), queue = [a];
    while (queue.length) { const n = queue.shift(); if (n === b) break; for (const m of n.next) if (!prev.has(m)) { prev.set(m, n); queue.push(m); } }
    const out = [];
    for (let n = b; n; n = prev.get(n)) out.unshift(n);
    return out;
  }
  // the points from node n onwards for about d units, never back to `from`, and as straight on as it can where roads meet. Stops at a dead end
  walk(n, from, d) {
    const out = [n];
    let gone = 0, prev = from;
    while (gone < d) {
      const ways = n.next.filter(m => m !== prev);
      if (!ways.length) break;
      let best = ways[0];
      if (prev && ways.length > 1) {
        const ax = n.p[0] - prev.p[0], ay = n.p[1] - prev.p[1];
        let most = -Infinity;
        for (const m of ways) { const bx = m.p[0] - n.p[0], by = m.p[1] - n.p[1], c = (ax * bx + ay * by) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1); if (c > most) { most = c; best = m; } }
      }
      gone += Math.hypot(best.p[0] - n.p[0], best.p[1] - n.p[1]);
      out.push(best);
      prev = n;
      n = best;
    }
    return out;
  }
  /* The trip, as runs one after another: each is a stretch of a path from s0 to s1, and what happens at its end. then: 'board' or 'land' (it
     stops at the pier while you get on or off), or 'gone' (out of sight). Before a run that sets off the other way, it swings round on the
     spot. The trip is three legs over the network: in to the pier you're on, from somewhere out of sight, from behind if there's room so it
     needn't swing round; across to the port you picked; and away out of sight, on the way it was going if there's room, or round the outer
     harbour from Minato. Legs that run on from each other are one smooth path, and where one turns back on the last, a new path starts */
  call(from, to) {
    if (this.trip) return;
    const TN = CONTENT.tuning.ferry, a = from.node, b = to.node, across = this.route(a, b);
    if (across.length < 2) return;
    const first = across[1], last = across[across.length - 2], back = a.next.find(m => m !== first);
    // in from behind, so it needn't swing round at the pier, unless that's under a lift bridge it would wait for: then in from the way it's
    // going, and it swings round
    let behind = back ? this.walk(a, first, TN.approach) : null;
    if (!behind || this.underLift(behind)) behind = this.walk(a, back || null, TN.approach);
    behind.reverse();
    const away = to.id === 'minato' ? this.route(b, this.handNode) : b.next.some(m => m !== last) ? this.walk(b, last, TN.leave) : this.walk(b, null, TN.leave);
    const legs = [{ nodes: behind, then: 'board' }, { nodes: across, then: 'land' }, { nodes: away, then: 'gone' }].filter(l => l.nodes.length > 1);
    // join legs that run on from each other into one path; where one goes back the way the last came, start another
    const groups = [];
    for (const leg of legs) {
      const g = groups[groups.length - 1], prev = g && g.nodes[g.nodes.length - 2], next = leg.nodes[1];
      if (g && prev !== next) { g.nodes.push(...leg.nodes.slice(1)); g.legs.push(leg); } else groups.push({ nodes: leg.nodes.slice(), legs: [leg] });
    }
    const runs = [];
    for (const g of groups) {
      const path = this.pathOf(g.nodes.map(n => n.p));
      this.liftsOn(path);
      // where each leg starts and ends along it: the points it passes, in turn
      let k0 = 0;
      for (const leg of g.legs) {
        const s0 = this.along(path, leg.nodes[0].p, k0), s1 = this.along(path, leg.nodes[leg.nodes.length - 1].p, s0);
        runs.push({ path, s0, s1, then: leg.then, quick: true });
        k0 = s1;
      }
    }
    this.trip = { from, to, runs, k: 0, s: runs[0].s0, v: TN.speed, t: 0, stage: 'move', yaw: 0, x: 0, y: 0 };
    this.trip.yaw = this.heading(this.trip, runs[0], runs[0].s0);
    this.world.life.ferry.item.hidden = this.world.life.ferry.top.hidden = true;
    this.item.hidden = this.top.hidden = false;
    this.world.pilot.stop();
    CP.Audio.trainHorn(.5);
    this.place();
  }
  // how far along a path a point is, looking only from `from` on
  along(path, [x, y], from = 0) {
    let best = from, far = Infinity;
    for (let k = 0; k < path.line.length; k++) { if (path.marks[k] < from - 1e-6) continue; const d = Math.hypot(path.line[k][0] - x, path.line[k][1] - y); if (d < far - 1e-9) { far = d; best = path.marks[k]; } }
    return best;
  }
  // does this run of points pass under a lift bridge
  underLift(nodes) {
    return this.lifts.some(l => l.on && nodes.some((n, k) => { if (!k) return false; const [ax, ay] = nodes[k - 1].p, [bx, by] = n.p, dx = bx - ax, dy = by - ay, f = CP.clamp(((l.cx - ax) * dx + (l.cy - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(ax + dx * f - l.cx, ay + dy * f - l.cy) < 3; }));
  }
  // the lift bridges a path passes under, and how far along it each is
  liftsOn(path) {
    path.lifts = [];
    for (const lift of this.lifts) {
      if (!lift.on) continue;
      let best = 0, far = Infinity;
      path.line.forEach(([x, y], k) => { const d = Math.hypot(x - lift.cx, y - lift.cy); if (d < far) { far = d; best = path.marks[k]; } });
      if (far < 3) path.lifts.push({ lift, s: best });
    }
  }
  // the boat at distance s along a path
  spot(path, s) {
    const { line, marks } = path, d = CP.clamp(s, 0, path.length);
    let lo = 0, hi = line.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (marks[mid] < d) lo = mid; else hi = mid; }
    const a = line[lo], b = line[hi], f = (d - marks[lo]) / ((marks[hi] - marks[lo]) || 1);
    return { x: CP.lerp(a[0], b[0], f), y: CP.lerp(a[1], b[1], f), yaw: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  // which way the boat points on a run at s: along the path, or the other way if the run goes back along it
  heading(trip, r, s) { const p = this.spot(r.path, s); return r.s1 >= r.s0 ? p.yaw : p.yaw + Math.PI; }
  // where the boat is this moment, rocking a little, and you on its foredeck if you're aboard, with the camera on you
  place() {
    const trip = this.trip;
    if (!trip) return;
    const r = trip.runs[trip.k], p = this.spot(r.path, trip.s), t = this.time, yaw = trip.yaw;
    CP.poseFerry(this.model, this.topModel, p.x, p.y, Math.sin(t * 1.1) * .03, yaw, Math.sin(t * .8) * .01, Math.sin(t * .6) * .02);
    this.item.at[0] = this.top.at[0] = p.x;
    this.item.at[1] = this.top.at[1] = p.y;
    trip.x = p.x;
    trip.y = p.y;
    if (this.aboard) {
      const deck = CONTENT.tuning.ferry.deck, world = this.world;
      world.moped.carry((p.x + Math.cos(yaw) * deck[0]) * CP.U, (p.y + Math.sin(yaw) * deck[0]) * CP.U, deck[1] + Math.sin(t * 1.1) * .03, yaw);
      world.camX = world.moped.x;
      world.camY = world.moped.y;
    }
  }
  update(dt) {
    this.time += dt;
    for (const lift of this.lifts) lift.update(dt);
    const trip = this.trip;
    if (!trip) return;
    const TN = CONTENT.tuning.ferry, LT = CONTENT.tuning.lift, r = trip.runs[trip.k];
    trip.t += dt;
    // at a pier, or swinging round, with a lift bridge just ahead the way it's setting off: it asks already, so the bridge is up in time
    if (trip.stage === 'wait' || trip.stage === 'turn') {
      const nx = trip.runs[trip.k + (trip.stage === 'wait' ? 1 : 0)];
      if (nx) { const d = Math.sign(nx.s1 - nx.s0); for (const { lift, s } of nx.path.lifts) if ((s - nx.s0) * d > 0 && (nx.s1 - s) * d > 0 && (s - nx.s0) * d < LT.near) lift.ask(); }
    }
    if (trip.stage === 'turn') {
      // round on the spot, the way a ferry swings off a pier, to set off the other way
      const k = Math.min(1, trip.t / TN.turn), e = k * k * (3 - 2 * k);
      trip.yaw = trip.yaw0 + trip.swing * e;
      if (k >= 1) { trip.stage = 'move'; trip.t = 0; }
    } else if (trip.stage === 'wait') {
      if (trip.t > TN.board) this.next();
    } else if (trip.stage === 'move') {
      const dir = r.s1 >= r.s0 ? 1 : -1, left = Math.abs(r.s1 - trip.s), stops = r.then === 'board' || r.then === 'land';
      // out at sea: a slow cruise with you aboard, to watch the coast go by, and quick coming to fetch you or going off again. Never quicker than
      // it could stop for the pier ahead, and easing off on a bend
      const top = r.quick ? (this.aboard ? TN.tour : TN.cruise) : TN.speed, look = Math.max(6, trip.v * .7), a = this.heading(trip, r, trip.s), b = this.heading(trip, r, trip.s + dir * look), bend = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
      let want = Math.min(top, Math.max(TN.speed, TN.turnPace / Math.max(.01, bend)));
      // slowing for the pier: out at sea it brakes down to harbour pace, and the last stretch is slow
      if (stops) want = Math.min(want, (r.quick ? Math.sqrt(2 * TN.brake * Math.max(0, left - TN.slow)) : 0) + Math.sqrt(2 * TN.dock * left) + .4);
      // a lift bridge: it asks for it to go up as it comes near, and waits well short of it till it's all the way up
      for (const { lift, s } of r.path.lifts) {
        const ahead = (s - trip.s) * dir;
        if (ahead > -LT.past && ahead < LT.near && (r.s1 - s) * dir > -LT.past) lift.ask();
        if (ahead > 0 && (r.s1 - s) * dir > 0 && !lift.isUp()) want = Math.min(want, ahead > LT.wait ? (r.quick ? Math.sqrt(2 * TN.brake * Math.max(0, ahead - LT.wait - TN.slow)) : 0) + Math.sqrt(2 * TN.dock * (ahead - LT.wait)) : 0);
      }
      trip.v = trip.v < want ? Math.min(want, trip.v + TN.accel * dt) : want;
      trip.s += dir * Math.min(left, trip.v * dt);
      trip.yaw = this.heading(trip, r, trip.s);
      if (Math.abs(r.s1 - trip.s) < 1e-3) this.end(r);
    }
    this.place();
  }
  // the end of a run
  end(r) {
    const trip = this.trip;
    trip.t = 0;
    if (r.then === 'board') { trip.stage = 'wait'; trip.v = 0; this.getOn(); }
    else if (r.then === 'land') { trip.stage = 'wait'; trip.v = 0; this.getOff(); }
    else if (r.then === 'gone') this.gone();
    else this.next();
  }
  // on to the next run, swinging round first if it sets off the other way
  next() {
    const trip = this.trip;
    if (!trip) return;
    trip.k++;
    const r = trip.runs[trip.k];
    if (!r) { this.gone(); return; }
    trip.s = r.s0;
    trip.t = 0;
    const want = this.heading(trip, r, r.s0), swing = Math.atan2(Math.sin(want - trip.yaw), Math.cos(want - trip.yaw));
    if (Math.abs(swing) > Math.PI / 2) { trip.stage = 'turn'; trip.yaw0 = trip.yaw; trip.swing = swing; trip.v = 0; } else trip.stage = 'move';
  }
  jumpCamera() {
    const world = this.world, m = world.moped;
    world.camX = m.x;
    world.camY = m.y;
    world.placeCamera(0);
    CP.Stack.prepare(m.x, m.y);
  }
  // Space or the Skip button: straight in at your port
  async skip() {
    const trip = this.trip;
    if (!this.aboard || !trip || this.skipping) return;
    this.skipping = true;
    await CP.UI.fade(true);
    if (this.trip === trip && this.aboard) {
      const k = trip.runs.findIndex(q => q.then === 'land');
      if (k >= 0) {
        const r = trip.runs[k];
        trip.k = k;
        trip.s = r.s1;
        trip.v = 0;
        trip.yaw = this.heading(trip, r, r.s1);
        trip.fading = false;
        this.place();
        this.jumpCamera();
        this.end(r);
      }
    }
    await CP.UI.fade(false);
    this.skipping = false;
  }
  getOn() {
    const F = CONTENT.ui.ferry;
    this.aboard = true;
    // a favour that asked to go by sea has now been on the ferry (0.282v)
    CP.Post.markTransit('ferry');
    // the pier you're going to is built while you ride (painter.js, building ahead, 0.268v)
    const off = this.trip.to.off;
    CP.Stack.ahead = { x: off[0] * CP.U, y: off[1] * CP.U };
    // you stand on its foredeck, so it's drawn before you
    this.world.moped.bike.over = this.item;
    this.world.pilot.stop();
    CP.Audio.chime();
    CP.UI.note(CP.words(this.trip.lap ? F.lapOff : F.off(F.ports[this.trip.to.id])), 6);
    CP.bus.emit('aboard');
  }
  // off onto the pier, facing the land, with Mochi too if he's with you
  getOff() {
    const F = CONTENT.ui.ferry, U = CP.U, p = this.trip.to, m = this.world.moped, [x, y, heading] = p.off;
    this.aboard = false;
    CP.Stack.ahead = null;
    m.bike.over = null;
    m.x = x * U; m.y = y * U; m.vx = m.vy = 0;
    m.heading = heading;
    this.world.camX = m.x;
    this.world.camY = m.y;
    if (CP.Post.state.mochi === 'follow') { const folk = this.world.folk; folk.mochi.x = m.x - Math.cos(heading) * 12; folk.mochi.y = m.y - Math.sin(heading) * 12; }
    CP.Audio.chime();
    // back from the lap of the bay: Nagi has his say, and goes back to Minato once you're off
    if (this.trip.lap) {
      const nagi = this.world.folk.people.nagiPort;
      if (nagi) for (const line of this.running() ? F.lapEndRunning : F.lapEnd) CP.UI.say(nagi, line);
      CP.Post.state.hints.nagiLap = true;
      CP.Post.save();
    } else CP.UI.note(F.arrive(F.ports[p.id]), 4);
    CP.bus.emit('aboard');
  }
  // it's gone out of sight. At Minato, the harbour's own ferry carries on from where yours went
  gone() {
    const trip = this.trip, life = this.world.life.ferry;
    this.trip = null;
    this.item.hidden = this.top.hidden = true;
    if (trip && trip.to.id === 'minato') life.at = this.handBack;
    life.item.hidden = life.top.hidden = false;
  }
  // where to stand to get a ferry: the port whose ring you're in, if any
  portAt(x, y) {
    const r = CONTENT.tuning.ferry.ring * CP.U;
    return this.ports.find(p => Math.hypot(p.x - x, p.y - y) < r) || null;
  }
};
/* A lift bridge: the one on the Tobishima causeway (prompt 17), the first bridge out from the Tea Hills, where the ferry sails from Shimizu
   Port down into the bay, and Wajima's (prompt 19), where it comes out of the Sakura channel into Kojima Bay. Its middle span is a model of its own, which rises straight up between two pairs of steel towers when the ferry comes, and
   comes down again once the ferry's through. Barriers come down across the road either side first, with their lamps flashing and the bell
   ringing, the same as at a level crossing, and the traffic waits. It only goes up once nobody's on the span. Where it is and how far it
   rises are in assets/plan.js (lifts); the span is found in land.js, and its deck is built with the rest of the bridge in props.js */
CP.Lift = class {
  constructor(world, lift) {
    this.world = world;
    const U = CP.U, M = CP.Props.M;
    this.on = !!lift;
    this.gates = [];
    this.ends = [];
    if (!lift) return;
    const road = lift.road, line = road.line, zs = road.zs, { nA, nB } = lift, half = (road.half + 2) / U, A = line[nA], B = line[nB];
    this.cx = (A[0] + B[0]) / 2 / U;
    this.cy = (A[1] + B[1]) / 2 / U;
    this.cz = (zs[nA] + zs[nB]) / 2;
    this.yaw = Math.atan2(B[1] - A[1], B[0] - A[0]);
    this.half = half;
    this.long = Math.hypot(B[0] - A[0], B[1] - A[1]) / U / 2;
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), up = this.up = lift.plan.up;
    this.id = lift.plan.id;
    // the model stands on its lowest point, the foot of the slab at its low end: a model is cut off below where it stands, and the span slopes
    this.base = Math.min(...zs.slice(nA, nB + 1)) - .6;
    // a point of the world, in units, in the span's own frame: along the road, across it, and up from its foot
    const local = (x, y, z) => { const dx = x - this.cx, dy = y - this.cy; return [dx * c + dy * s, -dx * s + dy * c, z - this.base]; };
    const asphalt = CP.Stack.material('liftAsphalt', [108, 110, 122]), white = CP.Stack.material('liftLine', [251, 247, 234]), edge = CP.Stack.material('liftEdge', [85, 87, 97]);
    const slab = M('bridgeConcreteDark'), wall = M('bridgeConcrete'), steel = M('bridgeSteel');
    // the span: the road on top just as it is either side, with its white edge lines and the dashes down the middle, a concrete wall and a
    // steel rail each side, and the slab's thick edge. One stretch at a time, between the points of its road
    let run = 0;
    this.mesh = CP.Props.make(m => {
      for (let n = nA; n < nB; n++) {
        const [ax, ay] = line[n], [bx, by] = line[n + 1], len = Math.hypot(bx - ax, by - ay) || 1, ux = -(by - ay) / len, uy = (bx - ax) / len, za = zs[n] + .03, zb = zs[n + 1] + .03;
        const at = (o, z, end) => local((end ? bx : ax) / U + ux * o, (end ? by : ay) / U + uy * o, z), strip = (o0, o1, mat) => m.face([at(o0, za), at(o1, za), at(o1, zb, 1), at(o0, zb, 1)], mat, { normal: [0, 0, 1] });
        const dash = (run % 3.5) < 2.5;
        run += len / U;
        strip(-half, -1.44, edge); strip(-1.44, -1.31, white); strip(-1.31, -.06, asphalt); strip(-.06, .06, dash ? white : asphalt); strip(.06, 1.31, asphalt); strip(1.31, 1.44, white); strip(1.44, half, edge);
        for (const side of [-1, 1]) {
          const o = side * half, i = side * (half - .14);
          m.face([at(o, za - .55), at(o, zb - .55, 1), at(o, zb, 1), at(o, za)], slab, { normal: [ux * side, uy * side, 0] });
          m.face([at(i, za), at(i, zb, 1), at(i, zb + .3, 1), at(i, za + .3)], wall, { normal: [-ux * side, -uy * side, 0] });
          m.face([at(o, za), at(o, zb, 1), at(o, zb + .3, 1), at(o, za + .3)], wall, { normal: [ux * side, uy * side, 0] });
          m.face([at(i, za + .3), at(i, zb + .3, 1), at(o, zb + .3, 1), at(o, za + .3)], wall, { normal: [0, 0, 1] });
          const r = side * (half - .07);
          m.tube(at(r, za + .5), at(r, zb + .5, 1), .03, .03, steel, { sides: 4, caps: false });
          if ((n - nA) % 3 === 0) m.tube(at(r, za + .3), at(r, za + .5), .025, .025, steel, { sides: 4, caps: false });
        }
      }
      // its two ends, which show once it's up
      for (const [n, sign] of [[nA, -1], [nB, 1]]) {
        const [x, y] = line[n], z = zs[n] + .03, p = (o, zz) => local(x / U - s * o, y / U + c * o, zz);
        m.face([p(-half, z - .55), p(half, z - .55), p(half, z), p(-half, z)], slab, { normal: [c * sign, s * sign, 0] });
      }
    });
    this.model = new Float32Array(16);
    this.item = CP.Stack.item({ mesh: this.mesh, model: this.model, hint: 1 });
    // what stands still: a pair of steel towers at each end of the span, on piers in the water, joined across the road at the top and along
    // each side over the span, with a little machine house on each top; the approaches' cut ends; and a barrier post either side
    const tower = M('railBeam'), dark = M('railBeamDark'), house = M('vWhite'), g = new CP.Mesh(), T = CP.Terrain;
    const top = this.cz + up + 2.6, wx = (x, y, o) => [x / U - s * o, y / U + c * o];
    const ends = [[A, -1], [B, 1]], legs = [];
    for (const [P, sign] of ends) for (const side of [-1, 1]) {
      const [x, y] = wx(P[0] + c * sign * 4, P[1] + s * sign * 4, side * (half + .38));
      legs.push([x, y, sign, side]);
      g.box(x - .45, y - .45, -.8, x + .45, y + .45, .6, M('bridgeConcrete'));
      g.box(x - .2, y - .2, .6, x + .2, y + .2, top, tower);
      // braced like a lattice: a cross on its outer face every couple of units
      for (let z = .9; z < top - 1; z += 1.6) g.box(x - .22, y - .22, z, x + .22, y + .22, z + .08, dark);
      g.ball([x, y, top + .32], .07, M('flagRed'));
      T.addBox(x * U - 6, y * U - 6, 12, 12);
    }
    const leg = (sign, side) => legs.find(q => q[2] === sign && q[3] === side);
    for (const sign of [-1, 1]) {
      // the beam across the road at the top, and the machine house on it
      const [x0, y0] = leg(sign, -1), [x1, y1] = leg(sign, 1);
      g.tube([x0, y0, top - .15], [x1, y1, top - .15], .2, .2, tower, { sides: 4 });
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = .7, d = half + .2;
      const corner = (a, b, z) => [mx + c * a - s * b, my + s * a + c * b, z];
      g.face([corner(-w, -d, top), corner(w, -d, top), corner(w, d, top), corner(-w, d, top)], house, { normal: [0, 0, 1] });
      for (const [a0, b0, a1, b1, nx, ny] of [[-w, -d, w, -d, s, -c], [w, -d, w, d, c, s], [w, d, -w, d, -s, c], [-w, d, -w, -d, -c, -s]]) g.face([corner(a0, b0, top), corner(a1, b1, top), corner(a1, b1, top + .75), corner(a0, b0, top + .75)], house, { normal: [nx, ny, 0] });
      g.face([corner(-w - .1, -d - .1, top + .75), corner(w + .1, -d - .1, top + .75), corner(w + .1, d + .1, top + .75), corner(-w - .1, d + .1, top + .75)], dark, { normal: [0, 0, 1] });
    }
    // the girders along each side over the span, joining the towers
    for (const side of [-1, 1]) { const [x0, y0] = leg(-1, side), [x1, y1] = leg(1, side); g.tube([x0, y0, top - .15], [x1, y1, top - .15], .16, .16, tower, { sides: 4 }); }
    // the approaches' cut ends, under where the span meets them, which only show while it's up
    const cuts = new CP.Mesh();
    for (const [P, sign] of ends) {
      const p = (o, z) => [P[0] / U - s * o, P[1] / U + c * o, z], n = P === A ? nA : nB, z = zs[n] + .03;
      cuts.face([p(-half, z - .55), p(half, z - .55), p(half, z), p(-half, z)], M('bridgeConcreteDark'), { normal: [-c * sign, -s * sign, 0] });
    }
    // a barrier post on each approach, on the left of the traffic coming up to it, with its lamps facing along the road. Like a level crossing
    // on a wide road in Japan, the barrier only closes the lane going in, so whoever's already past it on the way off can still get out
    const reach = half - .15, parts = CP.Rail.parts, make = CP.Props.make, back = lift.plan.back || 6.4;
    this.back = back;
    this.barriers = [0, 1, 2, 3, 4, 5].map(k => make(m => parts.barrier(m, M, k, reach)));
    this.lamps = [0, 1, 2].map(k => make(m => parts.lampHead(m, M, k)));
    // and right across the road at the span's two ends while it's off the ground, so nobody rides out into the gap
    this.ends = ends.map(([P]) => { const across = []; for (let o = -half + .2; o <= half - .2; o += .3) across.push([P[0] - s * o * U, P[1] + c * o * U]); return { x: P[0], y: P[1], closed: false, line: across, boxes: null }; });
    for (const [P, sign] of ends) {
      // coming up to the span from this end, which way the traffic heads, and its left
      const hx = -c * sign, hy = -s * sign, lx = hy, ly = -hx;
      const gx = P[0] / U + c * sign * back, gy = P[1] / U + s * sign * back, n = P === A ? Math.max(0, nA - Math.round(back * U / 5)) : Math.min(line.length - 1, nB + Math.round(back * U / 5)), z = zs[n] + .03;
      const px = gx + lx * (half - .3), py = gy + ly * (half - .3);
      for (let k = 0; k < 8; k++) g.tube([px, py, z + k * .2], [px, py, z + (k + 1) * .2], .05, .05, M(k % 2 ? 'railYellow' : 'vBlack'));
      g.box(px - .07, py - .07, z + .62, px + .07, py + .07, z + .96, M('vGrey'));
      const barrier = new Float32Array(16), lamps = new Float32Array(16), toRoad = Math.atan2(lx, -ly);
      CP.Stack.pose(barrier, px, py, z, toRoad);
      CP.Stack.pose(lamps, px, py, z, this.yaw);
      // where the barrier lies across the lane going in, from the kerb to just over the middle, for what stops you
      const line2 = [];
      for (let o = -.2; o <= half - .25; o += .3) line2.push([(gx + lx * o) * U, (gy + ly * o) * U]);
      this.gates.push({ x: gx * U, y: gy * U, closed: false, line: line2, boxes: null, barrier, lamps, barrierItem: CP.Stack.item({ mesh: this.barriers[0], model: barrier, hint: 1 }), lampItem: CP.Stack.item({ mesh: this.lamps[0], model: lamps, hint: 1 }) });
    }
    CP.Stack.addStatic(g.ops);
    // down and still, the span is the bridge's own deck, built with the rest in props.js, so it's the very same road as either side, markings,
    // snow and all, and whatever's on it is drawn just as on any bridge. While it moves, that's put out of sight and the model shows instead
    this.fixed = lift.mesh ? CP.Stack.addStatic(lift.mesh.ops) : [];
    this.cuts = CP.Stack.addStatic(cuts.ops);
    this.still = null;
    this.down = 0;      // the barriers, 0 up to 1 across the road
    this.raise = 0;     // the span, 0 down to 1 all the way up
    this.wanted = 0;    // seconds left of the ferry asking for it to go up
    this.flash = 0;
    this.place();
  }
  // the ferry, coming: asked again every moment it's near, and it comes down once it isn't
  ask() { this.wanted = .4; }
  isUp() { return this.on && this.raise >= 1; }
  // nobody's between the barriers, so it can go up: no car, and not you. Whoever's there when they come down is on the way over or off
  clear() {
    const U = CP.U, reach = this.long + this.back - .3, inside = (x, y) => { const dx = x / U - this.cx, dy = y / U - this.cy, a = dx * Math.cos(this.yaw) + dy * Math.sin(this.yaw), b = -dx * Math.sin(this.yaw) + dy * Math.cos(this.yaw); return Math.abs(a) < reach && Math.abs(b) < this.half + .8; };
    const m = this.world.moped, cars = (this.world.traffic && this.world.traffic.cars) || [];
    return !inside(m.x, m.y) && !cars.some(car => !car.off && inside(car.x, car.y));
  }
  update(dt) {
    if (!this.on) return;
    const TN = CONTENT.tuning.lift;
    this.wanted -= dt;
    if (this.wanted > 0) {
      // barriers down first, then up it goes, once nobody's on it
      if (this.raise > 0 || (this.down >= 1 && this.clear())) { this.down = 1; this.raise = Math.min(1, this.raise + dt / TN.rise); } else this.down = Math.min(1, this.down + dt / TN.gates);
    } else if (this.raise > 0) this.raise = Math.max(0, this.raise - dt / TN.rise);
    else this.down = Math.max(0, this.down - dt / TN.gates);
    // the barriers keep you and the traffic off while it's not down and still, and the lamps flash, in turn. The span's ends are shut while
    // it's off the ground
    const closed = this.down > .05 || this.raise > 0, shut = this.down > .55 || this.raise > 0, gap = this.raise > 0;
    this.flash = closed ? this.flash + dt : 0;
    const lit = closed ? 1 + (Math.floor(this.flash / CONTENT.tuning.rail.flash) % 2) : 0, step = Math.round(this.down * 5);
    const boxes = (gt, on) => {
      if (on && !gt.boxes) gt.boxes = gt.line.map(([x, y]) => CP.Terrain.addBox(x - 2.5, y - 2.5, 5, 5));
      if (!on && gt.boxes) { for (const b of gt.boxes) CP.Terrain.removeBox(b); gt.boxes = null; }
    };
    for (const gt of this.gates) {
      gt.closed = closed;
      boxes(gt, shut);
      gt.barrierItem.mesh = this.barriers[step];
      gt.lampItem.mesh = this.lamps[lit];
    }
    for (const e of this.ends) { e.closed = gap; boxes(e, gap); }
    // the bell, near enough to hear, kept so world.update can ring it with any crossing's
    const m = this.world.moped;
    this.bell = closed ? Math.max(0, 1 - Math.hypot(this.cx * CP.U - m.x, this.cy * CP.U - m.y) / 460) : 0;
    // up high, it goes down after the ferry passing under it, so it's drawn over the boat
    const ferry = this.world.ferry, boat = ferry && ferry.trip;
    this.item.over = this.raise > .25 && boat && Math.hypot(boat.x - this.cx, boat.y - this.cy) < 12 ? [ferry.item, ferry.top] : null;
    this.place();
  }
  place() {
    const k = this.raise, e = k * k * (3 - 2 * k), still = k <= 0;
    CP.Stack.pose(this.model, this.cx, this.cy, this.base + this.up * e, this.yaw);
    // the deck or the model: the deck's shadow on the water goes with it. The model stays up until the deck's ready to be drawn, so it never
    // blinks out
    if (still !== this.still) {
      this.still = still;
      for (const o of this.fixed) { o.off = !still; o.noShadow = !still; }
      for (const o of this.cuts) o.off = still;
      CP.Stack.refresh(this.cx * CP.U, this.cy * CP.U, (this.long + 4) * CP.U);
    }
    this.item.hidden = still && this.fixed.every(o => o.model);
  }
};
