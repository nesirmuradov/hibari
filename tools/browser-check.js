/* A check of the game in whatever browser this is, with nobody at the keyboard: does it start, does every card open, can Auto play the
   opening and the first jobs with the train ride, how long does a frame take, and did anything go wrong on the way. tools/browser-check.html
   loads the game and then this. What it finds is shown on the page, and sent to tools/save-pictures.py on port 5331 if that's running, as
   browser-<name>.json with a picture, browser-<name>.png. It plays a new game, so use it on an address nobody plays on: it clears that
   address's save and kept land when it's done. */
'use strict';
(async () => {
  const out = { browser: '', agent: navigator.userAgent, errors: [], warnings: [] }, wait = ms => new Promise(done => setTimeout(done, ms));
  const ua = navigator.userAgent;
  out.browser = /Firefox\//.test(ua) ? 'firefox' : /Edg\//.test(ua) ? 'edge' : /Chrome\//.test(ua) ? 'chrome' : /Safari\//.test(ua) ? 'safari' : 'other';
  addEventListener('error', e => out.errors.push(`${e.message} (${String(e.filename || '').split('/').pop()}:${e.lineno})`));
  addEventListener('unhandledrejection', e => out.errors.push('unhandled: ' + String(e.reason && e.reason.stack || e.reason)));
  const realError = console.error, realWarn = console.warn;
  console.error = (...a) => { out.errors.push('console: ' + a.map(String).join(' ')); realError.apply(console, a); };
  console.warn = (...a) => { out.warnings.push(a.map(String).join(' ')); realWarn.apply(console, a); };
  const send = async (name, body) => { try { await fetch('http://127.0.0.1:5331/' + name, { method: 'POST', body }); return true; } catch { return false; } };
  const report = async () => {
    out.problems = out.errors.length + (out.checks ? Object.values(out.checks).filter(v => v === false).length : 1);
    const text = JSON.stringify(out, null, 1), b64 = btoa(unescape(encodeURIComponent(text)));
    out.sent = await send(`browser-${out.browser}.json`, 'data:application/json;base64,' + b64);
    const box = document.createElement('pre');
    box.style.cssText = 'position:fixed;inset:0;z-index:999;margin:0;padding:20px;overflow:auto;background:#16141c;color:#fff8ec;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap';
    box.textContent = `Delivery Artist, checked in ${out.browser}: ${out.problems ? out.problems + ' problem(s)' : 'no problems'}. You can close this tab.\n\n${text}`;
    document.body.append(box);
    document.title = `Checked: ${out.problems ? out.problems + ' problem(s)' : 'fine'}`;
  };
  try {
    const t0 = performance.now();
    while (!(window.CP && CP.world) && !document.getElementById('nostart') && performance.now() - t0 < 90000) await wait(250);
    out.started = !!(window.CP && CP.world);
    if (!out.started) { out.couldNotStart = !!document.getElementById('nostart'); await report(); return; }
    const post = CP.Post, UI = CP.UI, checks = out.checks = {}, card = () => (document.querySelector('#panelveil h2') || {}).innerText || '';
    // the title card comes up a moment after the world is built, once the font's in
    for (let k = 0; k < 80 && !UI.titleUp(); k++) await wait(100);
    CP.Audio.setMuted(true);
    out.version = CONTENT.ui.version;
    out.loadSeconds = +CP.buildSeconds.toFixed(2);
    out.keepingAtStart = CP.Land.keeping;
    out.loadSteps = CP.loadTook;
    out.window = [innerWidth, innerHeight, devicePixelRatio];
    out.visible = document.visibilityState;
    // the title card: it's up, the game waits, and its cards open
    checks.titleUp = UI.titleUp() && CP.paused === true;
    checks.newGame = !post.state.opened;
    CP.Input.press('ArrowDown'); CP.Input.press('Enter');
    checks.keysCard = document.querySelectorAll('.keylist b').length >= 12;
    CP.Input.press('Escape');
    checks.font = document.fonts ? document.fonts.check('18px "DotGothic16"') : null;
    checks.canvas = CP.Stack.canvas.width > 0 && CP.Stack.canvas.height > 0;
    checks.sound = !!(window.AudioContext || window.webkitAudioContext);
    // Auto plays the opening and the first jobs, with the first train ride: seven game minutes
    (0, eval)(await (await fetch('tools/robot.js?' + Date.now())).text());
    const t1 = performance.now(), run = await CP.Robot.auto({ max: 420 });
    out.auto = { gameSeconds: run.seconds, realSeconds: +((performance.now() - t1) / 1000).toFixed(1), jobs: run.done, stamps: run.stamps, bumps: run.bumps, gaveUp: run.stalls.length, stalls: run.stalls.map(s => `${s.words} at ${s.at}`) };
    checks.opening = post.state.opened;
    checks.jobsDone = run.done >= 5;
    checks.trainRide = !!post.state.hints.trainRide;
    // every card opens and shuts
    const step = n => { for (let k = 0; k < n; k++) CP.step(1 / 30); };
    if (CP.world.pilot.on) CP.world.pilot.stop();
    while (CP.Input.inModal()) { CP.Input.press('Escape'); step(10); if (UI.panelOpen()) UI.closePanel(); }
    step(30);
    CP.bus.emit('key', { code: 'KeyB' }); checks.bag = card() === CONTENT.ui.bag.title; UI.closePanel();
    CP.Cargo.open({}); checks.cargo = card() === CONTENT.ui.cargo.title; CP.Input.press('Escape'); if (UI.panelOpen()) UI.closePanel();
    UI.openShed(); CP.Input.press('ArrowUp'); checks.shed = document.querySelectorAll('.shedtile').length === CONTENT.garage.vehicles.length; UI.closePanel();
    CP.Helmet.open(false); checks.helmet = card() === CONTENT.ui.stickers.title; UI.closePanel();
    UI.toggleMap(); checks.map = !!document.getElementById('mapview'); UI.toggleMap();
    UI.showTitle(); checks.menu = UI.titleUp(); UI.closePanel();
    checks.nothingLeftOpen = !CP.Input.inModal() && CP.Input.held === 0 && !CP.paused;
    // a frame, by day and by night, in the middle of the city, and how many frames the screen really gets
    CP.Terrain.flying = true;
    const frame = clock => { post.state.clock = clock; CP.world.teleport(366 * 16, 152 * 16); for (let k = 0; k < 60; k++) { post.state.clock = clock; CP.step(1 / 30); CP.draw(); } const t = performance.now(); for (let k = 0; k < 40; k++) { CP.world.moped.heading += .05; post.state.clock = clock; CP.step(1 / 30); CP.draw(); } return +((performance.now() - t) / 40).toFixed(2); };
    out.frameMs = { cityByDay: frame(100), cityByNight: frame(370) };
    out.nightLights = +CP.Look.now.lights.toFixed(2);
    out.picture = await send(`browser-${out.browser}.png`, CP.Stack.canvas.toDataURL('image/png'));
    post.state.clock = 100; step(30); CP.draw();
    out.pictureDay = await send(`browser-${out.browser}-day.png`, CP.Stack.canvas.toDataURL('image/png'));
    CP.Terrain.flying = false;
    if (document.visibilityState === 'visible') { let n = 0; const tick = () => { n++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); await wait(3000); out.framesASecond = Math.round(n / 3); }
    // the land's shape, kept for next time
    await wait(800);
    checks.keptLand = await new Promise(done => { try { const q = indexedDB.open('delivery-artist', 1); q.onupgradeneeded = () => q.result.createObjectStore('kept'); q.onsuccess = () => { const r = q.result.transaction('kept').objectStore('kept').get('shape'); r.onsuccess = () => { q.result.close(); done(!!r.result); }; r.onerror = () => done(false); }; q.onerror = () => done(false); } catch { done(false); } });
    out.keeping = CP.Land.keeping;
    try { const e = await navigator.storage.estimate(); out.storage = { usedMB: +(e.usage / 1e6).toFixed(1), allowedMB: Math.round(e.quota / 1e6) }; } catch { out.storage = null; }
    // and nothing's left behind on this address
    CP.leaving = true;
    post.save = () => {};
    try { localStorage.removeItem('delivery-artist.post.1'); localStorage.removeItem('delivery-artist.unlocks.2'); indexedDB.deleteDatabase('delivery-artist'); } catch { /* nothing to clear */ }
  } catch (e) { out.errors.push('the check itself: ' + String(e && e.stack || e)); }
  await report();
})();
