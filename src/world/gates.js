/* The torii, one on each island. Ride between the posts of one and it's yours: a bell, gold falling from the beam, and it goes in the book in
   your bag. It has to be between the posts: going round doesn't count. They twinkle until you've been through. */
'use strict';
// and the lost pages: a sheet of paper fluttering somewhere it shouldn't be. Ride up to it, and it's yours to read
CP.Pages = class {
  constructor(world) {
    this.world = world;
    const U = CP.U, mesh = CP.Props.make(m => MANIFEST.models.lostPage(m, CP.Props.M));
    this.list = PLAN.pages.map(q => {
      const model = new Float32Array(16), x = q.x * U, y = q.y * U;
      return { id: q.id, x, y, z: CP.Land.heightAt(x, y), model, item: CP.Stack.item({ mesh, model, hint: 1, at: [q.x, q.y], reach: 12, casts: false }) };
    });
  }
  update(dt, t) {
    const post = CP.Post, m = this.world.moped, S = CP.Stack, reach = CONTENT.tuning.ringBox * CP.U;
    for (const q of this.list) {
      q.item.hidden = post.pageFound(q.id);
      if (q.item.hidden) continue;
      S.pose(q.model, q.x / CP.U, q.y / CP.U, q.z + .55 + Math.sin(t * 1.7 + q.x) * .18, t * .7 + q.y, Math.sin(t * 2.3 + q.x) * .5, Math.cos(t * 1.9 + q.y) * .5, 1.5);
      if (CP.Input.held || this.world.story.moment || Math.hypot(q.x - m.x, q.y - m.y) > reach) continue;
      const coins = post.findPage(q.id);
      CP.UI.readPage(PLAN.pages.filter(p => post.pageFound(p.id)).findIndex(p => p.id === q.id), true, coins);
    }
  }
};
CP.Gates = class {
  constructor(world) {
    this.world = world;
    this.list = CP.Props.gates;
    this.fromX = world.moped.x;
    this.fromY = world.moped.y;
    this.twinkle = 0;
  }
  update(dt) {
    const m = this.world.moped, post = CP.Post, x0 = this.fromX, y0 = this.fromY, x1 = m.x, y1 = m.y;
    this.fromX = x1;
    this.fromY = y1;
    // more than a frame's ride is a jump across the map, which isn't riding through anything
    const honest = Math.hypot(x1 - x0, y1 - y0) < 40;
    this.twinkle -= dt;
    const spark = this.twinkle <= 0;
    if (spark) this.twinkle = .22;
    for (const g of this.list) {
      if (post.gateFound(g.id)) continue;
      if (honest) {
        // which side of the gate's line you were on, and are on now. The road runs at right angles to it
        const nx = g.uy, ny = -g.ux, a = (x0 - g.x) * nx + (y0 - g.y) * ny, b = (x1 - g.x) * nx + (y1 - g.y) * ny;
        if (a !== b && a * b <= 0) {
          const t = a / (a - b), across = (x0 + (x1 - x0) * t - g.x) * g.ux + (y0 + (y1 - y0) * t - g.y) * g.uy;
          if (Math.abs(across) < g.half) { this.find(g); continue; }
        }
      }
      if (spark && Math.abs(g.x - x1) < 480 && Math.abs(g.y - y1) < 480) this.fall(g, 1);
    }
  }
  // gold off the top beam
  fall(g, count) {
    const life = this.world.life;
    for (let k = 0; k < count; k++) {
      const q = (Math.random() - .5) * 2 * g.half;
      life.bit('gold', g.x + g.ux * q, g.y + g.uy * q, g.z + g.h * .92, (Math.random() - .5) * 8, (Math.random() - .5) * 8, count > 1 ? .4 + Math.random() : -.1, count > 1 ? 1.1 + Math.random() * .7 : 1.3, count > 1 ? .07 : .045, count > 1 ? 1.5 : .5, .7);
    }
  }
  find(g) {
    const coins = CP.Post.findGate(g.id);
    CP.Audio.gate();
    this.fall(g, 26);
    CP.UI.gateCard(g.id, coins);
    // every one of them: the whole island goes on your map
    if (CP.Post.gatesFound() === this.list.length) { CP.UI.revealMap(); this.world.story.later(3.6, () => CP.UI.hint(CONTENT.ui.hints.wholeMap, 5)); }
  }
};
