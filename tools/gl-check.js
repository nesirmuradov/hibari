/* Checks the WebGL drawing (src/stack/gl.js, 0.267v) against the 2D canvas: the same frame, from the same moment, drawn both ways, and how
   far apart the two pictures are. Nothing in the game changes. Open the game with ?test, then:

     (0, eval)(await (await fetch('tools/gl-check.js')).text());
     await GLCheck.at(355, 165, { night: true })   // go there, settle, compare: % of pixels a little different, and a lot
     GLCheck.show()                                 // the 2D picture, the WebGL one, and where they differ (yellow a little, red a lot)
     GLCheck.time(60)                               // milliseconds a frame, WebGL against 2D (with and without its ready-made pictures)

   The 2D frame is drawn onto a canvas of its own (CP.Stack.useCanvas), so the game's canvas keeps its WebGL. Both are drawn without any
   time passing, after the place has been built and its fades have settled, so only the drawing differs. sprites: whether the 2D frame uses
   its ready-made pictures, as the game did before 0.267v (they're a pixel or so off at some angles), or every slice, as WebGL does. */
window.GLCheck = {
  settle(n) { const S = CP.Stack; S.sync = true; for (let i = 0; i < n; i++) CP.draw(); S.sync = false; },
  read(c) {
    const x = document.createElement('canvas');
    x.width = c.width; x.height = c.height;
    const g = x.getContext('2d', { willReadFrequently: true });
    g.drawImage(c, 0, 0);
    return g.getImageData(0, 0, c.width, c.height);
  },
  // go to (x, y) in units, with the camera turned to yaw, by night or day, in rain or not
  async at(x, y, { yaw = null, night = false, rain = null, sprites = false, settle = 40, falling = false } = {}) {
    const U = CP.U, w = CP.world;
    if (!CP.Stack.width) CP.fit();
    if (CP.paused) CP.Input.press('Enter');
    CP.Terrain.flying = true;
    if (night && CP.Sky.toNight) CP.Sky.toNight();
    w.teleport(x * U, y * U);
    for (let i = 0; i < 3; i++) CP.step(1 / 60);
    if (yaw !== null) { w.lookAt = { x: x * U, y: y * U, yaw }; for (let i = 0; i < 2; i++) CP.step(1 / 60); }
    if (rain !== null) CP.Look.now.rain = rain;
    return this.compare({ sprites, settle, falling });
  },
  // falling: whether to draw the rain, snow and leaves, which move a little every time a frame is drawn, so they're never in the same
  // place in two frames. Off, the rain's mirror and wet ground and its darker light are still in both
  compare({ sprites = false, settle = 40, falling = false } = {}) {
    const S = CP.Stack, W = S.width, H = S.height, Look = CP.Look, keep = [Look.afterLight, Look.weather];
    if (!falling) { Look.afterLight = () => {}; Look.weather = () => {}; }
    try { return this.compare2(sprites, settle, W, H); } finally { [Look.afterLight, Look.weather] = keep; }
  },
  compare2(sprites, settle, W, H) {
    const S = CP.Stack;
    const rain = CP.Look.now.rain;
    this.settle(settle);
    CP.Look.now.rain = rain;
    const a = this.read(S.canvas);
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    S.useCanvas(off, sprites);
    this.settle(4);
    const b = this.read(off);
    S.useCanvas(null);
    this.settle(1);
    let some = 0, lots = 0;
    const diff = new ImageData(W, H);
    for (let i = 0; i < W * H * 4; i += 4) {
      const m = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2]));
      const q = (a.data[i] + a.data[i + 1] + a.data[i + 2]) / 9;
      if (m > 48) { lots++; diff.data[i] = 255; diff.data[i + 1] = 30; diff.data[i + 2] = 30; }
      else if (m > 3) { some++; diff.data[i] = 255; diff.data[i + 1] = 210; diff.data[i + 2] = 0; }
      else { diff.data[i] = diff.data[i + 1] = diff.data[i + 2] = q; }
      diff.data[i + 3] = 255;
    }
    this.last = { gl: a, flat: b, diff, W, H };
    const n = W * H, gpu = S.gpu && S.gpu();
    return { size: W + '×' + H, some: +((some + lots) / n * 100).toFixed(2), lots: +(lots / n * 100).toFixed(2), sprites, draws: gpu && gpu.last.draws, odd: gpu && gpu.last.odd, sheets: gpu && gpu.sheets };
  },
  // the three side by side over the game, 2D, WebGL, and the differences; click to close
  show(scale = 1) {
    const L = this.last;
    if (!L) return 'compare first';
    this.hide();
    const box = document.createElement('div');
    box.id = 'glcheck';
    box.style.cssText = 'position:fixed;left:0;top:0;z-index:99;display:flex;gap:4px;background:#111;padding:4px';
    for (const im of [L.flat, L.gl, L.diff]) {
      const c = document.createElement('canvas');
      c.width = L.W; c.height = L.H;
      c.getContext('2d').putImageData(im, 0, 0);
      c.style.cssText = `width:${L.W * scale}px;height:${L.H * scale}px;image-rendering:pixelated`;
      box.append(c);
    }
    box.onclick = () => this.hide();
    document.body.append(box);
    return 'shown';
  },
  hide() { const b = document.getElementById('glcheck'); if (b) b.remove(); },
  // milliseconds a frame for the drawing alone, here: WebGL, then 2D with ready-made pictures, then 2D slice by slice. cpu: the middle frame's
  // time in the page; all: n frames back to back and then a wait for the graphics card to finish them, divided by n (reading one pixel back
  // once, as reading back every frame can make the browser move a 2D canvas off the graphics card)
  time(n = 60) {
    const S = CP.Stack, W = S.width, H = S.height;
    const take = sync => {
      const t = [], t1 = performance.now();
      for (let i = 0; i < n; i++) { const t0 = performance.now(); CP.draw(); t.push(performance.now() - t0); }
      sync();
      const all = (performance.now() - t1) / n;
      t.sort((p, q) => p - q);
      return { cpu: +t[n >> 1].toFixed(2), all: +all.toFixed(2) };
    };
    this.settle(20);
    const gl = S.canvas.getContext('webgl2'), px = new Uint8Array(4);
    const webgl = take(() => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px));
    const off = document.createElement('canvas');
    off.width = W; off.height = H;
    const g2 = off.getContext('2d', { alpha: false });
    S.useCanvas(off, true);
    this.settle(30);
    const canvas2d = take(() => g2.getImageData(0, 0, 1, 1));
    S.useCanvas(off, false);
    this.settle(4);
    const canvas2dSlices = take(() => g2.getImageData(0, 0, 1, 1));
    S.useCanvas(null);
    this.settle(1);
    return { webgl, canvas2d, canvas2dSlices };
  },
};
