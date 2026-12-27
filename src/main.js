/* Starts the game, keeps it the right size, and runs the frame. */
'use strict';
CP.settings = { sound: CP.Post.state.sound, shake: true };
// a phone draws fewer pixels, and leaves out what it can do without
if (CP.isTouch()) { CP.Stack.light = true; CP.Stack.spriteWork = 240; CP.Stack.viewShort = CONTENT.tuning.phoneViewShort; CP.Stack.atlasLimit = 36e6; }
CP.fit = () => {
  const T = CONTENT.tuning, tall = innerHeight > innerWidth * 1.1, u = tall ? innerWidth / T.phoneViewWidth : innerHeight / T.uiHeight;
  CP.view.u = u;
  document.documentElement.style.setProperty('--u', u + 'px');
  CP.Stack.resize();
  CP.Minimap.fit();
};
{
  let time = 0;
  CP.draw = () => CP.Stack.render(time);
  CP.step = dt => {
    time += dt;
    if (CP.world) CP.world.update(dt);
  };
  // while the title card's up nothing moves, but the music plays on, the camera may turn or tour (prompt 80), and the water keeps moving
  CP.idle = dt => { const m = CP.world.moped; time += dt; CP.world.showcaseStep(dt); CP.Music.update(dt, m.x, m.y); };
}
(async () => {
  const canvas = document.getElementById('paint');
  CP.Input.init();
  CP.UI.init();
  if (!CP.Stack.init(canvas)) { CP.UI.fatal(CONTENT.ui.needCanvas); return; }
  CP.Stack.canvas = canvas;
  /* The browser can take the game's pictures away: short of graphics memory, or when the graphics chip restarts (contextlost). Everything
     the game had drawn and kept, the land, the buildings, the lights and the maps, comes back blank, and only a fresh start fills it again
     (seen in the bug hunt of 10 November with two copies of the game open). So the game is kept at once, and loads again by itself when
     the browser hands the pictures back, or after a few seconds if it doesn't: you're where you were, on the title card, with a word about
     it. A second time within a minute it doesn't, or it could go round and round, and says to reload instead (0.256v).
     lost: from then on nothing's drawn or stepped while it waits (the review of 8 December: the frame went on calling WebGL) */
  let lost = false;
  {
    const KEY = 'delivery-artist.pictures';
    let had = 0;
    try { had = +sessionStorage.getItem(KEY) || 0; } catch { /* no session store: no word on the title card, and no guard */ }
    CP.cameBack = Date.now() - had < 60000;
    const again = () => {
      if (CP.leaving) return;
      CP.leaving = true;
      location.reload();
    };
    const gone = () => {
      if (lost) return;
      lost = true;
      if (CP.world) CP.UI.keepGame();
      // the last time it happened, read now: from the start of this load, a loss hours after coming back once showed the card (the review of 8 December)
      try { had = +sessionStorage.getItem(KEY) || 0; } catch { /* as above */ }
      if (Date.now() - had < 60000) { CP.leaving = true; CP.UI.closePanel(); CP.paused = true; CP.UI.fatal(CONTENT.ui.picturesLost); return; }
      try { sessionStorage.setItem(KEY, String(Date.now())); } catch { /* as above */ }
      setTimeout(again, 3000);
    };
    // the 2D canvas says contextlost, WebGL says webglcontextlost (0.267v): the same for the game either way
    canvas.addEventListener('contextlost', gone);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); gone(); });
    canvas.addEventListener('contextrestored', () => { if (lost) again(); });
    canvas.addEventListener('webglcontextrestored', () => { if (lost) again(); });
  }
  CP.fit();
  const loading = CP.UI.loading();
  // a moment for the words to reach the screen before the heavy lifting
  await new Promise(done => setTimeout(done, 60));
  // CP.loadTook: how many milliseconds each step of building the world took, for whoever's timing the loading
  const t0 = performance.now(), steps = CP.loadTook = {}, timed = (name, step) => { const t = performance.now(); step(); steps[name] = Math.round(performance.now() - t); };
  timed('stack', () => CP.Stack.setup());
  timed('seasons', () => CP.Look.setupSeasons());
  // the land's shape, if it's kept from last time: a short wait for the browser's store, to save a long sum
  { const t = performance.now(); await CP.Land.recall(); steps.recall = Math.round(performance.now() - t); }
  timed('land', () => CP.Land.build());
  timed('look', () => CP.Look.setup());
  timed('props', () => CP.Props.build());
  timed('rail', () => CP.Rail.build());
  timed('world', () => new CP.World());
  timed('prepare', () => CP.Stack.prepare(CP.world.moped.x, CP.world.moped.y));
  CP.buildSeconds = (performance.now() - t0) / 1000;
  addEventListener('resize', () => { if (!lost) CP.fit(); });
  addEventListener('orientationchange', () => setTimeout(() => { if (!lost) CP.fit(); }, 200));
  try {
    await Promise.race([document.fonts.load('18px "DotGothic16"'), new Promise(done => setTimeout(done, 1200))]);
  } catch { /* a fallback font is fine */ }
  loading.remove();
  CP.UI.refresh();
  CP.world.story.begin();
  // one step, so that what's behind the title card is the game as it is: the train in at Hibari, or the road where you left off
  CP.step(1 / 60);
  CP.UI.showTitle(true);
  let last = performance.now(), wait = 0, runs = 0, lastTick = 0;
  const started = last;
  /* The pace. A steady pace looks better than a wobbly fast one, so the game draws on every refresh of the screen, every other one on a screen
     faster than about 90 a second, and half as often again on a computer that can't hold about 40 a second for a few seconds. On a phone
     that's still too slow, it draws fewer pixels, once.
     Half pace isn't for good any more (0.268v). Frames busy building a place or copying its pictures, as when you arrive somewhere new, don't
     count towards it, and once the game's own work (thinking and drawing) takes well under a frame again, it goes back to full pace, waiting
     longer each time if that doesn't hold. Up to 0.267v, one slow stretch, like arriving in the city, could leave a whole session at 30.
     took: how long a frame lasts, in seconds, and work: the game's own share of one, in milliseconds, both from frames that weren't busy.
     refresh: the screen's own gap between refreshes. The check comes every 121 frames, after the first 6 seconds. CP.Pacer, for testing.
     base: how often it draws at full pace, from the screen's refresh alone, worked out again at every check, as the screen can change (another
     screen, or Low Power Mode). Up to the review of 8 December a 120 Hz screen that went down to 60 kept drawing every other refresh, 30 a
     second, which was then halved to 15, and back, for good. It changes only well clear of 90, so a 90 Hz screen doesn't flap */
  const P = CP.Pacer = {
    every: 1, base: 1, halved: false, shrunk: false, took: 1 / 60, work: 4, refresh: 1000 / 60, slow: 0, fast: 0, tries: 0, retry: 0, busy: 0, quiet: 0,
    check(now) {
      const fps = 1 / this.took, full = this.refresh * (this.halved ? this.every / 2 : this.every), rate = 1000 / this.refresh;
      if (this.quiet < 30) { this.quiet = 0; return; }   // hardly a frame that wasn't busy: nothing to go by
      this.quiet = 0;
      let base = this.base;
      if (rate / base > 95 || rate / base < 40) { base = 1; while (rate / base > 90) base *= 2; }
      if (base !== this.base) { this.every = this.every / this.base * base; this.base = base; this.took = this.refresh * this.every / 1000; this.slow = this.fast = 0; return; }
      if (!this.halved && fps < 40) { if (++this.slow > 1) { this.every *= 2; this.took = this.refresh * this.every / 1000; this.slow = 0; this.halved = true; } }
      else if (this.halved && now > this.retry && this.work < full * .55) {
        if (++this.fast > 1) { this.every /= 2; this.took = full / 1000; this.fast = 0; this.halved = false; this.tries++; this.retry = now + 15000 * 2 ** this.tries; }
      } else if (fps < 22 && CP.isTouch() && !this.shrunk) { if (++this.slow > 1) { this.shrunk = true; this.slow = 0; CP.Stack.viewShort = CONTENT.tuning.tooSlow; CP.fit(); } }
      else { this.slow = 0; this.fast = 0; }
    },
  };
  // the frame meter (src/meter.js) is there only with ?test in the address: it's told of every refresh, and how long each frame's thinking and drawing took
  const meter = CP.Meter, St = CP.Stack;
  const frame = now => {
    if (lost) return;
    requestAnimationFrame(frame);
    if (meter) meter.tick(now);
    const gap = now - lastTick;
    lastTick = now;
    // only a gap after a refresh it didn't draw on is the screen's own when drawing every other one: one after a long frame is longer
    if (gap > 2 && gap < 50 && (wait > 0 || P.every === 1)) P.refresh += (gap - P.refresh) * .05;
    if (++wait < P.every) return;
    wait = 0;
    // the painter gives building a share of a frame as long as this
    St.frameMs = P.refresh * P.every;
    const real = (now - last) / 1000;
    last = now;
    CP.pace = { fps: Math.round(1 / P.took), every: P.every, shrunk: P.shrunk, halved: P.halved };
    const t1 = performance.now();
    if (CP.paused) CP.idle(Math.min(.05, real)); else CP.step(Math.min(.05, real));
    const t2 = performance.now();
    // the painter keeps the thinking out of the time it gives to building
    St.think += (Math.min(12, t2 - t1) - St.think) * .1;
    CP.draw();
    const t3 = performance.now(), busy = St.stats.build + St.stats.pics > 2;
    if (!busy && real < .25) { P.took += (real - P.took) * .04; P.work += (t3 - t1 - P.work) * .05; P.quiet++; }
    if (++runs > 120 && now - started > 6000) { runs = 0; P.check(now); }
    if (meter) meter.frame(now, t1, t2, P.every, P.halved);
  };
  requestAnimationFrame(frame);
  CP.Audio.setMuted(!CP.Post.state.sound);
  CP.Audio.setLevels(CP.Unlocks.state.soundLevel, CP.Unlocks.state.musicLevel);
  addEventListener('pagehide', () => {
    if (CP.leaving) return;
    CP.UI.keepGame();
  });
  // for testing, so only with ?test in the address (the audit of 10 November, section 7: it used to be there for every player): step the
  // game by hand, and save the picture
  if (CP.testing) window.__da = {
    step(n = 1, dt = 1 / 60) { for (let k = 0; k < n; k++) CP.step(dt); CP.draw(); },
    async shot(name) { CP.draw(); await fetch('http://127.0.0.1:5331/' + name, { method: 'POST', body: canvas.toDataURL('image/png') }); },
    ride(x, y) { CP.Input.force = x === undefined ? null : { x, y }; },
  };
})();
