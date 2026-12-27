/* The people the post is for: where they stand, who looks at you, who hops, Mochi at your heels, the road crew by the trees, and the
   rings and markers that sit on top of the picture. No rules in here, they're in systems/post.js and story.js. */
'use strict';
CP.Folk = class {
  constructor(world) {
    this.world = world;
    const U = CP.U, M = CP.Props.M, Models = MANIFEST.models, make = CP.Props.make, P = PLAN, S = CP.Stack;
    this.people = {};
    for (const [id, spot] of Object.entries(P.people)) {
      const look = MANIFEST.people[id], p = { id, x: spot.x * U, y: spot.y * U, face: spot.face || 0, yaw: spot.face || 0, hop: 0, nextTalk: 0, top: spot.top || (look ? 1.5 * (look.scale || 1) : 2), thing: spot.thing, gone: spot.gone, seated: false, model: new Float32Array(16), name: CONTENT.people[id].name, voice: CONTENT.people[id].voice };
      if (!spot.thing) {
        p.stand = make(m => Models.person(m, M, id, look));
        p.item = S.item({ mesh: p.stand, model: p.model, hint: 1 });
        if (spot.sit) p.sitting = make(m => Models.person(m, M, id, { ...look, sit: true }));
      }
      this.people[id] = p;
      if (spot.sit && CP.Post.did(spot.sit.after)) this.seat(id);
    }
    if (P.people.scarecrow) this.people.scarecrow.z = CP.Land.heightAt(P.people.scarecrow.x * U, P.people.scarecrow.y * U);
    // Captain Nagi is at Hibari Port from Mio's letter (b1) till his lap of the bay, trying his engine, and at Minato the rest of the time
    // (prompt 22). away: whether someone's somewhere else just now, out of sight and not talking
    // His letter only opens till the city opens (s5), and while it's in your bag he waits for it, so it can always be delivered. After his lap,
    // or once the city's open, he goes home when you've ridden off, so he can finish what he's saying and he's never at Hibari for good
    const atHibari = () => {
      const post = CP.Post, h = post.state.hints, m = this.world.moped, spot = P.people.nagiPort;
      if (!post.did('b1') || h.nagiGone) return false;
      // once the city's open he's wanted at Minato as well (letters for him, l5 to pick up, his thanks to finish), so he's at whichever of the
      // two you're nearer, and a4 can still be handed over at the port
      if (post.carrying('a4')) return !m || !post.did('s5') || Math.hypot(m.x - spot.x * U, m.y - spot.y * U) < Math.hypot(m.x - P.people.nagi.x * U, m.y - P.people.nagi.y * U);
      if (!post.did('a4')) return !post.did('s5');
      if (!h.nagiLap && !post.did('s5')) return true;
      if (m && Math.hypot(m.x - spot.x * U, m.y - spot.y * U) > 30 * U) { h.nagiGone = true; post.save(); return false; }
      return true;
    };
    // anyone a favour gives a lift to (0.282v) leaves their spot while they're riding with you
    for (const job of CONTENT.jobs) if (job.rider && this.people[job.rider] && !this.people[job.rider].away) { const who = job.rider; this.people[who].away = () => CP.Post.state.bag.some(e => CP.Post.job(e.id).rider === who); }
    if (this.people.nagiPort) this.people.nagiPort.away = () => !atHibari();
    if (this.people.nagi) this.people.nagi.away = atHibari;
    // the road crew, one by each tree, until the trees are gone
    const crew = make(m => Models.person(m, M, 'sorry', MANIFEST.people.sorry));
    this.crew = P.fallen.map(f => {
      const p = { id: 'sorry', x: f.sorry[0] * U, y: f.sorry[1] * U, yaw: 0, face: 0, hop: 0, nextTalk: 0, top: 1.5, model: new Float32Array(16), name: CONTENT.people.sorry.name, voice: CONTENT.people.sorry.voice };
      p.item = S.item({ mesh: crew, model: p.model, hint: 1 });
      return p;
    });
    // Mochi
    const m0 = P.mochi;
    this.mochi = { id: 'mochi', x: m0.x * U, y: m0.y * U, yaw: 0, hop: 0, top: .8, sitting: true, nextTalk: 0, name: CONTENT.people.mochi.name, voice: CONTENT.people.mochi.voice, model: new Float32Array(16), standMesh: make(m => Models.puppy(m, M, false)), sitMesh: make(m => Models.puppy(m, M, true)) };
    this.mochi.item = S.item({ mesh: this.mochi.sitMesh, model: this.mochi.model, hint: 1 });
    const state = CP.Post.state.mochi;
    if (state === 'home') { this.mochi.x = m0.home[0] * U; this.mochi.y = m0.home[1] * U; } else if (state === 'follow') { this.mochi.x = world.moped.x - 10; this.mochi.y = world.moped.y; }
    // the post boxes
    // n: its number, the same as its postmark's in CONTENT.postmarks (prompt 83)
    this.boxes = P.boxes.map(([x, y, after], n) => ({ n, x: x * U, y: y * U, z: CP.Land.heightAt(x * U, y * U), inside: false, top: 1.5, after }));
    // the vehicle racks Island works can build (0.283v): each is only there once it's been bought
    this.racks = (P.racks || []).map(r => ({ id: r.id, x: r.x * U, y: r.y * U, z: CP.Land.heightAt(r.x * U, r.y * U), inside: false, top: 1.5 }));
    // Genzo's shed
    this.shed = { x: P.shed.x * U, y: P.shed.y * U, z: CP.Land.heightAt(P.shed.x * U, P.shed.y * U), inside: false, top: 1.5 };
    // kites on the wind
    this.kites = P.kites.map(k => {
      const model = new Float32Array(16);
      return { ...k, model, item: S.item({ mesh: make(m => Models.kite(m, M, k.paint)), model, hint: 1, casts: false }) };
    });
    // what the screen needs marked, worked out each frame
    this.rings = [];
    this.marks = [];
    this.flying = [];
    this.crowdTalk = 0;
    S.onGround = (g, W, H, time) => this.drawGround(g, W, H, time);
    S.onTop = (g, W, H, time) => this.drawTop(g, W, H, time);
    S.onLight = (lg, sprite, W, H, time) => this.lightUp(lg, sprite, time);
  }
  // the post boxes you can get to by now
  openBoxes() { return this.boxes.filter(b => CP.Post.did(b.after)); }
  // someone goes and sits on the bench: Haru walks over, Tetsu's already there
  seat(id) {
    const p = this.people[id], spot = PLAN.people[id].sit;
    p.x = spot.x * CP.U; p.y = spot.y * CP.U; p.face = spot.face; p.seated = true;
    p.item.mesh = p.sitting;
  }
  walkTo(id, x, y, then) { this.people[id].walk = { x, y, then }; }
  linesFor(id) {
    const c = CONTENT.people[id];
    let list = c.lines;
    if (c.after) for (const [job, lines] of Object.entries(c.after)) if (CP.Post.did(job)) list = lines;
    return list;
  }
  update(dt, t) {
    const m = this.world.moped, U = CP.U, L = CP.Land, S = CP.Stack;
    for (const p of [...Object.values(this.people), ...this.crew]) {
      if (p.thing || (p.id === 'sorry' && CP.Post.state.roads) || (p.gone && CP.Post.did(p.gone))) { if (p.item) p.item.hidden = !p.thing; continue; }
      if (p.away) { p.off = p.away(); p.item.hidden = p.off; if (p.off) continue; }
      // on the back of Biscuit, she's part of Biscuit, and her words come from there
      if (p.id === 'hinata') {
        const riding = CP.Post.carrying('z1');
        p.item.hidden = riding;
        if (riding) { p.x = m.x; p.y = m.y; continue; }
      }
      const dx = m.x - p.x, dy = m.y - p.y, near = Math.hypot(dx, dy);
      p.hop = Math.max(0, p.hop - dt);
      let bob = Math.sin(t * 1.4 + p.x) * .006;
      if (p.walk) {
        const wx = p.walk.x * U - p.x, wy = p.walk.y * U - p.y, d = Math.hypot(wx, wy);
        if (d < 2) { const then = p.walk.then; p.walk = null; if (then) then(); } else { p.x += wx / d * 26 * dt; p.y += wy / d * 26 * dt; p.yaw = Math.atan2(wy, wx); bob = Math.abs(Math.sin(t * 7)) * .05; }
      } else if (!p.seated) {
        // turn to look at Biscuit going by
        const want = near < 110 ? Math.atan2(dy, dx) : p.face, turn = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw));
        p.yaw += turn * Math.min(1, dt * 6);
      } else p.yaw = p.face;
      const jump = p.hop > 0 ? Math.sin(p.hop / .36 * Math.PI) * .36 : 0;
      S.pose(p.model, p.x / U, p.y / U, L.heightAt(p.x, p.y) + bob + jump, p.yaw, 0, 0, 1);
    }
    this.updateMochi(dt, t);
    for (const k of this.kites) {
      k.item.hidden = !CP.Post.did(k.after);
      if (!k.item.hidden) S.pose(k.model, k.x + Math.sin(t * .5 + k.up) * 1.2, k.y + Math.cos(t * .37 + k.up) * .6, k.up + Math.sin(t * .8 + k.x) * .5, Math.PI / 2 + Math.sin(t * .6 + k.x) * .5, 0, Math.sin(t * .9) * .2, 1);
    }
    for (let k = this.flying.length - 1; k >= 0; k--) { const f = this.flying[k]; f.t += dt / (f.long || .45); if (f.t >= 1) this.flying.splice(k, 1); }
    if (this.emotes) for (let k = this.emotes.length - 1; k >= 0; k--) { const e = this.emotes[k]; e.t += dt; if (e.t >= e.dur) this.emotes.splice(k, 1); }
  }
  updateMochi(dt, t) {
    // on a train or the ferry he rides along with you, out of sight, and he's at your heels again where you get off, even when Space skips the ride
    const riding = this.world.railway.aboard || this.world.ferry.aboard, following = CP.Post.state.mochi === 'follow';
    if (following && (riding || this.mochi.riding)) { this.mochi.x = this.world.moped.x - Math.cos(this.world.moped.heading) * 12; this.mochi.y = this.world.moped.y - Math.sin(this.world.moped.heading) * 12; }
    this.mochi.riding = riding;
    this.mochi.item.hidden = riding && following;
    // and keeps quiet while he's out of sight, so no 'wan.' floats over the water or the track
    if (this.mochi.item.hidden) { this.mochi.nextTalk = t + 1; return; }
    const d = this.mochi, m = this.world.moped, U = CP.U, L = CP.Land, state = CP.Post.state, S = CP.Stack, near = Math.hypot(m.x - d.x, m.y - d.y);
    d.hop = Math.max(0, d.hop - dt);
    let bob = 0;
    if (state.mochi === 'follow') {
      // trots after Biscuit, a little way behind. If you ride off he gives up and sits down, and you go back for him
      const tx = m.x - Math.cos(m.heading) * 15, ty = m.y - Math.sin(m.heading) * 15, gx = tx - d.x, gy = ty - d.y, gap = Math.hypot(gx, gy), pace = Math.min(CONTENT.tuning.puppyPace, gap * 3.4);
      if (gap > 1.5) { d.x += gx / gap * pace * dt; d.y += gy / gap * pace * dt; d.yaw = Math.atan2(gy, gx); bob = Math.abs(Math.sin(t * 14)) * .05; d.item.mesh = d.standMesh; } else d.item.mesh = d.sitMesh;
      if (near > 92) { state.mochi = 'sat'; d.item.mesh = d.sitMesh; CP.bus.emit('mochiSat'); }
    } else {
      d.item.mesh = d.sitMesh;
      if (near < 90) { const want = Math.atan2(m.y - d.y, m.x - d.x); d.yaw += Math.atan2(Math.sin(want - d.yaw), Math.cos(want - d.yaw)) * Math.min(1, dt * 6); }
    }
    const jump = d.hop > 0 ? Math.sin(d.hop / .3 * Math.PI) * .3 : 0;
    S.pose(d.model, d.x / U, d.y / U, L.heightAt(d.x, d.y) + bob + jump, d.yaw, 0, 0, 1);
  }
  hop(p) { p.hop = .36; }
  // a little sign pops up over somebody's head for a moment (0.278v): bang, query, heart, anger, sweat, note, dots, bread or fish
  emote(who, kind, dur = 1.8) {
    const icon = 'em' + kind[0].toUpperCase() + kind.slice(1);
    if (!who || who.x === undefined || !CP.Icons.has(icon)) return;
    this.emotes = (this.emotes || []).filter(e => e.who !== who);
    this.emotes.push({ who, icon, t: 0, dur });
  }
  // something leaves Biscuit's basket and lands with whoever it's for
  // toss: thrown from further off, so higher and a little longer in the air
  fly(icon, p, toss = false) {
    const m = this.world.moped;
    this.flying.push({ icon, fx: m.x, fy: m.y, tx: p.x, ty: p.y, t: 0, arc: toss ? 2.4 : 1.2, long: toss ? .6 : .45 });
  }
  /* ---------- what's drawn over the picture ---------- */
  // after dark, the rings you're riding for still show, and every car has its headlights on
  lightUp(lg, sprite, time) {
    const S = CP.Stack, glow = sprite([255, 255, 255]), beam = sprite([255, 240, 200]), U = CP.U, on = CP.Look.now.lights;
    lg.globalAlpha = .8;
    for (const r of this.rings) { if (S.lightHidden && S.lightHidden(r.x, r.y, r.z * CP.U)) continue; const c = S.spot(r.x, r.y, r.z), R = r.r + 6; lg.drawImage(glow, c.x - R, c.y - R * S.TILT, R * 2, R * 2 * S.TILT); }
    if (on < .1) return;
    // the great lamp, turning, once it's been lit
    const L0 = PLAN.lamp;
    if ([].concat(L0.until).every(CP.Post.did)) {
      const c = S.spot(L0.x * U, L0.y * U, CP.Land.heightAt(L0.x * U, L0.y * U) + L0.up);
      lg.save();
      lg.translate(c.x, c.y);
      lg.scale(1, S.TILT);
      lg.rotate(time * .55);
      lg.globalAlpha = .6 * on;
      for (let k = 0; k < 2; k++) { lg.drawImage(beam, -10, -22, 360, 44); lg.rotate(Math.PI); }
      lg.restore();
      lg.globalAlpha = on;
      lg.drawImage(glow, c.x - 18, c.y - 18, 36, 36);
    }
    lg.globalAlpha = .62 * on;
    for (const c of this.world.traffic.cars) {
      if (c.off) continue;
      const reach = c.half + 18, x = c.x + Math.cos(c.yaw) * reach, y = c.y + Math.sin(c.yaw) * reach, z = CP.Land.heightAt(c.x, c.y), at = S.spot(x, y, z);
      if (at.x < -40 || at.x > S.width + 40 || at.y < -40 || at.y > S.height + 40) continue;
      // a car on the street behind a building: its lights are on the road there, where the building hides them
      if (S.lightHidden && S.lightHidden(x, y, z * CP.U)) continue;
      lg.drawImage(beam, at.x - 21, at.y - 21 * S.TILT, 42, 42 * S.TILT);
    }
  }
  drawGround(g, W, H, time) {
    const S = CP.Stack;
    for (const r of this.rings) {
      const c = S.spot(r.x, r.y, r.z);
      if (c.x < -60 || c.x > W + 60 || c.y < -40 || c.y > H + 40) continue;
      const R = r.r + Math.sin(time * 4) * 1.2, Y = R * S.TILT;
      g.globalAlpha = .34;
      g.fillStyle = r.colour;
      g.beginPath();
      g.ellipse(c.x, c.y, R, Y, 0, 0, 6.283);
      g.fill();
      g.globalAlpha = 1;
      // dashes going round it, white with a dark edge so they read on grass, rice or road
      const n = Math.round(R * 1.6);
      for (let pass = 0; pass < 2; pass++) {
        g.fillStyle = pass ? '#fffbe6' : '#2b2430';
        for (let k = 0; k < n; k++) {
          if ((k + Math.floor(time * 8)) % 4 > 1) continue;
          const a = k / n * 6.283 + time * .3;
          g.fillRect(Math.round(c.x + Math.cos(a) * R), Math.round(c.y + Math.sin(a) * Y) + (pass ? 0 : 1), 2, 1);
        }
      }
    }
  }
  drawTop(g, W, H, time) {
    const S = CP.Stack, Icons = CP.Icons;
    g.imageSmoothingEnabled = false;
    for (const k of this.marks) {
      const c = S.spot(k.x, k.y, k.z + k.top);
      if (c.x < -12 || c.x > W + 12 || c.y < -12 || c.y > H + 12) continue;
      const bob = Math.round(Math.sin(time * 4 + k.x) * 1.6), im = Icons.get(k.icon);
      g.drawImage(im, Math.round(c.x - im.width / 2), Math.round(c.y - im.height + bob - 2));
    }
    for (const f of this.flying) {
      const t = f.t, x = CP.lerp(f.fx, f.tx, t), y = CP.lerp(f.fy, f.ty, t), c = S.spot(x, y, CP.Land.heightAt(x, y) + .9 + Math.sin(t * Math.PI) * (f.arc || 1.2)), im = Icons.get(f.icon);
      g.drawImage(im, Math.round(c.x - im.width / 2), Math.round(c.y - im.height / 2));
    }
    // the little signs over people's heads: up with a small jump, and fading as they go. Beside the ring's mark, if they have one too
    for (const e of this.emotes || []) {
      const p = e.who, c = S.spot(p.x, p.y, CP.Land.heightAt(p.x, p.y) + (p.top || 1.5));
      if (c.x < -12 || c.x > W + 12 || c.y < -12 || c.y > H + 12) continue;
      const im = Icons.get(e.icon), marked = this.marks.some(k => Math.abs(k.x - p.x) < 2 && Math.abs(k.y - p.y) < 2), pop = e.t < .18 ? Math.round(Math.sin(e.t / .18 * Math.PI) * 3) : 0;
      g.globalAlpha = e.t > e.dur - .3 ? Math.max(0, (e.dur - e.t) / .3) : 1;
      // with their words over their head, the sign goes beside it, where the bubble doesn't cover it
      if (CP.UI.talking && CP.UI.talking(p)) g.drawImage(im, Math.round(c.x + 5), Math.round(c.y - im.height + 5 - pop));
      else g.drawImage(im, Math.round(c.x - im.width / 2) + (marked ? 8 : 0), Math.round(c.y - im.height - 4 - pop) - (marked ? 6 : 0));
      g.globalAlpha = 1;
    }
  }
};
