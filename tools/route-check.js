/* For planning the railway: tries a line through some points, in units, and says where it crosses roads and how square on, where it's over water,
   what it runs into, and draws it. Paste into the console, or: (0, eval)(await (await fetch('tools/route-check.js')).text());
   then await CP.RouteCheck.try(points, name, [x0, y0, x1, y1], scale). The picture is posted to a helper on port 5331 if one is listening. */
'use strict';
CP.RouteCheck = {
  async try(pts, name = 'route.png', box = [80, 50, 135, 240], S = 5) {
    const L = CP.Land, U = CP.U, T = CP.Terrain, line = L.spline(pts.map(p => [p[0] * U, p[1] * U]), 5);
    // what's there apart from the railway as it is now
    const railBlocked = CP.Rail.blocked;
    CP.Rail.blocked = () => false;
    const out = { lengthUnits: 0, water: [], crossings: [], blocked: [], mountain: [] };
    let wetFrom = null;
    for (let k = 0; k < line.length; k++) {
      const [x, y] = line[k];
      if (k) out.lengthUnits += Math.hypot(x - line[k - 1][0], y - line[k - 1][1]) / U;
      const wet = L.shoreAt(x, y) < 1.3 * U || L.wetAt(x, y);
      if (wet && wetFrom === null) wetFrom = k;
      if (!wet && wetFrom !== null) { out.water.push(`${(line[wetFrom][0] / U).toFixed(0)},${(line[wetFrom][1] / U).toFixed(0)} to ${(x / U).toFixed(0)},${(y / U).toFixed(0)}: ${((k - wetFrom) * 5 / U).toFixed(1)} units`); wetFrom = null; }
      if (!wet) {
        const a = line[Math.max(0, k - 1)], b = line[Math.min(line.length - 1, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
        for (const s of [-1, 0, 1]) if (T.blocked(x + nx * s * 14, y + ny * s * 14) && !L.onRoad(x + nx * s * 14, y + ny * s * 14)) { out.blocked.push(`${(x / U).toFixed(0)},${(y / U).toFixed(0)}`); break; }
      }
      if (L.mountainAt(x, y) > .4) out.mountain.push(`${(x / U).toFixed(0)},${(y / U).toFixed(0)}`);
    }
    for (const road of L.roads.lines) {
      if (road.kind === 'pier') continue;
      for (let i = 1; i < road.line.length; i++) for (let k = 1; k < line.length; k++) {
        const c = L.crossingOf(line[k - 1], line[k], road.line[i - 1], road.line[i]);
        if (!c) continue;
        const r = [line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]], s = [road.line[i][0] - road.line[i - 1][0], road.line[i][1] - road.line[i - 1][1]];
        out.crossings.push({ at: `${(c.x / U).toFixed(1)},${(c.y / U).toFixed(1)}`, kind: road.kind, angle: Math.round(Math.acos(Math.abs(r[0] * s[0] + r[1] * s[1]) / (Math.hypot(...r) * Math.hypot(...s))) * 180 / Math.PI) });
      }
    }
    for (const g of CP.Props.gates || []) {
      let near = Infinity;
      for (const [x, y] of line) near = Math.min(near, Math.hypot(x - g.x, y - g.y) / U);
      if (near < 6) out.crossings.push({ torii: g.id, units: +near.toFixed(1) });
    }
    // the picture: the land, what's solid, the roads, and the line
    const [X0, Y0, X1, Y1] = box, c = document.createElement('canvas');
    c.width = (X1 - X0) * S; c.height = (Y1 - Y0) * S;
    const x = c.getContext('2d');
    x.fillStyle = '#3d8fc8';
    x.fillRect(0, 0, c.width, c.height);
    const step = S >= 12 ? .25 : 1;
    for (let j = Y0; j < Y1; j += step) for (let i = X0; i < X1; i += step) {
      if (!L.landAt(Math.floor(i), Math.floor(j))) continue;
      const px = (i + step / 2) * U, py = (j + step / 2) * U, h = L.groundAt(i + step / 2, j + step / 2), k = .78 + Math.min(.5, h * .1);
      x.fillStyle = L.wetAt(px, py) ? '#4a86c0' : L.mountainAt(px, py) > .4 ? '#8c8076' : `rgb(${(118 * k) | 0},${(178 * k) | 0},${(92 * k) | 0})`;
      if (T.blocked(px, py) && !L.wetAt(px, py)) x.fillStyle = '#5a3a2a';
      x.fillRect((i - X0) * S, (j - Y0) * S, S * step + .5, S * step + .5);
    }
    for (const r of L.roads.lines) {
      x.strokeStyle = r.kind === 'lane' ? '#efe2bf' : '#4a4a52';
      x.lineWidth = (r.half / U) * 2 * S;
      x.beginPath();
      r.line.forEach((p, k) => (k ? x.lineTo : x.moveTo).call(x, (p[0] / U - X0) * S, (p[1] / U - Y0) * S));
      x.stroke();
    }
    for (const g of CP.Props.gates || []) { x.fillStyle = '#ff3b1f'; x.fillRect((g.x / U - X0) * S - 4, (g.y / U - Y0) * S - 4, 8, 8); }
    x.strokeStyle = '#ff2d55';
    x.lineWidth = 3;
    x.beginPath();
    line.forEach((p, k) => (k ? x.lineTo : x.moveTo).call(x, (p[0] / U - X0) * S, (p[1] / U - Y0) * S));
    x.stroke();
    x.fillStyle = '#fff';
    x.font = 'bold 11px monospace';
    pts.forEach((p, k) => { x.fillRect((p[0] - X0) * S - 3, (p[1] - Y0) * S - 3, 6, 6); x.fillText(k, (p[0] - X0) * S + 5, (p[1] - Y0) * S); });
    x.fillStyle = 'rgba(255,255,255,.55)';
    x.font = '11px monospace';
    for (let gx = Math.ceil(X0 / 10) * 10; gx <= X1; gx += 10) { x.fillRect((gx - X0) * S, 0, 1, c.height); x.fillText(gx, (gx - X0) * S + 2, 11); }
    for (let gy = Math.ceil(Y0 / 10) * 10; gy <= Y1; gy += 10) { x.fillRect(0, (gy - Y0) * S, c.width, 1); x.fillText(gy, 2, (gy - Y0) * S - 2); }
    CP.Rail.blocked = railBlocked;
    try { await fetch('http://127.0.0.1:5331/' + name, { method: 'POST', body: c.toDataURL('image/png') }); } catch { /* nobody's listening */ }
    out.lengthUnits = Math.round(out.lengthUnits);
    out.blocked = [...new Set(out.blocked)].slice(0, 30);
    out.mountain = [...new Set(out.mountain)].slice(0, 20);
    return out;
  },
};
