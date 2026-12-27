/* A test, not part of the game (prompt 55, 11 November): would WebGL, the browser's own drawing on the graphics card, draw a frame faster
   than the 2D canvas the game uses now? It writes down every drawing call of one real frame, then draws that same list again two ways: on
   2D canvases, as the game does, and with WebGL. It times both and compares the two pictures pixel by pixel. With the game open:
     (0, eval)(await (await fetch('tools/gl-test.js')).text());
     await GLTest.run()                  -> times and the difference, for the frame as the game draws it now
     await GLTest.run({ slices: true })  -> every model drawn slice by slice, the way a WebGL version would, with no ready-made pictures
     GLTest.show() / GLTest.hide()       -> the two pictures side by side on the page, 2D on the left
   Nothing in the game changes. The pictures it draws from are the game's own, so the 2D side costs what the game's own calls cost. */
'use strict';
window.GLTest = (() => {
  const P = CanvasRenderingContext2D.prototype;
  let last = null, shown = null;

  /* ---------- 1. one frame, written down ---------- */
  function record() {
    const S = CP.Stack, list = [], targets = new Map(), odd = {}, orig = {};
    const wrap = (name, fn) => { orig[name] = P[name]; P[name] = fn; };
    const here = ctx => {
      const c = ctx.canvas;
      if (!targets.has(c)) targets.set(c, { w: c.width, h: c.height, main: c === S.canvas });
      const m = ctx.getTransform();
      return { t: c, m: [m.a, m.b, m.c, m.d, m.e, m.f], alpha: ctx.globalAlpha, comp: ctx.globalCompositeOperation };
    };
    wrap('drawImage', function (img, ...a) {
      let sx = 0, sy = 0, sw = img.width, sh = img.height, dx, dy, dw = sw, dh = sh;
      if (a.length === 2) [dx, dy] = a; else if (a.length === 4) [dx, dy, dw, dh] = a; else [sx, sy, sw, sh, dx, dy, dw, dh] = a;
      list.push({ op: 0, src: img, sx, sy, sw, sh, dx, dy, dw, dh, ...here(this) });
      return orig.drawImage.call(this, img, ...a);
    });
    wrap('fillRect', function (x, y, w, h) {
      list.push({ op: 1, fill: this.fillStyle, x, y, w, h, ...here(this) });
      return orig.fillRect.call(this, x, y, w, h);
    });
    wrap('clearRect', function (x, y, w, h) {
      list.push({ op: 2, x, y, w, h, ...here(this) });
      return orig.clearRect.call(this, x, y, w, h);
    });
    // anything else would be left out of the copies, so it's counted, to show it isn't there
    for (const n of ['fill', 'stroke', 'fillText', 'strokeText', 'strokeRect', 'putImageData']) wrap(n, function (...a) { odd[n] = (odd[n] || 0) + 1; return orig[n].apply(this, a); });
    // sync: everything on the screen is ready, and nothing is built off it, so this is a plain frame of drawing
    S.sync = true;
    try { CP.draw(); } finally { S.sync = false; for (const n in orig) P[n] = orig[n]; }
    return { list, targets, odd };
  }

  /* ---------- 2. the same list on 2D canvases, as the game draws ---------- */
  function on2D(rec) {
    const S = CP.Stack, fresh = new Map();
    for (const [c, t] of rec.targets) {
      const n = document.createElement('canvas');
      n.width = t.w; n.height = t.h;
      const x = n.getContext('2d', t.main ? { alpha: false } : undefined);
      x.imageSmoothingEnabled = false;
      // what it held already, for a sheet of pictures. A layer is cleared before it's used
      if (!t.main) x.drawImage(c, 0, 0);
      fresh.set(c, { n, x, m: [NaN], a: 1, comp: 'source-over', fill: null });
    }
    const list = rec.list, mainX = fresh.get(S.canvas).x;
    return {
      draw() {
        for (const o of list) {
          const f = fresh.get(o.t), x = f.x, m = o.m, q = f.m;
          if (q[0] !== m[0] || q[1] !== m[1] || q[2] !== m[2] || q[3] !== m[3] || q[4] !== m[4] || q[5] !== m[5]) { x.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); f.m = m; }
          if (f.a !== o.alpha) { x.globalAlpha = o.alpha; f.a = o.alpha; }
          if (f.comp !== o.comp) { x.globalCompositeOperation = o.comp; f.comp = o.comp; }
          if (o.op === 0) { const s = fresh.get(o.src); x.drawImage(s ? s.n : o.src, o.sx, o.sy, o.sw, o.sh, o.dx, o.dy, o.dw, o.dh); }
          else if (o.op === 1) { if (f.fill !== o.fill) { x.fillStyle = o.fill; f.fill = o.fill; } x.fillRect(o.x, o.y, o.w, o.h); }
          else x.clearRect(o.x, o.y, o.w, o.h);
        }
      },
      finish() { mainX.getImageData(0, 0, 1, 1); },
      pixels() { return mainX.getImageData(0, 0, S.width, S.height).data; },
      calls: list.length,
    };
  }

  /* ---------- 3. the same list with WebGL ---------- */
  function onGL(rec) {
    const S = CP.Stack, W = S.width, H = S.height, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('no WebGL2 here');
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    // one simple program for everything: a picture's pixels times a colour. A plain fill uses a white pixel, so it's the same program
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, `#version 300 es
      layout(location = 0) in vec2 p; layout(location = 1) in vec2 uv; layout(location = 2) in vec4 col;
      uniform vec2 size; out vec2 v; out vec4 k;
      void main() { v = uv; k = col; gl_Position = vec4(p / size * 2.0 - 1.0, 0.0, 1.0); }`));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 v; in vec4 k; uniform sampler2D tex; out vec4 o;
      void main() { o = texture(tex, v) * k; }`));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const uSize = gl.getUniformLocation(prog, 'size');
    gl.uniform1i(gl.getUniformLocation(prog, 'tex'), 0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.BLEND);
    const texture = (w, h, repeat) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
      return t;
    };
    /* The layers the frame draws into and then draws from (the shadows, the lights, the rain's mirror, what's see-through) are drawn into
       straight on the graphics card. Rows go top to bottom, the same way round as a canvas, so one is read from like any other picture */
    const layers = new Map();
    for (const [cv, t] of rec.targets) {
      if (t.main) continue;
      const tx = texture(t.w, t.h);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      layers.set(cv, { tex: tx, fb, w: t.w, h: t.h, x: 0, y: 0 });
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    /* Every other picture the frame uses goes onto a few big pages once, as a WebGL version would do when it's made, so that a run of
       pictures from one page is one draw. Each page has a white corner for plain fills */
    const PAGE = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), pages = [], placed = new Map(), WHITE = .5 / PAGE;
    let page = null, px = 0, py = 0, row = 0;
    const open = () => {
      page = { tex: texture(PAGE, PAGE), w: PAGE, h: PAGE };
      pages.push(page);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 2, 2, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(16).fill(255));
      px = 3; py = 0; row = 3;
    };
    open();
    const sources = [...new Set(rec.list.filter(o => o.op === 0 && !layers.has(o.src)).map(o => o.src))].sort((a, b) => b.height - a.height);
    let own = 0;
    for (const s of sources) {
      const w = s.width, h = s.height;
      if (!w || !h) continue;
      if (w > PAGE - 4 || h > PAGE - 4) { const t = texture(w, h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, s); placed.set(s, { tex: t, w, h, x: 0, y: 0 }); own++; continue; }
      if (px + w + 1 > PAGE) { px = 0; py += row; row = 0; }
      if (py + h + 1 > PAGE) open();
      gl.bindTexture(gl.TEXTURE_2D, page.tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, px, py, gl.RGBA, gl.UNSIGNED_BYTE, s);
      placed.set(s, { tex: page.tex, w: PAGE, h: PAGE, x: px, y: py });
      px += w + 1;
      row = Math.max(row, h + 1);
    }
    // the sea's waves, a pattern that repeats: made again here the same way as in src/world/look.js, as a pattern can't be read back
    const waves = document.createElement('canvas'), wx = waves.getContext('2d'), hash = CP.hash;
    waves.width = waves.height = 128;
    wx.fillStyle = 'rgba(255,255,255,.14)';
    for (let n = 0; n < 34; n++) {
      const x = hash(n, 1) * 128, y = hash(n, 2) * 128, w = 4 + hash(n, 3) * 10;
      wx.fillRect(x | 0, y | 0, w | 0, 1);
      if (x + w > 128) wx.fillRect(x - 128 | 0, y | 0, w | 0, 1);
    }
    const waveTex = texture(128, 128, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, waves);
    // colours, as the canvas understands them
    const colours = new Map(), probe = document.createElement('canvas').getContext('2d');
    const rgba = s => {
      let q = colours.get(s);
      if (q) return q;
      probe.fillStyle = '#000';
      probe.fillStyle = s;
      const v = probe.fillStyle;
      if (v[0] === '#') q = [parseInt(v.slice(1, 3), 16) / 255, parseInt(v.slice(3, 5), 16) / 255, parseInt(v.slice(5, 7), 16) / 255, 1];
      else { const n = v.match(/[\d.]+/g).map(Number); q = [n[0] / 255, n[1] / 255, n[2] / 255, n.length > 3 ? n[3] : 1]; }
      colours.set(s, q);
      return q;
    };
    // how each way of drawing used in a frame mixes with what's there, for pictures whose colours are already times their see-through
    const BLEND = {
      'source-over': [gl.ONE, gl.ONE_MINUS_SRC_ALPHA],
      'source-in': [gl.DST_ALPHA, gl.ZERO],
      'destination-in': [gl.ZERO, gl.SRC_ALPHA],
      multiply: [gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA],
      lighter: [gl.ONE, gl.ONE],
    };
    const unknown = {};
    const vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 8);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
    const list = rec.list, verts = new Float32Array(list.length * 48 + 48), batches = [], mainCanvas = S.canvas;
    let draws = 0;
    const one = new Uint8Array(4);
    function draw() {
      // the whole frame's corners first, in one list, sent to the graphics card at once
      let n = 0, cur = null;
      batches.length = 0;
      const start = (target, tex, blend) => {
        if (!cur || cur.clear || cur.target !== target || cur.tex !== tex || cur.blend !== blend) { cur = { target, tex, blend, first: n / 8, count: 0 }; batches.push(cur); }
      };
      const corner = (x, y, u, v, r, g, b, a) => { verts[n] = x; verts[n + 1] = y; verts[n + 2] = u; verts[n + 3] = v; verts[n + 4] = r; verts[n + 5] = g; verts[n + 6] = b; verts[n + 7] = a; n += 8; };
      const quad = (m, x0, y0, x1, y1, u0, v0, u1, v1, r, g, b, a) => {
        const ax = m[0] * x0 + m[2] * y0 + m[4], ay = m[1] * x0 + m[3] * y0 + m[5], bx = m[0] * x1 + m[2] * y0 + m[4], by = m[1] * x1 + m[3] * y0 + m[5];
        const cx = m[0] * x0 + m[2] * y1 + m[4], cy = m[1] * x0 + m[3] * y1 + m[5], dx = m[0] * x1 + m[2] * y1 + m[4], dy = m[1] * x1 + m[3] * y1 + m[5];
        corner(ax, ay, u0, v0, r, g, b, a); corner(bx, by, u1, v0, r, g, b, a); corner(cx, cy, u0, v1, r, g, b, a);
        corner(bx, by, u1, v0, r, g, b, a); corner(dx, dy, u1, v1, r, g, b, a); corner(cx, cy, u0, v1, r, g, b, a);
        cur.count += 6;
      };
      for (const o of list) {
        const blend = BLEND[o.comp] || (unknown[o.comp] = (unknown[o.comp] || 0) + 1, BLEND['source-over']), al = o.alpha;
        if (o.op === 2) { batches.push(cur = { target: o.t, clear: [o.x, o.y, o.w, o.h] }); continue; }
        if (al <= 0) continue;
        if (o.op === 0) {
          if (!o.sw || !o.sh) continue;
          const at = layers.get(o.src) || placed.get(o.src);
          if (!at) continue;
          start(o.t, at.tex, blend);
          quad(o.m, o.dx, o.dy, o.dx + o.dw, o.dy + o.dh, (at.x + o.sx) / at.w, (at.y + o.sy) / at.h, (at.x + o.sx + o.sw) / at.w, (at.y + o.sy + o.sh) / at.h, al, al, al, al);
        } else if (o.fill instanceof CanvasPattern) {
          start(o.t, waveTex, blend);
          quad(o.m, o.x, o.y, o.x + o.w, o.y + o.h, o.x / 128, o.y / 128, (o.x + o.w) / 128, (o.y + o.h) / 128, al, al, al, al);
        } else {
          // a plain fill: the white corner of whichever page is in use already, so it doesn't break up a run
          const q = rgba(o.fill), a = q[3] * al, tex = cur && !cur.clear && cur.target === o.t && pages.some(p => p.tex === cur.tex) ? cur.tex : pages[0].tex;
          start(o.t, tex, blend);
          quad(o.m, o.x, o.y, o.x + o.w, o.y + o.h, WHITE, WHITE, WHITE, WHITE, q[0] * a, q[1] * a, q[2] * a, a);
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, verts.subarray(0, n), gl.STREAM_DRAW);
      let fb, tx, bl;
      draws = 0;
      for (const b of batches) {
        const L = b.target === mainCanvas ? null : layers.get(b.target), want = L ? L.fb : null;
        if (want !== fb) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, want);
          const w = L ? L.w : W, h = L ? L.h : H;
          gl.viewport(0, 0, w, h);
          gl.uniform2f(uSize, w, h);
          fb = want;
        }
        if (b.clear) {
          const [x, y, w, h] = b.clear;
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h));
          gl.clearColor(0, 0, 0, L ? 0 : 1);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.disable(gl.SCISSOR_TEST);
          continue;
        }
        if (!b.count) continue;
        if (b.tex !== tx) { gl.bindTexture(gl.TEXTURE_2D, b.tex); tx = b.tex; }
        if (b.blend !== bl) { gl.blendFunc(b.blend[0], b.blend[1]); bl = b.blend; }
        gl.drawArrays(gl.TRIANGLES, b.first, b.count);
        draws++;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    return {
      draw,
      finish() { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); },
      pixels() { const out = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, out); return out; },
      get draws() { return draws; },
      pages: pages.length, own, sources: sources.length, unknown,
    };
  }

  /* ---------- 4. timing and comparing ---------- */
  const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const rest = () => new Promise(done => setTimeout(done, 0));
  // script: how long the calls take to make, one frame at a time. all: a run of frames back to back and then waiting for the picture to be
  // finished, so the graphics card's share is counted too, divided by the number of frames. The picture is read back only once at the end:
  // a 2D canvas that's read back often can be moved off the graphics card by the browser, which would make the 2D side look worse than it is
  async function time(side, n) {
    const script = [];
    for (let k = 0; k < n; k++) {
      const a = performance.now();
      side.draw();
      script.push(performance.now() - a);
      if (k % 10 === 9) await rest();
    }
    side.finish();
    await rest();
    const a = performance.now();
    for (let k = 0; k < n; k++) side.draw();
    side.finish();
    return { scriptMs: +median(script).toFixed(2), allMs: +((performance.now() - a) / n).toFixed(2) };
  }
  function compare(a, b, W, H) {
    let off = 0, far = 0;
    for (let i = 0; i < W * H * 4; i += 4) {
      const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
      if (d > 3) off++;
      if (d > 48) far++;
    }
    return { differ: +(off / (W * H) * 100).toFixed(2), differALot: +(far / (W * H) * 100).toFixed(2) };
  }
  async function run(o = {}) {
    const S = CP.Stack, keep = S.sprites, n = o.n || 60;
    if (o.slices) S.sprites = false;
    try {
      for (let k = 0; k < 8; k++) { CP.step(1 / 60); S.sync = true; CP.draw(); S.sync = false; }
      CP.step(1 / 60);
      const rec = record(), W = S.width, H = S.height;
      const game = S.canvas.getContext('2d').getImageData(0, 0, W, H).data;
      const d2 = on2D(rec), dg = onGL(rec);
      const t2 = await time(d2, n), tg = await time(dg, n);
      d2.draw(); dg.draw();
      const p2 = d2.pixels(), pg = dg.pixels();
      last = { W, H, p2, pg };
      const count = {};
      for (const q of rec.list) { const k = (rec.targets.get(q.t).main ? 'screen ' : 'layers ') + ['pictures', 'fills', 'clears'][q.op]; count[k] = (count[k] || 0) + 1; }
      return {
        frame: { size: [W, H], calls: rec.list.length, ...count, leftOut: rec.odd, slices: S.stats.slices, objects: S.stats.objects },
        canvas2D: t2,
        webGL: { ...tg, drawCalls: dg.draws, pages: dg.pages, ownTextures: dg.own, pictures: dg.sources, unknownBlends: dg.unknown },
        faster: { script: +(t2.scriptMs / tg.scriptMs).toFixed(1), all: +(t2.allMs / tg.allMs).toFixed(1) },
        // pixels that differ, in %: the 2D copy against the game's own picture (is the list complete?), and WebGL against the 2D copy
        sameAsGame: compare(game, p2, W, H),
        webGLvs2D: compare(p2, pg, W, H),
      };
    } finally { S.sprites = keep; }
  }
  function show() {
    if (!last) return 'run first';
    hide();
    const { W, H, p2, pg } = last, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = W * 2 + 8; c.height = H;
    x.fillStyle = '#000'; x.fillRect(0, 0, c.width, H);
    const a = x.createImageData(W, H); a.data.set(p2); x.putImageData(a, 0, 0);
    const b = x.createImageData(W, H); b.data.set(pg); for (let i = 3; i < b.data.length; i += 4) b.data[i] = 255; x.putImageData(b, W + 8, 0);
    Object.assign(c.style, { position: 'fixed', left: '0', top: '0', width: (W * 2 + 8) * 1.4 + 'px', height: H * 1.4 + 'px', imageRendering: 'pixelated', zIndex: 99999, border: '2px solid #fff' });
    document.body.appendChild(c);
    shown = c;
    return 'shown';
  }
  function hide() { if (shown) shown.remove(); shown = null; }
  return { run, show, hide, record };
})();
