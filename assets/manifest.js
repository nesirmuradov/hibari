/* The asset manifest: every colour, model and icon in the game, in one place. There are no image files.

   paints   the oil colours. Change one and everything made of it changes.
   people   how each person looks.
   models   little builders that add a thing to a mesh, in world units (one unit is one 16-pixel terrain cell).
   icons    the pictures used by the interface, drawn with simple shapes and then repainted with short brush strokes.
            To use your own art for an icon, give it a file instead of a function:  coin: { file: 'assets/my-coin.png', size: 9 }  */
window.MANIFEST = (() => {
  const paints = {
    // the land's own things
    bark: [92, 62, 48], needle: [28, 92, 88], needleLight: [46, 118, 96], snow: [236, 240, 246], snowShade: [196, 208, 228],
    leaf: [96, 150, 62], leafGold: [150, 164, 66], palm: [64, 142, 78], palmBark: [132, 96, 66], cactus: [66, 134, 88], cactusDark: [42, 104, 76],
    stone: [176, 172, 176], rock: [132, 106, 92], flowerWhite: [252, 248, 230], flowerGold: [250, 204, 50], flowerPink: [232, 84, 112], flowerLilac: [150, 120, 222],
    wheat: [236, 188, 62], wheatDark: [196, 148, 48], greens: [120, 182, 70], greensDark: [84, 146, 64], soil: [132, 86, 52], soilDark: [104, 66, 42],
    // buildings
    plaster: [244, 230, 196], plasterWarm: [240, 218, 182], plasterCool: [232, 228, 214], log: [190, 138, 88], logDark: [118, 76, 50],
    roofRed: [208, 70, 48], roofRedB: [186, 58, 44], roofBlue: [62, 92, 176], roofBlueB: [50, 78, 156], roofOrange: [226, 128, 54], roofOrangeB: [204, 108, 44],
    roofGreen: [70, 146, 104], roofGreenB: [58, 128, 92], roofBrown: [160, 104, 62], roofBrownB: [140, 88, 52], roofIce: [120, 196, 226], roofIceB: [96, 172, 208],
    wood: [176, 122, 70], plank: [204, 156, 96], woodDark: [78, 50, 38], glass: [36, 46, 100], glassLit: [255, 214, 120], chimney: [152, 110, 100], brick: [178, 92, 70],
    bandWhite: [244, 238, 222], bandRed: [204, 62, 50], lamp: [255, 226, 130], mill: [244, 234, 208], cap: [186, 78, 56], sail: [248, 240, 218], ice: [224, 238, 248], iceShade: [176, 204, 232],
    sandstone: [234, 198, 132], sandstoneLight: [248, 222, 164], sandstoneDark: [196, 150, 96], steps: [252, 236, 190], awningRed: [214, 72, 56], awningWhite: [248, 240, 222],
    postRed: [196, 56, 48], postDark: [122, 40, 44], well: [160, 150, 150], hay: [226, 184, 72], hayDark: [190, 148, 56], lava: [255, 124, 34], lavaBright: [255, 196, 70], ash: [86, 72, 84], flame: [255, 170, 48], flameOuter: [236, 84, 38], flameCore: [255, 240, 176],
    // the city
    wallPeach: [232, 172, 136], wallBlue: [136, 170, 196], wallMint: [156, 200, 170], wallBrick: [176, 96, 76], wallCream: [242, 226, 190], wallRose: [222, 142, 142], wallGold: [232, 192, 110],
    roofFlat: [128, 122, 128], tileRed: [190, 76, 54], tileRedB: [170, 64, 50], tileSlate: [92, 98, 118], tileSlateB: [80, 86, 106], tileBrown: [140, 98, 70], tileBrownB: [124, 86, 62], tileOchre: [186, 134, 74], tileOchreB: [168, 118, 66], trim: [244, 236, 216], awningGreen: [66, 140, 96], awningBlue: [62, 110, 180], awningGold: [232, 176, 60], tower: [226, 208, 172], clockFace: [250, 246, 232], fountain: [196, 198, 204], fallWater: [120, 190, 220], adobe: [226, 178, 124], adobeDark: [190, 138, 92], pier: [150, 112, 78], stoneDeck: [150, 146, 148],
    // the concrete road bridges: concrete walls and piers, and a steel rail on top. The road on them is painted like the road on the land
    bridgeConcrete: [198, 196, 190], bridgeConcreteDark: [154, 152, 148], bridgeSteel: [178, 186, 196],
    // the map's set pieces
    roofYellow: [234, 180, 60], roofYellowB: [214, 158, 50], blossom: [246, 182, 206], blossomDeep: [232, 140, 180], barnRed: [186, 58, 48], barnRoof: [150, 52, 50], silo: [220, 216, 206], tileBlue: [64, 98, 172], tileBlueB: [54, 84, 150],
    palaceWall: [238, 218, 178], palaceShade: [216, 192, 150], domeBlue: [56, 92, 172], domeBlueB: [46, 76, 148], gold: [234, 188, 74], wallStone: [168, 154, 136], wallStoneDark: [134, 122, 112], wallCap: [204, 192, 170], bannerRed: [194, 50, 46], archDark: [64, 56, 62], ruin: [190, 182, 166], ruinDark: [150, 142, 132],
    cliffRock: [116, 104, 100], cliffRockB: [92, 84, 88], foam: [244, 250, 250], leafDark: [72, 128, 58], shrub: [168, 150, 84], shrubDark: [132, 118, 70],
    craneYellow: [234, 178, 54], craneDark: [92, 80, 60], towerCream: [234, 220, 188], crate: [184, 136, 84], crateDark: [140, 100, 62], hullBlue: [46, 76, 130], hullWhite: [240, 236, 226], carrot: [238, 132, 50], scarf: [204, 58, 52], coal: [44, 40, 48], lakeWater: [40, 110, 170],
    // traffic
    carPink: [226, 118, 156], carLilac: [146, 118, 204], busYellow: [240, 186, 60], netGreen: [84, 112, 92], cream: [244, 232, 204], carGlass: [38, 50, 82], carRed: [204, 62, 52], carBlue: [58, 112, 188], carCream: [240, 226, 192], carTeal: [52, 152, 148], carGold: [234, 182, 62], vanWhite: [236, 234, 226], busOrange: [232, 128, 52], truckGreen: [62, 122, 88], cargo: [206, 186, 148], tractorRed: [196, 52, 44],
    // things that move
    wool: [252, 248, 238], woolShade: [226, 222, 214], face: [46, 38, 46], smoke: [226, 226, 240], dust: [224, 196, 150], fleck: [116, 170, 76], wake: [232, 244, 244], ashCloud: [136, 122, 134],
    hull: [196, 58, 48], deck: [224, 178, 110], sailCloth: [248, 242, 224], boatWood: [150, 100, 62], whale: [64, 82, 112], whaleBelly: [188, 200, 214], seal: [120, 112, 116], gull: [246, 246, 240], gullDark: [84, 88, 100],
    envelope: [250, 244, 226], envelopeSeal: [206, 60, 52], cow: [244, 238, 226], cowSpot: [64, 54, 56], cowNose: [232, 168, 160],
    // Biscuit and Pip: the shop changes these
    bike: [216, 58, 46], bikeDark: [150, 38, 42], tyre: [38, 34, 42], basket: [214, 164, 92], satchel: [226, 190, 120], helmet: [248, 240, 220], helmetDark: [216, 58, 46], jacket: [50, 104, 190], jacketDark: [34, 66, 132], pipSkin: [240, 196, 164], flagRed: [226, 70, 58], flagGold: [250, 204, 60],
  };

  // the colours the shop's items name by a single letter in content.js
  const palette = {
    k: '#2b2640', w: '#ffffff', e: '#e4e2f2', a: '#b5b3d0', g: '#7f7d9e', r: '#e8503f', R: '#a9304a', o: '#f6a03c', y: '#ffdb4f', Y: '#d9a32c', s: '#f5e2ab', t: '#d09a62',
    T: '#96604a', b: '#5e3d3e', l: '#9be25f', G: '#46b25c', d: '#1f8058', D: '#13594e', c: '#7cdcf4', B: '#2f86d8', n: '#25508f', p: '#f9bcae', u: '#16a8ef', f: '#cbc8e4',
  };

  /* ---------- how people look ---------- */
  const people = {
    marlo: { skin: [226, 178, 146], coat: [52, 74, 118], legs: [58, 52, 64], hat: 'cap', hatColor: [40, 54, 92], beard: [226, 224, 220], scale: 1.04 },
    wren: { skin: [204, 150, 112], coat: [62, 104, 66], legs: [84, 66, 50], hat: 'hood', hatColor: [50, 88, 58], axe: true },
    ada: { skin: [240, 196, 164], coat: [176, 92, 70], legs: [120, 98, 72], hat: 'straw', hatColor: [232, 198, 110], hair: [150, 92, 52], crook: true },
    hugo: { skin: [236, 186, 150], coat: [246, 240, 228], legs: [70, 66, 84], hat: 'chef', hatColor: [252, 250, 244], apron: true, scale: 1.08 },
    mira: { skin: [206, 150, 112], coat: [120, 170, 196], legs: [86, 92, 110], hat: 'scarf', hatColor: [240, 214, 120] },
    cinder: { skin: [176, 120, 88], coat: [196, 96, 48], legs: [76, 56, 50], hat: 'bun', hatColor: [46, 36, 38], apron: true },
    sol: { skin: [170, 112, 76], coat: [168, 56, 66], legs: [116, 44, 60], hat: 'crown', hatColor: [250, 214, 90], scale: 1.04 },
    rosa: { skin: [240, 200, 170], coat: [196, 74, 96], legs: [96, 66, 84], hat: 'bun', hatColor: [226, 226, 228] },
    bo: { skin: [190, 136, 100], coat: [70, 110, 176], legs: [66, 70, 96], hat: 'none', hair: [40, 34, 34] },
    fen: { skin: [224, 180, 150], coat: [130, 112, 80], legs: [84, 72, 58], hat: 'cap', hatColor: [96, 84, 62], beard: [214, 212, 206], scale: .96 },
    tilly: { skin: [244, 204, 172], coat: [226, 168, 66], legs: [150, 96, 60], hat: 'none', hair: [186, 92, 48], scale: .86 },
    pell: { skin: [222, 172, 138], coat: [84, 156, 164], legs: [64, 80, 96], hat: 'straw', hatColor: [214, 186, 120] },
    tam: { skin: [214, 164, 124], coat: [166, 150, 64], legs: [94, 84, 66], hat: 'straw', hatColor: [240, 212, 120] },
    pim: { skin: [236, 190, 152], coat: [214, 110, 76], legs: [84, 78, 74], hat: 'cap', hatColor: [190, 80, 60], scale: .92 },
    nell: { skin: [232, 192, 160], coat: [176, 216, 234], legs: [120, 130, 160], hat: 'scarf', hatColor: [120, 180, 216] },
    nim: { skin: [196, 140, 100], coat: [96, 156, 96], legs: [176, 146, 92], hat: 'straw', hatColor: [226, 200, 120] },
    coco: { skin: [156, 104, 72], coat: [236, 136, 96], legs: [224, 196, 150], hat: 'none', hair: [34, 28, 30] },
    gus: { skin: [214, 164, 124], coat: [180, 170, 150], legs: [90, 84, 80], hat: 'straw', hatColor: [206, 178, 114], beard: [150, 120, 92] },
  };

  /* ---------- helpers for the builders ---------- */
  // a building with a pitched roof. ridge 'y' shows its pointed end to the south; ridge 'x' shows a long roof to the south.
  function house(m, M, o) {
    const { x, y, z = 0, w = 1.44, d = 1.3, ridge = 'y', roof = 'roofRed', wall = 'plaster', door = 'woodDark', glass = 'glass', chimney = true, base = .5 } = o;
    const h = (o.h || .74) * 1.25, rise = (o.rise || .6) * 1.2, cy = y - d / 2, roofA = M(roof), roofB = M(o.roofB || roof + 'B'), wallM = M(wall), hx = w / 2, hy = d / 2, over = .1, zw = z + h;
    const alongX = ridge === 'x', len = alongX ? hx : hy, span = alongX ? hy : hx, slope = rise / span;
    const P = (a, q, zz) => (alongX ? [x + a, cy + q, zz] : [x + q, cy + a, zz]);
    m.box(x - hx, cy - hy, z - base, x + hx, cy + hy, zw, wallM);
    const centre = [x, cy, zw];
    for (const end of [-1, 1]) m.face([P(end * len, -span, zw), P(end * len, span, zw), P(end * len, 0, zw + rise)], wallM, { from: centre });
    const rows = 4, reach = span + over;
    for (const side of [-1, 1]) for (let k = 0; k < rows; k++) {
      const q0 = reach * k / rows, q1 = reach * (k + 1) / rows, zr = q => zw + rise - q * slope;
      m.face([P(-len - over, side * q0, zr(q0)), P(len + over, side * q0, zr(q0)), P(len + over, side * q1, zr(q1)), P(-len - over, side * q1, zr(q1))], k % 2 ? roofB : roofA, { from: centre });
    }
    // a beam along the ridge, so the roof's shape reads from above
    const capA = P(-len - over, -.045, zw + rise - .005), capB = P(len + over, .045, zw + rise + .05);
    m.box(Math.min(capA[0], capB[0]), Math.min(capA[1], capB[1]), capA[2], Math.max(capA[0], capB[0]), Math.max(capA[1], capB[1]), capB[2], M(o.ridgeBeam || 'woodDark'));
    if (o.plain) return null;
    // a door to the south and windows
    const fy = cy + hy + .012, dx = o.doorX == null ? .14 : o.doorX;
    m.box(x + dx - .15, fy - .02, z, x + dx + .15, fy, z + .52, M(door));
    m.box(x + dx - .19, fy - .02, z + .52, x + dx + .19, fy, z + .57, M('wood'));
    const wn = (wx, wy, sideways) => {
      const a = sideways ? .012 : .14, b = sideways ? .14 : .012;
      m.box(wx - a, wy - b, z + .3, wx + a, wy + b, z + .58, M(glass));
    };
    wn(x + dx - .42, fy, false);
    if (w > 1.5) wn(x + dx + .42, fy, false);
    wn(x + hx + .012, cy, true);
    wn(x - hx - .012, cy, true);
    if (chimney) {
      const kx = x + (alongX ? hx * .5 : hx * .34), ky = cy - (alongX ? span * .3 : len * .3);
      m.box(kx - .1, ky - .1, zw + rise * .36, kx + .1, ky + .1, zw + rise + .34, M('chimney'));
      return { x: kx, y: ky, z: zw + rise + .4 };
    }
    return null;
  }
  const models = {
    house,
    // the ones that belong to one place
    lighthouse(m, M, x, y, z) {
      const steps = 7, tall = 5.4, r0 = .78, r1 = .5;
      for (let k = 0; k < steps; k++) {
        const a = k / steps, b = (k + 1) / steps;
        m.tube([x, y, z + a * tall], [x, y, z + b * tall], CP.lerp(r0, r1, a), CP.lerp(r0, r1, b), M(k % 2 ? 'bandRed' : 'bandWhite'), { sides: 14, caps: false });
      }
      const top = z + tall;
      m.tube([x, y, top], [x, y, top + .08], .72, .72, M('woodDark'), { sides: 14 });
      m.tube([x, y, top + .08], [x, y, top + .72], .42, .42, M('lamp'), { sides: 10, caps: false });
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, px = x + Math.cos(a) * .44, py = y + Math.sin(a) * .44; m.tube([px, py, top + .08], [px, py, top + .72], .03, .03, M('woodDark'), { sides: 4 }); }
      m.tube([x, y, top + .72], [x, y, top + 1.3], .62, 0, M('bandRed'), { sides: 14 });
      m.ball([x, y, top + 1.32], .08, M('woodDark'), { level: 0 });
      m.box(x - .2, y + r0 * .86, z, x + .2, y + r0 + .03, z + .68, M('woodDark'));
      m.box(x - .16, y + r0 * .5, z + 2.3, x + .16, y + r0 * .8, z + 2.6, M('glass'));
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * 6.283, r = 1.05 + CP.hash(k, 3) * .5;
        m.ball([x + Math.cos(a) * r, y + Math.sin(a) * r * .8, z + .02], .32 + CP.hash(k, 4) * .28, M('stone'), { level: 0, lump: .5, seed: k, squash: [1, 1, .6] });
      }
    },
    chapel(m, M, x, y, z) {
      // the nave runs east, the tower stands at its western end
      const r = house(m, M, { x: x + .42, y, z, w: 1.5, d: 1.5, h: .86, rise: .66, ridge: 'x', roof: 'roofRed', wall: 'plasterCool', chimney: false, doorX: -2 });
      const tx = x - .72, ty = y - .42;
      m.box(tx - .4, ty - .4, z - .4, tx + .4, ty + .4, z + 2.1, M('plasterCool'));
      m.box(tx - .16, ty + .39, z, tx + .16, ty + .42, z + .62, M('woodDark'));
      m.box(tx - .13, ty + .39, z + 1.3, tx + .13, ty + .42, z + 1.75, M('glass'));
      m.tube([tx, ty, z + 2.1], [tx, ty, z + 3.5], .58, 0, M('roofRed'), { sides: 4 });
      m.box(tx - .02, ty - .02, z + 3.45, tx + .02, ty + .02, z + 3.95, M('woodDark'));
      m.box(tx - .12, ty - .02, z + 3.72, tx + .12, ty + .02, z + 3.77, M('woodDark'));
      return r;
    },
    bakeryAwning(m, M, x, y, z) {
      const w = 1.72, front = y + .3, back = y, top = z + .78, low = z + .58;
      for (let k = 0; k < 8; k++) {
        const a = x - w / 2 + k * w / 8, b = a + w / 8;
        m.face([[a, back, top], [b, back, top], [b, front, low], [a, front, low]], M(k % 2 ? 'awningWhite' : 'awningRed'), { normal: CP.Mesh.unit([0, .6, 1]) });
      }
      m.box(x - .44, y + .01, z + .3, x - .2, y + .05, z + .5, M('glassLit'));
    },
    windmill(m, M, x, y, z) {
      const tall = 3.1;
      m.tube([x, y, z - .4], [x, y, z + tall], .86, .54, M('mill'), { sides: 14 });
      m.tube([x, y, z + tall * .58], [x, y, z + tall * .58 + .07], .78, .76, M('woodDark'), { sides: 14 });
      m.tube([x, y, z + tall], [x, y, z + tall + .68], .66, 0, M('cap'), { sides: 14 });
      m.box(x - .19, y + .72, z, x + .19, y + .84, z + .72, M('woodDark'));
      m.box(x - .14, y + .56, z + 1.5, x + .14, y + .66, z + 1.84, M('glass'));
      return { x, y: y + .62, z: z + tall + .14, face: Math.PI / 2 };
    },
    // four sails, turned as one piece: the axle runs along local x
    sails(m, M) {
      const n = [1, 0, 0], y = .05;
      m.ball([0, 0, 0], .14, M('cap'), { level: 0 });
      m.tube([0, 0, 0], [-.3, 0, 0], .05, .05, M('woodDark'), { sides: 5 });
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), at = (rr, w, x = .02) => [x, c * rr - s * w, s * rr + c * w];
        m.face([at(.05, -y), at(2.5, -y), at(2.5, y), at(.05, y)], M('woodDark'), { normal: n });
        m.face([at(.5, y, 0), at(2.4, y, 0), at(2.4, .56, 0), at(.5, .56, 0)], M('sail'), { normal: n });
        for (let q = .5; q < 2.4; q += .38) m.face([at(q, y), at(q + .06, y), at(q + .06, .56), at(q, .56)], M('woodDark'), { normal: n });
        m.face([at(2.34, y), at(2.42, y), at(2.42, .56), at(2.34, .56)], M('woodDark'), { normal: n });
      }
    },
    pyramid(m, M, x, y, z) {
      const tiers = 6, width = 6.9, depth = 4.4, rise = .62, inset = .48, cy = y - depth / 2;
      for (let t = 0; t < tiers; t++) {
        const a = width / 2 - t * inset, b = depth / 2 - t * inset * .62, z0 = z + t * rise;
        m.box(x - a, cy - b, z0 - (t ? 0 : .5), x + a, cy + b, z0 + rise, M(t % 2 ? 'sandstoneLight' : 'sandstone'));
        for (let k = -3; k <= 3; k++) m.box(x + k * a / 3.4 - .03, cy + b - .005, z0, x + k * a / 3.4 + .03, cy + b + .012, z0 + rise, M('sandstoneDark'));
      }
      // the stairs up the south face
      for (let s = 0; s < 22; s++) {
        const k = s / 22, zz = z + k * tiers * rise, yy = cy + depth / 2 + .2 - k * (tiers * inset * .62 + .2);
        m.box(x - .6, yy - .16, zz - .05, x + .6, yy + .04, zz + .09, M(s % 2 ? 'steps' : 'sandstoneLight'));
      }
      const top = z + tiers * rise, b = depth / 2 - tiers * inset * .62;
      m.box(x - .82, cy - b * .7, top, x + .82, cy + b * .7, top + .52, M('sandstoneDark'));
      m.box(x - .24, cy + b * .7 - .01, top, x + .24, cy + b * .7 + .02, top + .42, M('woodDark'));
      m.tube([x, cy, top + .52], [x, cy, top + .72], .24, .5, M('postDark'), { sides: 10 });
      m.tube([x, cy, top + .71], [x, cy, top + .74], .42, .42, M('face'), { sides: 10 });
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; m.tube([x + Math.cos(a) * .3, cy + Math.sin(a) * .3, top + .74], [x - Math.cos(a) * .3, cy - Math.sin(a) * .22, top + .84], .03, .03, M('bark'), { sides: 3 }); }
      // where the fire goes, and the way up: from the foot of the stairs to the landing by the shrine
      return { x, y: cy, z: top + .74, foot: y + .3, landing: cy + b * .7 + .3, topZ: top };
    },
    well(m, M, x, y, z) {
      m.tube([x, y, z - .1], [x, y, z + .32], .36, .36, M('well'), { sides: 10 });
      m.tube([x, y, z + .3], [x, y, z + .33], .26, .26, M('glass'), { sides: 10 });
      for (const k of [-1, 1]) m.box(x + k * .3 - .03, y - .03, z, x + k * .3 + .03, y + .03, z + .95, M('woodDark'));
      m.face([[x - .46, y - .36, z + .9], [x + .46, y - .36, z + .9], [x + .46, y, z + 1.18], [x - .46, y, z + 1.18]], M('roofRed'), { normal: CP.Mesh.unit([0, -.6, 1]) });
      m.face([[x - .46, y + .36, z + .9], [x + .46, y + .36, z + .9], [x + .46, y, z + 1.18], [x - .46, y, z + 1.18]], M('roofRed'), { normal: CP.Mesh.unit([0, .6, 1]) });
    },
    igloo(m, M, x, y, z) {
      const cy = y - .5;
      m.ball([x, cy, z], .78, M('ice'), { level: 2, squash: [1, 1, .72] });
      m.tube([x, cy + .62, z + .2], [x, cy + .98, z + .2], .3, .28, M('iceShade'), { sides: 8 });
      m.tube([x, cy + .98, z + .18], [x, cy + 1, z + .18], .18, .18, M('face'), { sides: 8 });
    },
    hay(m, M, x, y, z) {
      m.tube([x - .3, y, z + .27], [x + .3, y, z + .27], .27, .27, M('hay'), { sides: 8 });
      m.tube([x - .31, y, z + .27], [x - .3, y, z + .27], .2, .2, M('hayDark'), { sides: 8 });
    },
    postbox(m, M) {
      m.tube([0, 0, 0], [0, 0, .5], .05, .05, M('postDark'), { sides: 5 });
      m.box(-.2, -.15, .5, .2, .15, .92, M('postRed'));
      m.tube([-.2, 0, .92], [.2, 0, .92], .15, .15, M('postRed'), { sides: 8 });
      m.box(-.12, .14, .68, .12, .17, .73, M('face'));
    },
    bridge(m, M, x, y) {
      const hw = 1.05, hl = 1.5, height = yy => .5 + .16 * (1 - (yy / hl) ** 2);
      for (let k = 0; k < 15; k++) {
        const a = -hl + k * 2 * hl / 15, b = a + 2 * hl / 15 - .02;
        m.face([[x - hw, y + a, height(a)], [x + hw, y + a, height(a)], [x + hw, y + b, height(b)], [x - hw, y + b, height(b)]], M(k % 3 === 0 ? 'plank' : 'wood'), { normal: [0, 0, 1] });
        m.face([[x - hw, y + b, height(b)], [x + hw, y + b, height(b)], [x + hw, y + b, height(b) - .1], [x - hw, y + b, height(b) - .1]], M('woodDark'), { normal: [0, 1, 0] });
      }
      for (const side of [-1, 1]) {
        const rx = x + side * hw;
        for (let k = 0; k <= 5; k++) {
          const a = -hl + k * 2 * hl / 5;
          m.box(rx - .07, y + a - .07, -.5, rx + .07, y + a + .07, height(a) + .5, M('woodDark'));
          if (k < 5) { const b = a + 2 * hl / 5; m.tube([rx, y + a, height(a) + .44], [rx, y + b, height(b) + .44], .06, .06, M('wood'), { sides: 4 }); }
        }
      }
    },
    /* ---------- plants: each is one mesh, drawn many times ---------- */
    pine(m, M, snowy) {
      const sway = p => CP.clamp((p[2] - .4) / 2, 0, 1) * .07;
      m.tube([0, 0, -.1], [0, 0, .7], .12, .08, M('bark'), { sides: 5 });
      [[.42, .68, 1], [.92, .56, .94], [1.42, .4, .86]].forEach(([z, w, tall], k) => {
        m.tube([0, 0, z], [0, 0, z + tall], w, 0, M(snowy && k > 0 ? 'snow' : k === 2 ? 'needleLight' : 'needle'), { sides: 10, jag: .14, sway });
        if (snowy && k === 0) m.tube([0, 0, z + tall * .45], [0, 0, z + tall], w * .6, 0, M('snowShade'), { sides: 10, sway });
      });
    },
    oak(m, M, small, leafA = 'leaf', leafB = 'leafGold') {
      const crown = [0, 0, small ? 1.22 : 1.58], k = small ? .78 : 1;
      m.tube([0, 0, -.1], [0, 0, crown[2] * .72], .17 * k, .1 * k, M('bark'), { sides: 6 });
      for (let n = 0; n < 12; n++) {
        const a = CP.hash(n, 7) * 6.283, up = CP.hash(n, 8) * 2 - 1, d = Math.cbrt(CP.hash(n, 9)), flat = Math.sqrt(1 - up * up);
        const c = [Math.cos(a) * flat * d * .78 * k, Math.sin(a) * flat * d * .72 * k, crown[2] + up * d * .54 * k];
        m.ball(c, (.3 + CP.hash(n, 11) * .18) * k, M(CP.hash(n, 13) > .72 ? leafB : leafA), { level: 0, lump: .5, seed: n, towards: crown, sway: .06 });
      }
    },
    palm(m, M) {
      const bend = z => [Math.sin(z * .8) * .22, 0];
      for (let k = 0; k < 6; k++) {
        const z0 = k * .42, z1 = z0 + .42, a = bend(z0), b = bend(z1);
        m.tube([a[0], a[1], z0], [b[0], b[1], z1], .11 - k * .007, .1 - k * .007, M('palmBark'), { sides: 6, caps: false });
      }
      const top = [bend(2.52)[0], 0, 2.52];
      for (let n = 0; n < 8; n++) {
        const a = n / 8 * 6.283 + .3, dx = Math.cos(a), dy = Math.sin(a), len = 1.05 + CP.hash(n, 2) * .25, sway = p => .1 * Math.min(1, Math.hypot(p[0] - top[0], p[1] - top[1]));
        const side = [-dy, dx, 0], pts = [0, .32, .68, 1].map(t => [top[0] + dx * len * t, top[1] + dy * len * t, top[2] + .3 * Math.sin(t * 3.14) - t * t * .62]);
        for (let s = 0; s < 3; s++) {
          const p = pts[s], q = pts[s + 1], w0 = [.15, .21, .13][s], w1 = [.21, .13, .02][s];
          m.face([[p[0] - side[0] * w0, p[1] - side[1] * w0, p[2]], [p[0] + side[0] * w0, p[1] + side[1] * w0, p[2]], [q[0] + side[0] * w1, q[1] + side[1] * w1, q[2]], [q[0] - side[0] * w1, q[1] - side[1] * w1, q[2]]], M('palm'), { normal: [dx * .3, dy * .3, 1], sway });
        }
      }
    },
    cactus(m, M) {
      m.tube([0, 0, -.1], [0, 0, 1.25], .15, .12, M('cactus'), { sides: 8 });
      m.ball([0, 0, 1.25], .12, M('cactus'), { level: 0 });
      for (const [k, h, out] of [[1, .55, .34], [-1, .78, .3]]) {
        m.tube([0, 0, h], [k * out, 0, h], .07, .07, M('cactusDark'), { sides: 5 });
        m.tube([k * out, 0, h], [k * out, 0, h + .42], .07, .06, M('cactus'), { sides: 5 });
        m.ball([k * out, 0, h + .42], .06, M('cactus'), { level: 0 });
      }
    },
    rock(m, M) { m.ball([0, 0, 0], .2, M('rock'), { level: 1, lump: .5, seed: 3, squash: [1.2, .9, .5] }); m.ball([.14, .06, 0], .12, M('stone'), { level: 1, lump: .5, seed: 4, squash: [1.1, 1, .6] }); },
    // the jagged lumps at the foot of the cliffs
    boulder(m, M) {
      m.ball([0, 0, 0], .2, M('cliffRock'), { level: 1, lump: 1, seed: 5, squash: [1.25, .95, .72] });
      m.ball([.16, .07, -.02], .13, M('cliffRockB'), { level: 1, lump: 1, seed: 8, squash: [1, 1.1, .7] });
      m.ball([-.13, .1, -.03], .1, M('cliffRock'), { level: 0, lump: .8, seed: 2, squash: [1.1, 1, .7] });
    },
    bush(m, M, a = 'leaf', b = 'leafDark') {
      for (const [x, y, r, paint] of [[0, 0, .38, a], [.3, .1, .28, b], [-.28, .06, .3, b], [.04, -.2, .24, a]]) m.ball([x, y, r * .62], r, M(paint), { level: 0, lump: .5, seed: x * 9, towards: [0, 0, -.2], squash: [1, 1, .8], sway: .02 });
    },
    flower(m, M, name) { m.ball([0, 0, .14], .07, M(name), { level: 0 }); m.tube([0, 0, 0], [0, 0, .14], .012, .012, M('greensDark'), { sides: 3, caps: false }); },
    cloud(m, M) {
      [[0, 0, .3, 1.5], [1.4, .2, .1, 1.1], [-1.4, -.2, .1, 1.15], [.5, -.8, 0, .95], [-.5, .9, 0, 1], [2.3, .1, -.1, .7], [-2.3, .3, -.1, .65]].forEach(([x, y, z, s], n) => m.ball([x, y, z], s, M('wool'), { level: 1, lump: .16, seed: n, towards: [0, 0, -.8], squash: [1, 1, .62] }));
    },
    /* ---------- people and animals ---------- */
    person(m, M, id, look) {
      const k = look.scale || 1, mat = (part, rgb) => M(id + part, rgb), skin = mat('Skin', look.skin), coat = mat('Coat', look.coat), legs = mat('Legs', look.legs);
      const hip = .42 * k, sh = .86 * k, headZ = 1.08 * k;
      for (const s of [-1, 1]) {
        m.tube([0, s * .1 * k, hip], [0, s * .11 * k, .08], .085 * k, .065 * k, legs, { sides: 5 });
        m.box(-.06 * k, s * .11 * k - .055 * k, 0, .13 * k, s * .11 * k + .055 * k, .08 * k, mat('Shoes', [58, 46, 44]));
      }
      m.tube([0, 0, hip * .86], [0, 0, sh], .23 * k, .17 * k, coat, { sides: 8 });
      if (look.apron) m.box(.17 * k, -.14 * k, hip * .9, .2 * k, .14 * k, sh * .9, mat('Apron', [244, 240, 226]));
      for (const s of [-1, 1]) {
        m.tube([0, s * .22 * k, sh * .96], [.05 * k, s * .28 * k, hip * 1.2], .07 * k, .055 * k, coat, { sides: 5 });
        m.ball([.06 * k, s * .28 * k, hip * 1.14], .06 * k, look.hands ? mat('Hands', look.hands) : skin, { level: 0 });
      }
      m.ball([0, 0, headZ], .17 * k, skin, { level: 1 });
      const hatM = look.hatColor ? mat('Hat', look.hatColor) : null, hairM = look.hair ? mat('Hair', look.hair) : null;
      if (hairM) m.ball([-.03 * k, 0, headZ + .05 * k], .165 * k, hairM, { level: 1 });
      if (look.beard) m.ball([.08 * k, 0, headZ - .1 * k], .12 * k, mat('Beard', look.beard), { level: 0, squash: [.9, 1.1, 1] });
      if (look.hat === 'cap') { m.ball([-.01 * k, 0, headZ + .08 * k], .165 * k, hatM, { level: 1, squash: [1, 1, .62] }); m.box(.08 * k, -.1 * k, headZ + .06 * k, .28 * k, .1 * k, headZ + .09 * k, hatM); }
      if (look.hat === 'hood') m.ball([-.03 * k, 0, headZ + .02 * k], .2 * k, hatM, { level: 1 });
      if (look.hat === 'straw') { m.tube([0, 0, headZ + .1 * k], [0, 0, headZ + .13 * k], .3 * k, .3 * k, hatM, { sides: 10 }); m.ball([0, 0, headZ + .12 * k], .13 * k, hatM, { level: 0 }); }
      if (look.hat === 'chef') { m.tube([0, 0, headZ + .12 * k], [0, 0, headZ + .3 * k], .15 * k, .17 * k, hatM, { sides: 8 }); m.ball([0, 0, headZ + .34 * k], .19 * k, hatM, { level: 1, squash: [1, 1, .6] }); }
      if (look.hat === 'scarf') m.ball([-.02 * k, 0, headZ + .05 * k], .175 * k, hatM, { level: 1 });
      if (look.hat === 'bun') { m.ball([-.02 * k, 0, headZ + .05 * k], .165 * k, hatM, { level: 1 }); m.ball([-.1 * k, 0, headZ + .2 * k], .08 * k, hatM, { level: 0 }); }
      if (look.hat === 'crown') {
        m.tube([0, 0, headZ + .1 * k], [0, 0, headZ + .14 * k], .17 * k, .17 * k, hatM, { sides: 10 });
        for (let n = 0; n < 7; n++) { const a = n / 7 * 6.283; m.tube([Math.cos(a) * .15 * k, Math.sin(a) * .15 * k, headZ + .12 * k], [Math.cos(a) * .22 * k, Math.sin(a) * .22 * k, headZ + .4 * k], .03 * k, .004, hatM, { sides: 3, caps: false }); }
      }
      if (look.crook) { m.tube([.06, -.36 * k, 0], [.06, -.36 * k, 1.34 * k], .02, .02, M('woodDark'), { sides: 4 }); m.arc([.06 + .08, -.36 * k, 1.34 * k], [1, 0, 0], [0, 0, 1], .08, 3.14, 0, M('woodDark'), .02, 5); }
      if (look.axe) { m.tube([.05, -.32 * k, .1], [.05, -.32 * k, 1 * k], .02, .02, M('wood'), { sides: 4 }); m.box(.05, -.34 * k, .86 * k, .22, -.3 * k, 1.02 * k, M('stone')); }
    },
    sheep(m, M) {
      for (const [a, b] of [[.2, .13], [.2, -.13], [-.2, .13], [-.2, -.13]]) m.tube([a, b, 0], [a, b, .28], .05, .05, M('face'), { sides: 4 });
      m.ball([-.15, 0, .45], .32, M('wool'), { level: 1, lump: .14, seed: 1 });
      m.ball([.15, 0, .46], .3, M('wool'), { level: 1, lump: .14, seed: 2 });
      m.ball([0, 0, .6], .25, M('wool'), { level: 1, lump: .14, seed: 3 });
      m.ball([.42, 0, .52], .14, M('face'), { level: 1, squash: [1.2, .9, .95] });
      for (const s of [-1, 1]) m.ball([.38, s * .14, .57], .05, M('face'), { level: 0, squash: [.7, 1.4, .6] });
    },
    cow(m, M) {
      m.ball([-.3, 0, .62], .4, M('cow'), { level: 1, squash: [1.1, .9, .9] });
      m.ball([.22, 0, .64], .38, M('cow'), { level: 1, squash: [1.1, .9, .9] });
      m.ball([-.3, .28, .72], .15, M('cowSpot'), { level: 0 });
      m.ball([.18, -.26, .8], .17, M('cowSpot'), { level: 0 });
      for (const [a, b] of [[.32, .2], [.32, -.2], [-.38, .2], [-.38, -.2]]) m.tube([a, b, 0], [a, b, .4], .07, .07, M('cowSpot'), { sides: 5 });
      m.ball([.66, 0, .76], .2, M('cow'), { level: 1 });
      m.ball([.82, 0, .7], .12, M('cowNose'), { level: 0 });
      for (const s of [-1, 1]) m.tube([.62, s * .12, .9], [.64, s * .24, 1], .025, .01, M('wool'), { sides: 3 });
    },
    seal(m, M) {
      m.ball([-.2, 0, .18], .26, M('seal'), { level: 1, squash: [1.4, .9, .8] });
      m.ball([.16, 0, .32], .22, M('seal'), { level: 1 });
      m.ball([.32, 0, .42], .15, M('seal'), { level: 1 });
      m.ball([.44, 0, .4], .05, M('face'), { level: 0 });
    },
    /* ---------- traffic: each faces along local x ---------- */
    wheelsAt(m, M, spots, r = .15) {
      for (const [x, y] of spots) {
        m.tube([x, y - .07, r], [x, y + .07, r], r, r, M('tyre'), { sides: 9 });
        m.tube([x, y - .075, r], [x, y + .075, r], r * .45, r * .45, M('stone'), { sides: 6 });
      }
    },
    car(m, M, paint) {
      const body = M(paint), glass = M('carGlass'), low = .2, belt = .46, top = .76;
      models.wheelsAt(m, M, [[.5, .36], [.5, -.36], [-.5, .36], [-.5, -.36]], .17);
      m.box(-.8, -.36, low, .82, .36, belt, body);
      m.box(-.82, -.37, low, .84, .37, low + .07, M('tyre'));
      // the cabin narrows towards its roof, with glass all round
      const c = [[-.46, -.34, belt], [.34, -.34, belt], [.34, .34, belt], [-.46, .34, belt]], d = [[-.32, -.27, top], [.1, -.27, top], [.1, .27, top], [-.32, .27, top]], from = [-.1, 0, .6];
      for (let k = 0; k < 4; k++) m.face([c[k], c[(k + 1) % 4], d[(k + 1) % 4], d[k]], glass, { from });
      m.face(d, body, { normal: [0, 0, 1] });
      for (const k of [-1, 1]) {
        m.ball([.82, k * .24, .36], .06, M('lamp'), { level: 0 });
        m.ball([-.8, k * .24, .38], .05, M('flagRed'), { level: 0 });
      }
    },
    van(m, M, paint) {
      const body = M(paint);
      models.wheelsAt(m, M, [[.56, .4], [.56, -.4], [-.56, .4], [-.56, -.4]], .17);
      m.box(-.9, -.42, .2, .9, .42, 1.02, body);
      m.box(.905, -.34, .56, .92, .34, .94, M('carGlass'));
      for (const k of [-1, 1]) m.box(.2, k * .425 - .01, .58, .82, k * .425 + .01, .94, M('carGlass'));
      m.box(-.92, -.43, .2, .92, .43, .34, M('tyre'));
      for (const k of [-1, 1]) m.ball([.92, k * .28, .36], .06, M('lamp'), { level: 0 });
    },
    bus(m, M, paint) {
      const body = M(paint);
      models.wheelsAt(m, M, [[1.05, .44], [1.05, -.44], [-1.05, .44], [-1.05, -.44]], .19);
      m.box(-1.7, -.46, .22, 1.7, .46, 1.34, body);
      m.box(-1.72, -.47, .22, 1.72, .47, .4, M('vanWhite'));
      for (let x = -1.4; x < 1.5; x += .56) for (const k of [-1, 1]) m.box(x, k * .465 - .01, .72, x + .42, k * .465 + .01, 1.14, M('carGlass'));
      m.box(1.705, -.38, .66, 1.72, .38, 1.18, M('carGlass'));
      m.box(-1.6, -.36, 1.34, 1.6, .36, 1.4, M('vanWhite'));
      for (const k of [-1, 1]) m.ball([1.72, k * .3, .4], .07, M('lamp'), { level: 0 });
    },
    truck(m, M, paint) {
      const body = M(paint);
      models.wheelsAt(m, M, [[1, .42], [1, -.42], [-.3, .42], [-.3, -.42], [-.95, .42], [-.95, -.42]], .19);
      m.box(.56, -.42, .22, 1.3, .42, 1.06, body);
      m.box(1.305, -.34, .62, 1.32, .34, .98, M('carGlass'));
      m.box(-1.36, -.46, .36, .5, .46, 1.32, M('cargo'));
      m.box(-1.38, -.47, .3, .52, .47, .42, body);
      for (const k of [-1, 1]) m.ball([1.32, k * .3, .38], .06, M('lamp'), { level: 0 });
    },
    tractor(m, M, paint) {
      const body = M(paint);
      models.wheelsAt(m, M, [[.5, .26], [.5, -.26]], .16);
      for (const k of [-1, 1]) m.tube([-.36, k * .3, .3], [-.36, k * .46, .3], .3, .3, M('tyre'), { sides: 10 });
      m.box(-.1, -.2, .22, .78, .2, .58, body);
      m.box(-.58, -.24, .24, -.08, .24, .62, body);
      for (const [x, k] of [[-.5, -1], [-.5, 1], [-.12, -1], [-.12, 1]]) m.tube([x, k * .22, .6], [x, k * .22, 1.18], .025, .025, M('tyre'), { sides: 4 });
      m.box(-.58, -.28, 1.16, -.04, .28, 1.22, M('vanWhite'));
      m.tube([.5, .1, .56], [.5, .1, .92], .03, .03, M('tyre'), { sides: 4 });
    },
    scooter(m, M, paint) {
      const body = M(paint), tyre = M('tyre');
      for (const x of [-.42, .42]) m.tube([x, -.06, .14], [x, .06, .14], .14, .14, tyre, { sides: 8 });
      m.ball([-.12, 0, .3], .2, body, { level: 1, squash: [1.7, .9, .55] });
      m.tube([.22, 0, .22], [.36, 0, .62], .09, .06, body, { sides: 5 });
      m.tube([.36, -.22, .66], [.36, .22, .66], .025, .025, tyre, { sides: 4 });
      m.tube([-.2, 0, .44], [-.14, 0, .78], .13, .1, M('jacketDark'), { sides: 6 });
      m.ball([-.12, 0, .92], .1, M('pipSkin'), { level: 0 });
      m.ball([-.13, 0, .96], .125, body, { level: 1, squash: [1, 1, .85] });
      for (const k of [-1, 1]) m.tube([-.14, k * .1, .74], [.34, k * .2, .66], .03, .03, M('jacketDark'), { sides: 4 });
    },
    forklift(m, M, paint) {
      const body = M(paint), dark = M('tyre');
      models.wheelsAt(m, M, [[.36, .32], [.36, -.32], [-.4, .28], [-.4, -.28]], .15);
      m.box(-.6, -.3, .16, .4, .3, .5, body);
      m.box(-.62, -.31, .16, -.24, .31, .66, body);
      for (const [a, b] of [[.28, .28], [.28, -.28], [-.28, .28], [-.28, -.28]]) m.tube([a, b, .5], [a, b, 1.2], .02, .02, dark, { sides: 3 });
      m.box(-.32, -.32, 1.2, .32, .32, 1.26, dark);
      for (const k of [-1, 1]) m.tube([.46, k * .2, .1], [.46, k * .2, 1.25], .03, .03, dark, { sides: 4 });
      for (const k of [-1, 1]) m.box(.46, k * .2 - .04, .26, 1.02, k * .2 + .04, .3, dark);
      m.box(.52, -.32, .3, 1.06, .32, .84, M('crate'));
      m.box(.51, -.33, .55, 1.07, .33, .6, M('crateDark'));
    },
    /* ---------- the map's set pieces: (x, y) is the middle of the south side ---------- */
    cottage(m, M, x, y, z, o = {}) {
      return house(m, M, { x, y, z, w: o.w || 3, d: o.d || 2.4, h: o.h || .8, rise: o.rise || .7, ridge: o.ridge || 'y', roof: o.roof || 'roofRed', roofB: o.roofB, wall: o.wall || 'plasterWarm' });
    },
    barn(m, M, x, y, z) {
      const hw = 3, d = 5.4, y0 = y - d, wall = M('barnRed'), roof = M('barnRoof'), white = M('bandWhite'), line = [[-hw, 2.1], [-hw * .66, 3.1], [0, 3.9], [hw * .66, 3.1], [hw, 2.1]], from = [x, y - d / 2, z + 1];
      m.box(x - hw, y0, z - .5, x + hw, y, z + 2.1, wall);
      for (const end of [y, y0]) m.face(line.map(([a, h]) => [x + a, end, z + h]), wall, { normal: [0, end === y ? 1 : -1, 0] });
      for (let k = 0; k < 4; k++) {
        const [a, ha] = line[k], [b, hb] = line[k + 1], over = .18, wide = 1.05;
        m.face([[x + a * wide, y + over, z + ha - .03], [x + b * wide, y + over, z + hb + .03], [x + b * wide, y0 - over, z + hb + .03], [x + a * wide, y0 - over, z + ha - .03]], roof, { from });
      }
      // the great doors, with their white cross, and the hay door above
      m.box(x - 1.05, y, z, x + 1.05, y + .03, z + 1.8, wall);
      for (const [a, b, c, e] of [[-1.05, 0, -1.05, 1.8], [1.05, 0, 1.05, 1.8], [-1.05, 1.8, 1.05, 1.8], [-1.05, 0, 1.05, 1.8], [1.05, 0, -1.05, 1.8], [0, 0, 0, 1.8]]) m.tube([x + a, y + .05, z + b], [x + c, y + .05, z + e], .06, .06, white, { sides: 4 });
      m.box(x - .42, y, z + 2.45, x + .42, y + .03, z + 3.15, M('archDark'));
      for (const [a, b, c, e] of [[-.42, 2.45, .42, 2.45], [-.42, 3.15, .42, 3.15], [-.42, 2.45, -.42, 3.15], [.42, 2.45, .42, 3.15]]) m.tube([x + a, y + .05, z + b], [x + c, y + .05, z + e], .04, .04, white, { sides: 4 });
      for (const k of [-2.1, 2.1]) m.box(x + k - .3, y, z + .7, x + k + .3, y + .03, z + 1.4, M('bandWhite'));
    },
    silo(m, M, x, y, z) {
      const cy = y - 1;
      m.tube([x, cy, z - .4], [x, cy, z + 3.5], 1, 1, M('silo'), { sides: 12, caps: false });
      for (const q of [1, 2, 3]) m.tube([x, cy, z + q - .03], [x, cy, z + q + .03], 1.03, 1.03, M('stone'), { sides: 12, caps: false });
      m.ball([x, cy, z + 3.5], 1.02, M('roofBlue'), { level: 2, squash: [1, 1, .6] });
    },
    watermill(m, M, x, y, z) {
      m.box(x - 2.4, y - 3.3, z - .5, x + 2.4, y, z + .5, M('stone'));
      house(m, M, { x, y: y - .02, z: z + .44, w: 4.4, d: 3.2, h: 1.3, rise: 1.3, ridge: 'x', roof: 'roofBlue', wall: 'plasterWarm', base: 0, doorX: -.8 });
      // the wheel's axle and the race that feeds it
      m.tube([x + 2.2, y - .9, z + .9], [x + 2.2, y + 1, z + .9], .09, .09, M('woodDark'), { sides: 6 });
      for (const dy of [-1, 1]) m.box(x + 2.05, y + dy * .55 - .09, z - .5, x + 2.35, y + dy * .55 + .09, z + 1.1, M('woodDark'));
    },
    waterWheel(m, M) {
      const R = 1.35, n = 12, wood = M('wood'), dark = M('woodDark'), at = (a, r, x) => [x, Math.cos(a) * r, Math.sin(a) * r];
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.283, b = (k + 1) / n * 6.283;
        for (const x of [-.22, .22]) m.tube(at(a, R, x), at(b, R, x), .05, .05, dark, { sides: 4, caps: false });
        m.face([at(a, R + .16, -.26), at(a, R + .16, .26), at(a, R - .3, .26), at(a, R - .3, -.26)], wood, { normal: [0, -Math.sin(a), Math.cos(a)] });
        if (k % 2 === 0) for (const x of [-.22, .22]) m.tube(at(a, .08, x), at(a, R, x), .04, .04, wood, { sides: 3, caps: false });
      }
    },
    dock(m, M, x, y, z) {
      const top = z + .22;
      m.box(x - .8, y - 4, top - .1, x + .8, y, top, M('plank'));
      for (let k = 0; k <= 3; k++) for (const s of [-1, 1]) m.tube([x + s * .75, y - k * 1.3, top - 1.2], [x + s * .75, y - k * 1.3, top + .3], .07, .07, M('woodDark'), { sides: 4 });
    },
    lodge(m, M, x, y, z) {
      house(m, M, { x, y, z, w: 6, d: 4, h: 1.5, rise: 1.5, ridge: 'x', roof: 'snow', roofB: 'snowShade', wall: 'log', doorX: .4 });
      const log = M('logDark');
      for (let k = 1; k < 5; k++) m.tube([x - 3, y + .03, z + k * .34], [x + 3, y + .03, z + k * .34], .03, .03, log, { sides: 3, caps: false });
      // a porch to stand on, and windows lit against the cold
      m.box(x - 1.3, y, z, x + 2.1, y + 1.2, z + .1, M('plank'));
      for (const a of [-1.2, 2]) m.box(x + a - .05, y + 1.1, z, x + a + .05, y + 1.2, z + 1.2, log);
      m.face([[x - 1.45, y, z + 1.55], [x + 2.25, y, z + 1.55], [x + 2.25, y + 1.3, z + 1.1], [x - 1.45, y + 1.3, z + 1.1]], M('snow'), { normal: CP.Mesh.unit([0, .4, 1]) });
      for (const a of [-2.2, -.6, 1.7]) m.box(x + a - .28, y, z + .55, x + a + .28, y + .03, z + 1.15, M('glassLit'));
    },
    logs(m, M, x, y, z) {
      for (const [a, h] of [[-.3, .14], [0, .14], [.3, .14], [-.15, .4], [.15, .4], [0, .66]]) m.tube([x + a, y - 1.2, z + h], [x + a, y, z + h], .15, .15, M('log'), { sides: 7 });
    },
    snowman(m, M, x, y, z) {
      const cy = y - .4;
      m.ball([x, cy, z + .42], .46, M('snow'), { level: 2 });
      m.ball([x, cy, z + 1.08], .34, M('snow'), { level: 2 });
      m.ball([x, cy, z + 1.56], .24, M('snow'), { level: 2 });
      m.tube([x, cy + .22, z + 1.56], [x + .03, cy + .58, z + 1.53], .05, 0, M('carrot'), { sides: 5 });
      m.tube([x, cy, z + 1.3], [x, cy, z + 1.36], .29, .29, M('scarf'), { sides: 10 });
      m.box(x + .1, cy + .2, z + .92, x + .24, cy + .28, z + 1.28, M('scarf'));
      m.tube([x, cy, z + 1.75], [x, cy, z + 1.79], .28, .28, M('coal'), { sides: 10 });
      m.tube([x, cy, z + 1.79], [x, cy, z + 2.08], .17, .17, M('coal'), { sides: 10 });
      for (const a of [-.1, .1]) m.ball([x + a, cy + .2, z + 1.63], .03, M('coal'), { level: 0 });
      for (const a of [.32, .2, .06]) m.ball([x, cy + .33, z + 1.08 - .26 + a], .035, M('coal'), { level: 0 });
    },
    watchtower(m, M, x, y, z) {
      const cy = y - 1.3, top = z + 3.8, wood = M('woodDark'), plank = M('plank');
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.tube([x + a * 1.2, cy + b * 1.2, z - .3], [x + a * .86, cy + b * .86, top], .09, .07, wood, { sides: 5 });
      for (const f of [.3, .66]) for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, 1, -1, -1]]) { const r = CP.lerp(1.2, .86, f); m.tube([x + a * r, cy + b * r, z + f * 3.8], [x + c * r, cy + d * r, z + f * 3.8], .04, .04, wood, { sides: 4 }); }
      for (const a of [-1, 1]) m.tube([x + a * 1.1, cy + 1.1, z + .3], [x - a * .9, cy + .92, z + 2.4], .035, .035, wood, { sides: 4 });
      m.box(x - 1.15, cy - 1.15, top, x + 1.15, cy + 1.15, top + .12, plank);
      for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, 1, -1, -1]]) m.tube([x + a * 1.1, cy + b * 1.1, top + .5], [x + c * 1.1, cy + d * 1.1, top + .5], .03, .03, wood, { sides: 3 });
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.tube([x + a * 1.05, cy + b * 1.05, top], [x + a * .9, cy + b * .9, top + 1.15], .05, .05, wood, { sides: 4 });
      m.tube([x, cy, top + 1.12], [x, cy, top + 2.1], 1.55, 0, M('wood'), { sides: 4 });
      m.tube([x, cy, top + 2], [x, cy, top + 3.2], .03, .03, wood, { sides: 4 });
      m.face([[x, cy, top + 3.2], [x, cy, top + 2.65], [x + 1, cy + .02, top + 2.92]], M('bannerRed'), { normal: [0, 1, 0], sway: p => (p[0] > x + .2 ? .08 : 0) });
    },
    // a ruined arch of pale stone. broken: only one leg and a stub of the curve are left
    arch(m, M, x, y, z, o = {}) {
      const stone = M('ruin'), dark = M('ruinDark'), w = 1.8, tall = 2.6, cy = y - .4;
      const leg = (a, h) => { m.box(x + a - .42, cy - .36, z - .3, x + a + .42, cy + .36, z + h, stone); m.box(x + a - .52, cy - .46, z - .3, x + a + .52, cy + .46, z + .24, dark); };
      leg(-w, tall);
      leg(w, o.broken ? 1.5 : tall);
      const parts = 9, last = o.broken ? 3 : parts;
      for (let k = 0; k < last; k++) {
        const a0 = Math.PI - k / parts * Math.PI, a1 = Math.PI - (k + 1) / parts * Math.PI, inner = w - .42, outer = w + .42, p = (a, r) => [x + Math.cos(a) * r, Math.sin(a) * r + z + tall];
        for (const [yy, ny] of [[cy + .34, 1], [cy - .34, -1]]) {
          const [ax, az] = p(a0, inner), [bx, bz] = p(a1, inner), [cx, cz] = p(a1, outer), [dx, dz] = p(a0, outer);
          m.face([[ax, yy, az], [bx, yy, bz], [cx, yy, cz], [dx, yy, dz]], k % 2 ? stone : dark, { normal: [0, ny, 0] });
        }
        const [dx, dz] = p(a0, outer), [cx, cz] = p(a1, outer);
        m.face([[dx, cy - .34, dz], [cx, cy - .34, cz], [cx, cy + .34, cz], [dx, cy + .34, dz]], stone, { normal: CP.Mesh.unit([Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)]) });
      }
      for (let k = 0; k < 5; k++) m.ball([x + (CP.hash(k + x, 2) - .5) * 5, cy + 1 + CP.hash(k, y) * 1.2, z + .1], .2 + CP.hash(k, 7) * .2, dark, { level: 0, lump: .4, seed: k, squash: [1.2, .9, .7] });
    },
    column(m, M, x, y, z, o = {}) {
      const h = o.h || 2.8, cy = y - .4, stone = M('ruin');
      m.box(x - .46, cy - .46, z - .3, x + .46, cy + .46, z + .22, M('ruinDark'));
      m.tube([x, cy, z + .2], [x, cy, z + h], .32, .27, stone, { sides: 9 });
      if (h > 2.4) m.box(x - .4, cy - .4, z + h, x + .4, cy + .4, z + h + .22, M('ruinDark'));
    },
    ruinWall(m, M, x, y, z) {
      const stone = M('ruin'), dark = M('ruinDark');
      for (let k = 0; k < 9; k++) {
        const tall = .5 + CP.hash(k, 11) * 1.1;
        m.box(x - 3.6 + k * .8, y - .5, z - .3, x - 2.84 + k * .8, y, z + tall, k % 3 ? stone : dark);
      }
    },
    tradingPost(m, M, x, y, z) {
      models.block(m, M, { x, y, z, w: 6, d: 4, h: 1.7, wall: 'adobe', shop: 'awningRed', roof: 'adobeDark' });
      m.box(x - 3.1, y - 4.1, z + 1.72, x - 1.4, y - 2.6, z + 2.5, M('adobeDark'));
      for (const a of [-2.7, 2.7]) m.tube([x + a, y + .05, z + 1.8], [x + a, y + .05, z + 2.5], .05, .05, M('woodDark'), { sides: 4 });
      m.box(x - 2.7, y + .04, z + 2.14, x + 2.7, y + .07, z + 2.5, M('plank'));
    },
    shelter(m, M, x, y, z) {
      for (const [a, b] of [[-1.5, 0], [1.5, 0], [-1.5, -2.2], [1.5, -2.2]]) m.tube([x + a, y + b, z - .2], [x + a, y + b, z + 1.5 + (b ? .3 : 0)], .06, .06, M('woodDark'), { sides: 4 });
      for (let k = 0; k < 7; k++) {
        const a = x - 1.8 + k * .52;
        m.face([[a, y + .4, z + 1.46], [a + .5, y + .4, z + 1.46], [a + .5, y - 2.6, z + 1.86], [a, y - 2.6, z + 1.86]], M(k % 2 ? 'wood' : 'plank'), { normal: CP.Mesh.unit([0, .13, 1]) });
      }
    },
    // a low clipped hedge round a garden bed
    hedge(m, M, x, y, z, o) {
      const x0 = x - o.w / 2, x1 = x + o.w / 2, y0 = y - o.d, leaf = M('leafDark'), t = .34, tall = .46;
      m.box(x0, y0, z - .1, x1, y0 + t, z + tall, leaf);
      m.box(x0, y - t, z - .1, x1, y, z + tall, leaf);
      m.box(x0, y0, z - .1, x0 + t, y, z + tall, leaf);
      m.box(x1 - t, y0, z - .1, x1, y, z + tall, leaf);
    },
    // broad stone steps down the terrace wall. (x, y) is their foot; north is where they reach the top
    stairs(m, M, x, y, z, o) {
      const count = Math.round((y - o.north) / .42), half = o.wide / 2, tread = M('wallCap'), riser = M('wallStone');
      for (let k = 0; k < count; k++) {
        const y0 = o.north + (y - o.north) * k / count, y1 = o.north + (y - o.north) * (k + 1) / count, h = CP.lerp(o.top, o.low, k / count) + .02;
        m.box(x - half, y0, h - .3, x + half, y1, h, k % 2 ? tread : riser);
      }
      for (const side of [-1, 1]) m.tube([x + side * (half + .12), o.north, o.top + .34], [x + side * (half + .12), y, o.low + .34], .14, .14, M('wallStone'), { sides: 4 });
    },
    // long boxes off the ships, stacked two high
    containers(m, M, x, y, z, o = {}) {
      const a = M(o.paint || 'carRed'), b = M('hullBlue'), c = M('crate');
      for (const [dx, dy, h, paint] of [[0, 0, 0, a], [0, -1.24, 0, b], [.3, -.6, 1.04, c]]) {
        m.box(x + dx - 1.5, y + dy - 1.14, z + h - .1, x + dx + 1.5, y + dy, z + h + 1, paint);
        for (let k = -4; k <= 4; k++) m.box(x + dx + k * .34 - .04, y + dy, z + h, x + dx + k * .34 + .04, y + dy + .02, z + h + .96, M('coal'));
      }
    },
    barrels(m, M, x, y, z) {
      for (const [dx, dy] of [[0, -.3], [.46, -.56], [-.44, -.5], [.1, -.92]]) {
        m.tube([x + dx, y + dy, z - .05], [x + dx, y + dy, z + .62], .24, .24, M('crate'), { sides: 8 });
        m.tube([x + dx, y + dy, z + .46], [x + dx, y + dy, z + .5], .26, .26, M('crateDark'), { sides: 8, caps: false });
        m.tube([x + dx, y + dy, z + .14], [x + dx, y + dy, z + .18], .26, .26, M('crateDark'), { sides: 8, caps: false });
      }
    },
    crates(m, M, x, y, z) {
      for (const [a, b, h, s] of [[-.5, -.4, 0, .46], [.42, -.42, 0, .42], [0, -.9, 0, .5], [-.1, -.5, .9, .4]]) {
        m.box(x + a - s, y + b - s, z + h - .1, x + a + s, y + b + s, z + h + s * 2, M(h ? 'crateDark' : 'crate'));
        m.box(x + a - s - .01, y + b + s, z + h + s * .9, x + a + s + .01, y + b + s + .01, z + h + s * 1.1, M('crateDark'));
      }
    },
    lightTower(m, M, x, y, z) {
      const cy = y - 1.6, cream = M('towerCream');
      m.tube([x, cy, z - .4], [x, cy, z + 4.8], 1.6, 1.3, cream, { sides: 16, caps: false });
      m.tube([x, cy, z + 4.8], [x, cy, z + 5], 1.5, 1.5, M('trim'), { sides: 16 });
      m.ball([x, cy, z + 5], 1.3, M('domeBlue'), { level: 2, squash: [1, 1, .9] });
      m.tube([x, cy, z + 6.1], [x, cy, z + 6.5], .08, 0, M('gold'), { sides: 5 });
      m.box(x - .34, y - .05, z, x + .34, y + .03, z + 1.1, M('woodDark'));
      for (const h of [2, 3.5]) m.box(x - .24, y - .3, z + h, x + .24, y - .26 + .1, z + h + .6, M('glass'));
    },
    warehouse(m, M, x, y, z, o = {}) {
      const w = o.w || 8, d = o.d || 5, door = w * .15;
      house(m, M, { x, y, z, w, d, h: 1.6, rise: 1.4, ridge: 'x', roof: o.roof || 'roofBlue', wall: 'plasterWarm', chimney: false, plain: true });
      // a timber frame over the plaster
      for (let k = -2; k <= 2; k++) m.box(x + k * w / 4.3 - .06, y, z, x + k * w / 4.3 + .06, y + .03, z + 2, M('woodDark'));
      m.box(x - w / 2, y, z + 1.42, x + w / 2, y + .03, z + 1.52, M('woodDark'));
      m.box(x - w / 2, y, z + 1.94, x + w / 2, y + .03, z + 2.04, M('woodDark'));
      // the great door, with awnings either side and little windows in the roof
      m.face(Array.from({ length: 9 }, (_, k) => { const a = Math.PI - k / 8 * Math.PI; return [x + Math.cos(a) * door, y + .04, z + .9 + Math.sin(a) * .7]; }), M('archDark'), { normal: [0, 1, 0] });
      m.box(x - door, y, z, x + door, y + .04, z + .9, M('archDark'));
      m.face(Array.from({ length: 9 }, (_, k) => { const a = Math.PI - k / 8 * Math.PI; return [x + Math.cos(a) * (door + .14), y + .03, z + .9 + Math.sin(a) * .84]; }), M('wood'), { normal: [0, 1, 0] });
      const strips = Math.round((w / 2 - door - .5) / .4);
      for (const side of [-1, 1]) for (let k = 0; k < strips; k++) {
        const a = x + side * (door + .35) + side * k * .4, b = a + side * .4, top = z + 1.32, low = z + .98;
        m.face([[a, y, top], [b, y, top], [b, y + .55, low], [a, y + .55, low]], M(k % 2 ? 'awningWhite' : 'awningGold'), { normal: CP.Mesh.unit([0, .6, 1]) });
      }
      for (const a of [-w / 3.2, 0, w / 3.2]) {
        m.box(x + a - .48, y - d * .28, z + 2.3, x + a + .48, y - d * .28 + .3, z + 3.1, M('plasterWarm'));
        m.box(x + a - .26, y - d * .28 + .3, z + 2.42, x + a + .26, y - d * .28 + .32, z + 2.95, M('glass'));
      }
    },
    // the market hall: a long blue roof over an open front, a stripe of awning along it, and tables of things to buy
    marketHall(m, M, x, y, z, o = {}) {
      const w = o.w || 14, d = o.d || 5.5, bays = Math.round(w / 2.8), n = Math.round(w / .44), colours = ['carRed', 'wheat', 'greens', 'flowerPink', 'carGold', 'carBlue'];
      house(m, M, { x, y, z, w, d, h: 1.32, rise: 1.3, ridge: 'x', roof: 'roofBlue', wall: 'plasterWarm', chimney: false, plain: true });
      for (let k = 0; k < bays; k++) {
        const cx = x - w / 2 + (k + .5) * w / bays, r = w / bays * .36;
        m.face(Array.from({ length: 9 }, (_, q) => { const a = Math.PI - q / 8 * Math.PI; return [cx + Math.cos(a) * r, y + .02, z + .75 + Math.sin(a) * .55]; }), M('archDark'), { normal: [0, 1, 0] });
        m.box(cx - r, y, z, cx + r, y + .02, z + .75, M('archDark'));
        m.box(cx - r, y + .3, z + .34, cx + r, y + .82, z + .44, M('plank'));
        for (let q = 0; q < 6; q++) m.ball([cx - r + (q + .5) * 2 * r / 6, y + .56, z + .52], .1, M(colours[(q + k) % colours.length]), { level: 0 });
      }
      for (let k = 0; k < n; k++) {
        const a = x - w / 2 + k * w / n, b = a + w / n;
        m.face([[a, y, z + 1.6], [b, y, z + 1.6], [b, y + 1.15, z + 1.12], [a, y + 1.15, z + 1.12]], M(k % 2 ? 'awningWhite' : 'awningRed'), { normal: CP.Mesh.unit([0, .4, 1]) });
      }
      for (let k = 0; k <= bays; k++) m.tube([x - w / 2 + k * w / bays, y + 1.1, z], [x - w / 2 + k * w / bays, y + 1.1, z + 1.14], .04, .04, M('woodDark'), { sides: 4 });
      for (const a of [-w / 3.4, 0, w / 3.4]) {
        m.box(x + a - .4, y - d * .3, z + 2.1, x + a + .4, y - d * .3 + .3, z + 2.8, M('plasterWarm'));
        m.box(x + a - .22, y - d * .3 + .3, z + 2.2, x + a + .22, y - d * .3 + .32, z + 2.66, M('glass'));
      }
    },
    // the way up to the palace: a stone arch and two banners over the top of the steps
    gate(m, M, x, y, z, o) {
      const half = o.wide / 2 + .6, stone = M('wallStone'), cap = M('wallCap'), base = o.low - .4, tall = o.top + 1.9, parts = 12;
      for (const side of [-1, 1]) {
        const px = x + side * half;
        m.box(px - .6, y - .7, base, px + .6, y + .5, tall, stone);
        m.box(px - .72, y - .82, tall, px + .72, y + .62, tall + .18, cap);
        m.ball([px, y - .1, tall + .42], .26, M('gold'), { level: 1 });
        m.face([[px - .36, y + .52, tall - .1], [px + .36, y + .52, tall - .1], [px + .36, y + .52, tall - 1.5], [px - .36, y + .52, tall - 1.5]], M('bannerRed'), { normal: [0, 1, 0], sway: .012 });
        m.face([[px - .36, y + .52, tall - 1.5], [px + .36, y + .52, tall - 1.5], [px, y + .52, tall - 1.85]], M('bannerRed'), { normal: [0, 1, 0], sway: .012 });
        m.ball([px, y + .55, tall - .7], .14, M('gold'), { level: 0 });
      }
      const under = t => tall - .95 + Math.sin(t * Math.PI) * .8, top = tall + .38;
      for (let k = 0; k < parts; k++) {
        const t0 = k / parts, t1 = (k + 1) / parts, xa = x - half + 2 * half * t0, xb = x - half + 2 * half * t1;
        for (const [yy, ny] of [[y + .36, 1], [y - .36, -1]]) m.face([[xa, yy, under(t0)], [xb, yy, under(t1)], [xb, yy, top], [xa, yy, top]], k % 2 ? stone : M('wallStoneDark'), { normal: [0, ny, 0] });
        m.face([[xa, y - .36, under(t0)], [xb, y - .36, under(t1)], [xb, y + .36, under(t1)], [xa, y + .36, under(t0)]], M('wallStoneDark'), { normal: [0, 0, -1] });
      }
      m.box(x - half - .1, y - .46, top, x + half + .1, y + .46, top + .16, cap);
      m.box(x - .4, y + .36, tall - .3, x + .4, y + .42, top, M('gold'));
    },
    kiosk(m, M, x, y, z) {
      const cy = y - 1, sides = 6;
      m.tube([x, cy, z - .1], [x, cy, z + .5], .84, .84, M('plank'), { sides: 8 });
      for (let k = 0; k < sides; k++) { const a = k / sides * 6.283; m.tube([x + Math.cos(a) * .86, cy + Math.sin(a) * .86, z], [x + Math.cos(a) * .86, cy + Math.sin(a) * .86, z + 1.4], .04, .04, M('woodDark'), { sides: 4 }); }
      m.tube([x, cy, z + 1.36], [x, cy, z + 2.15], 1.4, 0, M('roofOrange'), { sides: 8 });
      m.ball([x, cy, z + 2.2], .09, M('gold'), { level: 0 });
      for (let k = 0; k < 5; k++) m.ball([x - .44 + k * .22, cy + .62, z + .58], .09, M(['carRed', 'wheat', 'greens', 'flowerPink', 'carGold'][k]), { level: 0 });
    },
    // a table under a striped umbrella
    cafe(m, M, x, y, z, o = {}) {
      const cy = y - .6, paint = M(o.paint || 'awningRed'), white = M('awningWhite');
      m.tube([x, cy, z], [x, cy, z + 1.28], .03, .03, M('woodDark'), { sides: 4 });
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * 6.283, b = (k + 1) / 8 * 6.283, c = (a + b) / 2;
        m.face([[x, cy, z + 1.5], [x + Math.cos(a) * 1, cy + Math.sin(a) * 1, z + 1.12], [x + Math.cos(b) * 1, cy + Math.sin(b) * 1, z + 1.12]], k % 2 ? white : paint, { normal: CP.Mesh.unit([Math.cos(c) * .35, Math.sin(c) * .35, 1]) });
      }
      m.tube([x, cy, z + .42], [x, cy, z + .47], .38, .38, M('cream'), { sides: 8 });
      for (const [dx, dy] of [[-.58, .1], [.58, -.06]]) m.tube([x + dx, cy + dy, z], [x + dx, cy + dy, z + .28], .11, .11, M('wood'), { sides: 6 });
    },
    planter(m, M, x, y, z) {
      m.tube([x, y, z - .02], [x, y, z + .3], .2, .28, M('brick'), { sides: 8 });
      m.ball([x, y, z + .54], .36, M('leaf'), { level: 1, lump: .3, seed: x, sway: .012 });
      for (const [a, b, c] of [[.14, .22, .68], [-.2, .16, .6], [.02, .26, .46]]) m.ball([x + a, y + b, z + c], .07, M('flowerPink'), { level: 0 });
    },
    bench(m, M, x, y, z) {
      m.box(x - .55, y - .16, z + .26, x + .55, y + .12, z + .32, M('plank'));
      m.box(x - .55, y - .2, z + .34, x + .55, y - .15, z + .6, M('wood'));
      for (const k of [-.45, .45]) m.box(x + k - .04, y - .16, z, x + k + .04, y + .1, z + .26, M('tyre'));
    },
    // fishing nets hung up to dry, with floats along the top
    nets(m, M, x, y, z) {
      for (const k of [-1.1, 1.1]) m.tube([x + k, y - .4, z - .1], [x + k, y - .4, z + 1.25], .05, .05, M('woodDark'), { sides: 4 });
      m.tube([x - 1.2, y - .4, z + 1.2], [x + 1.2, y - .4, z + 1.2], .03, .03, M('woodDark'), { sides: 3 });
      for (let k = 0; k < 6; k++) {
        const a = x - 1 + k / 3, b = a + 1 / 3, sag = q => .05 + Math.sin((q - x + 1) * 1.57) * .18;
        m.face([[a, y - .39, z + 1.18], [b, y - .39, z + 1.18], [b, y - .39, z + .45 - sag(b)], [a, y - .39, z + .45 - sag(a)]], M(k % 2 ? 'netGreen' : 'greensDark'), { normal: [0, 1, 0], sway: .012 });
        m.ball([a + .16, y - .36, z + 1.16], .06, M(k % 2 ? 'carRed' : 'carCream'), { level: 0 });
      }
    },
    beacon(m, M, x, y, z) {
      for (let k = 0; k < 4; k++) m.tube([x, y, z - .3 + k * .62], [x, y, z + .32 + k * .62], .42 - k * .04, .38 - k * .04, M(k % 2 ? 'bandWhite' : 'bandRed'), { sides: 10, caps: false });
      m.tube([x, y, z + 2.14], [x, y, z + 2.54], .24, .24, M('lamp'), { sides: 8 });
      m.tube([x, y, z + 2.54], [x, y, z + 2.9], .34, 0, M('bandRed'), { sides: 10 });
    },
    crane(m, M, x, y, z) {
      const steel = M('craneYellow'), dark = M('craneDark'), cy = y - 1, top = z + 4.6;
      m.box(x - 1, cy - 1, z - .1, x + 1, cy + 1, z + .3, dark);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.tube([x + a * .8, cy + b * .8, z + .3], [x + a * .3, cy + b * .3, top], .09, .07, steel, { sides: 4 });
      for (let k = 0; k < 5; k++) {
        const f0 = k / 5, f1 = (k + 1) / 5, r0 = CP.lerp(.8, .3, f0), r1 = CP.lerp(.8, .3, f1), z0 = z + .3 + f0 * 4.3, z1 = z + .3 + f1 * 4.3;
        m.tube([x - r0, cy + r0, z0], [x + r1, cy + r1, z1], .04, .04, steel, { sides: 3, caps: false });
        m.tube([x + r0, cy + r0, z0], [x - r1, cy + r1, z1], .04, .04, steel, { sides: 3, caps: false });
      }
      m.box(x - .5, cy - .5, top, x + .5, cy + .5, top + .9, steel);
      m.box(x - .32, cy + .5, top + .3, x + .32, cy + .52, top + .75, M('glass'));
      m.tube([x + 1.5, cy, top + .7], [x - 6, cy, top + .7], .14, .1, steel, { sides: 4 });
      m.tube([x, cy, top + .9], [x - 4.4, cy, top + .78], .03, .03, dark, { sides: 3 });
      m.tube([x, cy, top + .9], [x + 1.4, cy, top + .78], .03, .03, dark, { sides: 3 });
      m.box(x + 1.1, cy - .34, top + .14, x + 1.9, cy + .34, top + .7, dark);
      m.tube([x - 5, cy, top + .68], [x - 5, cy, top - 1.6], .02, .02, dark, { sides: 3 });
      m.box(x - 5.4, cy - .4, top - 2.3, x - 4.6, cy + .4, top - 1.6, M('crate'));
    },
    // the palace on the hill: a long hall, a great blue dome over its middle, and a tower with a small dome at each end
    palace(m, M, x, y, z) {
      const wall = M('palaceWall'), shade = M('palaceShade'), trim = M('trim'), gold = M('gold'), glass = M('glass'), hw = 6.6, d = 6, y0 = y - d, tall = 3.4;
      for (let k = 0; k < 4; k++) m.box(x - 3.2 + k * .3, y + 1.3 - k * .42, z - .1, x + 3.2 - k * .3, y + 1.7 - k * .42, z + .1 + k * .15, trim);
      m.box(x - hw, y0, z - .4, x + hw, y, z + tall, wall);
      m.box(x - hw - .1, y0 - .1, z + tall, x + hw + .1, y + .1, z + tall + .18, trim);
      m.box(x - hw + .2, y0 + .2, z + tall + .18, x + hw - .2, y - .2, z + tall + .68, M('tileBlue'));
      // the middle stands forward and taller
      m.box(x - 2.6, y0 + .4, z - .4, x + 2.6, y + .5, z + tall + 1, shade);
      m.box(x - 2.7, y0 + .3, z + tall + 1, x + 2.7, y + .6, z + tall + 1.16, trim);
      const drum = z + tall + 1.1, dome = drum + 1.1, cy = y0 + d / 2 - .2;
      m.tube([x, cy, drum], [x, cy, dome], 2.2, 2.1, wall, { sides: 18, caps: false });
      m.tube([x, cy, dome - .06], [x, cy, dome + .06], 2.3, 2.3, gold, { sides: 18 });
      m.ball([x, cy, dome], 2.2, M('domeBlue'), { level: 3, squash: [1, 1, 1.12] });
      for (const a of [-.9, -.3, .3, .9]) { const e1 = [Math.sin(a), Math.cos(a), 0]; m.arc([x, cy, dome], e1, [0, 0, 1], 2.26, .1, 1.5, gold, .035, 9); }
      m.tube([x, cy, dome + 2.3], [x, cy, dome + 2.9], .3, .22, wall, { sides: 8 });
      m.ball([x, cy, dome + 3], .26, gold, { level: 1 });
      m.tube([x, cy, dome + 3.2], [x, cy, dome + 3.9], .07, 0, gold, { sides: 5 });
      for (let k = 0; k < 8; k++) { const a = (k + .5) / 8 * Math.PI; m.box(x + Math.cos(a) * 2.18 - .14, cy + Math.sin(a) * 2.14 - .03, drum + .2, x + Math.cos(a) * 2.18 + .14, cy + Math.sin(a) * 2.14 + .03, drum + .86, glass); }
      // a tower at each end, with a small dome
      for (const side of [-1, 1]) {
        const tx = x + side * hw;
        m.box(tx - 1.5, y0 + 1.5, z - .4, tx + 1.5, y + .4, z + tall + 1.2, wall);
        m.box(tx - 1.6, y0 + 1.4, z + tall + 1.2, tx + 1.6, y + .5, z + tall + 1.36, trim);
        const tcy = (y0 + 1.5 + y + .4) / 2, base = z + tall + 1.3;
        m.tube([tx, tcy, base], [tx, tcy, base + .5], 1.1, 1.05, wall, { sides: 14, caps: false });
        m.ball([tx, tcy, base + .5], 1.12, M('domeBlue'), { level: 2, squash: [1, 1, 1.1] });
        m.tube([tx, tcy, base + 1.6], [tx, tcy, base + 2.3], .06, 0, gold, { sides: 5 });
        for (const f of [.9, 2.5]) for (const a of [-.7, .7]) m.box(tx + a - .24, y + .4, z + f, tx + a + .24, y + .42, z + f + .8, glass);
      }
      // the door, and windows along the two floors
      m.face(Array.from({ length: 9 }, (_, k) => { const a = Math.PI - k / 8 * Math.PI; return [x + Math.cos(a) * .95, y + .52, z + 1.3 + Math.sin(a) * .95]; }), gold, { normal: [0, 1, 0] });
      m.box(x - .95, y + .5, z, x + .95, y + .52, z + 1.3, gold);
      m.face(Array.from({ length: 9 }, (_, k) => { const a = Math.PI - k / 8 * Math.PI; return [x + Math.cos(a) * .76, y + .54, z + 1.3 + Math.sin(a) * .76]; }), M('woodDark'), { normal: [0, 1, 0] });
      m.box(x - .76, y + .52, z, x + .76, y + .54, z + 1.3, M('woodDark'));
      m.tube([x, y + .51, z + 3.2], [x, y + .54, z + 3.2], .5, .5, gold, { sides: 14 });
      m.tube([x, y + .54, z + 3.2], [x, y + .56, z + 3.2], .36, .36, M('clockFace'), { sides: 14 });
      for (const a of [-4.2, -3.3, 3.3, 4.2]) for (const f of [.7, 2.2]) m.box(x + a - .24, y, z + f, x + a + .24, y + .02, z + f + .8, glass);
      for (const a of [-1.8, 1.8]) for (const f of [.7, 2.4]) m.box(x + a - .24, y + .5, z + f, x + a + .24, y + .52, z + f + .8, glass);
    },
    // a boat that's mostly deck and wheelhouse, with a tall hull, a mast and a little derrick
    fishingBoat(m, M) {
      const from = [0, 0, .3], rim = [[2.7, 0, 1.3], [1.2, .9, 1], [-2.1, .84, .92], [-2.3, 0, .94], [-2.1, -.84, .92], [1.2, -.9, 1]], low = p => [p[0] * .82, p[1] * .62, -.3], mid = p => [p[0], p[1], p[2] - .26], next = k => rim[(k + 1) % rim.length];
      m.face(rim.map(p => [p[0], p[1], p[2] - .14]), M('boatWood'), { normal: [0, 0, 1] });
      rim.forEach((p, k) => {
        const q = next(k);
        m.face([mid(p), mid(q), low(q), low(p)], M('hullBlue'), { from });
        m.face([p, q, mid(q), mid(p)], M('hullWhite'), { from });
        m.tube([p[0], p[1], p[2] + .03], [q[0], q[1], q[2] + .03], .07, .07, M('bandRed'), { sides: 4 });
      });
      m.box(-1.1, -.62, .78, .62, .62, 1.92, M('hullWhite'));
      m.box(-1.22, -.74, 1.92, .74, .74, 2.04, M('bandRed'));
      for (const y of [-.63, .63]) for (const x of [-.7, -.2, .3]) m.box(x - .18, y - .01, 1.28, x + .18, y + .01, 1.68, M('glass'));
      m.box(.63, -.42, 1.28, .64, .42, 1.72, M('glass'));
      m.tube([-1.7, 0, .8], [-1.7, 0, 3.6], .05, .04, M('woodDark'), { sides: 5 });
      m.tube([-1.7, 0, 2.2], [.3, 0, 2.9], .03, .03, M('woodDark'), { sides: 4 });
      m.tube([1.4, 0, .9], [1.4, 0, 3], .05, .04, M('woodDark'), { sides: 5 });
      m.tube([1.4, 0, 3], [-1.7, 0, 3.6], .012, .012, M('woodDark'), { sides: 3, caps: false });
      m.face([[-1.7, 0, 3.6], [-1.7, 0, 3.1], [-2.6, 0, 3.35]], M('bannerRed'), { normal: [0, 1, 0], sway: .05 });
      for (let k = 0; k < 6; k++) { const x = -1.5 + k * .55, z = 3.5 - k * .1; m.face([[x, 0, z], [x + .24, 0, z - .03], [x + .12, 0, z - .28]], M(['flagRed', 'flagGold', 'carBlue'][k % 3]), { normal: [0, 1, 0], sway: .03 }); }
    },
    /* ---------- the city ---------- */
    // a city building: (x, y) is the middle of its south wall, and h is how tall it stands. It hands back where any smoke rises from
    block(m, M, o) {
      const lerpY = (a, b, t) => a + (b - a) * t;
      const { x, y, z, w, d, h, wall, shop } = o, x0 = x - w / 2, x1 = x + w / 2, y0 = y - d, up = .84, floors = Math.max(1, Math.round(h / up)), bays = Math.max(2, Math.round(w / 1.05)), eave = z + h + .1, wallM = M(wall), trim = M('trim');
      let smoke = null;
      m.box(x0, y0, z - .5, x1, y, z + h, wallM);
      m.box(x0 - .05, y0 - .05, z + h, x1 + .05, y + .05, eave, trim);
      if (o.pitched && o.gable) {
        // the pointed end faces the street
        const top = eave + o.pitched, a = M(o.roof), b = M(o.roofB || o.roof), reach = w / 2 + .14, n = 5, normal = side => CP.Mesh.unit([side * o.pitched, 0, reach]);
        for (const side of [-1, 1]) for (let k = 0; k < n; k++) {
          const f0 = k / n, f1 = (k + 1) / n, xa = x + side * reach * (1 - f0), xb = x + side * reach * (1 - f1), za = lerpY(eave - .03, top, f0), zb = lerpY(eave - .03, top, f1);
          m.face([[xa, y + .14, za], [xb, y + .14, zb], [xb, y0 - .14, zb], [xa, y0 - .14, za]], k % 2 ? b : a, { normal: normal(side) });
        }
        for (const [end, ny] of [[y, 1], [y0, -1]]) m.face([[x0, end, eave], [x1, end, eave], [x, end, top]], wallM, { normal: [0, ny, 0] });
        for (const side of [-1, 1]) m.tube([x + side * reach, y + .15, eave - .02], [x, y + .15, top + .02], .05, .05, trim, { sides: 3, caps: false });
        m.tube([x, y + .005, eave + o.pitched * .36], [x, y + .03, eave + o.pitched * .36], .25, .25, trim, { sides: 10 });
        m.tube([x, y + .03, eave + o.pitched * .36], [x, y + .04, eave + o.pitched * .36], .17, .17, M('glass'), { sides: 10 });
        const cx = x + w * .24, cy = y - d * .6;
        m.box(cx - .15, cy - .15, z + h, cx + .15, cy + .15, top - o.pitched * .2, M('chimney'));
        smoke = { x: cx, y: cy, z: top - o.pitched * .15 };
      } else if (o.pitched) {
        // a tiled roof, its ridge along the street, so it shows from the road
        const mid = y - d / 2, top = eave + o.pitched, a = M(o.roof), b = M(o.roofB || o.roof), from = [x, mid, z + h];
        for (const [edge, n] of [[y + .1, CP.Mesh.unit([0, d / 2, o.pitched])], [y0 - .1, CP.Mesh.unit([0, -d / 2, o.pitched])]]) for (let k = 0; k < 5; k++) {
          const f0 = k / 5, f1 = (k + 1) / 5, ya = lerpY(edge, mid, f0), yb = lerpY(edge, mid, f1), za = eave + o.pitched * f0, zb = eave + o.pitched * f1;
          m.face([[x0 - .08, ya, za], [x1 + .08, ya, za], [x1 + .08, yb, zb], [x0 - .08, yb, zb]], k % 2 ? b : a, { normal: n });
        }
        for (const e of [x0, x1]) m.face([[e, y, eave], [e, y0, eave], [e, mid, top]], wallM, { from });
        const cx = x + w * .22;
        m.box(cx, mid - .3, z + h, cx + .3, mid, top + .3, M('chimney'));
        smoke = { x: cx + .15, y: mid - .15, z: top + .36 };
        // little windows looking out of the roof
        const count = o.dormers || 0;
        for (let k = 0; k < count; k++) {
          const dx = x0 + w * (k + 1) / (count + 1), f = .4, yy = lerpY(y + .1, mid, f), zz = eave + o.pitched * f, hw = .32, peak = zz + .82;
          m.box(dx - hw, yy - .62, zz - .08, dx + hw, yy, zz + .5, trim);
          m.box(dx - .19, yy, zz + .04, dx + .19, yy + .012, zz + .4, M('glass'));
          m.face([[dx - hw, yy, zz + .5], [dx + hw, yy, zz + .5], [dx, yy, peak - .02]], trim, { normal: [0, 1, 0] });
          for (const side of [-1, 1]) m.face([[dx + side * (hw + .07), yy + .07, zz + .47], [dx, yy + .07, peak], [dx, yy - .66, peak], [dx + side * (hw + .07), yy - .66, zz + .47]], a, { normal: CP.Mesh.unit([side * .34, 0, .34]) });
        }
      } else {
        m.box(x0 + .1, y0 + .1, z + h + .02, x1 - .1, y - .1, z + h + .12, M(o.roof || 'roofFlat'));
        m.box(x - w * .2, y0 + d * .3, z + h + .1, x - w * .2 + .5, y0 + d * .3 + .4, z + h + .36, M('stone'));
      }
      const quad = (a, b, zz, tall, face, paint, lift = .012) => m.face(face === 's' ? [[a, y + lift, zz], [b, y + lift, zz], [b, y + lift, zz + tall], [a, y + lift, zz + tall]] : [[face, a, zz], [face, b, zz], [face, b, zz + tall], [face, a, zz + tall]], M(paint), { normal: face === 's' ? [0, 1, 0] : [face > x ? 1 : -1, 0, 0] });
      for (let f = shop ? 1 : 0; f < floors; f++) {
        const zz = z + f * up + .24;
        for (let b = 0; b < bays; b++) {
          const wx = x0 + (b + .5) * w / bays, pick = b * 7 + f * 3 + Math.round(x * 3);
          quad(wx - .25, wx + .25, zz - .05, .52, 's', 'trim');
          quad(wx - .19, wx + .19, zz, .42, 's', pick % 7 === 0 ? 'glassLit' : 'glass', .018);
          // window boxes, here and there
          if (f > 0 && pick % 3 === 0) {
            m.box(wx - .26, y, zz - .16, wx + .26, y + .13, zz - .05, M('leafDark'));
            for (const q of [-.16, 0, .16]) m.ball([wx + q, y + .1, zz - .03], .055, M(pick % 2 ? 'flowerPink' : 'flowerGold'), { level: 0 });
          }
        }
        for (const side of [x0 - .012, x1 + .012]) for (let b = 0; b < Math.max(1, Math.round(d / 1.3)); b++) {
          const wy = y0 + (b + .5) * d / Math.max(1, Math.round(d / 1.3));
          quad(wy - .16, wy + .16, zz, .42, side, 'glass');
        }
      }
      if (shop) {
        quad(x0 + .16, x1 - .16, z + .06, .62, 's', 'glass');
        quad(x - .17, x + .17, z, .68, 's', 'woodDark', .018);
        const a = x0 + .05, b = x1 - .05, n = Math.max(3, Math.round((b - a) / .42));
        for (let k = 0; k < n; k++) {
          const p = a + (b - a) * k / n, q = a + (b - a) * (k + 1) / n;
          m.face([[p, y, z + .96], [q, y, z + .96], [q, y + .42, z + .72], [p, y + .42, z + .72]], M(k % 2 ? 'awningWhite' : shop), { normal: CP.Mesh.unit([0, .6, 1]) });
        }
        m.box(x0 + .25, y, z + .98, x1 - .25, y + .04, z + 1.14, M('plank'));
      } else quad(x - .2, x + .2, z, .66, 's', 'woodDark');
      return smoke;
    },
    clockTower(m, M, x, y, z) {
      m.box(x - 1, y - 2, z - .5, x + 1, y, z + 5, M('tower'));
      m.box(x - 1.08, y - 2.08, z + 1.2, x + 1.08, y + .08, z + 1.34, M('trim'));
      m.box(x - 1.12, y - 2.12, z + 5, x + 1.12, y + .12, z + 5.16, M('trim'));
      m.tube([x, y - 1, z + 5.16], [x, y - 1, z + 6.9], 1.5, 0, M('roofBlue'), { sides: 4 });
      m.tube([x, y + .01, z + 4.1], [x, y + .03, z + 4.1], .66, .66, M('clockFace'), { sides: 16 });
      m.box(x - .03, y + .03, z + 4.1, x + .03, y + .045, z + 4.62, M('face'));
      m.box(x, y + .03, z + 4.06, x + .4, y + .045, z + 4.13, M('face'));
      m.box(x - .3, y - .002, z, x + .3, y + .012, z + .96, M('woodDark'));
    },
    fountain(m, M, x, y, z) {
      m.tube([x, y, z], [x, y, z + .34], 2, 2, M('fountain'), { sides: 18 });
      m.tube([x, y, z + .34], [x, y, z + .35], 1.76, 1.76, M('fallWater'), { sides: 18 });
      m.tube([x, y, z + .3], [x, y, z + 1.2], .22, .16, M('fountain'), { sides: 8 });
      m.tube([x, y, z + 1.16], [x, y, z + 1.3], .72, .72, M('fountain'), { sides: 12 });
      m.ball([x, y, z + 1.68], .4, M('fallWater'), { level: 1, squash: [.9, .9, 1.3] });
    },
    stall(m, M, x, y, z, paint) {
      for (const [a, b] of [[-.8, -.5], [.8, -.5], [-.8, .5], [.8, .5]]) m.tube([x + a, y + b, z], [x + a, y + b, z + 1.05], .035, .035, M('woodDark'), { sides: 4 });
      m.box(x - .74, y - .42, z + .34, x + .74, y + .42, z + .44, M('wood'));
      for (let k = 0; k < 6; k++) {
        const p = x - .96 + k * .32;
        m.face([[p, y - .66, z + 1.2], [p + .32, y - .66, z + 1.2], [p + .32, y + .66, z + .92], [p, y + .66, z + .92]], M(k % 2 ? 'awningWhite' : paint), { normal: CP.Mesh.unit([0, .22, 1]) });
      }
      for (let k = 0; k < 5; k++) m.ball([x - .54 + k * .27, y + .08, z + .5], .1, M(['carRed', 'wheat', 'greens', 'flowerPink', 'carGold'][k]), { level: 0 });
    },
    streetLamp(m, M) {
      m.tube([0, 0, 0], [0, 0, 1.5], .04, .03, M('tyre'), { sides: 5 });
      m.ball([0, 0, 1.56], .1, M('lamp'), { level: 1 });
    },
    biscuit(m, M) {
      // Biscuit, facing along local x. Long and low, with something bright at each end, and Pip sitting low enough
      // that the moped shows round them whichever way it's going
      const bike = M('bike'), dark = M('bikeDark'), tyre = M('tyre');
      for (const [x, r] of [[-.5, .2], [.56, .19]]) {
        m.tube([x, -.09, r], [x, .09, r], r, r, tyre, { sides: 12 });
        m.tube([x, -.095, r], [x, .095, r], r * .5, r * .5, M('stone'), { sides: 8 });
      }
      m.ball([-.02, 0, .3], .26, bike, { level: 2, squash: [1.75, 1.08, .46] });
      m.ball([-.44, 0, .46], .27, bike, { level: 2, squash: [1.25, .98, .62] });
      m.tube([.2, 0, .24], [.42, 0, .74], .16, .1, bike, { sides: 8 });
      m.ball([.56, 0, .38], .2, dark, { level: 1, squash: [1.15, .74, .55] });
      m.box(-.5, -.17, .58, -.08, .17, .66, M('woodDark'));
      m.ball([.5, 0, .68], .085, M('lamp'), { level: 1 });
      m.ball([-.74, 0, .46], .06, M('flagRed'), { level: 0 });
      m.tube([.42, 0, .74], [.4, 0, .9], .03, .03, tyre, { sides: 5 });
      m.tube([.4, -.31, .9], [.4, .31, .9], .03, .03, tyre, { sides: 5 });
      // the basket with the post sticking out, and a satchel on the rack behind
      m.box(.5, -.19, .6, .88, .19, .8, M('basket'));
      m.box(.53, -.16, .79, .85, .16, .81, M('woodDark'));
      m.box(.58, -.11, .81, .8, .11, .88, M('envelope'));
      m.box(-.74, -.17, .6, -.48, .17, .78, M('satchel'));
      m.box(-.64, -.18, .6, -.59, .18, .79, M('woodDark'));
      // Pip
      const jacket = M('jacket'), skin = M('pipSkin'), legs = M('jacketDark');
      m.tube([-.26, 0, .64], [-.17, 0, .98], .16, .12, jacket, { sides: 8 });
      for (const k of [-1, 1]) {
        m.tube([-.17, k * .13, .94], [.4, k * .27, .9], .045, .04, jacket, { sides: 5 });
        m.ball([.41, k * .27, .9], .05, skin, { level: 0 });
        m.tube([-.24, k * .1, .64], [.06, k * .17, .42], .065, .05, legs, { sides: 5 });
        m.box(.02, k * .17 - .05, .3, .2, k * .17 + .05, .38, tyre);
      }
      m.ball([-.13, 0, 1.13], .125, skin, { level: 1 });
      m.ball([-.15, 0, 1.17], .15, M('helmet'), { level: 2, squash: [1.06, 1, .9] });
      m.box(-.3, -.03, 1.12, .02, .03, 1.32, M('helmetDark'));
      m.box(-.01, -.1, 1.13, .08, .1, 1.16, M('woodDark'));
    },
    bikeFlag(m, M) {
      m.tube([-.7, -.14, .8], [-.74, -.14, 1.66], .016, .016, M('tyre'), { sides: 3 });
      m.face([[-.74, -.14, 1.66], [-.74, -.14, 1.36], [-1.16, -.14, 1.51]], M('flagGold'), { normal: [0, 1, 0], sway: p => (p[0] < -.8 ? .05 : 0) });
    },
    rowboat(m, M) {
      const from = [0, 0, .1], bow = [.72, 0, .2], a = [.3, .3, .18], b = [-.56, .26, .16], c = [-.56, -.26, .16], d = [.3, -.3, .18], low = p => [p[0] * .8, p[1] * .55, -.14];
      m.face([bow, a, b, c, d], M('boatWood'), { normal: [0, 0, 1] });
      for (const [p, q] of [[bow, a], [a, b], [b, c], [c, d], [d, bow]]) m.face([p, q, low(q), low(p)], M('deck'), { from });
      for (const x of [-.28, .12]) m.box(x - .05, -.24, .19, x + .05, .24, .22, M('woodDark'));
    },
    biscuitRower(m, M) {
      m.tube([-.08, 0, .14], [-.04, 0, .62], .17, .13, M('jacket'), { sides: 7 });
      for (const s of [-1, 1]) {
        m.tube([-.04, s * .15, .56], [.2, s * .2, .38], .05, .04, M('jacket'), { sides: 5 });
        m.ball([.21, s * .2, .38], .045, M('pipSkin'), { level: 0 });
        m.tube([.24, s * .2, .4], [-.24, s * .86, -.02], .014, .02, M('woodDark'), { sides: 3 });
      }
      m.ball([0, 0, .8], .14, M('pipSkin'), { level: 1 });
      m.ball([-.02, 0, .85], .155, M('helmet'), { level: 1, squash: [1.05, 1, .88] });
      m.box(-.17, -.03, .8, .13, .03, .99, M('helmetDark'));
    },
    sailboat(m, M) {
      const from = [0, 0, .1], bow = [1, 0, .32], a = [.35, .34, .3], b = [-.85, .3, .28], c = [-.85, -.3, .28], d = [.35, -.34, .3], low = p => [p[0] * .85, p[1] * .6, -.2];
      m.face([bow, a, b, c, d], M('deck'), { normal: [0, 0, 1] });
      for (const [p, q] of [[bow, a], [a, b], [b, c], [c, d], [d, bow]]) m.face([p, q, low(q), low(p)], M('hull'), { from });
      m.tube([.1, 0, .28], [.1, 0, 2.1], .04, .03, M('woodDark'), { sides: 5 });
      // the sails are swung out a little, so they catch the eye whichever way the boat is going
      const cloth = { normal: CP.Mesh.unit([-.3, .5, .8]) };
      m.face([[.04, 0, 2], [.04, 0, .55], [-.56, .62, .5]], M('sailCloth'), cloth);
      m.face([[.2, 0, 1.8], [.2, 0, .55], [.6, -.5, .5]], M('sailCloth'), cloth);
    },
    whale(m, M) {
      m.ball([-.3, 0, 0], .62, M('whale'), { level: 2, squash: [2, .92, .62] });
      m.ball([.72, 0, -.04], .5, M('whale'), { level: 2, squash: [1.3, .9, .66] });
      m.ball([1.02, 0, -.2], .34, M('whaleBelly'), { level: 1, squash: [1.3, .9, .5] });
      for (const s of [-1, 1]) m.ball([.9, s * .34, .1], .045, M('face'), { level: 0 });
      m.tube([-.5, 0, .3], [-.7, 0, .56], .16, .02, M('whale'), { sides: 5 });
    },
    whaleTail(m, M) {
      m.tube([0, 0, -.2], [0, 0, .6], .2, .1, M('whale'), { sides: 6 });
      for (const s of [-1, 1]) m.face([[0, 0, .55], [0, s * .8, .9], [0, s * .34, .46]], M('whale'), { normal: [1, 0, .2] });
    },
    gull(m, M, tip) {
      const o = { normal: [0, 0, 1] };
      m.face([[.14, 0, 0], [-.14, 0, 0], [0, .72, tip]], M('gull'), o);
      m.face([[.14, 0, 0], [-.14, 0, 0], [0, -.72, tip]], M('gull'), o);
      m.face([[.36, 0, 0], [-.36, .06, 0], [-.36, -.06, 0]], M('gullDark'), o);
    },
    // a lump of smoke, however big it needs to be
    puffCloud(m, M, paint) {
      [[0, 0, 0, .62], [.5, .1, -.05, .42], [-.48, -.14, -.06, .46], [.1, .42, .08, .4], [-.12, -.42, .12, .38]].forEach(([x, y, z, r], n) => m.ball([x, y, z], r, M(paint), { level: 1, lump: .34, seed: n * 3 + 1, towards: [0, 0, -.2], squash: [1, 1, .8] }));
    },
    letter(m, M) {
      m.box(-.24, -.03, .02, .24, .03, .36, M('envelope'));
      m.face([[-.24, .032, .36], [.24, .032, .36], [0, .032, .16]], M('roofBrownB'), { normal: [0, 1, 0] });
      m.ball([0, .04, .18], .055, M('envelopeSeal'), { level: 0, squash: [1, .6, 1] });
    },
    flame(m, M) {
      // tongues of fire of different heights, leaning out from a hot middle
      [[0, 0, 1.9, .3], [.26, .06, 1.25, .2], [-.24, .1, 1.45, .22], [.08, -.26, 1.1, .18], [-.1, .28, 1, .18], [.3, -.2, .8, .14], [-.3, -.18, .85, .14]].forEach(([x, y, tall, r]) => m.tube([x * .5, y * .5, 0], [x, y, tall], r, 0, M('flameOuter'), { sides: 6, jag: .2 }));
      [[.1, .05, 1.2, .2], [-.12, 0, 1.05, .2], [0, -.12, .85, .17]].forEach(([x, y, tall, r]) => m.tube([x * .5, y * .5 + .08, 0], [x, y + .08, tall], r, 0, M('flame'), { sides: 6, jag: .14 }));
      m.tube([0, .14, 0], [0, .14, .62], .15, 0, M('flameCore'), { sides: 6 });
    },
    beyondTower(m, M, x, y, z) {
      m.tube([x, y, z - .4], [x, y, z + 2.6], .6, .42, M('sandstoneLight'), { sides: 10 });
      m.tube([x, y, z + 2.6], [x, y, z + 3.4], .56, 0, M('roofBlue'), { sides: 10 });
    },
  };

  /* ---------- icons: draw with simple shapes in a 48 x 48 box, then they get repainted with a small brush ---------- */
  const rgb = n => 'rgb(' + paints[n].join(',') + ')';
  const fill = (g, color, shape) => { g.fillStyle = color; g.beginPath(); shape(g); g.fill(); };
  const line = (g, color, w, shape) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); shape(g); g.stroke(); };
  const INK = '#2b2118';
  const rect = (g, x, y, w, h) => g.rect(x, y, w, h), circle = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); };
  const parcelBox = (a, b) => g => {
    fill(g, a, c => rect(c, 8, 13, 32, 25));
    fill(g, b, c => rect(c, 21, 13, 6, 25));
    line(g, INK, 2.4, c => rect(c, 8, 13, 32, 25));
  };
  const envelope = (paper, flap) => g => {
    fill(g, paper, c => rect(c, 5, 12, 38, 26));
    line(g, flap, 3, c => { c.moveTo(6, 13); c.lineTo(24, 28); c.lineTo(42, 13); });
    line(g, INK, 2.4, c => rect(c, 5, 12, 38, 26));
  };
  const face = id => g => {
    const look = people[id], c = a => 'rgb(' + a.join(',') + ')';
    fill(g, c(look.coat), x => { x.moveTo(8, 48); x.quadraticCurveTo(10, 32, 24, 32); x.quadraticCurveTo(38, 32, 40, 48); x.closePath(); });
    fill(g, c(look.skin), x => circle(x, 24, 22, 11));
    if (look.hair) fill(g, c(look.hair), x => x.arc(24, 20, 11.5, Math.PI, 0));
    if (look.beard) fill(g, c(look.beard), x => x.arc(24, 25, 9, 0, Math.PI));
    if (look.hatColor) {
      const h = c(look.hatColor);
      if (look.hat === 'chef') fill(g, h, x => { x.rect(15, 6, 18, 11); circle(x, 24, 7, 11); });
      else if (look.hat === 'straw') fill(g, h, x => { x.ellipse(24, 15, 18, 4, 0, 0, 7); x.ellipse(24, 11, 9, 6, 0, 0, 7); });
      else if (look.hat === 'crown') fill(g, h, x => { x.moveTo(12, 16); x.lineTo(10, 3); x.lineTo(18, 10); x.lineTo(24, 1); x.lineTo(30, 10); x.lineTo(38, 3); x.lineTo(36, 16); x.closePath(); });
      else fill(g, h, x => x.arc(24, 19, 12.5, Math.PI, 0));
    }
    fill(g, '#2b2118', x => { circle(x, 20, 22, 1.5); circle(x, 28, 22, 1.5); });
  };
  const icons = {
    stamp: { size: 11, draw: g => {
      fill(g, rgb('roofRed'), c => rect(c, 7, 6, 34, 36));
      for (let k = 0; k < 5; k++) for (const [x, y] of [[7 + k * 8.5, 6], [7 + k * 8.5, 42], [7, 6 + k * 9], [41, 6 + k * 9]]) fill(g, '#fff8e8', c => circle(c, x, y, 2.2));
      fill(g, '#fff4d8', c => { c.moveTo(24, 13); c.lineTo(27.5, 21); c.lineTo(36, 21); c.lineTo(29, 26); c.lineTo(32, 35); c.lineTo(24, 29.5); c.lineTo(16, 35); c.lineTo(19, 26); c.lineTo(12, 21); c.lineTo(20.5, 21); c.closePath(); });
    } },
    stampEmpty: { size: 11, noBrush: true, draw: g => {
      g.setLineDash([3, 3]);
      line(g, '#a79c8a', 2, c => rect(c, 7, 6, 34, 36));
    } },
    coin: { size: 9, draw: g => {
      fill(g, rgb('flowerGold'), c => circle(c, 24, 24, 19));
      line(g, '#a9731e', 3, c => circle(c, 24, 24, 19));
      line(g, '#a9731e', 3, c => circle(c, 24, 24, 11));
    } },
    pauseIcon: { size: 9, noBrush: true, draw: g => { fill(g, INK, c => { rect(c, 13, 10, 8, 28); rect(c, 27, 10, 8, 28); }); } },
    book: { size: 11, draw: g => {
      fill(g, rgb('roofBlue'), c => rect(c, 9, 7, 30, 34));
      fill(g, '#f4e8c8', c => rect(c, 13, 11, 22, 26));
      line(g, INK, 2.2, c => { c.moveTo(17, 18); c.lineTo(31, 18); c.moveTo(17, 25); c.lineTo(31, 25); });
    } },
    blue: { size: 13, draw: envelope('#8ab4e4', '#3c6ab4') },
    letter: { size: 11, draw: envelope('#fbf2d8', '#c8b080') },
    lostLetter: { size: 11, draw: g => {
      fill(g, '#f8d67e', c => rect(c, 3, 10, 42, 30));
      line(g, '#a9792c', 3.4, c => { c.moveTo(4, 11); c.lineTo(24, 29); c.lineTo(44, 11); });
      line(g, INK, 3.4, c => rect(c, 3, 10, 42, 30));
      fill(g, rgb('envelopeSeal'), c => circle(c, 24, 28, 7));
    } },
    lostLetterEmpty: { size: 11, noBrush: true, draw: g => { fill(g, 'rgba(47, 38, 48, .13)', c => rect(c, 3, 10, 42, 30)); line(g, 'rgba(47, 38, 48, .42)', 3, c => { c.rect(3, 10, 42, 30); c.moveTo(4, 11); c.lineTo(24, 29); c.lineTo(44, 11); }); } },
    bottleEmpty: { size: 11, noBrush: true, draw: g => {
      const shape = c => { c.moveTo(19, 16); c.lineTo(19, 5); c.lineTo(29, 5); c.lineTo(29, 16); c.quadraticCurveTo(37, 20, 37, 28); c.lineTo(37, 43); c.lineTo(11, 43); c.lineTo(11, 28); c.quadraticCurveTo(11, 20, 19, 16); c.closePath(); };
      fill(g, 'rgba(47, 38, 48, .13)', shape);
      line(g, 'rgba(47, 38, 48, .42)', 3, shape);
    } },
    wool: { size: 11, draw: g => { for (const [x, y, r] of [[17, 27, 11], [31, 27, 11], [24, 18, 11]]) fill(g, '#fbf8ee', c => circle(c, x, y, r)); line(g, '#b88a58', 2.6, c => { c.moveTo(8, 34); c.lineTo(40, 34); }); } },
    eggs: { size: 11, draw: g => { fill(g, rgb('log'), c => rect(c, 6, 26, 36, 13)); for (const x of [14, 24, 34]) fill(g, '#fdf4de', c => { c.ellipse(x, 23, 6, 8, 0, 0, 7); }); } },
    jam: { size: 11, draw: g => { fill(g, rgb('roofRed'), c => rect(c, 13, 16, 22, 24)); fill(g, '#f4e8c8', c => rect(c, 11, 9, 26, 8)); line(g, INK, 2.2, c => rect(c, 13, 16, 22, 24)); } },
    flour: { size: 11, draw: g => { fill(g, '#f0e6cc', c => { c.moveTo(12, 9); c.lineTo(36, 9); c.quadraticCurveTo(44, 28, 38, 41); c.lineTo(10, 41); c.quadraticCurveTo(4, 28, 12, 9); }); line(g, '#8a7050', 3, c => { c.moveTo(12, 14); c.lineTo(36, 14); }); } },
    pie: { size: 11, draw: g => { fill(g, rgb('wheatDark'), c => c.ellipse(24, 28, 19, 11, 0, 0, 7)); fill(g, rgb('wheat'), c => c.ellipse(24, 24, 18, 9, 0, 0, 7)); line(g, '#a06a30', 2.4, c => { c.moveTo(14, 24); c.lineTo(34, 24); c.moveTo(20, 19); c.lineTo(28, 29); }); } },
    soup: { size: 11, draw: g => { fill(g, rgb('roofOrange'), c => { c.moveTo(8, 22); c.lineTo(40, 22); c.quadraticCurveTo(38, 40, 24, 40); c.quadraticCurveTo(10, 40, 8, 22); }); line(g, '#ffffff', 2.4, c => { c.moveTo(18, 16); c.quadraticCurveTo(22, 11, 18, 6); c.moveTo(29, 16); c.quadraticCurveTo(33, 11, 29, 6); }); } },
    hay: { size: 11, draw: g => { fill(g, rgb('hay'), c => c.ellipse(24, 26, 19, 14, 0, 0, 7)); line(g, rgb('hayDark'), 2.6, c => { c.moveTo(10, 22); c.lineTo(38, 22); c.moveTo(10, 30); c.lineTo(38, 30); }); } },
    icecream: { size: 11, draw: g => { fill(g, rgb('wheatDark'), c => { c.moveTo(15, 24); c.lineTo(33, 24); c.lineTo(24, 44); c.closePath(); }); fill(g, '#f7c8d4', c => circle(c, 24, 17, 12)); fill(g, '#fff6ec', c => circle(c, 20, 13, 5)); } },
    postcards: { size: 11, draw: g => { fill(g, '#8fb8d8', c => rect(c, 12, 10, 28, 19)); fill(g, '#f4e8c8', c => rect(c, 7, 18, 30, 20)); line(g, INK, 2.2, c => { c.rect(7, 18, 30, 20); c.moveTo(22, 19); c.lineTo(22, 37); }); } },
    lamb: { size: 11, draw: g => { for (const [x, y, r] of [[18, 26, 10], [28, 26, 10], [23, 19, 9]]) fill(g, '#fbf8ee', c => circle(c, x, y, r)); fill(g, rgb('face'), c => circle(c, 36, 20, 6)); line(g, rgb('face'), 3, c => { c.moveTo(16, 35); c.lineTo(16, 42); c.moveTo(30, 35); c.lineTo(30, 42); }); } },
    bottle: { size: 11, draw: g => { fill(g, '#7cc4a8', c => { c.moveTo(19, 18); c.lineTo(19, 9); c.lineTo(29, 9); c.lineTo(29, 18); c.quadraticCurveTo(36, 22, 36, 28); c.lineTo(36, 41); c.lineTo(12, 41); c.lineTo(12, 28); c.quadraticCurveTo(12, 22, 19, 18); }); fill(g, '#f4e8c8', c => rect(c, 18, 25, 12, 11)); fill(g, rgb('log'), c => rect(c, 20, 5, 8, 6)); } },
    bell: { size: 15, draw: g => { fill(g, rgb('flowerGold'), c => { c.moveTo(24, 8); c.quadraticCurveTo(38, 10, 37, 30); c.lineTo(42, 37); c.lineTo(6, 37); c.lineTo(11, 30); c.quadraticCurveTo(10, 10, 24, 8); }); fill(g, '#a9731e', c => circle(c, 24, 40, 4)); } },
    joyBase: { size: 44, noBrush: true, draw: g => { g.globalAlpha = .5; fill(g, '#f4eeda', c => circle(c, 24, 24, 23)); g.globalAlpha = 1; line(g, INK, 1.4, c => circle(c, 24, 24, 23)); } },
    joyKnob: { size: 21, noBrush: true, draw: g => { fill(g, '#fff8e8', c => circle(c, 24, 24, 22)); line(g, INK, 2.6, c => circle(c, 24, 24, 22)); } },
    arrow: { size: 18, noBrush: true, draw: g => { fill(g, '#fff4d0', c => { c.moveTo(45, 24); c.lineTo(14, 8); c.lineTo(21, 24); c.lineTo(14, 40); c.closePath(); }); line(g, INK, 3, c => { c.moveTo(45, 24); c.lineTo(14, 8); c.lineTo(21, 24); c.lineTo(14, 40); c.closePath(); }); } },
    moped: { size: 26, draw: g => {
      for (const x of [12, 38]) { fill(g, rgb('tyre'), c => circle(c, x, 38, 7)); fill(g, '#b8b4b8', c => circle(c, x, 38, 3)); }
      fill(g, rgb('bike'), c => { c.moveTo(9, 32); c.quadraticCurveTo(12, 22, 24, 24); c.lineTo(34, 16); c.lineTo(40, 18); c.lineTo(36, 34); c.closePath(); });
      fill(g, rgb('basket'), c => rect(c, 36, 14, 10, 9));
      fill(g, rgb('jacket'), c => { c.moveTo(13, 26); c.quadraticCurveTo(16, 13, 25, 15); c.lineTo(26, 26); c.closePath(); });
      fill(g, rgb('pipSkin'), c => circle(c, 22, 10, 5));
      fill(g, rgb('helmet'), c => c.arc(21, 9, 6.5, Math.PI, 0));
    } },
  };
  for (const id of Object.keys(people)) icons[id] = { size: 14, draw: face(id) };
  icons.bun = { size: 14, draw: icons.lamb.draw };
  // what each set piece stands on: boxes [x0, y0, x1, y1] round its (x, y). land.js levels the ground under them and props.js makes them solid
  const footprints = {
    cottage: o => [[-(o.w || 3) / 2, -(o.d || 2.4), (o.w || 3) / 2, 0]],
    barn: () => [[-3.1, -5.5, 3.1, 0]],
    silo: () => [[-.95, -1.95, .95, -.05]],
    watermill: () => [[-2.4, -3.3, 3.2, 0]],
    dock: () => [],
    lodge: () => [[-3, -4, 3, 0]],
    logs: () => [[-.5, -1.2, .5, 0]],
    snowman: () => [[-.3, -.65, .3, -.15]],
    watchtower: () => [[-.3, -1.6, .3, -1]],
    arch: () => [[-2.3, -.8, -1.4, 0], [1.4, -.8, 2.3, 0]],
    column: () => [[-.4, -.8, .4, 0]],
    ruinWall: () => [[-3.6, -.5, 3.6, 0]],
    tradingPost: () => [[-3, -4, 3, 0]],
    shelter: () => [[-1.6, -2.3, -1.4, -2.1], [1.4, -2.3, 1.6, -2.1], [-1.6, -.1, -1.4, .1], [1.4, -.1, 1.6, .1]],
    crates: () => [[-.95, -1.4, .85, .05]],
    containers: () => [[-1.5, -2.4, 1.8, 0]],
    gate: o => { const h = o.wide / 2 + .6; return [[-h - .6, -.7, -h + .6, .5], [h - .6, -.7, h + .6, .5]]; },
    marketHall: o => [[-(o.w || 14) / 2, -(o.d || 5.5), (o.w || 14) / 2, 0]],
    kiosk: () => [[-.9, -1.9, .9, -.1]],
    cafe: () => [[-.5, -1, .5, -.2]],
    planter: () => [[-.26, -.26, .26, .26]],
    bench: () => [[-.55, -.2, .55, .12]],
    nets: () => [[-1.2, -.5, 1.2, -.3]],
    beacon: () => [[-.42, -.42, .42, .42]],
    hedge: o => [[-o.w / 2, -o.d, o.w / 2, -o.d + .3], [-o.w / 2, -.3, o.w / 2, 0], [-o.w / 2, -o.d, -o.w / 2 + .3, 0], [o.w / 2 - .3, -o.d, o.w / 2, 0]],
    stairs: () => [],
    barrels: () => [[-.7, -1.2, .75, -.05]],
    lightTower: () => [[-1.5, -3.1, 1.5, -.1]],
    warehouse: o => [[-(o.w || 8) / 2, -(o.d || 5), (o.w || 8) / 2, 0]],
    crane: () => [[-.9, -1.9, .9, -.1]],
    palace: () => [[-8.1, -6, 8.1, .6]],
    lighthouse: () => [[-.8, -.8, .8, .8]],
    fountain: () => [[-2, -2, 2, 2]],
    clockTower: () => [[-1, -2, 1, 0]],
    stall: () => [[-.8, -.5, .8, .5]],
    well: () => [[-.32, -.32, .32, .32]],
    hay: () => [[-.3, -.2, .3, .2]],
  };
  return { paints, palette, people, models, icons, footprints };
})();
