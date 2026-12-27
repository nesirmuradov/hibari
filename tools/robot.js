/* A robot that plays the game through, for checking that nothing gets stuck and how long things take. It sees only what a player sees:
   what's in the bag and the boxes. It rides the shortest way along the roads. Silent, and it doesn't wait for the screen.
   Paste into the console, or: (0, eval)(await (await fetch('tools/robot.js')).text()); then await CP.Robot.play(). */
'use strict';
CP.Robot = {
  // lets the page breathe every so often. Not with a timer: a tab that's out of sight only runs those once a second, and after a few minutes
  // once a minute, which made a whole game take a quarter of an hour
  breathe() { return new Promise(done => { const c = new MessageChannel(); c.port1.onmessage = () => done(); c.port2.postMessage(0); }); },
  // what to go to next: whatever's closest along the roads, of the deliveries, the people with parcels, and the post boxes
  target() {
    const post = CP.Post, world = CP.world, folk = world.folk, m = world.moped, far = (x, y) => CP.Route.seconds(m.x, m.y, x, y), options = [];
    for (const e of post.state.bag) {
      const job = post.job(e.id), p = folk.people[job.to], via = world.guide.byTrain(e.id, p);
      if (post.parcelOf(e.id).puppy && post.state.mochi !== 'follow') options.push({ x: folk.mochi.x, y: folk.mochi.y, why: 'find Mochi', weight: 1 });
      // the first long ride goes by train, the way the trail shows: to the platform, where it picks the station by where it's going (prompt 22)
      else if (via) options.push({ x: via.x, y: via.y, why: 'the train for ' + e.id, weight: 1, train: p });
      // express post first: its clock doesn't start again at a stop (0.281v)
      else options.push({ x: p.x, y: p.y, why: 'deliver ' + e.id, weight: post.kindOf(e.id) === 'express' ? .55 : 1 });
    }
    // Captain Nagi's lap of the bay, once he's had his letter: onto Hibari's pier and E, as anyone would
    const port = world.ferry.ports.find(q => q.id === 'hibari');
    if (port && world.ferry.lapReady(port)) options.push({ x: port.x, y: port.y, why: 'Nagi\'s lap of the bay', weight: .9, port });
    for (const job of post.heldByAnyone()) if (post.fits(job.id)) { const p = folk.people[job.source]; options.push({ x: p.x, y: p.y, why: 'pick up ' + job.id, weight: 1.3 }); }
    if (post.inBox().some(j => post.fits(j.id))) for (const b of folk.openBoxes()) options.push({ x: b.x, y: b.y, why: 'post box', weight: post.state.bag.length ? 1.6 : 1, box: b });
    // it spends its coins down its list, in order, as soon as it can: a vehicle, or the engine
    if (this.shopping && this.wanted()) options.push({ x: folk.shed.x, y: folk.shed.y, why: 'the shed for ' + this.wanted(), weight: .8 });
    if (!options.length) return null;
    options.sort((a, b) => far(a.x, a.y) * a.weight - far(b.x, b.y) * b.weight);
    return options[0];
  },
  // the next thing on its shopping list it can afford, if it's at the shed yet: a vehicle's id, or 'engine'
  wanted() {
    const post = CP.Post;
    for (const want of this.ladder || []) {
      if (want === 'engine') { if (post.nextEngine() === undefined) continue; return post.nextEngine() <= post.state.coins ? 'engine' : null; }
      if (post.state.vehicles.includes(want)) continue;
      const v = post.vehicleOf(want);
      return post.available(v) && v.price <= post.state.coins ? want : null;
    }
    return null;
  },
  // whatever card is up: at the shed it buys what's on its list and rides the newest thing it has. The cargo card keeps where things went. Anything else gets the usual key
  answer() {
    const post = CP.Post;
    if (document.querySelector('.shedpanel')) {
      for (let want = this.wanted(); want; want = this.wanted()) {
        if (want === 'engine') post.buy(); else { post.buyVehicle(want); (this.bought || []).push(`${want} at ${Math.round(this.t || 0)}s`); }
      }
      const newest = (this.ladder || []).filter(id => id !== 'engine' && post.state.vehicles.includes(id)).pop();
      if (newest && newest !== post.state.vehicle && !post.ride(newest)) (this.bought || []).push(`couldn't get on ${newest} at ${Math.round(this.t || 0)}s`);
      CP.Input.press('Escape');
      return;
    }
    if (document.querySelector('.cargopanel:not(.boxmode)')) { CP.Input.press('Escape'); return; }
    // a station's map, on the way to a train: the station nearest where it's going. Any other time, not now
    const pick = CP.UI.mapPick && CP.UI.mapPick();
    if (pick && !pick.ferry) {
      // with Auto driving, nothing has said where it's going: the first train ride is to Mio's, the way the lesson says
      const lesson = post.carrying('b1') && !post.state.hints.trainRide ? CP.world.folk.people.mio : null, goal = (this.goal && this.goal.train) || lesson, stop = goal && pick.stops.slice().sort((a, b) => { const p = a.run.stations[a.i].mid, q = b.run.stations[b.i].mid; return Math.hypot(p[0] - goal.x, p[1] - goal.y) - Math.hypot(q[0] - goal.x, q[1] - goal.y); })[0];
      if (stop) { pick.picked = true; CP.UI.toggleMap(); pick.go(stop); (this.rides || []).push(`train to ${CP.world.railway.runs.find(r => r === stop.run).stations[stop.i].id} at ${Math.round(this.t || 0)}s`); return; }
      CP.Input.press('Escape');
      return;
    }
    CP.Input.press('Enter');
  },
  // ladder: what it saves up for, in order. It starts on the kick scooter, and Biscuit comes as Genzo's gift after job x1. ['postscoot'] plays it
  // the way the story means: the red post scooter first, then Biscuit
  async play({ max = 900, dt = 1 / 30, gentleWithMochi = true, onEvent = null, shopping = true, ladder = ['postscoot', 'engine', 'keitruck', 'engine', 'posttrike', 'engine', 'parcelvan'] } = {}) {
    CP.Audio.unlock = () => {};
    this.shopping = shopping;
    this.ladder = ladder;
    this.bought = [];
    this.rides = [];
    this.t = 0;
    const world = CP.world, post = CP.Post, m = world.moped, log = [], R = CP.Route;
    let wander = 0, stuckAt = '', t = 0, goal = null, line = null, lineAt = 0, last = { x: m.x, y: m.y, t: 0 }, unstick = 0, pressAt = 0, doorAt = 0, bumps = 0, seenDone = new Set(Object.keys(post.state.done));
    CP.bus.on('post', () => {});
    const realBump = m.bump.bind(m);
    m.bump = s => { bumps++; realBump(s); };
    while (t < max) {
      // cards and big moments: read them at reading speed, then move on
      if (CP.Input.inModal()) {
        CP.Input.world = null;
        if (t > pressAt) {
          pressAt = t + 1.1;
          this.answer();
          if (onEvent) await onEvent('card', t);
        }
      } else if (!CP.Input.held && !world.story.moment) {
        if (t > lineAt || !goal) {
          lineAt = t + 1;
          const next = this.target();
          if (!next) {
            if (CONTENT.jobs.every(j => j.side || post.did(j.id)) && !world.story.timers.length) break;
          } else {
            if (!goal || goal.why !== next.why) log.push(`${t.toFixed(0)}s: ${next.why}`);
            goal = this.goal = next;
            // to a platform it follows the trail the game draws, which goes by the station's own paved way. The roads alone led it to the
            // fence beside the track, from some sides, and it never got on
            const trail = goal.train && world.guide.trails.find(q => q.want && q.want.train), far = trail ? trail.line : null;
            line = far ? Array.from({ length: Math.ceil((far.n - trail.at) / 4) + 1 }, (_, k) => { const i = Math.min(far.n - 1, trail.at + k * 4); return [far.xs[i], far.ys[i]]; }) : R.way(m.x, m.y, goal.x, goal.y);
            goal.byTrail = !!far;
          }
        }
        if (goal) {
          const near = Math.hypot(goal.x - m.x, goal.y - m.y), at = near < (goal.byTrail ? 30 : 90) && R.clear(m.x, m.y, goal.x, goal.y) ? [goal.x, goal.y] : R.ahead(line, m.x, m.y, goal.byTrail ? 28 : 60), dx = at[0] - m.x, dy = at[1] - m.y, d = Math.hypot(dx, dy) || 1, slow = gentleWithMochi && post.state.mochi === 'follow' ? .55 : 1;
          CP.Input.world = { x: dx / d * slow, y: dy / d * slow };
          // a level crossing shut just ahead: it waits, as anyone would. It used to push at the barrier, decide it was stuck, and go off to look for
          // another way, sometimes into a corner it couldn't get out of. On the rails already, it keeps going and gets off them
          const gate = CP.Rail.crossings.find(c => { const cx = c.x - m.x, cy = c.y - m.y, far = Math.hypot(cx, cy) || 1; return c.closed && far < 100 && (cx * dx + cy * dy) / (far * d) > .7 && !CP.Rail.onTrack(c, m.x, m.y, m.F.box[0]); });
          if (gate) { CP.Input.world = { x: 0, y: 0 }; last = { x: m.x, y: m.y, t }; }
          // stuck against something: back off and try a little to one side
          if (t > unstick && t - last.t > 3) {
            if (Math.hypot(m.x - last.x, m.y - last.y) < 12) { const here = `${(m.x / 16).toFixed(0)}, ${(m.y / 16).toFixed(0)}`; if (here !== stuckAt) log.push(`${t.toFixed(0)}s: stuck at ${here} going for ${goal.why}`); stuckAt = here; unstick = t + 1.4; wander = Math.random() * 6.283; }
            last = { x: m.x, y: m.y, t };
          }
          if (t < unstick) CP.Input.world = { x: Math.cos(wander), y: Math.sin(wander) };
          // at the post box or the shed it was going to: E opens it, as it would for anyone
          const door = world.story.door;
          if (door && t > doorAt && ((goal.box && door.box === goal.box) || (goal.why.startsWith('the shed') && door.kind === 'shed') || (goal.port && door.port === goal.port))) { doorAt = t + 1.5; CP.bus.emit('key', { code: 'KeyE' }); }
        } else CP.Input.world = null;
      }
      CP.step(dt);
      t += dt;
      this.t = t;
      for (const id of Object.keys(post.state.done)) if (!seenDone.has(id)) { seenDone.add(id); const d = post.state.done[id]; log.push(`${t.toFixed(0)}s: delivered ${id}, ${d.stamps} stamps${d.care ? '' : ', no care'}${d.swift ? '' : ', not swift'}, took ${d.time}s`); if (onEvent) await onEvent(id, t); }
      if (Math.floor(t / dt) % 90 === 0) await this.breathe();
    }
    CP.Input.world = null;
    m.bump = realBump;
    return { seconds: Math.round(t), stamps: post.state.stamps, best: post.best(), coins: post.state.coins, done: Object.keys(post.state.done).filter(id => !post.job(id).side).length, of: CONTENT.jobs.filter(j => !j.side).length, bumps, roads: post.state.roads, vehicle: post.state.vehicle, bought: this.bought, rides: this.rides, log };
  },
  // no robot steering at all: Biscuit drives itself, and all this does is press the button again if it hands back, and answer the cards
  async auto({ max = 1500, dt = 1 / 30 } = {}) {
    CP.Audio.unlock = () => {};
    const world = CP.world, post = CP.Post, m = world.moped, pilot = world.pilot, log = [], realBump = m.bump.bind(m), realHonk = world.honk.bind(world), realStop = pilot.stop.bind(pilot);
    let t = 0, pressAt = 0, doorAt = 0, bumps = 0, honks = 0, handedBack = 0, furthestStill = 0, stillFor = 0, seenDone = new Set(Object.keys(post.state.done));
    m.bump = s => { bumps++; log.push(`${t.toFixed(0)}s: bump at ${(m.x / 16).toFixed(0)}, ${(m.y / 16).toFixed(0)}`); realBump(s); };
    world.honk = () => { honks++; realHonk(); };
    // when Auto gives up, everything round it is written down: where it was going, the last few seconds of where it's been, what's solid
    // near it and what's on the road, so a stall that only happens once in a game can still be understood afterwards
    const trace = [], stalls = this.stalls = [];
    const whyStuck = words => {
      const P = CONTENT.ui.pilot;
      if (words !== P.stuck && words !== P.waited) return;
      const tr = world.guide.trails.find(q => q.key === pilot.key), U = 16, near = [];
      for (let j = -6; j <= 6; j++) { let row = ''; for (let i = -6; i <= 6; i++) row += CP.Terrain.blocked(m.x + i * 6, m.y + j * 6) ? '#' : CP.Land.onRoad(m.x + i * 6, m.y + j * 6) ? '=' : '.'; near.push(row); }
      stalls.push({
        t: Math.round(t), words, at: [+(m.x / U).toFixed(2), +(m.y / U).toFixed(2)], heading: +m.heading.toFixed(2), on: post.state.vehicle, surface: CP.Terrain.surfaceAt(m.x, m.y),
        going: pilot.key, to: tr ? [+(tr.x / U).toFixed(1), +(tr.y / U).toFixed(1)] : null, left: tr ? Math.round(tr.left) : null, off: tr ? Math.round(tr.off) : null, narrow: tr ? Math.round(tr.narrow || 0) : null,
        next: tr ? Array.from({ length: 8 }, (_, k) => { const i = Math.min(tr.line.n - 1, tr.at + k * 4); return [+(tr.line.xs[i] / U).toFixed(2), +(tr.line.ys[i] / U).toFixed(2)]; }) : null,
        bag: post.state.bag.map(e => e.id), tries: pilot.tries, waiting: +(pilot.waiting || 0).toFixed(1),
        cars: world.traffic.cars.filter(c => !c.off && Math.hypot(c.x - m.x, c.y - m.y) < 160).map(c => [c.kind, +(c.x / U).toFixed(1), +(c.y / U).toFixed(1), Math.round(c.speed)]),
        mochi: post.state.mochi, trace: trace.slice(-30), near,
      });
    };
    pilot.stop = words => { if (words) { handedBack++; whyStuck(words); log.push(`${t.toFixed(0)}s: handed back at ${(m.x / 16).toFixed(0)}, ${(m.y / 16).toFixed(0)}: ${words}`); } realStop(words); };
    while (t < max) {
      if (CP.Input.inModal()) {
        if (t > pressAt) { pressAt = t + 1.1; this.answer(); }
      } else if (!CP.Input.held && !world.story.moment) {
        // Auto brings you to a post box or the shed and hands back: E opens it
        if (world.story.door && !pilot.on && t > doorAt) { doorAt = t + 1.5; CP.bus.emit('key', { code: 'KeyE' }); }
        if (!pilot.on && world.guide.trails.length) pilot.start();
        if (!pilot.on && CONTENT.jobs.every(j => j.side || post.did(j.id)) && !world.story.timers.length) break;
        if (pilot.on && m.speed() < 6) { stillFor += dt; furthestStill = Math.max(furthestStill, stillFor); } else stillFor = 0;
      }
      CP.step(dt);
      t += dt;
      if (Math.floor(t / dt) % 12 === 0) { trace.push([+(m.x / 16).toFixed(2), +(m.y / 16).toFixed(2), Math.round(m.speed()), pilot.on ? pilot.tries : -1]); if (trace.length > 60) trace.shift(); }
      for (const id of Object.keys(post.state.done)) if (!seenDone.has(id)) { seenDone.add(id); const d = post.state.done[id]; log.push(`${t.toFixed(0)}s: delivered ${id}, ${d.stamps} stamps${d.care ? '' : ', no care'}${d.swift ? '' : ', not swift'}, took ${d.time}s`); }
      if (Math.floor(t / dt) % 90 === 0) await this.breathe();
    }
    m.bump = realBump;
    world.honk = realHonk;
    pilot.stop = realStop;
    return { seconds: Math.round(t), stamps: post.state.stamps, best: post.best(), coins: post.state.coins, done: Object.keys(post.state.done).filter(id => !post.job(id).side).length, of: CONTENT.jobs.filter(j => !j.side).length, bumps, honks, handedBack, longestStop: +furthestStill.toFixed(1), roads: post.state.roads, stalls, log };
  },
};
