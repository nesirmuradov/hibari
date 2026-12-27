/* Small helpers for checking the game by hand in the browser. Load it with:
     (0, eval)(await (await fetch('tools/test-kit.js')).text());
   Everything waits on game time, not the screen, so it works with the page hidden. Scenes in the story are promises, so stepping yields to them
   between frames. snap() needs tools/save-pictures.py running. */
'use strict';
window.Kit = {
  // moves the game on by sec seconds of game time, then draws a frame
  async run(sec) {
    // the title card that's up when the game loads (0.250v) holds everything, so it goes first
    if (CP.UI.titleUp()) CP.UI.closePanel();
    for (let k = 0; k < sec * 30; k++) { CP.step(1 / 30); await Promise.resolve(); await Promise.resolve(); }
    CP.Stack.sync = true; CP.draw(); CP.Stack.sync = false;
  },
  // the middle of the first day, dry and bright, for pictures
  noon() { CP.Post.state.clock = 100; },
  // a look from (x, y) in units, facing `heading`, saved as `name`. Flying, so it can stand anywhere
  async look(name, x, y, heading = 0) {
    CP.Terrain.flying = true;
    CP.world.teleport(x * CP.U, y * CP.U);
    const m = CP.world.moped;
    m.heading = heading; m.vx = m.vy = 0;
    await Kit.run(1.6);
    return Kit.snap(name);
  },
  // what everyone's saying just now
  bubbles: () => [...document.querySelectorAll('#ui .bubble')].map(b => b.innerText.replace(/\n/g, ' | ')),
  // the title of the card that's open, if any
  card: () => (document.querySelector('#panelveil h2') || {}).innerText || '',
  async until(fn, most = 20) {
    for (let t = 0; t < most; t += .2) { if (fn()) return t; await Kit.run(.2); }
    return -1;
  },
  // the picture as it is, saved by tools/save-pictures.py under this name
  async snap(name) {
    CP.Stack.sync = true; CP.draw(); CP.Stack.sync = false;
    return (await fetch('http://127.0.0.1:5331/' + name, { method: 'POST', body: CP.Stack.canvas.toDataURL('image/png') })).status;
  },
  // rides towards a place on the map, in units, until it's within `near` units or `most` seconds have gone
  async rideTo(x, y, near = 1.5, most = 30, pace = .7) {
    const m = CP.world.moped;
    for (let t = 0; t < most; t += .1) {
      const dx = x * CP.U - m.x, dy = y * CP.U - m.y, d = Math.hypot(dx, dy);
      if (d < near * CP.U) break;
      CP.Input.world = { x: dx / d * pace, y: dy / d * pace };
      await Kit.run(.1);
    }
    CP.Input.world = null;
  },
  // keeps pressing on through scenes and cards, writing down what's said, until done() or `most` seconds
  async through(done, most = 90) {
    const seen = [];
    let last = '';
    for (let t = 0; t < most; t += .5) {
      await Kit.run(.5);
      const now = Kit.bubbles().join(' / ') + (Kit.card() ? ' [' + Kit.card() + ']' : '');
      if (now && now !== last) { seen.push(now); last = now; }
      if (CP.Input.inModal()) { await Kit.run(1.2); CP.Input.press('Enter'); }
      if (done()) break;
    }
    return seen;
  },
  // a new game, from the very start
  fresh() {
    CP.leaving = true; CP.Post.save = () => {};
    localStorage.removeItem('delivery-artist.post.1');
    CP.Unlocks.forget();
    location.reload();
  },
  // a save from just before job `id`: everything before it in the story done, it in the bag (or ready to pick up, with take: false), and you at
  // (x, y) in units on vehicle `on`, owning `own`
  before(id, { x, y, heading = 0, on = 'postscoot', own = ['kick', 'postscoot'], take = true, coins = 300 } = {}) {
    const ids = CONTENT.jobs.map(j => j.id), st = JSON.parse(JSON.stringify(CP.Post.state));
    Object.assign(st, { opened: true, roads: true, mochi: 'home', done: {}, bag: [], vehicles: own, vehicle: on, coins, hints: { shedSeen: true, read: true, more: true, addresses: true } });
    for (const j of ids.slice(0, ids.indexOf(id))) st.done[j] = { stamps: 3, care: true, swift: true, time: 10 };
    if (take) st.bag = [{ id, hue: 0, time: 0, cool: 0, swift: 99, value: 100, at: null }];
    st.where = { x: Math.round(x * CP.U), y: Math.round(y * CP.U), heading };
    CP.leaving = true; CP.Post.save = () => {};
    localStorage.setItem('delivery-artist.post.1', JSON.stringify(st));
    location.reload();
  },
};
