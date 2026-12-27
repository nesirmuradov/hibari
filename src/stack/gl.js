/* Drawing with WebGL2, the browser's own way of drawing with the graphics card (prompt 64, 0.267v).

   The painter (painter.js) draws as it always has, with a 2D canvas's calls. This takes the same calls, only the few the game uses, and does
   them with WebGL. Every picture the painter draws from (a model's slices, a tile of land, a light) is copied once onto a stack of big sheets
   on the graphics card, 2048 pixels square, and a frame's thousands of drawImage calls go in a few dozen draws. That's five to eight times
   quicker than the 2D canvas (design/webgl-test.md): quick enough to draw every model slice by slice every frame, so the painter's ready-made
   pictures at an angle aren't needed, and turning the camera costs nothing extra.

   It takes drawImage with 3, 5 or 9 numbers; fillRect; clearRect; a fill style that's a colour or a repeating pattern; globalAlpha; five ways
   of putting one picture over another (source-over, source-in, destination-in, multiply, lighter); setTransform, transform, translate, scale,
   rotate, save and restore; and paths of lines, arcs and ellipses, filled, for the rings on the ground. Anything else is counted (odd) and not
   drawn. Layers (the shadows, the lights, the rain's mirror) are pictures on the graphics card too, drawn into and drawn from like canvases.

   Calls are written down as the frame goes, and all drawn at its end (end), in the same order, so what's drawn into a layer is there before
   the layer is drawn from. A picture is only ever drawn from inside its own rectangle, as a 2D canvas does, so a slice never picks up a line
   of its neighbour on the same atlas. The sheets fill up in turn. When they're full, the one drawn from longest ago is wiped, never one drawn
   from this frame, and if they all were, the stack grows. A picture that changes after it's been copied (a mark pressed into a tile) says so
   (dirty), and one that's thrown away can say so too (forget), so its room goes sooner. */
