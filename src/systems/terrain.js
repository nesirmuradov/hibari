/* What's solid and what's underfoot. Water, cliffs, steep mountains and the walls of things stop you; only what's really there counts. */
'use strict';
CP.Terrain = (() => {
  const CELL = 16, NX = PLAN.width, NY = PLAN.height, boxes = new Array(NX * NY);
  const api = {
    width: NX * CELL, height: NY * CELL, flying: false,
    addBox(x, y, w, h) {
      const box = [x, y, w, h];
      for (let r = Math.floor(y / CELL); r <= Math.floor((y + h) / CELL); r++) for (let c = Math.floor(x / CELL); c <= Math.floor((x + w) / CELL); c++) {
        if (c >= 0 && r >= 0 && c < NX && r < NY) (boxes[r * NX + c] = boxes[r * NX + c] || []).push(box);
      }
      return box;
    },
    removeBox(box) {
      const [x, y, w, h] = box;
      for (let r = Math.floor(y / CELL); r <= Math.floor((y + h) / CELL); r++) for (let c = Math.floor(x / CELL); c <= Math.floor((x + w) / CELL); c++) {
        const list = c >= 0 && r >= 0 && c < NX && r < NY ? boxes[r * NX + c] : null, k = list ? list.indexOf(box) : -1;
        if (k >= 0) list.splice(k, 1);
      }
    },
    blocked(x, y) {
      if (x < 0 || y < 0 || x >= api.width || y >= api.height) return true;
      if (api.flying) return false;
      const L = CP.Land;
      if (!L.onRoad(x, y)) {
        if (L.shoreAt(x, y) < 1.5 || L.mountainAt(x, y) > 1.15 || L.wetAt(x, y) || CP.Rail.blocked(x, y)) return true;
      }
      if (CP.world && CP.world.railway && CP.world.railway.blocks(x, y)) return true;
      const here = boxes[Math.floor(y / CELL) * NX + Math.floor(x / CELL)];
      if (here) for (const [bx, by, w, h] of here) if (x >= bx && x < bx + w && y >= by && y < by + h) return true;
      return false;
    },
    // all of Biscuit: a small box round its middle, smaller than it looks, so close shaves stay close shaves
    blockedBox(x, y, hw = 3, hh = 2.2) {
      for (const by of [y - hh, y, y + hh]) for (const bx of [x - hw, x, x + hw]) if (api.blocked(bx, by)) return true;
      return false;
    },
    // what's underfoot: r road, s sand, n snow, i ice, g grass. Paving rides like road (prompt 20: the post office's yard was grass to the tyres)
    surfaceAt(x, y) {
      const L = CP.Land;
      // (and a shortcut's worn track, since 0.281v)
      if (L.onRoad(x, y) || L.onPaving(x, y) || L.onShortcut(x, y)) return 'r';
      if (L.iceAt(x, y)) return 'i';
      if (L.snowAt(x, y) > .5) return 'n';
      return L.sandAt(x, y) > .5 ? 's' : 'g';
    },
    speedOf(type, S = CONTENT.tuning.speed) {
      return type === 'r' ? S.road : type === 's' ? S.sand : type === 'n' ? S.snow : type === 'i' ? S.ice : S.grass;
    },
    // the closest open spot, for putting a rider back on their wheels
    nearestOpen(x, y) {
      for (let radius = 0; radius < 80; radius++) {
        for (let k = 0; k < 16; k++) {
          const a = k / 16 * 6.283, px = x + Math.cos(a) * radius * 8, py = y + Math.sin(a) * radius * 8;
          if (!api.blockedBox(px, py)) return { x: px, y: py };
        }
      }
      return { x, y };
    },
  };
  return api;
})();
