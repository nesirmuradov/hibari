/* The city's plan from above: water, land, roads, the railway, and every plot the modern city laid out, coloured by what's on it. For planning
   and checking the city. Load it with (0, eval)(await (await fetch('tools/city-plan.js')).text()); then await CityPlan.draw('name.png'), which
   saves the picture through tools/save-pictures.py. */
'use strict';
window.CityPlan = {
  // what each kind of plot is drawn in
  colours: { garden: '#7cbf6a', konbini: '#e2557a', shop: '#e8a23c', apartment: '#3f6f9f', home: '#6f93bd', old: '#8a5a3c', inner: '#9a7fb8' },
  async draw(name, { x0 = 280, y0 = 92, x1 = 472, y1 = 292, k = 7 } = {}) {
    const lots = CP.Props.cityLots || [], c = document.createElement('canvas'), U = CP.U, L = CP.Land;
    c.width = (x1 - x0) * k; c.height = (y1 - y0) * k;
    const g = c.getContext('2d'), at = (x, y) => [(x - x0) * k, (y - y0) * k];
    g.fillStyle = '#8fb9d8'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#e4ebd6';
    for (let y = y0; y < y1; y += .5) for (let x = x0; x < x1; x += .5) if (L.shoreAt(x * U, y * U) > 0) g.fillRect((x - x0) * k, (y - y0) * k, k / 2 + .5, k / 2 + .5);
    for (const r of L.roads.lines) {
      if (r.kind === 'expressway' && !r.line.some(([x, y]) => x / U > x0 && y / U > y0)) continue;
      g.strokeStyle = r.kind === 'lane' ? '#d6b98a' : r.kind === 'pier' ? '#a0703a' : '#8c8c8c'; g.lineWidth = r.half / U * 2 * k; g.lineCap = 'round';
      g.beginPath(); r.line.forEach(([x, y], n) => { const [a, b] = at(x / U, y / U); if (n) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke();
    }
    for (const r of L.rails.lines) { g.strokeStyle = r.id === 'loop' ? '#80c241' : '#e0b000'; g.lineWidth = 3; g.beginPath(); r.line.forEach(([x, y], n) => { const [a, b] = at(x / U, y / U); if (n) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke(); }
    for (const l of lots) {
      const [a, b] = at(l.x0, l.y0), kind = l.garden ? 'garden' : l.type || (l.street ? 'home' : 'inner');
      g.fillStyle = this.colours[kind] || '#999';
      g.fillRect(a, b, (l.x1 - l.x0) * k - 1, (l.y1 - l.y0) * k - 1);
      if (l.garden) continue;
      // a white tick on the side it faces
      const mid = { S: [(l.x0 + l.x1) / 2, l.y1], N: [(l.x0 + l.x1) / 2, l.y0], E: [l.x1, (l.y0 + l.y1) / 2], W: [l.x0, (l.y0 + l.y1) / 2] }[l.face], [fx, fy] = at(...mid);
      g.fillStyle = '#fff'; g.fillRect(fx - 2, fy - 2, 4, 4);
      if (l.floors) { g.fillStyle = 'rgba(0,0,0,.6)'; g.font = '10px sans-serif'; g.fillText(l.floors, a + 2, b + 10); }
    }
    g.fillStyle = '#1a5fb4';
    for (const p of Object.values(PLAN.people)) { if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue; const [a, b] = at(p.x, p.y); g.beginPath(); g.arc(a, b, 4, 0, 7); g.fill(); }
    // a key along the top
    g.font = 'bold 13px sans-serif';
    let kx = 10;
    for (const [kind, col] of Object.entries(this.colours)) { g.fillStyle = col; g.fillRect(kx, 8, 14, 14); g.fillStyle = '#222'; g.fillText(kind, kx + 18, 20); kx += 26 + g.measureText(kind).width; }
    return (await fetch('http://127.0.0.1:5331/' + name, { method: 'POST', body: c.toDataURL('image/png') })).status;
  },
};
