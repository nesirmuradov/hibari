/* One spot from many camera angles, on one sheet, for finding what goes wrong as the camera turns (prompt 19). Load it with:
     (0, eval)(await (await fetch('tools/angle-sheet.js')).text());
   and run tools/save-pictures.py on Angles.port first (5332 unless you change it):
     python3 tools/save-pictures.py .shots/angle-bugs 5332
   Then, for example:
     await Angles.sheet('akabashi-day.jpg', 194.7, 238.4)            // eight still pictures, all the way round
     await Angles.turn('akabashi-turn.jpg', 194.7, 238.4, 0, 1.2)    // what a player sees while the camera swings from one angle to another
   Positions are in units (16 map pixels). A yaw of 0 looks north; the game's usual still camera is -Math.PI / 2 + .42. */
'use strict';
window.Angles = {
  port: 5332,
  // the middle of a dry day, or the night
  day() { CP.Post.state.clock = 100; },
  night() { CP.Sky.toNight(); },
  // stands at (x, y), flying so it can be anywhere, with the camera on that spot at this yaw, and moves the game on a few frames
  stand(x, y, yaw, frames = 3) {
    CP.Terrain.flying = true;
    const m = CP.world.moped;
    if (Math.hypot(m.x - x * CP.U, m.y - y * CP.U) > 4) CP.world.teleport(x * CP.U, y * CP.U);
    m.vx = m.vy = 0;
    CP.world.look(x * CP.U, y * CP.U, yaw);
    for (let k = 0; k < frames; k++) CP.step(1 / 30);
  },
  // sync: everything is built before it's drawn, as in a still picture. Without it the frame uses what's ready, as a player sees while turning
  draw(sync = true) { CP.Stack.sync = sync; CP.draw(); CP.Stack.sync = false; },
  // the part of the screen to keep: crop is the share of the width and height round the middle
  cut(crop) {
    const c = CP.Stack.canvas, w = Math.round(c.width * crop), h = Math.round(c.height * crop);
    return { c, sx: Math.round((c.width - w) / 2), sy: Math.round((c.height - h) / 2), w, h };
  },
  sheetOf(n, cols, w, h, scale) {
    const out = document.createElement('canvas'), sw = Math.round(w * scale), sh = Math.round(h * scale), rows = Math.ceil(n / cols);
    out.width = cols * sw; out.height = rows * (sh + 14);
    const g = out.getContext('2d');
    g.fillStyle = '#16141c'; g.fillRect(0, 0, out.width, out.height);
    g.font = '11px monospace'; g.imageSmoothingEnabled = false;
    return { out, g, sw, sh };
  },
  // n still pictures of (x, y) from n angles all the way round, cols to a row. Gives the saver's answer (200 if it's saved)
  async sheet(name, x, y, { n = 8, cols = 4, crop = .62, scale = .62, from = -Math.PI, sync = true } = {}) {
    const { c, sx, sy, w, h } = this.cut(crop), { out, g, sw, sh } = this.sheetOf(n, cols, w, h, scale);
    for (let k = 0; k < n; k++) {
      const yaw = from + k * 2 * Math.PI / n;
      this.stand(x, y, yaw);
      this.draw(sync);
      const ox = (k % cols) * sw, oy = Math.floor(k / cols) * (sh + 14);
      g.drawImage(c, sx, sy, w, h, ox, oy + 14, sw, sh);
      g.fillStyle = '#fff'; g.fillText(`${name.replace(/\.\w+$/, '')}  yaw ${yaw.toFixed(2)}`, ox + 4, oy + 11);
    }
    CP.world.look(null);
    return this.save(name, out);
  },
  // what a player sees while the camera swings from yaw a to yaw b over `frames` frames, drawn as the game draws them (nothing built ahead).
  // Keeps every `every`th frame on the sheet. Look for things that jump, slide or flicker from one frame to the next
  async turn(name, x, y, a, b, { frames = 24, every = 3, cols = 4, crop = .5, scale = .7 } = {}) {
    this.stand(x, y, a, 2);
    this.draw(true);
    const keep = Math.ceil(frames / every), { c, sx, sy, w, h } = this.cut(crop), { out, g, sw, sh } = this.sheetOf(keep, cols, w, h, scale);
    let j = 0;
    for (let k = 1; k <= frames; k++) {
      const yaw = a + (b - a) * k / frames;
      CP.world.look(x * CP.U, y * CP.U, yaw);
      CP.step(1 / 30);
      this.draw(false);
      if (k % every === 0 && j < keep) {
        const ox = (j % cols) * sw, oy = Math.floor(j / cols) * (sh + 14);
        g.drawImage(c, sx, sy, w, h, ox, oy + 14, sw, sh);
        g.fillStyle = '#fff'; g.fillText(`frame ${k}  yaw ${yaw.toFixed(2)}`, ox + 4, oy + 11);
        j++;
      }
    }
    CP.world.look(null);
    return this.save(name, out);
  },
  // the whole screen as it is now
  async shot(name, sync = true) { this.draw(sync); return this.save(name, CP.Stack.canvas); },
  async save(name, canvas) {
    const jpg = /\.jpe?g$/.test(name), r = await fetch(`http://127.0.0.1:${this.port}/${name}`, { method: 'POST', body: canvas.toDataURL(jpg ? 'image/jpeg' : 'image/png', .86) });
    return r.status;
  },
};