'use strict';
CP.GL = (() => {
  // SIDE: a sheet's side. FIRST sheets to begin with, MORE at a time after that, up to MOST. QUADS: the most four-cornered pieces between two
  // draws (more are drawn as they come). A corner is ten numbers: where on the target, where on the sheet, the rectangle to keep within, which
  // sheet, and a colour (four bytes)
  const SIDE = 2048, FIRST = 10, MORE = 6, MOST = 24, QUADS = 32768, FLOATS = 10, BYTES = FLOATS * 4, KEY = Symbol('gl'), TAU = Math.PI * 2;
  const WHITE = 1.5 / SIDE;
  const MODES = { 'source-over': 0, 'source-in': 1, 'destination-in': 2, multiply: 3, lighter: 4 }, NAMES = Object.keys(MODES), CLEAR = 5;
  const VS = `#version 300 es
layout(location = 0) in vec2 p;
layout(location = 1) in vec2 uv;
layout(location = 2) in vec4 rect;
layout(location = 3) in float sheet;
layout(location = 4) in vec4 col;
uniform vec2 size;
uniform float flip;
out vec2 v;
flat out vec4 r;
flat out float s;
out vec4 k;
void main() {
  v = uv; r = rect; s = sheet; k = col;
  vec2 q = p / size * 2.0 - 1.0;
  gl_Position = vec4(q.x, q.y * flip, 0.0, 1.0);
}`;
  const FS = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray sheets;
uniform sampler2D single;
uniform int one;
in vec2 v;
flat in vec4 r;
flat in float s;
in vec4 k;
out vec4 o;
void main() {
  vec2 c = clamp(v, r.xy, r.zw);
  o = (one == 1 ? texture(single, c) : texture(sheets, vec3(c, s))) * k;
}`;

  // colours as [r, g, b, a], read the way the browser reads them, and kept
  const probe = document.createElement('canvas').getContext('2d'), colours = new Map();
  function colour(css) {
    let c = colours.get(css);
    if (c) return c;
    probe.fillStyle = '#000000';
    probe.fillStyle = css;
    const v = String(probe.fillStyle);
    if (v[0] === '#') c = [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1];
    else { const n = v.match(/[\d.]+/g).map(Number); c = [n[0], n[1], n[2], n.length > 3 ? n[3] : 1]; }
    if (colours.size > 4096) colours.clear();
    colours.set(css, c);
    return c;
  }
  // four bytes, red first, with the colour already multiplied by how see-through it is, which is how the graphics card blends
  const packed = (r, g, b, a) => (((r * a + .5) | 0) | (((g * a + .5) | 0) << 8) | (((b * a + .5) | 0) << 16) | (((a * 255 + .5) | 0) << 24)) >>> 0;
  const tint = a => (a >= 1 ? 0xffffffff : packed(255, 255, 255, a < 0 ? 0 : a));

  function create(canvas) {
    let gl = null;
    try {
      gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    } catch { gl = null; }
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = shader(gl.VERTEX_SHADER, VS), fs = shader(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const at = name => gl.getUniformLocation(prog, name), U = { size: at('size'), flip: at('flip'), one: at('one') };
    gl.uniform1i(at('sheets'), 0);
    gl.uniform1i(at('single'), 1);
    gl.uniform1i(U.one, 0);
    gl.bindVertexArray(gl.createVertexArray());
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, QUADS * 4 * BYTES, gl.STREAM_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, BYTES, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, BYTES, 8);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, BYTES, 16);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, BYTES, 32);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, BYTES, 36);
    const order = new Uint32Array(QUADS * 6);
    for (let q = 0, v = 0, i = 0; q < QUADS; q++, v += 4) { order[i++] = v; order[i++] = v + 1; order[i++] = v + 2; order[i++] = v; order[i++] = v + 2; order[i++] = v + 3; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
    const data = new ArrayBuffer(QUADS * 4 * BYTES), F = new Float32Array(data), C = new Uint32Array(data);
    gl.enable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const BLENDS = [[gl.ONE, gl.ONE_MINUS_SRC_ALPHA], [gl.DST_ALPHA, gl.ZERO], [gl.ZERO, gl.SRC_ALPHA], [gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA], [gl.ONE, gl.ONE], [gl.ZERO, gl.ZERO]];
    const nearest = (target, wrap) => {
      gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap);
    };
    let stats = { draws: 0, quads: 0, uploads: 0, uploaded: 0, ms: 0, wiped: 0, odd: 0 }, last = { ...stats };
    // texture unit 1 holds a layer, a pattern or a big picture while it's drawn from, and this blank one the rest of the time. WebGL refuses
    // to draw into a layer whose texture is bound anywhere the program could read, even where it doesn't, so a layer never stays there
    const blank = gl.createTexture();
    let unit1 = null;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, blank);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    nearest(gl.TEXTURE_2D, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    unit1 = blank;
    const bind1 = t => { if (unit1 === t) return; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(gl.TEXTURE0); unit1 = t; };

    /* ---------- the sheets ---------- */
    let sheetTex = null, depth = 0, epoch = 0, frame = 1, filling = 0;
    const sheets = [];
    // a sheet is filled from the top down, each picture as high up as it fits (sky: how far down it's filled, along its width). Sheet 0
    // keeps a white corner, which a plain colour is drawn from
    const fresh = i => ({ gen: 0, used: 0, live: 0, sky: [{ x: 0, y: i === 0 ? 4 : 0, w: SIDE }] });
    function makeSheets(n) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, SIDE, SIDE, n);
      nearest(gl.TEXTURE_2D_ARRAY, gl.CLAMP_TO_EDGE);
      if (sheetTex) gl.deleteTexture(sheetTex);
      sheetTex = t;
      depth = n;
      epoch++;
      filling = 0;
      sheets.length = 0;
      for (let i = 0; i < n; i++) sheets.push(fresh(i));
      // WebGL won't take plain numbers with premultiplying on, and white is the same either way
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, 4, 4, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(64).fill(255));
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }
    makeSheets(FIRST);
    // room for a w by h picture on sheet s, with a clear line after it each way: where it sits highest along the sky, then the narrowest gap
    function shelfIn(s, w, h) {
      const W = w + 1, H = h + 1, sky = s.sky;
      let best = -1, bestY = 1e9, bestW = 1e9;
      for (let i = 0; i < sky.length; i++) {
        const x = sky[i].x;
        if (x + W > SIDE) break;
        let y = 0, left = W;
        for (let j = i; left > 0; j++) { if (sky[j].y > y) y = sky[j].y; left -= sky[j].w; }
        if (y + H > SIDE) continue;
        if (y < bestY || (y === bestY && sky[i].w < bestW)) { best = i; bestY = y; bestW = sky[i].w; }
      }
      if (best < 0) return null;
      const x = sky[best].x, end = x + W;
      // the new step in the sky, over whatever it covers
      let i = best;
      while (i < sky.length && sky[i].x < end) {
        const e = sky[i].x + sky[i].w;
        if (e <= end) sky.splice(i, 1); else { sky[i].w = e - end; sky[i].x = end; break; }
      }
      sky.splice(best, 0, { x, y: bestY + H, w: W });
      for (let k = 0; k + 1 < sky.length; k++) if (sky[k].y === sky[k + 1].y) { sky[k].w += sky[k + 1].w; sky.splice(k + 1, 1); k--; }
      return { x, y: bestY };
    }
    function wipe(i) {
      const s = sheets[i];
      s.gen++;
      s.sky = [{ x: 0, y: i === 0 ? 4 : 0, w: SIDE }];
      s.live = 0;
      stats.wiped++;
    }
    function place(w, h) {
      // the sheet being filled, then any other with room on it
      let spot = shelfIn(sheets[filling], w, h);
      if (spot) { spot.i = filling; return spot; }
      for (let i = 0; i < depth; i++) {
        if (i === filling) continue;
        spot = shelfIn(sheets[i], w, h);
        if (spot) { spot.i = filling = i; return spot; }
      }
      for (let n = 0; n <= depth; n++) {
        // all full: the one drawn from longest ago is wiped and filled next, unless it was drawn from this frame
        let pick = -1;
        for (let i = 0; i < depth; i++) {
          const s = sheets[i];
          if (i === filling || s.used === frame) continue;
          if (pick < 0 || s.used < sheets[pick].used || (s.used === sheets[pick].used && s.live < sheets[pick].live)) pick = i;
        }
        if (pick < 0) return null;
        wipe(pick);
        filling = pick;
        spot = shelfIn(sheets[filling], w, h);
        if (spot) { spot.i = filling; return spot; }
      }
      return null;
    }
    function upload(im, e) {
      const t0 = performance.now();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, sheetTex);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, e.x, e.y, e.i, e.w, e.h, 1, gl.RGBA, gl.UNSIGNED_BYTE, im);
      e.dirty = false;
      stats.uploads++;
      stats.uploaded += e.w * e.h;
      stats.ms += performance.now() - t0;
    }
    // a picture bigger than a sheet has a texture of its own
    function big(im) {
      let e = im[KEY];
      if (e && e.big && e.w === im.width && e.h === im.height && !e.dirty) { e.drawn = frame; return e; }
      // copied again: what's written down from before it changed is drawn first, as a 2D canvas would have
      if (e && e.big && e.drawn === frame) flush();
      const t = e && e.big ? e.big.tex : gl.createTexture(), t0 = performance.now();
      bind1(t);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      nearest(gl.TEXTURE_2D, gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE0);
      bind1(blank);
      stats.ms += performance.now() - t0;
      return (im[KEY] = { big: { tex: t }, w: im.width, h: im.height, dirty: false, drawn: frame });
    }
    // where a picture is on the sheets, copying it there first if it isn't
    function entry(im) {
      let e = im[KEY];
      const w = im.width, h = im.height;
      if (!w || !h) return null;
      if (e && !e.big && e.epoch === epoch && e.gen === sheets[e.i].gen && e.w === w && e.h === h) {
        // drawn: the frame it was last asked for. Changed since it was drawn this frame, what's written down is drawn first, with the old one
        if (e.dirty) { if (e.drawn === frame) flush(); upload(im, e); }
        sheets[e.i].used = e.drawn = frame;
        return e;
      }
      if (w >= SIDE || h >= SIDE) return big(im);
      let spot = place(w, h);
      if (!spot) {
        // every sheet's been drawn from this frame: what's written down so far is drawn, then there are more sheets (all copied again as
        // they're needed), or, at the most, the oldest goes after all
        flush();
        if (depth < MOST) makeSheets(Math.min(MOST, depth + MORE)); else for (const s of sheets) s.used = 0;
        spot = place(w, h);
        if (!spot) return null;
      }
      e = im[KEY] = { i: spot.i, x: spot.x, y: spot.y, w, h, gen: sheets[spot.i].gen, epoch, dirty: false, drawn: frame };
      upload(im, e);
      sheets[e.i].live += w * h;
      sheets[e.i].used = frame;
      return e;
    }
    // patterns have a texture each, as they repeat
    function patternTex(p) {
      if (p.holder) return p.holder;
      const t = gl.createTexture();
      bind1(t);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.image);
      nearest(gl.TEXTURE_2D, gl.REPEAT);
      gl.activeTexture(gl.TEXTURE0);
      bind1(blank);
      return (p.holder = { tex: t });
    }

    /* ---------- what's to be drawn: pieces with four corners, in batches by target, texture and blend ---------- */
    let quads = 0, batches = [], cur = null;
    const screen = { fb: null, get w() { return canvas.width; }, get h() { return canvas.height; } };
    function room(target, tex, blend) {
      if (quads >= QUADS) flush();
      if (cur && cur.target === target && cur.tex === tex && cur.blend === blend) return;
      cur = { target, tex, blend, start: quads, n: 0, clear: null };
      batches.push(cur);
    }
    // corners in order round the picture: top left, top right, bottom right, bottom left
    function put(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, r0, r1, r2, r3, s, col) {
      let o = quads * 4 * FLOATS;
      F[o] = x0; F[o + 1] = y0; F[o + 2] = u0; F[o + 3] = v0; F[o + 4] = r0; F[o + 5] = r1; F[o + 6] = r2; F[o + 7] = r3; F[o + 8] = s; C[o + 9] = col; o += FLOATS;
      F[o] = x1; F[o + 1] = y1; F[o + 2] = u1; F[o + 3] = v0; F[o + 4] = r0; F[o + 5] = r1; F[o + 6] = r2; F[o + 7] = r3; F[o + 8] = s; C[o + 9] = col; o += FLOATS;
      F[o] = x2; F[o + 1] = y2; F[o + 2] = u1; F[o + 3] = v1; F[o + 4] = r0; F[o + 5] = r1; F[o + 6] = r2; F[o + 7] = r3; F[o + 8] = s; C[o + 9] = col; o += FLOATS;
      F[o] = x3; F[o + 1] = y3; F[o + 2] = u0; F[o + 3] = v1; F[o + 4] = r0; F[o + 5] = r1; F[o + 6] = r2; F[o + 7] = r3; F[o + 8] = s; C[o + 9] = col;
      quads++;
      cur.n++;
    }
    function flush() {
      if (!batches.length) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      if (quads) gl.bufferSubData(gl.ARRAY_BUFFER, 0, F, 0, quads * 4 * FLOATS);
      let target, tex, blend = -1;
      for (const b of batches) {
        if (b.target !== target) {
          target = b.target;
          gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
          gl.viewport(0, 0, target.w, target.h);
          gl.uniform2f(U.size, target.w, target.h);
          // the screen's rows go up from the bottom, a layer's down from the top like a canvas, so it's drawn from the right way up
          gl.uniform1f(U.flip, target === screen ? -1 : 1);
        }
        if (b.clear) {
          const [x, y, w, h] = b.clear;
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(x, target === screen ? target.h - y - h : y, w, h);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.disable(gl.SCISSOR_TEST);
          continue;
        }
        if (!b.n) continue;
        bind1(b.tex ? b.tex.tex : blank);
        if (b.tex !== tex) { tex = b.tex; gl.uniform1i(U.one, tex ? 1 : 0); }
        if (b.blend !== blend) { blend = b.blend; gl.blendFunc(BLENDS[blend][0], BLENDS[blend][1]); }
        gl.drawElements(gl.TRIANGLES, b.n * 6, gl.UNSIGNED_INT, b.start * 24);
        stats.draws++;
      }
      stats.quads += quads;
      batches = [];
      cur = null;
      quads = 0;
    }

    /* ---------- a layer: a picture on the graphics card, to draw into and draw from ---------- */
    class Layer {
      constructor(w, h) {
        this.tex = gl.createTexture();
        this.fb = gl.createFramebuffer();
        this.w = this.h = 0;
        this.ctx = new Ctx(this);
        this.size(w, h);
      }
      size(w, h) {
        flush();
        this.w = Math.max(1, w | 0);
        this.h = Math.max(1, h | 0);
        bind1(this.tex);
        gl.activeTexture(gl.TEXTURE1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.w, this.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        nearest(gl.TEXTURE_2D, gl.CLAMP_TO_EDGE);
        gl.activeTexture(gl.TEXTURE0);
        bind1(blank);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      get width() { return this.w; }
      set width(v) { this.size(v, this.h); }
      get height() { return this.h; }
      set height(v) { this.size(this.w, v); }
      free() {
        flush();
        if (unit1 === this.tex) bind1(blank);
        gl.deleteTexture(this.tex);
        gl.deleteFramebuffer(this.fb);
        this.tex = this.fb = null;
      }
    }

    /* ---------- the calls, as a 2D canvas takes them ---------- */
    class Ctx {
      constructor(target) {
        this.t = target;
        this.canvas = target === screen ? canvas : target;
        this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
        this.globalAlpha = 1;
        this.m = 0;
        this.fillStyle = '#000000';
        this.strokeStyle = '#000000';
        this.lineWidth = 1;
        this.imageSmoothingEnabled = false;
        this.saved = [];
        this.pts = [];
        this.starts = [];
      }
      get globalCompositeOperation() { return NAMES[this.m]; }
      set globalCompositeOperation(v) { const m = MODES[v]; if (m === undefined) stats.odd++; else this.m = m; }
      // as on a 2D canvas, numbers that aren't numbers leave the transform as it was
      setTransform(a, b, c, d, e, f) {
        if (typeof a === 'object') ({ a, b, c, d, e, f } = a);
        if (!Number.isFinite(a + b + c + d + e + f)) return;
        this.a = a; this.b = b; this.c = c; this.d = d; this.e = e; this.f = f;
      }
      resetTransform() { this.setTransform(1, 0, 0, 1, 0, 0); }
      getTransform() { return new DOMMatrix([this.a, this.b, this.c, this.d, this.e, this.f]); }
      transform(a, b, c, d, e, f) {
        if (!Number.isFinite(a + b + c + d + e + f)) return;
        const A = this.a, B = this.b, C2 = this.c, D = this.d;
        this.a = A * a + C2 * b; this.b = B * a + D * b; this.c = A * c + C2 * d; this.d = B * c + D * d;
        this.e += A * e + C2 * f; this.f += B * e + D * f;
      }
      translate(x, y) { if (!Number.isFinite(x + y)) return; this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; }
      scale(x, y) { if (!Number.isFinite(x + y)) return; this.a *= x; this.b *= x; this.c *= y; this.d *= y; }
      rotate(r) {
        if (!Number.isFinite(r)) return;
        const cs = Math.cos(r), sn = Math.sin(r), a = this.a, b = this.b, c = this.c, d = this.d;
        this.a = a * cs + c * sn; this.b = b * cs + d * sn; this.c = c * cs - a * sn; this.d = d * cs - b * sn;
      }
      save() { this.saved.push([this.a, this.b, this.c, this.d, this.e, this.f, this.globalAlpha, this.m, this.fillStyle]); }
      restore() { const s = this.saved.pop(); if (s) [this.a, this.b, this.c, this.d, this.e, this.f, this.globalAlpha, this.m, this.fillStyle] = s; }
      createPattern(image) { return { image, w: image.width, h: image.height, holder: null }; }
      fillRect(x, y, w, h) {
        const A = this.a, B = this.b, C2 = this.c, D = this.d, E = this.e, Fy = this.f, x1 = x + w, y1 = y + h, st = this.fillStyle;
        if (st && st.image) {
          room(this.t, patternTex(st), this.m);
          put(A * x + C2 * y + E, B * x + D * y + Fy, A * x1 + C2 * y + E, B * x1 + D * y + Fy, A * x1 + C2 * y1 + E, B * x1 + D * y1 + Fy, A * x + C2 * y1 + E, B * x + D * y1 + Fy,
            x / st.w, y / st.h, x1 / st.w, y1 / st.h, -1e9, -1e9, 1e9, 1e9, 0, tint(this.globalAlpha));
          return;
        }
        const c = colour(st);
        room(this.t, null, this.m);
        put(A * x + C2 * y + E, B * x + D * y + Fy, A * x1 + C2 * y + E, B * x1 + D * y + Fy, A * x1 + C2 * y1 + E, B * x1 + D * y1 + Fy, A * x + C2 * y1 + E, B * x + D * y1 + Fy,
          WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, 0, packed(c[0], c[1], c[2], c[3] * this.globalAlpha));
      }
      clearRect(x, y, w, h) {
        if (this.a === 1 && this.b === 0 && this.c === 0 && this.d === 1) {
          if (quads >= QUADS) flush();
          cur = { target: this.t, tex: null, blend: -1, start: quads, n: 0, clear: [Math.round(x + this.e), Math.round(y + this.f), Math.round(w), Math.round(h)] };
          batches.push(cur);
          return;
        }
        const A = this.a, B = this.b, C2 = this.c, D = this.d, E = this.e, Fy = this.f, x1 = x + w, y1 = y + h;
        room(this.t, null, CLEAR);
        put(A * x + C2 * y + E, B * x + D * y + Fy, A * x1 + C2 * y + E, B * x1 + D * y + Fy, A * x1 + C2 * y1 + E, B * x1 + D * y1 + Fy, A * x + C2 * y1 + E, B * x + D * y1 + Fy,
          WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, 0, 0);
      }
      drawImage(im, a1, a2, a3, a4, a5, a6, a7, a8) {
        let sx = 0, sy = 0, sw, sh, dx, dy, dw, dh;
        if (a3 === undefined) { dx = a1; dy = a2; sw = dw = im.width; sh = dh = im.height; }
        else if (a5 === undefined) { dx = a1; dy = a2; dw = a3; dh = a4; sw = im.width; sh = im.height; }
        else { sx = a1; sy = a2; sw = a3; sh = a4; dx = a5; dy = a6; dw = a7; dh = a8; }
        if (!(sw > 0 && sh > 0) || !dw || !dh) return;
        let tex = null, s = 0, ox = 0, oy = 0, iw, ih;
        if (im instanceof Layer) { tex = im; iw = im.w; ih = im.h; }
        else {
          const e = entry(im);
          if (!e) return;
          if (e.big) { tex = e.big; iw = e.w; ih = e.h; } else { ox = e.x; oy = e.y; iw = ih = SIDE; s = e.i; }
        }
        const A = this.a, B = this.b, C2 = this.c, D = this.d, E = this.e, Fy = this.f, x1 = dx + dw, y1 = dy + dh, X = ox + sx, Y = oy + sy;
        room(this.t, tex, this.m);
        put(A * dx + C2 * dy + E, B * dx + D * dy + Fy, A * x1 + C2 * dy + E, B * x1 + D * dy + Fy, A * x1 + C2 * y1 + E, B * x1 + D * y1 + Fy, A * dx + C2 * y1 + E, B * dx + D * y1 + Fy,
          X / iw, Y / ih, (X + sw) / iw, (Y + sh) / ih, (X + .5) / iw, (Y + .5) / ih, (X + sw - .5) / iw, (Y + sh - .5) / ih, s, tint(this.globalAlpha));
      }
      // paths: the points as they'll be on the target, and where each part starts
      beginPath() { this.pts.length = 0; this.starts.length = 0; }
      moveTo(x, y) { this.starts.push(this.pts.length); this.pts.push(this.a * x + this.c * y + this.e, this.b * x + this.d * y + this.f); }
      lineTo(x, y) { if (!this.starts.length) this.starts.push(0); this.pts.push(this.a * x + this.c * y + this.e, this.b * x + this.d * y + this.f); }
      closePath() {}
      rect(x, y, w, h) { this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); }
      arc(x, y, r, a0, a1, back) { this.ellipse(x, y, r, r, 0, a0, a1, back); }
      ellipse(x, y, rx, ry, turn, a0, a1, back) {
        let span = back ? a0 - a1 : a1 - a0;
        span = span >= TAU ? TAU : ((span % TAU) + TAU) % TAU;
        const n = Math.max(8, Math.min(96, Math.ceil(Math.max(rx, ry) * span / 2))), cr = Math.cos(turn), sr = Math.sin(turn), dir = back ? -1 : 1;
        for (let k = 0; k <= n; k++) {
          const q = a0 + dir * span * k / n, px = Math.cos(q) * rx, py = Math.sin(q) * ry, X = x + px * cr - py * sr, Y = y + px * sr + py * cr;
          if (k === 0 && !this.starts.length) this.moveTo(X, Y); else this.lineTo(X, Y);
        }
      }
      // a fan from each part's first point: right for the round and four-sided shapes the game fills
      fill() {
        const st = this.fillStyle;
        if (st && st.image) { stats.odd++; return; }
        const c = colour(st), col = packed(c[0], c[1], c[2], c[3] * this.globalAlpha), P = this.pts, S = this.starts;
        for (let k = 0; k < S.length; k++) {
          const from = S[k], to = k + 1 < S.length ? S[k + 1] : P.length;
          for (let i = from + 2; i + 3 < to; i += 2) {
            room(this.t, null, this.m);
            put(P[from], P[from + 1], P[i], P[i + 1], P[i + 2], P[i + 3], P[i + 2], P[i + 3], WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, WHITE, 0, col);
          }
        }
      }
      stroke() { stats.odd++; }
      strokeRect() { stats.odd++; }
      fillText() { stats.odd++; }
      strokeText() { stats.odd++; }
      putImageData() { stats.odd++; }
      getImageData() { stats.odd++; return null; }
    }

    const main = new Ctx(screen);
    return {
      gl,
      main,
      layer: (w, h) => new Layer(w, h),
      // the frame's over: everything written down is drawn
      end() {
        flush();
        frame++;
        last = stats;
        stats = { draws: 0, quads: 0, uploads: 0, uploaded: 0, ms: 0, wiped: 0, odd: 0 };
      },
      flush,
      // this picture has changed since it was copied
      dirty(im) { const e = im && im[KEY]; if (e) e.dirty = true; },
      // copy this picture now, before it's needed (building ahead, 0.268v)
      warm(im) { if (im && im.width && im.height) entry(im); },
      // this one's being thrown away
      forget(im) {
        const e = im && im[KEY];
        if (!e) return;
        // a texture of its own goes now, so whatever's written down that draws from it is drawn first
        if (e.big) { if (e.drawn === frame) flush(); if (unit1 === e.big.tex) bind1(blank); gl.deleteTexture(e.big.tex); }
        else if (e.epoch === epoch && e.gen === sheets[e.i].gen) sheets[e.i].live -= e.w * e.h;
        im[KEY] = null;
      },
      // how the last frame went: draws, pieces drawn, pictures copied and their pixels and milliseconds, sheets wiped, calls it couldn't draw
      get last() { return last; },
      get sheets() { return depth; },
      get live() { let n = 0; for (const s of sheets) n += s.live; return n; },
    };
  }
  return { create };
})();
