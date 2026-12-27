/* The frame meter (prompt 62, 0.266v), for testing only. With ?test in the address, T shows it and hides it; ?test&meter opens the game with it showing.
   It writes down how long every frame took and where the time went, so that a stutter can be traced to what caused it:
     thinking   the game moving everything (CP.step)
     drawing    drawing the picture (CP.draw), less the two below
     pictures   making pictures of models at a new angle, which is what turning the camera costs, and the lit windows as it gets dark
     building   building the land and what stands on it, as you come near
     browser    time the frame took that none of that explains: the browser's own work, the graphics chip, or the computer
     waiting    waiting for the screen's next refresh: spare time, if the frame was on time
   Each bar of the graph is one frame, as tall as the time till the next one, with dashes where the screen wants the next. It keeps everything
   from the moment the game starts, so it can be opened after a stutter and still show it. Copy report puts a short write-up on the clipboard,
   to paste into the chat, and a note (N) takes a summary with it. From one frame to the next it makes no garbage, and it says what it costs. */
'use strict';
CP.Meter = !CP.testing ? null : (() => {
  // N frames are kept (10 seconds at 60 a second); the graph shows the last BARS of them, TALL milliseconds high; a gap of more than AWAY
  // milliseconds is time away (another tab, a hidden window), not a stutter
  const N = 600, BARS = 306, HIGH = 64, TALL = 50, AWAY = 500, TURN = 1, PAUSED = 2, LATE = 4, TAU = Math.PI * 2;
  const PARTS = [['think', 'thinking', '#2a9ad2'], ['paint', 'drawing', '#5a9e4b'], ['pics', 'pictures', '#9a63c4'], ['build', 'building', '#e48a2a'], ['browser', 'browser', '#7d7262'], ['wait', 'waiting', '#d6c8aa']];
  const gapA = new Float32Array(N), thinkA = new Float32Array(N), paintA = new Float32Array(N), picsA = new Float32Array(N), buildA = new Float32Array(N), browserA = new Float32Array(N), flagA = new Uint8Array(N), scratch = new Float32Array(N);
  const LAYERS = [thinkA, paintA, picsA, buildA];
  let head = 0, count = 0;
  // the frame before, waiting for the next one to say how long it lasted
  let has = false, pNow = 0, pThink = 0, pPaint = 0, pPics = 0, pPicN = 0, pBuild = 0, pBuilt = 0, pFlags = 0, lastBuilt = 0, lastYaw = 0;
  // the screen's own pace, from the gaps between all the browser's frames, drawn or skipped
  const ticks = new Float32Array(120);
  let tickAt = 0, tickN = 0, lastTick = 0, refresh = 1000 / 60, every = 1, halved = false, halvedAt = -1, halvedFps = 0, paceAt = 0, halvings = 0, backAt = -1;
  // everything since the game started, or since Start again
  const fresh = () => ({ t0: performance.now(), frames: 0, time: 0, away: 0, late: 0, missed: 0, worst: 0, worstAt: 0, think: 0, paint: 0, pics: 0, build: 0, browser: 0, bursts: [], burst: null, minutes: [], own: 0, ownN: 0, longN: 0, long: [] });
  let S = fresh();
  const since = t => (t - S.t0) / 1000;
  const ms = v => (v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
  const clock = s => (s < 0 ? 'before Start again' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'));

  function tick(now) {
    if (lastTick) {
      const d = now - lastTick;
      if (d > 2 && d < 50) { ticks[tickAt] = d; tickAt = (tickAt + 1) % ticks.length; if (tickN < ticks.length) tickN++; }
    }
    lastTick = now;
  }
  // the screen's pace is the short end of those gaps, as a late frame only makes them longer. If even that's over 26 milliseconds, every
  // frame is late, and the screen is taken to be the usual 60 a second: screens slower than that are hardly made
  function screenPace() {
    if (tickN < 10) return;
    const a = scratch.subarray(0, tickN);
    a.set(ticks.subarray(0, tickN));
    a.sort();
    const short = a[Math.floor(tickN * .1)];
    refresh = short > 26 ? 1000 / 60 : short;
  }
  // where you are and what's going on, for a stutter or a minute
  function where() {
    try {
      const w = CP.world, m = w.moped, U = CP.U, land = CP.Land.landAt(m.x / U, m.y / U);
      return { x: Math.round(m.x / U), y: Math.round(m.y / U), land: land ? land.id : 'sea', ride: w.railway && w.railway.aboard ? 'train' : w.ferry && w.ferry.aboard ? 'ferry' : CP.Post.state.vehicle || '', night: !!CP.Sky.night(), rain: !!CP.Sky.raining(), auto: !!(w.pilot && w.pilot.on) };
    } catch { return { land: '?' }; }
  }
  function minute(at) {
    const k = Math.floor(at / 60), list = S.minutes;
    let m = list[list.length - 1];
    if (!m || m.k !== k) {
      m = { k, frames: 0, time: 0, ours: 0, build: 0, pics: 0, late: 0, worst: 0, land: where().land };
      list.push(m);
      if (list.length > 30) list.shift();
    }
    return m;
  }
  // late frames less than a second apart are one stutter, and it keeps the worst frame in it
  function stutter(gap, at, ours, browser, expected) {
    let b = S.burst;
    if (!b || at - b.end > 1) {
      b = S.burst = { at, end: at, n: 0, worst: 0 };
      S.bursts.push(b);
      if (S.bursts.length > 40) {
        let k = 0;
        for (let i = 1; i < S.bursts.length - 1; i++) if (S.bursts[i].worst < S.bursts[k].worst) k = i;
        S.bursts.splice(k, 1);
      }
    }
    b.end = at;
    b.n++;
    if (gap > b.worst) Object.assign(b, { worst: gap, think: pThink, paint: pPaint, pics: pPics, picN: pPicN, build: pBuild, built: pBuilt, browser, wait: Math.max(0, gap - ours - browser), own: ours, budget: expected, turning: !!(pFlags & TURN), paused: !!(pFlags & PAUSED) }, where());
  }
  // the frame before this one is over: it lasted gap. Its own work needed at least as many of the screen's refreshes as it covers (and the
  // game's own pace, every); anything past that is the browser's. Late is half a frame or more past the screen's pace
  function close(gap) {
    if (gap > AWAY) { S.away += gap; return; }
    const expected = refresh * every, late = gap > expected * 1.5, ours = pThink + pPaint + pPics + pBuild, at = since(pNow);
    const browser = Math.max(0, gap - Math.max(every, Math.ceil(ours / refresh - .02)) * refresh);
    gapA[head] = gap; thinkA[head] = pThink; paintA[head] = pPaint; picsA[head] = pPics; buildA[head] = pBuild; browserA[head] = browser; flagA[head] = pFlags | (late ? LATE : 0);
    head = (head + 1) % N;
    if (count < N) count++;
    S.frames++; S.time += gap; S.think += pThink; S.paint += pPaint; S.pics += pPics; S.build += pBuild; S.browser += browser;
    if (gap > S.worst) { S.worst = gap; S.worstAt = at; }
    const m = minute(at);
    m.frames++; m.time += gap; m.ours += ours; m.build += pBuild; m.pics += pPics;
    if (gap > m.worst) m.worst = gap;
    if (late) { S.late++; S.missed += Math.max(1, Math.round(gap / expected) - 1); m.late++; stutter(gap, at, ours, browser, expected); }
  }
  // called by main.js after each frame it draws: now is the frame's time, t1 when thinking began, t2 when drawing began
  function frame(now, t1, t2, nowEvery, nowHalved) {
    const t3 = performance.now(), st = CP.Stack.stats;
    if (has) close(now - pNow);
    if (nowHalved && !halved) { halvedAt = now; halvedFps = fpsOver(2000); halvings++; }
    if (!nowHalved && halved) backAt = now;
    every = nowEvery;
    halved = nowHalved;
    let turn = Math.abs(CP.Stack.cam.yaw - lastYaw) % TAU;
    if (turn > Math.PI) turn = TAU - turn;
    lastYaw = CP.Stack.cam.yaw;
    has = true; pNow = now; pThink = t2 - t1; pBuild = st.build; pPics = st.pics; pPicN = st.picN; pPaint = Math.max(0, t3 - t2 - st.build - st.pics);
    pBuilt = st.built - lastBuilt; lastBuilt = st.built;
    pFlags = (turn > .0015 ? TURN : 0) | (CP.paused ? PAUSED : 0);
    if (now - paceAt > 1000) { paceAt = now; screenPace(); }
    if (shown) panel(now);
    S.own += performance.now() - t3;
    S.ownN++;
  }
  function fpsOver(span) {
    let t = 0, n = 0;
    for (let i = 1; i <= count && t < span; i++) { t += gapA[(head - i + N) % N]; n++; }
    return t > 0 ? n * 1000 / t : 0;
  }
  // the last ten seconds: the typical frame and the worst, how many were late, and the parts on average
  function recent() {
    let n = 0, gap = 0, worst = 0, late = 0, think = 0, paint = 0, pics = 0, build = 0, browser = 0;
    for (let i = 1; i <= count && gap < 10000; i++) {
      const k = (head - i + N) % N, g = gapA[k];
      scratch[n++] = g; gap += g;
      if (g > worst) worst = g;
      if (flagA[k] & LATE) late++;
      think += thinkA[k]; paint += paintA[k]; pics += picsA[k]; build += buildA[k]; browser += browserA[k];
    }
    if (!n) return { n: 0, typical: 0, worst: 0, late: 0, think: 0, paint: 0, pics: 0, build: 0, browser: 0, wait: 0 };
    const a = scratch.subarray(0, n);
    a.sort();
    return { n, typical: a[n >> 1], worst, late, think: think / n, paint: paint / n, pics: pics / n, build: build / n, browser: browser / n, wait: Math.max(0, gap - think - paint - pics - build - browser) / n };
  }

  /* ---------- what the browser itself says about long frames (Chrome and Edge: frames over 50 milliseconds, and the scripts in them) ---------- */
  const longOK = typeof PerformanceObserver === 'function' && (PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame');
  if (longOK) {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) {
        if (e.startTime < S.t0) continue;
        S.longN++;
        const scripts = [...(e.scripts || [])].sort((p, q) => q.duration - p.duration).slice(0, 3).map(s => {
          const file = String(s.sourceURL || '').split('/').pop().split('?')[0];
          return { ms: s.duration, what: ((file || s.invokerType || '') + ' ' + (s.sourceFunctionName || s.invoker || '')).trim() };
        });
        S.long.push({ at: since(e.startTime), ms: e.duration, blocking: e.blockingDuration || 0, scripts });
        S.long.sort((p, q) => q.ms - p.ms);
        if (S.long.length > 6) S.long.length = 6;
      }
    }).observe({ type: 'long-animation-frame' });
  }

  /* ---------- the panel ---------- */
  const CSS = `
#framemeter { position: fixed; left: 8px; bottom: 8px; z-index: 40; width: ${BARS + 24}px; padding: 8px 12px 9px; background: #fbf5e6; color: #2b2430; font: 11px/1.4 ui-monospace, Menlo, Consolas, monospace; box-shadow: 0 -2px 0 #2b2430, 0 2px 0 #2b2430, -2px 0 0 #2b2430, 2px 0 0 #2b2430, 0 5px 0 rgba(20, 16, 30, .34); pointer-events: auto; -webkit-user-select: text; user-select: text; }
#framemeter[hidden] { display: none; }
#framemeter .top { display: flex; align-items: baseline; gap: 6px; }
#framemeter .fps { font-size: 22px; font-weight: 700; min-width: 2ch; }
#framemeter .state { margin-left: auto; color: #7c7064; text-align: right; }
#framemeter .state.bad { color: #d8432c; font-weight: 700; }
#framemeter canvas { display: block; width: ${BARS}px; height: ${HIGH}px; margin: 5px 0 4px; background: #f7f1e3; }
#framemeter .key { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0 6px; color: #7c7064; white-space: nowrap; }
#framemeter .key i { display: inline-block; width: 8px; height: 8px; margin-right: 4px; vertical-align: -0.5px; }
#framemeter .key b { color: #2b2430; font-weight: 400; }
#framemeter .line { margin-top: 2px; }
#framemeter .line.first { margin-top: 5px; }
#framemeter .muted { color: #7c7064; }
#framemeter .row { display: flex; align-items: center; gap: 8px; margin-top: 7px; }
#framemeter button { font: inherit; color: inherit; background: #fbf5e6; border: 0; margin: 2px; padding: 3px 9px; cursor: pointer; box-shadow: 0 -2px 0 #2b2430, 0 2px 0 #2b2430, -2px 0 0 #2b2430, 2px 0 0 #2b2430; }
#framemeter button:hover { background: #f6cf6a; }
#framemeter .hint { margin-left: auto; color: #7c7064; }
#framemeter textarea { display: block; width: 100%; height: 130px; margin-top: 7px; font: 11px/1.3 ui-monospace, Menlo, Consolas, monospace; }`;
  let box = null, gx = null, at = null, shown = false, lastText = 0, lastGraph = 0;
  function make() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.append(style);
    box = document.createElement('div');
    box.id = 'framemeter';
    box.innerHTML = '<div class="top"><b class="fps">-</b><span>fps</span><span class="state"></span></div><canvas></canvas><div class="key">' +
      PARTS.map(([k, name, colour]) => `<span><i style="background:${colour}"></i>${name} <b data-k="${k}">-</b></span>`).join('') +
      '</div><div class="muted">milliseconds a frame, last 10 s</div><div class="line first last"></div><div class="line all"></div><div class="line pic muted"></div>' +
      '<div class="row"><button class="copy">Copy report</button><button class="again">Start again</button><span class="hint">T hides</span></div>';
    document.body.append(box);
    const c = box.querySelector('canvas'), k = Math.max(1, Math.round(devicePixelRatio || 1));
    c.width = BARS * k;
    c.height = HIGH * k;
    gx = c.getContext('2d');
    gx.scale(k, k);
    at = { fps: box.querySelector('.fps'), state: box.querySelector('.state'), last: box.querySelector('.last'), all: box.querySelector('.all'), pic: box.querySelector('.pic'), copy: box.querySelector('.copy'), parts: {} };
    for (const n of box.querySelectorAll('.key b')) at.parts[n.dataset.k] = n;
    at.copy.addEventListener('click', copy);
    box.querySelector('.again').addEventListener('click', () => { S = fresh(); count = 0; head = 0; has = false; lastText = lastGraph = 0; });
    // the game listens for presses on the whole page: the panel's own stay with the panel
    for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'touchstart', 'wheel']) box.addEventListener(type, e => e.stopPropagation());
  }
  function toggle(on = !shown) {
    if (on && !box) make();
    shown = on;
    if (box) box.hidden = !on;
    if (on) { lastText = lastGraph = 0; panel(performance.now()); }
  }
  function panel(now) {
    if (now - lastGraph > 120) { lastGraph = now; graph(); }
    if (now - lastText > 250) { lastText = now; words(); }
  }
  // where each bar's parts end, from the bottom up: the game's four, the wait for the screen, then the browser's at the top
  const edges = new Float32Array(BARS * 7), ORDER = [0, 1, 2, 3, 5, 4];
  function graph() {
    const g = gx, n = Math.min(count, BARS), x0 = BARS - n, y = v => HIGH - Math.min(TALL, v) * HIGH / TALL;
    g.clearRect(0, 0, BARS, HIGH);
    for (let i = 0; i < n; i++) {
      const k = (head - n + i + N) % N, e = i * 7;
      edges[e] = 0;
      for (let q = 0; q < 4; q++) edges[e + q + 1] = edges[e + q] + LAYERS[q][k];
      edges[e + 5] = Math.max(edges[e + 4], gapA[k] - browserA[k]);
      edges[e + 6] = Math.max(edges[e + 5], gapA[k]);
    }
    // a path for each part, then the late frames' red tips
    for (let s = 0; s < 6; s++) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const base = edges[i * 7 + s], top = edges[i * 7 + s + 1];
        if (top <= base || base >= TALL) continue;
        const yt = y(top);
        g.rect(x0 + i, yt, 1, y(base) - yt);
      }
      g.fillStyle = PARTS[ORDER[s]][2];
      g.fill();
    }
    g.beginPath();
    for (let i = 0; i < n; i++) { const k = (head - n + i + N) % N; if (flagA[k] & LATE) g.rect(x0 + i, y(gapA[k]), 1, 3); }
    g.fillStyle = '#d8432c';
    g.fill();
    // the line: when the screen wants the next frame, at the pace the game's drawing
    const line = Math.round(y(refresh * every)) + .5;
    g.fillStyle = 'rgba(43, 36, 48, .6)';
    for (let x = 0; x < BARS; x += 4) g.fillRect(x, line - .5, 2, 1);
  }
  function words() {
    const r = recent(), hz = Math.round(1000 / refresh), st = CP.Stack;
    at.fps.textContent = String(Math.round(fpsOver(1000)));
    at.state.textContent = halved ? 'half speed since ' + clock(since(halvedAt)) : every > 1 ? `every ${every === 2 ? 'other' : every + 'th'} refresh · ${hz} Hz` : `${hz} Hz screen`;
    at.state.classList.toggle('bad', halved);
    for (const [k] of PARTS) at.parts[k].textContent = ms(r[k]);
    at.last.textContent = `last 10 s: typical ${ms(r.typical)} ms, worst ${ms(r.worst)}, ${r.late} late`;
    at.all.textContent = `since ${clock(since(performance.now()))}: ${S.late} late` + (S.worst ? `, worst ${ms(S.worst)} ms at ${clock(S.worstAt)}` : '');
    const scale = st.canvas && st.width ? Math.round(st.canvas.getBoundingClientRect().width / st.width * 10) / 10 : 0;
    at.pic.textContent = `${st.width}×${st.height} ×${scale} · ${st.gl ? 'WebGL ' + st.stats.draws + ' draws' : '2D canvas'} · models ${Math.round(st.stats.atlas * 4 / 1048576)} MB`;
  }

  /* ---------- the report, to paste into the chat ---------- */
  let gpu = null;
  function gpuName() {
    if (gpu !== null) return gpu;
    gpu = 'unknown';
    try {
      const gl = document.createElement('canvas').getContext('webgl');
      if (gl) {
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').replace(/, Unspecified Version$/, '').slice(0, 100);
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch { /* no WebGL to ask */ }
    return gpu;
  }
  function browser() {
    const ua = navigator.userAgent, pick = re => { const m = re.exec(ua); return m ? m[1] : ''; };
    // Brave says it's Chrome, but tells a page that asks
    const name = navigator.brave && pick(/Chrome\/(\d+)/) ? 'Brave (Chrome ' + pick(/Chrome\/(\d+)/) + ')' : pick(/Edg\/(\d+)/) ? 'Edge ' + pick(/Edg\/(\d+)/) : pick(/Electron\/(\d+)/) ? 'Electron ' + pick(/Electron\/(\d+)/) + ' (an app\'s own browser)' : pick(/Firefox\/(\d+)/) ? 'Firefox ' + pick(/Firefox\/(\d+)/) : pick(/Chrome\/(\d+)/) ? 'Chrome ' + pick(/Chrome\/(\d+)/) : pick(/Version\/(\d+)[.\d]* Safari/) ? 'Safari ' + pick(/Version\/(\d+)[.\d]* Safari/) : 'a browser';
    const os = /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /Linux/.test(ua) ? 'Linux' : 'something';
    return name + ' on ' + os;
  }
  const placeOf = b => `${b.land} (${b.x}, ${b.y})` + (b.ride ? (b.ride === 'train' || b.ride === 'ferry' ? ', on the ' : ', riding ') + b.ride : '') + (b.auto ? ', Auto' : '') + (b.night ? ', night' : '') + (b.rain ? ', rain' : '') + (b.turning ? ', camera turning' : '') + (b.paused ? ', title card up' : '');
  function report() {
    const now = performance.now(), st = CP.Stack, r = recent(), hz = Math.round(1000 / refresh), fps = Math.round(fpsOver(1000)), f = S.frames || 1, expected = refresh * every;
    const scale = st.canvas && st.width ? Math.round(st.canvas.getBoundingClientRect().width / st.width * 10) / 10 : 0;
    const L = [];
    L.push(`Frame meter, ${CONTENT.ui.version}. ${clock(since(now))} measured` + (S.away > 2000 ? ` (and ${clock(S.away / 1000)} away from the game, not counted)` : '') + '.');
    L.push(`Computer: ${browser()}, ${navigator.hardwareConcurrency || '?'} cores, graphics: ${gpuName()}. Window ${innerWidth}×${innerHeight} at ${devicePixelRatio}× pixels, screen about ${hz} Hz. The game's picture: ${st.width}×${st.height}, shown ${scale}× bigger. Models' pictures: ${Math.round(st.stats.atlas * 4 / 1048576)} MB.`);
    const gpu = st.gpu && st.gpu();
    L.push(gpu ? `Drawing: WebGL, ${gpu.last.draws} draws for the last frame's ${st.stats.slices} slices; ${gpu.sheets} sheets on the graphics card, ${Math.round(gpu.live * 4 / 1048576)} MB of pictures on them.` : 'Drawing: the 2D canvas' + (st.sprites ? ', with ready-made pictures.' : '.'));
    L.push(halved ? `Pace: dropped to half speed at ${clock(since(halvedAt))} (it was drawing ${Math.round(halvedFps)} a second just before); it goes back once frames are quick again. Now ${fps} fps.`
      : halvings ? `Pace: dropped to half speed ${halvings === 1 ? 'once' : halvings + ' times'}, the last at ${clock(since(halvedAt))}, and went back to full speed at ${clock(since(backAt))}. Now ${fps} fps.`
      : every > 1 ? `Pace: draws every ${every === 2 ? 'other' : every + 'th'} refresh of a ${hz} Hz screen, so about ${Math.round(hz / every)} fps. Now ${fps} fps.` : `Pace: draws every refresh, ${hz} fps. Now ${fps} fps.`);
    L.push(`Frames: ${S.frames} drawn, ${S.frames ? Math.round((1 - S.late / S.frames) * 1000) / 10 : 100}% on time. Late (more than half a frame over ${ms(expected)} ms): ${S.late}, missing ${S.missed} draws in all. Worst ${ms(S.worst)} ms, at ${clock(S.worstAt)}.`);
    L.push(`An average frame, since start: thinking ${ms(S.think / f)} ms, drawing ${ms(S.paint / f)}, pictures ${ms(S.pics / f)}, building ${ms(S.build / f)}, so the game's own ${ms((S.think + S.paint + S.pics + S.build) / f)} of ${ms(expected)}; the browser's extra ${ms(S.browser / f)}. Last 10 s: typical frame ${ms(r.typical)} ms, worst ${ms(r.worst)}, ${r.late} late.`);
    const worst = [...S.bursts].sort((p, q) => q.worst - p.worst).slice(0, 8);
    L.push(worst.length ? 'Worst stutters (late frames less than a second apart count as one), worst first:' : 'No stutters.');
    for (const b of worst) {
      const why = b.own > b.budget ? `The game's own work was too long: ${ms(b.own)} ms, where a frame has ${ms(b.budget)}` : `The game's own work fitted (${ms(b.own)} of ${ms(b.budget)} ms), so something outside the game held it up`;
      L.push(`- ${clock(b.at)}: ${ms(b.worst)} ms` + (b.n > 1 ? `, one of ${b.n} late frames in ${Math.max(1, Math.round(b.end - b.at))} s` : '') + `. ${why}. Thinking ${ms(b.think)}, drawing ${ms(b.paint)}, pictures ${ms(b.pics)}${b.picN ? ` (${b.picN} made)` : ''}, building ${ms(b.build)}${b.built ? ` (${b.built} land tiles)` : ''}, browser ${ms(b.browser)}. ` + placeOf(b) + '.');
    }
    if (S.minutes.length > 1) L.push('By minute: ' + S.minutes.map(m => `${m.k + 1}: ${m.time ? Math.round(m.frames * 1000 / m.time) : 0} fps, ${m.late} late, worst ${ms(m.worst)} ms, game ${ms(m.ours / (m.frames || 1))} ms, ${m.land}`).join(' | '));
    if (!longOK) L.push('Long frames: this browser doesn\'t say.');
    else if (!S.longN) L.push('Long frames (over 50 ms) the browser saw: none.');
    else L.push(`Long frames (over 50 ms) the browser saw: ${S.longN}. Longest: ` + S.long.map(e => `${clock(e.at)} ${ms(e.ms)} ms, scripts ` + (e.scripts.length ? e.scripts.map(s => `${s.what} ${ms(s.ms)}`).join(', ') : 'none (so the browser\'s own work)')).join('; ') + '.');
    L.push(`The meter itself: ${S.ownN ? (S.own / S.ownN).toFixed(3) : 0} ms a frame.`);
    return L.join('\n');
  }
  async function copy() {
    const text = report();
    try {
      await navigator.clipboard.writeText(text);
      at.copy.textContent = 'Copied';
      setTimeout(() => { at.copy.textContent = 'Copy report'; }, 1800);
    } catch {
      // no clipboard here: the report to select and copy by hand
      let t = box.querySelector('textarea');
      if (!t) { t = document.createElement('textarea'); t.readOnly = true; box.append(t); }
      t.value = text;
      t.focus();
      t.select();
      at.copy.textContent = 'Press ⌘C to copy';
    }
  }
  // a short version, for a note (N) to take along
  function summary() {
    const r = recent(), one = v => Math.round(v * 10) / 10;
    return {
      fps: Math.round(fpsOver(1000)), screenHz: Math.round(1000 / refresh), every, halvedAt: halved ? clock(since(halvedAt)) : null,
      last10s: { typical: one(r.typical), worst: one(r.worst), late: r.late, thinking: one(r.think), drawing: one(r.paint), pictures: one(r.pics), building: one(r.build), browser: one(r.browser), waiting: one(r.wait) },
      sinceStart: { time: clock(since(performance.now())), frames: S.frames, late: S.late, worst: one(S.worst), worstAt: clock(S.worstAt) },
      worst: [...S.bursts].sort((p, q) => q.worst - p.worst).slice(0, 3).map(b => ({ at: clock(b.at), ms: one(b.worst), thinking: one(b.think), drawing: one(b.paint), pictures: one(b.pics), building: one(b.build), browser: one(b.browser), gameWork: one(b.own), budget: one(b.budget), frames: b.n, where: placeOf(b) })),
    };
  }

  addEventListener('keydown', e => {
    if (e.code !== 'KeyT' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;
    toggle();
  });
  if (/[?&]meter\b/.test(location.search)) addEventListener('load', () => toggle(true));
  return { tick, frame, report, summary, recent, toggle, get shown() { return shown; }, get session() { return S; } };
})();
