/* The director: rides up to people and boxes turn into hand-overs and cards, the place changes, and the big moments stop you. The
   rules of what's owed are in post.js, the words are in content.js, and the people are in world/folk.js. */
'use strict';
CP.Story = class {
  constructor(world) {
    this.world = world;
    this.timers = [];
    this.moment = false;   // a big moment is under way
    this.seenNew = CP.Post.inBox().length;
    this.saveAt = 0;
    this.steamAt = 0;
    this.fullWarned = {};
    // what E opens just now: the shed or a post box, while you're in its ring
    this.door = null;
    CP.bus.on('mochiSat', () => CP.UI.hint(CP.words(CONTENT.ui.hints.puppySat)));
    // how long the ride is from here to where something aboard is going, for the swift clocks, which start again at every stop (0.251v).
    // Mochi's is the ride to wherever he's got to, until he's at your heels
    CP.Post.reckon = id => {
      const post = CP.Post, job = post.job(id), folk = this.world.folk, m = this.world.moped, p = post.parcelOf(id).puppy && post.state.mochi !== 'follow' ? folk.mochi : folk.people[job.to];
      return p ? CP.Route.seconds(m.x, m.y, p.x, p.y) + (job.extra || 0) : NaN;
    };
    // E opens what you're at; with nothing to open, it throws a letter, if there's somebody to throw one to (0.281v)
    CP.bus.on('key', e => { if (e.code === 'KeyE') { if (!this.door && this.tryToss()) return; this.openDoor(); } });
    // who a plain letter could be thrown to just now: { job, p }. Kept apart from `door`, which the test robot reads
    this.tossTarget = null;
    this.tossChain = 0;
    this.tossAt = -999;
    // the ending's been and gone without everything found: finding the last of it opens up free ride then, as the ending would have
    CP.bus.on('found', () => {
      if (CP.Unlocks.state.everything || !CP.Post.did('z2') || !CP.Post.foundAll()) return;
      CP.Unlocks.finish(true);
      // after the card for what was found (a lost page's stays up till you close it), and after the whole-map hint the last torii brings
      this.whenFree(9, () => CP.UI.hint(CP.words(CONTENT.ui.again.freeHow), 6), true);
    });
  }
  later(seconds, fn) { this.timers.push({ left: seconds, fn }); }
  // the same, but it waits while a card is up, so what it starts never lands on top of one. calm: and while a big moment's under way too, for
  // a story card (not for what a job that stops everything starts itself, which is the moment)
  whenFree(seconds, fn, calm = false) { const go = () => (CP.Input.held > 0 || (calm && this.moment) ? this.later(.1, go) : fn()); this.later(seconds, go); }
  wait(seconds) { return new Promise(done => this.later(seconds, done)); }
  // says something over someone's head without stopping anything
  // o: passed on to the bubble. mood: the face that goes with them
  speak(p, lines, o) { CP.UI.hush(p); for (const text of lines) CP.UI.say(p, text, o); }
  /* ---------- starting up ---------- */
  async begin() {
    const post = CP.Post, folk = this.world.folk;
    // for testing: straight to the ending. The sack goes in your bag, beside Genzo, and handing it over plays the rest
    if (post.state.hints.testEnding) {
      delete post.state.hints.testEnding;
      const g = folk.people.genzo;
      this.world.teleport(g.x + 26, g.y + 10);
      this.world.moped.heading = Math.PI;
      post.take('z2', 60);
      return;
    }
    if (post.state.opened) { this.greet = true; return; }
    await this.opening();
  }
  // once the title card has gone, the first time: the keys again for anyone coming back, or that part of the save couldn't be read
  welcome() {
    if (CP.Post.mended) CP.UI.hint(CONTENT.ui.saveMended, 9);
    else if (this.greet) CP.UI.hint(CP.words(CONTENT.ui.hints.ride), 6);
    this.greet = false;
  }
  /* ---------- the opening: a kid on a kick scooter, a shed full of things to ride, and an old man who's been waiting ---------- */
  async opening() {
    const W = CONTENT.story.opening, O = PLAN.opening, world = this.world, folk = world.folk, m = world.moped, U = CP.U, post = CP.Post, genzo = folk.people.genzo, H = CONTENT.ui.hints;
    // Pip, saying something: the words sit underneath, so that the shed stays in sight
    const pip = { id: 'pip', narrator: true, name: 'Pip', voice: 250, below: true };
    this.moment = true;
    // off the first train at Hibari: the train's in, and Pip's on the platform. It goes on its way, and Pip rides out to the road
    const railway = world.railway, run = railway.runs[0], i = run.stations.findIndex(q => q.id === O.station), st = run.stations[i];
    if (st) {
      // at the end of the platform with the way out, where getting off a train puts you, facing the way
      const e = Math.sign(st.walkS - st.s) || 1, R = CP.Land.rails, x = st.mid[0] + st.ux * e * (R.platformLong - 22), y = st.mid[1] + st.uy * e * (R.platformLong - 22), [wx, wy] = st.way[1];
      world.teleport(x, y);
      m.heading = Math.atan2(wy - y, wx - x);
      railway.arrive(run, i);
    }
    await this.wait(.8);
    await CP.UI.scene(W.arrive, { narrator: true });
    if (st) for (const [x, y] of st.way.slice(1)) await this.driveTo(x, y, .55);
    // along the road, and in to look at the shed
    for (const [k, [x, y, pace]] of O.way.entries()) await this.driveTo(x * U, y * U, pace, k === O.way.length - 1);
    await this.turnTo(O.face);
    // a long look first
    await this.wait(1.6);
    await CP.UI.scene(W.look, pip);
    await this.wait(.3);
    folk.hop(genzo);
    await CP.UI.scene(W.call, genzo);
    // over to him
    await this.driveTo(O.genzo[0] * U, O.genzo[1] * U, 1, true);
    await this.turnTo(Math.atan2(genzo.y - m.y, genzo.x - m.x));
    await CP.UI.scene(W.ask, genzo);
    await CP.UI.scene(W.age, pip);
    await CP.UI.scene(W.talk, genzo);
    await CP.UI.scene(W.helmet, genzo);
    // on it goes, and the straw hat goes in the bag
    this.helmetOn = true;
    m.repaint();
    CP.Audio.pickup();
    await this.wait(.8);
    await CP.UI.scene(W.offer, genzo);
    post.state.opened = true;
    post.save();
    // the shed's just there: riding off past it shouldn't open it
    folk.shed.inside = this.near(folk.shed, CONTENT.tuning.ringBox);
    this.moment = false;
    CP.Audio.pickup();
    this.speak(genzo, CONTENT.story.afterOpening);
    CP.UI.refresh();
    CP.UI.hint(CP.words(H.box), 7);
  }
  // in a scene, Pip rides somewhere on their own: to (x, y) in map pixels, at a share of full speed. stop: slow down and stop there, instead of
  // riding on through to the next place. Gives up after a while, so nothing in the way can hold a scene up for ever
  driveTo(x, y, pace = .6, stop = false) {
    return new Promise(done => { this.goal = { x, y, pace, stop, done, left: 14 }; });
  }
  // and turns on the spot to face a way, gently
  turnTo(heading) {
    return new Promise(done => { this.turning = { heading, done }; });
  }
  steerScene(dt) {
    const m = this.world.moped, g = this.goal, t = this.turning;
    this.drive = null;
    if (g) {
      const dx = g.x - m.x, dy = g.y - m.y, d = Math.hypot(dx, dy);
      g.left -= dt;
      if (d < (g.stop ? 4 : 14) || g.left < 0) { this.goal = null; g.done(); } else { const k = g.pace * (g.stop ? CP.clamp(d / 48, .1, 1) : 1); this.drive = { x: dx / d * k, y: dy / d * k }; }
    }
    if (t && m.speed() < 20) {
      const diff = Math.atan2(Math.sin(t.heading - m.heading), Math.cos(t.heading - m.heading));
      if (Math.abs(diff) < .03) { m.heading = t.heading; this.turning = null; t.done(); } else m.heading += CP.clamp(diff, -2.6 * dt, 2.6 * dt);
    }
  }
  /* ---------- riding up to things ---------- */
  near(p, reach) {
    const m = this.world.moped;
    return Math.hypot(p.x - m.x, p.y - m.y) < reach * CP.U;
  }
  // on a train or the ferry, being carried
  aboard() { const w = this.world; return !!((w.railway && w.railway.aboard) || (w.ferry && w.ferry.aboard)); }
  check() {
    // nothing gets handed over from a moving train, or from the ferry
    if (this.aboard()) { this.setDoor(null); this.setToss(null); return; }
    const post = CP.Post, folk = this.world.folk, T = CONTENT.tuning;
    // hand-overs, without stopping
    for (const e of post.state.bag.slice()) {
      const job = post.job(e.id), p = folk.people[job.to];
      // a clue (0.282v): no name and no trail until you're near whoever it's for. Then there's a chime, their ring shows, and it's a letter
      // like any other
      if (job.favour === 'clue' && !e.found && this.near(p, 14)) {
        e.found = true;
        post.restart();
        post.save();
        CP.Audio.chime();
        CP.UI.hint(CONTENT.ui.favours.found(p.name), 5);
        CP.bus.emit('post');
      }
      if (!this.near(p, T.ringPerson)) continue;
      // a postcard isn't handed over blank: the picture comes first
      if (job.favour === 'photo' && !e.snapped) { if (!this.photoSaid) { this.photoSaid = true; CP.UI.hint(CONTENT.ui.favours.photoFirst(CONTENT.ui.stickers.names[job.photo]), 5); } continue; }
      if (post.parcelOf(e.id).puppy && post.state.mochi !== 'follow') continue;
      this.arrive(job, p);
    }
    if (this.moment) { this.setDoor(null); this.setToss(null); return; }
    /* A plain letter can be thrown to whoever it's for as you ride by (0.281v): inside tossReach, on about the same level, with Space, or E
       when there's nothing to open. Riding right up still hands it over as it always did, so nothing ever depends on a throw. Not while Auto
       drives, and not anything fragile, warm, cold, big, alive, or that starts a scene */
    {
      const m = this.world.moped, L = CP.Land, here = L.heightAt(m.x, m.y);
      let toss = null, far = T.tossReach * CP.U;
      if (!this.world.pilot.on && !CP.Input.held) for (const e of post.state.bag) {
        const job = post.job(e.id), p = folk.people[job.to];
        if (!p || !this.tossable(job) || (p.away && p.away())) continue;
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d < far && Math.abs(L.heightAt(p.x, p.y) - here) < 2.2) { far = d; toss = { job, p }; }
      }
      this.setToss(toss);
    }
    // things people have ready for you
    for (const [id, p] of Object.entries(folk.people)) {
      const held = post.heldBy(id);
      if (!held.length || !this.near(p, T.ringPerson)) { if (!held.length || !this.near(p, T.ringPerson + 2)) this.fullWarned[id] = false; continue; }
      for (const job of held) {
        if (!post.fits(job.id)) {
          const H = CONTENT.ui.hints, what = CP.UI.sayParcel(job.id);
          // a passenger needs a seat. Anything else needs a box, and there may be one if things move round
          if (!this.fullWarned[id]) {
            this.fullWarned[id] = true;
            const v = post.vehicle(), on = v.id === 'biscuit' ? v.name : 'your ' + v.name.toLowerCase();
            // (two lines since 0.281v: nothing to sit on, or a seat with no room on it)
            if (post.parcelOf(job.id).passenger) this.speak(p, [post.seat() ? H.noRoom : H.noSeat]);
            // too big for any box on this vehicle: it can only be tied on top, with nothing else aboard
            else if (!post.fitsEmpty(job.id)) CP.UI.hint(H.tooBig(p.name, what, on), 6);
            else CP.UI.hint(CP.isTouch() ? H.fullTouch(p.name, what) : H.full(p.name, what), 4.5);
          }
          continue;
        }
        this.pickUp(job, p);
      }
    }
    // Mochi, when you've been asked to find him
    if (post.carrying('b4') && post.state.mochi !== 'follow' && post.state.mochi !== 'home' && this.near(folk.mochi, 3.4)) this.foundMochi();
    // the shed and the post boxes don't open as you ride in: in their ring, E opens them, the same as C takes a picture. This is what E would
    // open just now. A post box once there's post in the boxes, or its postmark's still to be pressed (prompt 83), or you've post from a box
    // aboard that could go back in
    const shed = folk.shed;
    shed.inside = this.near(shed, T.ringBox);
    let door = shed.inside ? { kind: 'shed' } : null;
    for (const box of folk.boxes) {
      box.inside = this.near(box, T.ringBox);
      if (box.inside && !door && (post.inBox().length || post.fromBox() || post.boardExtras().length || !post.postmarkPressed(box.n))) door = { kind: 'box', box };
    }
    // and on a ferry port's pier, E calls the ferry, or says why it isn't running
    const ferry = this.world.ferry, port = ferry && !ferry.trip ? ferry.portAt(this.world.moped.x, this.world.moped.y) : null;
    if (port && !door) door = { kind: 'ferry', port };
    // a vehicle rack you've had built (0.283v): E changes what you ride. Its own kind of door, never 'shed' or 'box', which the robot opens
    for (const rack of folk.racks) {
      rack.inside = post.hasUpgrade(rack.id) && this.near(rack, T.ringBox);
      // a rack stands beside a post box, and their rings overlap: whichever you're nearer is the one E opens
      const m = this.world.moped, nearer = door && door.kind === 'box' && Math.hypot(rack.x - m.x, rack.y - m.y) < Math.hypot(door.box.x - m.x, door.box.y - m.y);
      if (rack.inside && (!door || nearer)) door = { kind: 'rack', rack };
    }
    this.setDoor(door);
  }
  tossable(job) {
    const def = CP.Post.parcelOf(job.id);
    return job.parcel === 'letter' && !def.meter && !def.bulky && !def.puppy && !def.passenger && !job.stops && !job.scene && (!job.kind || job.kind === 'plain');
  }
  setToss(t) {
    const was = this.tossTarget;
    this.tossTarget = t;
    if ((was && was.job.id) !== (t && t.job.id)) CP.UI.tossPrompt(t);
  }
  // Space, or E with nothing to open: the letter goes. Says whether one did
  tryToss() {
    const t = this.tossTarget;
    if (!t || this.moment || CP.Input.held || this.aboard() || !CP.Post.carrying(t.job.id)) return false;
    this.setToss(null);
    this.arrive(t.job, t.p, true);
    return true;
  }
  setDoor(door) {
    const was = this.door;
    if ((was && was.kind) === (door && door.kind) && (was && was.box) === (door && door.box) && (was && was.port) === (door && door.port) && (was && was.rack) === (door && door.rack)) return;
    this.door = door;
    CP.UI.doorPrompt(door);
  }
  // E: into the shed, open the post box you're at, or call the ferry
  openDoor() {
    const door = this.door;
    if (!door || CP.Input.held || this.moment || CP.Input.inModal()) return;
    if (door.kind === 'shed') CP.UI.openShed(); else if (door.kind === 'ferry') this.world.ferry.open(door.port); else if (door.kind === 'rack') CP.UI.openRack(); else CP.UI.openBox(door.box);
  }
  pickUp(job, p) {
    const m = this.world.moped, post = CP.Post, def = post.parcelOf(job.id), H = CONTENT.ui.hints;
    const e = post.take(job.id, CP.Route.seconds(m.x, m.y, this.world.folk.people[job.to].x, this.world.folk.people[job.to].y) + (job.extra || 0));
    CP.Audio.pickup();
    this.world.folk.hop(p);
    // anything that takes a box opens the cargo card, which would cover whoever's handing it over: so their words go on the card, with
    // their face, and whatever's unsaid when it shuts is finished over their head (0.278v)
    const packs = job.id !== 'z1' && post.sizeOf(job.id) > 0 && e.at !== 'top' && !this.world.pilot.on && !this.moment && !CP.UI.panelOpen();
    if (job.give && !packs) this.speak(p, job.give);
    this.world.folk.emote(p, 'bang', 1.4);
    // on she gets, and the sun goes down. If she wouldn't get on before, the ride home starts now
    if (job.id === 'z1') {
      CP.Sky.toEvening();
      m.repaint();
      if (!this.moment) { CP.Audio.fanfare(); CP.Music.cue('home'); CP.UI.say({ narrator: true }, CONTENT.story.hinata.ride); CP.UI.hint(CONTENT.story.hinata.hint, 5); }
    }
    // anything that takes a box: you decide where it goes, unless Biscuit's driving
    // (something tied on top has nowhere else to go, so there's nothing to choose)
    else if (packs) CP.Cargo.open({ place: job.id, giver: job.give ? p : null, lines: job.give });
    // what to know about it: tied on top because it's too big, how big it is the first time something that size comes along, and whether it's
    // fragile, warm, cold or bulky the first time. Two at most
    const said = [];
    if (e.at === 'top') said.push(post.hintOnce('onTop') ? H.onTop : H.onTopAgain);
    const size = def.size && { '2,1': 'long', '3,1': 'veryLong', '2,2': 'big' }[def.size.join()];
    if (size && post.hintOnce(size)) said.push(H[size]);
    const hint = def.meter || (def.bulky ? 'bulky' : null);
    if (hint && post.hintOnce(hint)) said.push(H[hint]);
    // and the first express or registered thing you're handed
    const kind = post.kindOf(job.id);
    if (kind !== 'plain' && post.hintOnce(kind)) said.push(H[kind]);
    if (said.length) CP.UI.hint(said.slice(0, 2).join(' '), 5.5);
  }
  foundMochi() {
    const post = CP.Post, d = this.world.folk.mochi;
    post.state.mochi = 'follow';
    // he's found: the walk home starts here, and so do the clocks. His own used to start at Aya's door, for a ride from her door to her
    // door: nine seconds, to go and find him and walk him back, so that stamp could never be had
    post.restart();
    post.save();
    d.hop = .3;
    CP.Audio.wan();
    CP.UI.say(d, 'wan!');
    CP.UI.hint(CP.words(post.hintOnce('puppy') ? CONTENT.ui.hints.puppy : CONTENT.ui.hints.puppyFound), 5);
    CP.bus.emit('post');
  }
  // tossed: it was thrown as you rode by
  arrive(job, p, tossed = false) {
    const post = CP.Post, folk = this.world.folk, def = post.parcelOf(job.id), before = post.inBox().length;
    // Okami's letter, come home with Hinata (prompt 19): Genzo reads it in the homecoming, not over the top of it
    const quiet = job.id === 'y3' && (post.carrying('z1') || this.moment);
    if (quiet) this.okamiHome = true;
    const result = post.deliver(job.id, tossed);
    // this one stops everything as it lands, so that what it opens up can't start without you
    if (job.stops) this.moment = true;
    if (!def.passenger) folk.fly(def.icon, p, tossed);
    // the first morning round is told about once the story's over (0.283v)
    if (job.id === 'z2') this.later(40, () => { if (post.hintOnce('roundsOpen')) CP.UI.hint(CONTENT.ui.favours.roundsOpen, 7); });
    // registered post is stamped as it's handed over
    if (result.kind === 'registered') this.later(.25, () => CP.Audio.hanko());
    // a throw: a high arc, gold where it lands, and a note that climbs with each one inside a minute
    if (tossed) {
      this.tossChain = this.world.clock - this.tossAt < 60 ? this.tossChain + 1 : 0;
      this.tossAt = this.world.clock;
      CP.Audio.toss(this.tossChain);
      this.later(.6, () => this.world.life.spark(p.x, p.y, 4));
    }
    folk.hop(p);
    CP.Audio.drop();
    CP.UI.thanks(result);
    // the first time something's handed over with more still aboard: what the blue bars are, and that they've just filled up again
    if (post.state.bag.length && post.hintOnce('swiftAgain')) this.later(4.4, () => CP.UI.hint(CONTENT.ui.hints.swiftAgain, 7));
    for (let k = 0; k < result.stamps; k++) this.later(.3 + k * .22, () => CP.Audio.stamp());
    this.later(.3 + result.stamps * .22, () => CP.Audio.coin());
    // with a pleased face, or a cross one, and a little sign over their head: a heart, or their own (bread for the baker), or a bead of
    // sweat for something that came to grief
    const hurt = !result.care && !!job.hurt;
    // (a lift is thanked for by whoever rode, `says`, right here where they got off: by now they're back at their own spot, far out of earshot)
    const rode = job.says && folk.people[job.says], m = this.world.moped;
    if (rode) p = { id: rode.id, name: rode.name, voice: rode.voice, x: m.x, y: m.y, top: 1.5 };
    if (!quiet) this.speak(p, hurt ? job.hurt : job.thanks, { mood: hurt ? 'grumpy' : 'happy' });
    if (!quiet) folk.emote(p, hurt ? 'sweat' : (CONTENT.people[p.id] && CONTENT.people[p.id].emote) || (result.stamps >= 3 ? 'heart' : 'note'));
    // what it changes happens right away, in front of you
    // (or in its own big moment, if it has one)
    this.whenFree(.45, () => { if (!job.scene) CP.Changes.apply(job.id); this.afterwards(job, p); });
    if (def.puppy) {
      post.state.mochi = 'home';
      const home = PLAN.mochi.home, d = folk.mochi;
      d.x = home[0] * CP.U; d.y = home[1] * CP.U; d.hop = .3;
      CP.UI.say(d, 'wan.', { wait: true });
    }
    const fresh = post.inBox().length - before;
    if (fresh > 0) this.later(3, () => CP.UI.hint(CONTENT.ui.hints.newLetters));
    if (post.wantsFirstVehicle() && post.hintOnce('shed')) this.later(5, () => CP.UI.hint(CONTENT.ui.hints.shed, 5));
    if (result.bonus && post.hintOnce('trip')) this.later(2, () => CP.UI.hint(CONTENT.ui.hints.trip, 3.6));
    if (post.hintOnce('read') && def.icon === 'letter') this.later(8, () => CP.UI.hint(CONTENT.ui.hints.read, 5));
    post.save();
  }
  // what follows from a job, beyond what's on the list of changes
  afterwards(job, p) {
    const folk = this.world.folk;
    if (job.id === 'b5') {
      // Tetsu's on the bench already. Haru gives it a moment, then goes and tells him what she thinks
      folk.seat('tetsu');
      const spot = PLAN.people.haru.sit;
      this.later(5, () => folk.walkTo('haru', spot.x, spot.y, () => folk.seat('haru')));
    }
    if (job.id === 'c2') this.openRoads(p);
    if (job.id === 's3') this.mendBridge(p);
    if (job.id === 's4') this.compareBoards();
    if (job.id === 's5') this.whenFree(1.6, () => { CP.Audio.fanfare(); CP.UI.storyCard(CONTENT.story.akabashi); }, true);
    if (job.id === 'x1') this.blueBlack();
    if (job.id === 'j1') { const f = this.world.folk; this.later(1.8, () => f.seat('sato')); }
    // once: the oil and the lantern handed to Teru at one stop are both "the last one" by the time this runs (0.277v)
    if (['j2', 'j4', 'l4', 'l5', 'l6'].includes(job.id) && ['j2', 'j4', 'l4', 'l5', 'l6'].every(CP.Post.did) && CP.Post.hintOnce('islesCard')) this.whenFree(4, () => { CP.Audio.fanfare(); CP.UI.storyCard(CONTENT.story.isles, true); }, true);
    if (job.id === 'x2') this.whenFree(4, () => { CP.Audio.fanfare(); CP.UI.storyCard(CONTENT.story.oldTown, true); }, true);
    if (job.id === 'y1') this.ploughRoad();
    if (job.id === 'y5') { const spot = PLAN.people.tomo.sit; this.later(3, () => folk.walkTo('tomo', spot.x, spot.y, () => folk.seat('tomo'))); }
    // the crew throw Mitsu the keys, and she has the rocks off the bridge before the reply's even written
    if (job.id === 'y11') {
      const [, x, y] = PLAN.before.y11[0];
      for (const [a, b] of [[0, 0], [-1, 1.4], [1, -1.4]]) this.world.life.burst((x + a) * CP.U, (y + b) * CP.U);
      this.later(3, () => CP.UI.hint(CONTENT.ui.hints.rocks, 5));
    }
    if (job.id === 'h1') this.blueLetter(p);
    if (job.id === 'z1') this.homecoming(p);
    if (job.id === 'z2') this.everyone(p);
  }
  // a few people, one line each
  async talk(lines) {
    const folk = this.world.folk;
    for (const [who, text] of lines) await CP.UI.scene([text], folk.people[who]);
  }
  /* ---------- the big moment of this region: Ren gets his saw ---------- */
  async openRoads(ren) {
    const W = CONTENT.story.roads, world = this.world, post = CP.Post, folk = world.folk;
    this.moment = true;
    await this.wait(1.2);
    await CP.UI.scene(W.ren, ren);
    await CP.UI.fade(true);
    await this.wait(.4);
    const f = PLAN.fallen[0], back = { x: ren.x, y: ren.y };
    world.look(f.x * CP.U - 40, f.y * CP.U);
    ren.x = f.sorry[0] * CP.U; ren.y = (f.sorry[1] + 1) * CP.U;
    ren.face = .4;
    ren.yaw = .4;
    CP.Stack.prepare(f.x * CP.U, f.y * CP.U);
    await this.wait(.2);
    await CP.UI.fade(false);
    await this.wait(.9);
    CP.Audio.chime();
    CP.Changes.clearTrees();
    post.state.roads = true;
    post.save();
    for (const c of PLAN.fallen) world.life.burst(c.x * CP.U, c.y * CP.U);
    CP.UI.say({ narrator: true }, W.later);
    await this.wait(3.4);
    await CP.UI.fade(true);
    await this.wait(.3);
    ren.x = back.x; ren.y = back.y; ren.face = PLAN.people.ren.face;
    world.look(null);
    CP.Stack.prepare(world.moped.x, world.moped.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    this.moment = false;
    CP.Audio.fanfare();
    CP.UI.roadsOpen();
  }
  /* ---------- the big moments of the hills: three cedars become a bridge, and two old friends finally sit down ---------- */
  async mendBridge(aya) {
    const W = CONTENT.story.bridge, world = this.world, folk = world.folk, ren = folk.people.ren, U = CP.U, m = world.moped, S = PLAN.scenes.bridge, mochi = folk.mochi, was = [[ren, ren.x, ren.y, ren.face], [aya, aya.x, aya.y, aya.face], [mochi, mochi.x, mochi.y, mochi.yaw]];
    this.moment = true;
    await this.wait(1.8);
    await CP.UI.fade(true);
    await this.wait(.4);
    world.look(S.look[0] * U, S.look[1] * U);
    ren.x = S.ren[0] * U; ren.y = S.ren[1] * U; ren.face = ren.yaw = -1.57;
    aya.x = S.aya[0] * U; aya.y = S.aya[1] * U; aya.face = aya.yaw = -1.57;
    mochi.x = S.mochi[0] * U; mochi.y = S.mochi[1] * U;
    CP.Stack.prepare(S.look[0] * U, S.look[1] * U);
    await this.wait(.2);
    await CP.UI.fade(false);
    await this.wait(.6);
    await CP.UI.scene([W.count], aya);
    CP.Audio.chime();
    CP.Changes.mendBridge(true);
    CP.Changes.apply('s3');
    CP.UI.say({ narrator: true }, W.later);
    await this.wait(3.4);
    await this.talk(W.done);
    await CP.UI.fade(true);
    await this.wait(.3);
    for (const [p, x, y, face] of was) { p.x = x; p.y = y; p.face = p.yaw = face; }
    folk.seat('kichi');
    world.look(null);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    this.moment = false;
    CP.Audio.fanfare();
    CP.UI.storyCard(W);
  }
  async compareBoards() {
    const W = CONTENT.story.boards, world = this.world, folk = world.folk, sana = folk.people.sana, U = CP.U, m = world.moped, S = PLAN.scenes.boards, was = [sana.x, sana.y, sana.face];
    this.moment = true;
    await this.wait(1.6);
    await CP.UI.fade(true);
    await this.wait(.3);
    folk.seat('chiyo');
    sana.x = S.sana[0] * U; sana.y = S.sana[1] * U; sana.face = sana.yaw = -1.57;
    world.look(S.look[0] * U, S.look[1] * U);
    CP.Stack.prepare(S.look[0] * U, S.look[1] * U);
    await this.wait(.2);
    await CP.UI.fade(false);
    await this.wait(.6);
    await this.talk(W.first);
    await this.wait(.8);
    await this.talk(W.second);
    await this.wait(1.2);
    await this.talk(W.third);
    await CP.UI.fade(true);
    await this.wait(.3);
    sana.x = was[0]; sana.y = was[1]; sana.face = sana.yaw = was[2];
    world.look(null);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    this.moment = false;
    CP.Audio.fanfare();
    CP.UI.storyCard(W, true);
  }
  /* ---------- the first twist: a bottle of ink, and a man who's never touched the stuff ---------- */
  async blueBlack() {
    const W = CONTENT.story.blueBlack;
    this.moment = true;
    await this.wait(2.4);
    await CP.UI.scene([W.look], { narrator: true });
    await this.talk([['genzo', W.weather]]);
    CP.Audio.chime();
    CP.UI.storyCard(W);
    // and then he changes the subject, as badly as he can
    if (!CP.Post.owns('biscuit')) { await this.closed(); await this.giveBiscuit(); }
    this.moment = false;
  }
  /* ---------- your first engine: Genzo notices ---------- */
  // the deal was letters for a moped. Now it's paid for, and Pip stays on
  async firstEngine() {
    const post = CP.Post, genzo = this.world.folk.people.genzo, pip = { id: 'pip', narrator: true, name: 'Pip', voice: 250, below: true };
    post.state.hints.firstEngine = true;
    post.save();
    this.moment = true;
    await this.wait(.5);
    for (const [who, text] of CONTENT.story.firstEngine) await CP.UI.scene([text], who === 'pip' ? pip : genzo);
    this.moment = false;
  }
  /* ---------- Genzo pulls the sheet off ---------- */
  async giveBiscuit() {
    const W = CONTENT.story.gift, world = this.world, U = CP.U, m = world.moped, S = PLAN.scenes.gift, post = CP.Post, genzo = world.folk.people.genzo, was = [genzo.x, genzo.y, genzo.face];
    await this.wait(.6);
    await this.talk(W.talk);
    await CP.UI.fade(true);
    await this.wait(.4);
    // Genzo at the sheet, ready to pull it off
    genzo.x = S.genzo[0] * U; genzo.y = S.genzo[1] * U;
    world.look(S.look[0] * U, S.look[1] * U, S.yaw);
    CP.Stack.prepare(S.look[0] * U, S.look[1] * U);
    await this.wait(.2);
    await CP.UI.fade(false);
    await this.wait(.9);
    CP.Changes.unveil();
    CP.Audio.jingle();
    CP.UI.say({ narrator: true, below: true }, W.reveal);
    await this.wait(3);
    await this.talk(W.lines);
    await CP.UI.fade(true);
    await this.wait(.3);
    // yours, and you're on it, if what you're carrying fits
    [genzo.x, genzo.y, genzo.face] = was;
    const on = post.give('biscuit');
    CP.Changes.shed();
    world.look(null);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    CP.Audio.fanfare();
    CP.UI.storyCard({ title: W.title, body: `${W.body} ${CP.words(W.how)}`, smudge: on ? null : W.full, go: W.go });
    await this.closed();
  }
  /* ---------- the road north: Yuki and her plough ---------- */
  async ploughRoad() {
    const W = CONTENT.story.plough, world = this.world, U = CP.U, m = world.moped, S = PLAN.scenes.plough;
    this.moment = true;
    await this.wait(2.8);
    await CP.UI.fade(true);
    await this.wait(.4);
    world.look(S.look[0] * U, S.look[1] * U);
    CP.Stack.prepare(S.look[0] * U, S.look[1] * U);
    await this.wait(.2);
    await CP.UI.fade(false);
    await this.wait(.9);
    CP.Audio.chime();
    CP.Changes.apply('y1');
    for (const [a, b] of [[0, 0], [-1.4, 1.4], [1.4, -1.4]]) world.life.burst((PLAN.before.y1[0][1] + a) * U, (PLAN.before.y1[0][2] + b) * U);
    CP.UI.say({ narrator: true }, W.later);
    await this.wait(3.4);
    await CP.UI.fade(true);
    await this.wait(.3);
    world.look(null);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    this.moment = false;
    CP.Audio.fanfare();
    CP.UI.storyCard(W);
  }
  /* ---------- the second twist: the letter you've had since your first day ---------- */
  // the last thing in your bag, once there's nothing else. A moment to let that land, and then it wants delivering
  blueNext() {
    const post = CP.Post;
    if (!post.open('h1')) return;
    if (this.blueAt === undefined) this.blueAt = this.world.clock + 3.4;
    if (this.world.clock < this.blueAt) return;
    const m = this.world.moped, p = this.world.folk.people.hinata, W = CONTENT.story.whiteHills, alone = !post.state.bag.length;
    post.take('h1', CP.Route.seconds(m.x, m.y, p.x, p.y));
    CP.Audio.fanfare();
    // "only one thing left in your bag" is only said when it is
    CP.UI.storyCard({ ...W, body: alone ? `${W.body} ${W.last}` : W.body }, true);
  }
  // waits for a card to be closed
  closed() { return new Promise(done => { const look = () => (CP.UI.panelOpen() ? this.later(.1, look) : done()); look(); }); }
  async blueLetter(hinata) {
    const W = CONTENT.story.hinata, m = this.world.moped;
    this.moment = true;
    CP.Music.cue('letter');
    await this.wait(3.2);
    await CP.UI.scene(W.reads, { narrator: true });
    CP.Audio.chime();
    CP.UI.storyCard(W);
    await this.closed();
    // she knows Biscuit when she sees it
    await this.talk(CP.Post.state.vehicle === 'biscuit' ? W.talk : [...W.talk.slice(0, -1), ['hinata', W.notBiscuit]]);
    // she rides on anything with a seat. On anything else, she says so, and waits
    if (!CP.Post.fits('z1')) {
      this.moment = false;
      this.fullWarned.hinata = true;
      this.speak(hinata, [CP.Post.seat() ? CONTENT.ui.hints.noRoom : CONTENT.ui.hints.noSeat]);
      return;
    }
    await CP.UI.fade(true);
    await this.wait(.4);
    this.pickUp(CP.Post.job('z1'), hinata);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.3);
    await CP.UI.fade(false);
    this.moment = false;
    CP.Audio.fanfare();
    CP.Music.cue('home');
    CP.UI.say({ narrator: true }, W.ride);
    CP.UI.hint(W.hint, 5);
  }
  /* ---------- the way home ---------- */
  // lanterns come on along the road, just ahead of you
  ride() {
    const t = this.world.guide.trails.find(q => q.key === 'z1');
    if (t && t.line) CP.Changes.lanternsAhead(t.line, t.at);
  }
  async homecoming() {
    const W = CONTENT.story.home, world = this.world, folk = world.folk, hinata = folk.people.hinata, U = CP.U, m = world.moped, S = PLAN.scenes.home;
    this.moment = true;
    m.repaint();
    await this.wait(1);
    await CP.UI.fade(true);
    await this.wait(.4);
    hinata.x = S.hinata[0] * U; hinata.y = S.hinata[1] * U;
    world.teleport(S.park[0] * U, S.park[1] * U);
    m.heading = -1.57;
    world.look(S.look[0] * U, S.look[1] * U);
    CP.Stack.prepare(S.look[0] * U, S.look[1] * U);
    await this.wait(.2);
    await CP.UI.fade(false);
    await this.wait(1);
    const at = W.talk.findIndex(([, text]) => text === W.okami.after) + 1;
    await this.talk(this.okamiHome && at > 0 ? [...W.talk.slice(0, at), ...W.okami.talk, ...W.talk.slice(at)] : W.talk);
    await CP.UI.fade(true);
    await this.wait(.3);
    folk.seat('genzo');
    folk.seat('hinata');
    world.look(null);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    this.moment = false;
    CP.Music.cue(null);
    CP.UI.hint(W.hint, 5);
  }
  /* ---------- the third twist: the sack, and the end ---------- */
  async everyone(genzo) {
    const W = CONTENT.story.everyone, world = this.world, U = CP.U, m = world.moped, S = PLAN.scenes.festival, post = CP.Post;
    this.moment = true;
    CP.Music.cue('genzo');
    CP.Unlocks.finish(post.foundAll());
    if (!post.state.mopeds.includes('old')) post.state.mopeds.push('old');
    await this.wait(3.4);
    for (let k = 0; k < W.pages.length; k++) {
      CP.Audio.page();
      CP.UI.storyCard({ title: W.title, paper: W.pages[k], hands: true, go: k < W.pages.length - 1 ? W.next : W.close });
      await this.closed();
    }
    await this.talk(W.talk);
    await CP.UI.scene(W.you, genzo);
    await CP.UI.fade(true);
    await this.wait(.6);
    CP.Sky.toNight();
    world.look(S.look[0] * U, S.look[1] * U);
    CP.Stack.prepare(S.look[0] * U, S.look[1] * U);
    await this.wait(.3);
    await CP.UI.fade(false);
    CP.Music.cue('festival');
    await this.wait(1.8);
    await CP.UI.scene([W.festival, W.last], { narrator: true });
    await this.wait(.6);
    await CP.UI.fade(true);
    await this.wait(.4);
    world.look(null);
    CP.Stack.prepare(m.x, m.y);
    await this.wait(.2);
    await CP.UI.fade(false);
    this.moment = false;
    CP.UI.showEnd();
  }
  // how fast something cold is melting here: quickest in the sun, slower under the trees, at night or in the rain, and hardly at all in the snow
  heat() {
    const m = this.world.moped, C = CONTENT.tuning.cold, L = CP.Land;
    if (L.snowAt(m.x, m.y) > .5) return C.snow;
    if (CP.Sky.night() || CP.Sky.wet() > .5) return C.night;
    return L.sampleOf(L.FOR, m.x / CP.U, m.y / CP.U) > .3 ? C.shade : C.sun;
  }
  /* ---------- each frame ---------- */
  update(dt) {
    const post = CP.Post, folk = this.world.folk, m = this.world.moped, held = CP.Input.held > 0;
    if (this.goal || this.turning || this.drive) this.steerScene(dt);
    for (let k = this.timers.length - 1; k >= 0; k--) {
      const t = this.timers[k];
      t.left -= dt;
      if (t.left <= 0) { this.timers.splice(k, 1); t.fn(); }
    }
    if (!held && !this.moment) {
      if (post.state.hints.firstEngine === 'due') this.firstEngine();
      // the clocks in the bag wait while a train or the ferry carries you, the same as when you skip the ride
      post.update(dt, this.heat(), this.aboard());
      this.check();
      this.blueNext();
      if (post.carrying('z1')) this.ride();
      this.chatter(dt);
      // something warm in the basket steams as you go, and something cold drips
      this.steamAt -= dt;
      if (this.steamAt <= 0 && post.state.bag.some(e => post.parcelOf(e.id).meter === 'warm' && e.value > CONTENT.tuning.careLine)) {
        this.steamAt = .24;
        this.world.life.bit('puff', m.x + Math.cos(m.heading) * 11, m.y + Math.sin(m.heading) * 11, m.mat[2] + .95, (Math.random() - .5) * 4, (Math.random() - .5) * 4, .5, .6, .05, 0, 2);
      } else if (this.steamAt <= 0 && post.state.bag.some(e => post.parcelOf(e.id).meter === 'cold' && e.value > 0)) {
        this.steamAt = .16;
        this.world.life.bit('wake', m.x + Math.cos(m.heading) * 11, m.y + Math.sin(m.heading) * 11, m.mat[2] + .6, (Math.random() - .5) * 3, (Math.random() - .5) * 3, 0, .4, .04, 3, 1);
      }
    }
    // the rings and markers for this frame
    const rings = folk.rings, marks = folk.marks, L = CP.Land;
    rings.length = 0;
    marks.length = 0;
    for (const e of post.state.bag) {
      const job = post.job(e.id), p = folk.people[job.to];
      // Mochi first, if he isn't at your heels yet
      if (post.parcelOf(e.id).puppy && post.state.mochi !== 'follow') {
        rings.push({ x: folk.mochi.x, y: folk.mochi.y, z: L.heightAt(folk.mochi.x, folk.mochi.y), r: 20, colour: post.colourOf(e) });
        marks.push({ x: folk.mochi.x, y: folk.mochi.y, z: L.heightAt(folk.mochi.x, folk.mochi.y), top: folk.mochi.top, icon: 'puppy' });
        continue;
      }
      // no ring round whoever a clue is for until they're found, nor round whoever's waiting for a picture that isn't taken yet
      if ((job.favour === 'clue' && !e.found) || (job.favour === 'photo' && !e.snapped)) continue;
      const z = p.z === undefined ? L.heightAt(p.x, p.y) : p.z;
      rings.push({ x: p.x, y: p.y, z, r: 26, colour: post.colourOf(e) });
      marks.push({ x: p.x, y: p.y, z, top: p.top, icon: post.parcelOf(e.id).icon });
    }
    for (const [id, p] of Object.entries(folk.people)) {
      if (!post.heldBy(id).length) continue;
      const z = L.heightAt(p.x, p.y);
      rings.push({ x: p.x, y: p.y, z, r: 20, colour: '#fbf5e6' });
      marks.push({ x: p.x, y: p.y, z, top: p.top, icon: 'give' });
    }
    if (post.inBox().length) for (const b of folk.openBoxes()) {
      rings.push({ x: b.x, y: b.y, z: b.z, r: 18, colour: '#ff6a4a' });
      marks.push({ x: b.x, y: b.y, z: b.z, top: b.top, icon: 'letter' });
    }
    for (const r of folk.racks) if (post.hasUpgrade(r.id)) { rings.push({ x: r.x, y: r.y, z: r.z, r: 16, colour: CONTENT.tuning.trail.shed }); marks.push({ x: r.x, y: r.y, z: r.z, top: 1.7, icon: 'wrench' }); }
    if (post.canSpend()) {
      const s = folk.shed;
      rings.push({ x: s.x, y: s.y, z: s.z, r: 18, colour: CONTENT.tuning.trail.shed });
      marks.push({ x: s.x, y: s.y, z: s.z, top: s.top, icon: 'wrench' });
    }
    // remembered now and then, so a closed window loses little
    this.saveAt -= dt;
    if (this.saveAt <= 0) {
      this.saveAt = 6;
      // not on a train, the ferry or a free ride over the sea: loading there would put you ashore somewhere else, and leave Mochi behind (0.277v)
      if (!this.world.adrift()) post.state.where = { x: Math.round(m.x), y: Math.round(m.y), heading: +m.heading.toFixed(2) };
      CP.UI.keepMap();
      post.save();
    }
  }
  // they've got something better to say when you get there
  expecting(id) {
    const post = CP.Post;
    return post.heldBy(id).length > 0 || post.state.bag.some(e => post.job(e.id).to === id);
  }
  // people say things as you ride past. For now (prompt 20) they keep it to themselves while you're riding, and only chat once you've stopped
  // beside them for a moment (tuning.chatWait, prompt 24), so a bump or a slow corner doesn't start them off: tuning.chatter is 'stopped', or
  // 'always' as it was before. Hinata on the way home, and the crowds cheering you home, still talk, and keep talking as you go
  chatter(dt) {
    if (this.moment || CP.UI.panelOpen()) return;
    const folk = this.world.folk, life = this.world.life, m = this.world.moped, t = this.world.clock, post = CP.Post, T = CONTENT.tuning;
    const slow = m.speed() <= T.chatStill * CP.U;
    this.still = slow ? (this.still || 0) + dt : 0;
    const quiet = T.chatter !== 'always' && (!slow || this.still < T.chatWait);
    for (const p of [...Object.values(folk.people), ...(post.state.roads ? [] : folk.crew)]) {
      if (p.thing || p.off || (p.gone && post.did(p.gone)) || t < p.nextTalk || !this.near(p, 5.2) || CP.UI.talking(p) || this.expecting(p.id)) continue;
      const lines = folk.linesFor(p.id);
      if (!lines.length) continue;
      // Hinata has opinions, on the way home, and they don't get talked over
      const riding = p.id === 'hinata' && post.carrying('z1');
      // and nobody starts small talk while somebody's speaking (prompt 103)
      if ((quiet || CP.UI.speaking()) && !riding) continue;
      p.nextTalk = t + (riding ? 6 : 14) + CP.hash(t, p.x) * 8;
      p.said = (p.said || 0) + 1;
      const words = lines[p.said % lines.length];
      CP.UI.say(p, words, { chat: !riding, stay: riding });
      // and a little sign for how it's said: three dots, a question, something shouted
      const sign = typeof words !== 'string' ? null : words.startsWith('...') ? 'dots' : words.endsWith('?') ? 'query' : /[A-Z]{3,}!/.test(words) ? 'bang' : null;
      if (sign) folk.emote(p, sign, 1.6);
    }
    const d = folk.mochi;
    if (!quiet && !CP.UI.speaking() && t > d.nextTalk && this.near(d, 4)) { d.nextTalk = t + 10; CP.UI.say(d, 'wan.', { chat: true }); CP.Audio.wan(); d.hop = .3; }
    // and everybody's out shouting as you go by
    const home = post.carrying('z1');
    folk.crowdTalk -= dt;
    if (folk.crowdTalk > 0 || (m.speed() > 200 && !home) || ((quiet || CP.UI.speaking()) && !home)) return;
    for (const q of life.folk) {
      if (!q.crowd || !q.crowd.says || !post.did(q.crowd.after) || (q.crowd.until && post.did(q.crowd.until)) || Math.hypot(q.x - m.x, q.y - m.y) > (home ? 120 : 70)) continue;
      let lines = null;
      for (const [job, list] of CONTENT.crowdLines[q.crowd.says]) if (post.did(job)) lines = list;
      if (!lines) continue;
      folk.crowdTalk = (home ? 2.4 : 6) + CP.hash(t, q.x) * (home ? 2 : 5);
      q.top = 1.5;
      q.said = (q.said || 0) + 1;
      CP.UI.say(q, lines[Math.floor(CP.hash(q.x, q.said) * lines.length)], { chat: true, stay: home });
      q.hop = .3;
      break;
    }
  }
};
