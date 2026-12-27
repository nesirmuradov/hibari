/* Turns the game's menu cards into SVG files you can open and redesign in Figma, Illustrator or Inkscape (prompt 67). Nothing in the game
   changes. It reads what the browser has laid out (where every box, line of writing and picture is, and its colours) and writes it again as
   SVG: boxes as rectangles, writing as real text, the small pixel pictures as pixel squares, and big pictures (the map) as images.
   Each part of the card is a group named after what it is, so the layers panel reads like the card.

   Run tools/save-pictures.py on port 5331 into a folder, open the game with ?test, then:

     (0, eval)(await (await fetch('tools/ui-svg.js')).text());
     await UISvg.screen('title-main')         // the card that's open now, over the game's picture, the whole window
     await UISvg.part(el, 'button')           // one element on its own (UISvg.part(el, 'row', 8, '#fbf5e6') with the card's colour under it)
     await UISvg.icons()                      // every small pixel picture in assets/icons.js, one file each

   The writing needs the font DotGothic16 (free, from Google Fonts) installed to look right in a design app. */
window.UISvg = {
  port: 5331,
  n: 0,
  prefix: 'ui',
  hex(c) {
    const m = String(c).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    if (!(a > 0)) return null;
    return { fill: '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), a: +(+a).toFixed(3) };
  },
  paint(c) { const h = this.hex(c); return h ? `fill="${h.fill}"${h.a < 1 ? ` fill-opacity="${h.a}"` : ''}` : null; },
  esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); },
  r(v) { return +v.toFixed(2); },
  rect(x, y, w, h, paint, extra = '') { return `<rect x="${this.r(x)}" y="${this.r(y)}" width="${this.r(w)}" height="${this.r(h)}" ${paint}${extra}/>`; },
  // box-shadow, split into its shadows (the commas inside rgb() don't count)
  shadows(s) {
    if (!s || s === 'none') return [];
    const out = [];
    let depth = 0, cur = '';
    for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { out.push(cur); cur = ''; } else cur += ch; }
    out.push(cur);
    return out.map(t => {
      const color = (t.match(/rgba?\([^)]+\)/) || [''])[0], nums = t.replace(color, '').match(/-?[\d.]+px|-?[\d.]+(?=\s|$)/g) || [];
      const [x = 0, y = 0, blur = 0, spread = 0] = nums.map(parseFloat);
      return { color, x, y, blur, spread, inset: /inset/.test(t) };
    });
  },
  // a name for the layer: what the element is, and the words on it if it's a button
  label(el) {
    const cls = [...el.classList].filter(c => c !== 'box').join('.'), id = el.id ? '#' + el.id : '';
    let name = (el.dataset.icon ? 'icon-' + el.dataset.icon : '') || id || cls || el.tagName.toLowerCase();
    if (el.tagName === 'BUTTON') name = (cls || 'button') + ' — ' + (el.textContent.trim().slice(0, 30) || 'blank');
    if (/^H\d$/.test(el.tagName)) name = 'title — ' + el.textContent.trim().slice(0, 30);
    return name;
  },
  id(name) { return this.esc(name.replace(/\s+/g, ' ')) + (this.used.has(name) ? ' ' + (++this.n) : ''); },
  measure: null,
  // the writing in one text node, a line at a time, each line where the browser put it
  text(node, ox, oy) {
    const el = node.parentElement, cs = getComputedStyle(el), paint = this.paint(cs.color), s = node.textContent;
    if (!paint || !s.trim()) return '';
    const g = this.measure || (this.measure = document.createElement('canvas').getContext('2d'));
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = g.measureText('Hg'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
    const range = document.createRange(), lines = [];
    let line = null;
    for (let i = 0; i < s.length; i++) {
      range.setStart(node, i); range.setEnd(node, i + 1);
      const r = [...range.getClientRects()].find(q => q.width > 0 || s[i] === ' ');
      if (!r) continue;
      if (!line || Math.abs(r.top - line.top) > 2) { if (line) lines.push(line); line = { top: r.top, bottom: r.bottom, x: r.left, s: '' }; }
      line.s += s[i];
    }
    if (line) lines.push(line);
    const tf = cs.textTransform, op = +cs.opacity < 1 ? ` opacity="${cs.opacity}"` : '';
    return lines.map(L => {
      let t = L.s.replace(/\s+$/, '');
      if (!t) return '';
      if (tf === 'uppercase') t = t.toUpperCase();
      const lead = L.s.length - L.s.trimStart().length;
      if (lead) { t = t.trimStart(); }
      const x = L.x + (lead ? g.measureText(L.s.slice(0, lead)).width : 0), base = L.top + ((L.bottom - L.top) - (asc + desc)) / 2 + asc;
      return `<text x="${this.r(x - ox)}" y="${this.r(base - oy)}" font-family="DotGothic16, monospace" font-size="${parseFloat(cs.fontSize)}" ${paint}${op} xml:space="preserve">${this.esc(t)}</text>`;
    }).join('');
  },
  // a picture: a small one as pixel squares, so it stays sharp and each colour can be changed; a big one as an image
  picture(el, x, y, w, h) {
    let src = el;
    if (el.tagName === 'IMG') { if (!el.complete || !el.naturalWidth) return ''; src = document.createElement('canvas'); src.width = el.naturalWidth; src.height = el.naturalHeight; src.getContext('2d').drawImage(el, 0, 0); }
    const W = src.width, H = src.height;
    if (!W || !H) return '';
    if (W * H <= 64 * 64) {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
      const d = g.getImageData(0, 0, W, H).data, sx = w / W, sy = h / H, by = {};
      for (let py = 0; py < H; py++) for (let px = 0; px < W;) {
        const i = (py * W + px) * 4;
        if (d[i + 3] < 8) { px++; continue; }
        let run = 1;
        while (px + run < W && d[i + run * 4] === d[i] && d[i + run * 4 + 1] === d[i + 1] && d[i + run * 4 + 2] === d[i + 2] && d[i + run * 4 + 3] === d[i + 3]) run++;
        const key = `rgba(${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3] / 255})`;
        (by[key] || (by[key] = [])).push(`M${this.r(x + px * sx)} ${this.r(y + py * sy)}h${this.r(run * sx)}v${this.r(sy)}h${this.r(-run * sx)}z`);
        px += run;
      }
      return `<g shape-rendering="crispEdges">` + Object.entries(by).map(([k, p]) => `<path d="${p.join('')}" ${this.paint(k)}/>`).join('') + '</g>';
    }
    let url = '';
    try { url = src.toDataURL('image/png'); } catch { return ''; }
    return `<image x="${this.r(x)}" y="${this.r(y)}" width="${this.r(w)}" height="${this.r(h)}" preserveAspectRatio="none" style="image-rendering:pixelated" href="${url}"/>`;
  },
  // one element and everything in it, as a group
  walk(el, ox, oy, defs) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || el.hidden) return '';
    const b = el.getBoundingClientRect();
    const name = this.label(el), gid = this.id(name);
    this.used.add(name);
    let out = '', inner = '';
    const x = b.left - ox, y = b.top - oy, w = b.width, h = b.height, seen = cs.visibility !== 'hidden';
    if (seen && w > 0 && h > 0) {
      const sh = this.shadows(cs.boxShadow);
      // outside shadows go under the box, the first one on top
      for (const s of sh.slice().reverse()) if (!s.inset) { const p = this.paint(s.color); if (p) out += this.rect(x + s.x - s.spread, y + s.y - s.spread, w + s.spread * 2, h + s.spread * 2, p); }
      const bg = this.paint(cs.backgroundColor);
      if (bg) out += this.rect(x, y, w, h, bg);
      for (const s of sh) if (s.inset) {
        const p = this.paint(s.color), k = s.spread;
        if (p && k > 0) out += `<path fill-rule="evenodd" d="M${this.r(x)} ${this.r(y)}h${this.r(w)}v${this.r(h)}h${this.r(-w)}z M${this.r(x + k + s.x)} ${this.r(y + k + s.y)}h${this.r(w - 2 * k)}v${this.r(h - 2 * k)}h${this.r(-(w - 2 * k))}z" ${p}/>`;
      }
      // each side's border on its own, as a line along that edge
      for (const [side, x1, y1, x2, y2] of [['Top', 0, 0, 1, 0], ['Bottom', 0, 1, 1, 1], ['Left', 0, 0, 0, 1], ['Right', 1, 0, 1, 1]]) {
        const bw = parseFloat(cs['border' + side + 'Width']), st = cs['border' + side + 'Style'], h2 = this.hex(cs['border' + side + 'Color']);
        if (!(bw > 0) || st === 'none' || !h2) continue;
        const inX = (x1 === x2 ? (x1 ? -bw / 2 : bw / 2) : 0), inY = (y1 === y2 ? (y1 ? -bw / 2 : bw / 2) : 0);
        out += `<line x1="${this.r(x + x1 * w + inX)}" y1="${this.r(y + y1 * h + inY)}" x2="${this.r(x + x2 * w + inX)}" y2="${this.r(y + y2 * h + inY)}" stroke="${h2.fill}"${h2.a < 1 ? ` stroke-opacity="${h2.a}"` : ''} stroke-width="${this.r(bw)}"${st === 'dashed' ? ` stroke-dasharray="${this.r(bw * 3)} ${this.r(bw * 3)}"` : ''}/>`;
      }
      const ow = parseFloat(cs.outlineWidth);
      if (ow > 0 && cs.outlineStyle !== 'none') {
        const h2 = this.hex(cs.outlineColor), off = parseFloat(cs.outlineOffset) || 0;
        if (h2) out += this.rect(x - off - ow / 2, y - off - ow / 2, w + 2 * off + ow, h + 2 * off + ow, `fill="none" stroke="${h2.fill}" stroke-width="${ow}"${cs.outlineStyle === 'dashed' ? ` stroke-dasharray="${ow * 2} ${ow * 2}"` : ''}`);
      }
      if (el.tagName === 'CANVAS' || el.tagName === 'IMG') out += this.picture(el, x, y, w, h);
    }
    for (const c of el.childNodes) {
      if (c.nodeType === 3 && seen) inner += this.text(c, ox, oy);
      else if (c.nodeType === 1) inner += this.walk(c, ox, oy, defs);
    }
    // a card that scrolls shows only what's inside it
    if (inner && /hidden|auto|scroll/.test(cs.overflowY + cs.overflowX) && w > 0 && h > 0) {
      const cid = this.prefix + '-clip' + (++this.n);
      defs.push(`<clipPath id="${cid}">${this.rect(x, y, w, h, '')}</clipPath>`);
      inner = `<g clip-path="url(#${cid})">${inner}</g>`;
    }
    out += inner;
    if (!out) return '';
    const op = +cs.opacity < 1 ? ` opacity="${cs.opacity}"` : '';
    return `<g id="${gid}"${op}>${out}</g>`;
  },
  svg(w, h, body, defs, note) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Delivery Artist, ${CONTENT.ui.version}: ${note}. Writing in DotGothic16 (Google Fonts). Made by tools/ui-svg.js -->\n` +
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.r(w)}" height="${this.r(h)}" viewBox="0 0 ${this.r(w)} ${this.r(h)}">` +
      // the font from Google Fonts, for a browser showing the file; a design app needs DotGothic16 installed instead
      `<style>@import url('https://fonts.googleapis.com/css2?family=DotGothic16&amp;display=block');</style>` +
      (defs.length ? `<defs>${defs.join('')}</defs>` : '') + body + '</svg>\n';
  },
  async save(name, text) {
    const url = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(text)));
    await fetch(`http://127.0.0.1:${this.port}/${name}.svg`, { method: 'POST', body: url });
    return name + '.svg ' + Math.round(text.length / 1024) + ' KB';
  },
  // the whole window: the game's picture underneath (for reference), then the card that's open, with the dark veil behind it
  async screen(name, { veil = document.querySelector('#panelveil, #mapveil'), picture = true } = {}) {
    if (!veil) return 'no card open';
    this.used = new Set(); this.n = 0; this.prefix = name;
    const defs = [], W = innerWidth, H = innerHeight;
    let under = '';
    if (picture) {
      const c = CP.Stack.canvas, b = c.getBoundingClientRect();
      CP.draw();
      const copy = document.createElement('canvas'); copy.width = c.width; copy.height = c.height; copy.getContext('2d').drawImage(c, 0, 0);
      under = `<g id="game picture (reference, not part of the menu)">` + this.picture(copy, b.left, b.top, b.width, b.height) + '</g>';
    }
    const body = under + this.walk(veil, 0, 0, defs);
    return this.save(name, this.svg(W, H, body, defs, `the "${name}" screen at ${W} × ${H}`));
  },
  // one element on its own, with room round it for its outline and shadow
  // backdrop: a colour under it, for a part that's see-through and only looks right on the card (it's a layer of its own, to delete)
  async part(el, name, pad = 8, backdrop = null) {
    this.used = new Set(); this.n = 0; this.prefix = name;
    const defs = [], b = el.getBoundingClientRect(), under = backdrop ? `<g id="card behind (reference)">${this.rect(0, 0, b.width + pad * 2, b.height + pad * 2, `fill="${backdrop}"`)}</g>` : '';
    const body = under + this.walk(el, b.left - pad, b.top - pad, defs);
    return this.save(name, this.svg(b.width + pad * 2, b.height + pad * 2, body, defs, `the part "${name}"`));
  },
  // every small picture in assets/icons.js, one pixel to a square of 10
  async icons(size = 10) {
    const text = await (await fetch('assets/icons.js')).text(), art = text.slice(text.indexOf('const ART'), text.indexOf('};', text.indexOf('const ART')));
    const names = [...art.matchAll(/^\s+(\w+):\s*\[/gm)].map(m => m[1]), done = [];
    for (const n of names) {
      const c = CP.Icons.get(n), w = c.width * size, h = c.height * size;
      this.used = new Set();
      done.push(await this.save('icon-' + n, this.svg(w, h, `<g id="icon-${n}">${this.picture(c, 0, 0, w, h)}</g>`, [], `the pixel picture "${n}", ${c.width} × ${c.height} pixels, ${size} units a pixel`)));
    }
    return done;
  },
};
// the small pictures say which they are, so their layers are named (only for pictures made after this is loaded)
if (!CP.Icons.node.tagged) {
  const node = CP.Icons.node;
  CP.Icons.node = (name, cls) => { const c = node(name, cls); c.dataset.icon = name; return c; };
  CP.Icons.node.tagged = true;
}
