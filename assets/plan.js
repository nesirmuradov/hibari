/* The plan of the map, laid out from design/map-reference.webp with every section made bigger. All in world units (one unit is
   16 map pixels). North is up, so y grows southwards. src/world/land.js and props.js turn this into the painted land, so to move a
   town or bend a road, change it here. */
window.PLAN = (() => {
  const oval = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, k) => [x + Math.cos(k / n * 6.283) * rx, y + Math.sin(k / n * 6.283) * ry]);
  const arc = (x, y, rx, ry, from, to, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const a = (from + (to - from) * k / n) * Math.PI / 180; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  return {
    width: 472,
    height: 300,
    start: { x: 106.6, y: 208.4, heading: -1.57 },
    /* the opening: Pip rides in from the east on the kick scooter, and stops to look in at Genzo's shed. from: where a new game starts, just past
       the farmlands torii so that it's still there to find. way: where they ride, in turn, each with how fast, as a share of full speed on that
       ground. It keeps to the road, round the edge of the roundabout, because the yard counts as grass. face: which way they look into the shed.
       genzo: where they stop when he calls them over */
    opening: { station: 'hibari', from: { x: 115.2, y: 210.7, heading: 2.83 }, way: [[108, 213.2, .8], [103.3, 211.4, .7], [100.7, 208.7, .55], [100.9, 207.3, .8]], face: -1.57, genzo: [104.4, 207.6] },
    // every piece of land: its outline, how high its top stands, and what it's made of (green, sand, snow, or rock for bare rocks)
    lands: [
      { id: 'west', top: 2, biome: 'green', line: [[16, 18], [34, 10], [60, 8], [92, 8], [118, 8], [134, 14], [140, 28], [137, 40], [133, 50], [129, 62], [134, 76], [138, 90], [132, 102], [118, 110], [104, 118], [96, 126], [104, 136], [114, 142], [119, 152], [114, 164], [122, 174], [140, 176], [160, 182], [178, 190], [190, 202], [196, 220], [195, 236], [188, 246], [194, 260], [188, 274], [166, 284], [130, 289], [84, 289], [44, 289], [20, 281], [10, 258], [10, 220], [8, 180], [10, 140], [8, 100], [10, 60]] },
      { id: 'desert', top: 2.2, biome: 'green', line: [[154, 44], [158, 28], [172, 14], [192, 7], [222, 5], [250, 7], [268, 18], [277, 34], [273, 50], [260, 62], [244, 70], [220, 78], [192, 82], [170, 74], [156, 60]] },
      { id: 'snow', top: 2.8, biome: 'snow', line: [[296, 36], [304, 20], [326, 9], [356, 3.5], [396, 3.5], [440, 8], [460, 16], [466, 36], [458, 52], [436, 60], [412, 62], [392, 66], [372, 74], [354, 86], [338, 91], [325, 88], [319, 73], [306, 56]] },
      { id: 'city', top: 1.1, biome: 'green', stone: true, line: [[356, 100], [376, 92], [396, 84], [422, 76], [450, 76], [466, 88], [468, 130], [466, 176], [468, 216], [464, 250], [448, 274], [420, 286], [384, 289], [356, 286], [346, 276], [352, 266], [392, 266], [402, 256], [402, 246], [396, 243], [352, 245], [318, 243], [296, 235], [284, 214], [272, 202], [262, 197], [258, 190], [261, 182], [276, 175], [290, 170], [290, 150], [298, 130], [316, 114], [336, 106]] },
      { id: 'ruins', top: 1.9, biome: 'green', line: [[132, 142], [146, 130], [170, 122], [196, 124], [212, 134], [214, 150], [204, 162], [176, 168], [150, 166], [134, 156]] },
      { id: 'lighthouse', top: 2.1, biome: 'green', line: [[206, 106], [216, 94], [232, 80], [252, 82], [264, 96], [270, 114], [258, 127], [236, 129], [214, 125]] },
      { id: 'blossom', top: 1.8, biome: 'green', line: [[204, 182], [214, 170], [232, 164], [246, 171], [249, 184], [244, 196], [222, 199], [208, 193]] },
      { id: 'ringisle', top: 1.5, biome: 'green', line: oval(242, 215, 10.5, 10) },
      { id: 'stepC', top: 1.5, biome: 'green', line: oval(192, 110, 9.5, 8.5) },
      { id: 'stepA', top: 1.6, biome: 'green', line: oval(294, 58, 7.5, 7) },
      { id: 'stepB', top: 1.6, biome: 'green', line: oval(304, 78, 7.5, 7) },
      { id: 'stepD', top: 1.5, biome: 'green', line: oval(222, 233, 7.5, 7) },
      { id: 'skerryE', top: 1.5, biome: 'green', line: oval(233, 255, 9, 7.5) },
      { id: 'skerryF', top: 1.5, biome: 'green', line: oval(265, 266, 11, 8.5) },
      { id: 'lookout', top: 1.5, biome: 'green', line: oval(175, 99, 6, 5.5) },
      { id: 'rockA', top: 1, biome: 'rock', line: oval(296, 108, 4.5, 3.6, 8) },
      { id: 'rockB', top: 1, biome: 'rock', line: oval(212, 279, 4.2, 3.4, 8) },
      { id: 'rockC', top: .9, biome: 'rock', line: oval(160, 208, 3.2, 2.6, 8) },
      { id: 'rockD', top: 1, biome: 'rock', line: oval(316, 268, 3.4, 2.8, 8) },
    ],
    // the river, from the pool under the falls to the bay, and how wide it is at each end
    river: { line: [[84, 56], [90, 66], [85, 76], [72, 86], [62, 98], [58, 110], [62, 122], [74, 132], [92, 137], [114, 137]], from: 1.7, to: 5.2 },
    pool: { x: 84, y: 56, r: 7 },
    // width: half the fall's width. It was 6 till prompt 19, twice as wide as the stream that feeds it, so it read as a big striped slab
    fall: { x: 84, top: 38, ledge: 42, ledgeEnd: 45, foot: 49, width: 2.8, z: 5.4, ledgeZ: 2.9 },
    // water that lies high on the land: the lake, the stream that feeds the falls, and small ponds
    lake: { x: 48, y: 22, rx: 20, ry: 8, z: 5.4 },
    stream: { line: [[64, 23], [73, 28], [81, 33], [84, 38]], half: 2.6, z: 5.4 },
    ponds: [{ x: 250, y: 38, rx: 8.5, ry: 5.2 }, { x: 58, y: 138, rx: 6, ry: 3.6 }, { x: 150, y: 234, rx: 5.5, ry: 3.2 }, { x: 28, y: 196, rx: 5, ry: 3 }],
    // the small frozen lake on the snowy island: Biscuit can't hold on there
    ice: { x: 410, y: 54, rx: 10, ry: 5.5 },
    // flat tops the ground rises to. edge: how quickly it falls away; soft: places where it's a long slope instead, [x, y, reach, edge]
    tiers: [
      { id: 'upper', z: 5.6, edge: 3.2, soft: [[22, 52, 34, 28], [124, 46, 26, 20]], line: [[6, 4], [146, 4], [146, 30], [128, 34], [110, 37], [90, 38], [60, 40], [40, 41], [24, 40], [6, 36]] },
      { id: 'oldtown', z: 2.2, edge: 1, soft: [[385, 192, 36, 10]], line: [[284, 96], [360, 84], [476, 64], [476, 178], [444, 184], [412, 190], [380, 190], [352, 185], [320, 177], [284, 168]] },
      { id: 'hill', z: 4, edge: 1.1, soft: [[374, 96, 20, 8], [454, 136, 16, 10]], line: oval(416, 112, 43, 28.5, 24) },
      // the top of Inari Hill, where the shrine stands. It's a long gentle slope from the north, and a wall with steps from the south
      { id: 'inari', z: 4, edge: 1.1, soft: [[176, 141, 36, 6]], line: oval(176, 150.5, 17, 6, 24) },
    ],
    // round hills the land swells up into: the Tea Hills get their name from these
    knolls: [{ x: 177, y: 46, rx: 13, ry: 12, tall: 2.8 }, { x: 214, y: 27, rx: 12, ry: 8, tall: 2 }],
    // ground kept clear for what will stand on it later, or just so that you can see it
    clearings: [[321, 41, 337, 46.6], [388.4, 41, 396.6, 48], [222, 181.6, 230, 189], [252, 266.6, 262, 272], [198.6, 40, 217.4, 50.6], [241, 44, 250, 53.4], [184.6, 104.4, 190.2, 112.8], [342, 158.4, 358, 160.4], [376, 174, 383, 177], [377.8, 208.8, 379, 210], [367, 208.8, 368.2, 210], [377.8, 198, 379, 199.2], [367, 198, 368.2, 199.2], [410, 132, 422.6, 136], [340, 241, 345, 243]],
    // tea grown in long rows that follow a hill round. from: where the rows start, as a share of the way out from the middle
    teaSlopes: [{ x: 177, y: 46, rx: 13, ry: 12, from: .32, clear: [181, 36.5, 190.5, 45.6] }, { x: 214, y: 27, rx: 12, ry: 8, from: .1 }],
    // the stone faces of the terraces, with arches and banners. The ground steps up behind each line
    walls: [
      { line: arc(416, 112, 43.6, 29.1, 198, -14, 44), low: 2.2, top: 4, around: [416, 112] },
      { line: arc(176, 150.5, 17.6, 6.6, 196, -16, 30), low: 1.9, top: 4, around: [176, 150.5], plain: true },
      { line: [[290, 169.5], [320, 178], [338, 182], [352, 186]], low: 1.1, top: 2.2 },
    ],
    // broad steps through the terrace walls, which Biscuit can bump up and down
    stairs: [{ x: 416, north: 137.5, south: 147, wide: 7, top: 4, low: 2.2 }, { x: 392, north: 132.6, south: 142.5, wide: 4.4, top: 4, low: 2.2 }, { x: 440, north: 132.6, south: 142.5, wide: 4.4, top: 4, low: 2.2 }, { x: 336, north: 178.5, south: 188, wide: 4.4, top: 2.2, low: 1.1 },
      // where the street from the harbour road comes up through the terrace's edge (prompt 21): a plain slope for the road, cut into the
      // terrace, with no steps on it. It was broad steps at x 306 till 0.243v put the street right over them
      { x: 304, north: 169.5, south: 182.5, wide: 4.2, top: 2.2, low: 1.1, road: true }, { x: 176, north: 156, south: 159.4, wide: 5, top: 4, low: 1.9 }],
    // the stone edge of the harbour, where the land stops dead at the water
    quays: [{ line: [[296, 235], [318, 243], [352, 245], [396, 243], [402, 246], [402, 256], [392, 266], [352, 266], [346, 276], [356, 286], [384, 289]] }],
    // mountains: a line, how far they spread and how tall they stand
    ranges: [
      { line: [[318, 12], [352, 10]], wide: 8, tall: 3.2 },
      { line: [[306, 26], [316, 18]], wide: 7, tall: 2.6 },
      { line: [[424, 12], [450, 16]], wide: 7, tall: 2.6 },
      { line: [[16, 12], [50, 7], [90, 7], [128, 12]], wide: 7, tall: 4.2 },
      { line: [[136, 16], [138, 34]], wide: 6, tall: 2.6 },
    ],
    mesas: [],
    // views the camera leans towards as you ride to them: [x, y, starts this far off, full this far off, how far it leans]
    vistas: [[378, 32, 30, 12, 5], [206, 229, 18, 7, 2], [416, 100, 28, 14, 2.6]],
    // no poles or wires here: the castle's gardens, the view of Fuji, and Inari Hill's road
    noPoles: [[345.9, 53.9, 352.9, 60.9], [192.5, 45.5, 199.5, 52.5], [238.5, 202.5, 245.5, 210.5], [372, 62, 462, 150], [350, 42, 400, 56], [148, 132, 182, 149], [379, 34, 392, 46], [156, 154, 196, 166], [172, 34, 197, 46], [190, 72, 205, 110], [193, 60, 202, 72]],
    // Mount Fuji: far too big to see all at once. Keep tall below about .7 of r, so that the camera always looks over it and it never hides the road behind it
    fuji: { x: 372, y: 18, r: 30, tall: 21 },
    // where the coast comes down to the water gently, instead of in a cliff
    beaches: [[186, 272, 20], [24, 278, 16], [222, 80, 18], [160, 76, 10], [150, 166, 10], [262, 272, 9], [300, 86, 9]],
    forests: [[186, 16, 11], [254, 24, 10], [176, 68, 7], [20, 72, 30], [68, 16, 34], [118, 24, 26], [112, 80, 20], [24, 118, 15], [16, 180, 13], [24, 238, 14], [90, 289, 20], [170, 280, 15], [176, 196, 11], [444, 150, 10], [462, 220, 14], [300, 142, 8], [238, 112, 18], [214, 118, 8], [250, 92, 8], [148, 150, 8], [206, 146, 8], [226, 188, 15], [244, 174, 9], [233, 256, 9], [268, 268, 9], [194, 115, 5], [175, 99, 6], [294, 58, 7], [222, 233, 6], [120, 160, 10], [140, 184, 8], [66, 112, 14], [100, 116, 10], [160, 262, 12], [122, 240, 7]],
    towns: [
      { id: 'millford', x: 40, y: 92, r: 13, houses: 11, style: 'meadow', wakes: 'b1', quiet: true },
      { id: 'westfarm', x: 28, y: 150, r: 9, houses: 6, style: 'meadow' },
      { id: 'larkfield', x: 136, y: 196, r: 15, houses: 14, style: 'meadow', wakes: 'a1', quiet: true },
      { id: 'hayhollow', x: 118, y: 268, r: 11, houses: 7, style: 'meadow', wakes: 'b3', quiet: true },
      { id: 'drycreek', x: 205, y: 46, r: 13, houses: 13, style: 'meadow' },
      { id: 'frostholm', x: 325, y: 45, r: 12, houses: 9, style: 'snow' },
      { id: 'pinewatch', x: 405, y: 39, r: 9, houses: 5, style: 'snow' },
    ],
    // the city's buildings. Rows go along the streets in each box first; fill: the space left between them gets built on too. wide, deep and floors
    // are [least, most]; shops: how many have a shop front; gardens: how many plots are left as gardens. Since 0.230v the buildings are modern,
    // wall to wall along the streets (src/world/props.js, modernCity): old: how many of the old timber ones are still standing, in Old Town;
    // konbini: how many convenience stores, if not one
    districts: [
      { x0: 296, y0: 100, x1: 372, y1: 200, wide: [3, 5.6], deep: [3.2, 4.4], floors: [2, 3], shops: .7, fill: true, gardens: .2, old: .15 },
      { x0: 376, y0: 142, x1: 466, y1: 197, wide: [3, 5.8], deep: [3.2, 4.4], floors: [2, 4], shops: .8, fill: true, gardens: .2, old: .15 },
      { x0: 286, y0: 200, x1: 370, y1: 235, wide: [3, 5], deep: [2.8, 3.6], floors: [1, 2], shops: .45, slate: true, fill: true, gardens: .3 },
      { x0: 377, y0: 206, x1: 400, y1: 236, wide: [3, 5], deep: [2.8, 3.6], floors: [1, 2], shops: .6, slate: true, fill: true, gardens: .25 },
      { x0: 420, y0: 197, x1: 466, y1: 244, wide: [3, 5.4], deep: [2.8, 3.8], floors: [1, 3], shops: .8, fill: true, gardens: .25 },
      { x0: 350, y0: 268, x1: 404, y1: 284, wide: [3, 4.4], deep: [2.4, 3], floors: [1, 1], shops: .2, slate: true },
    ],
    // ground laid with paving, drawn under the roads
    paved: [
      [[99, 205], [114, 205], [114, 211], [99, 211]],
      [[412.5, 106], [419.5, 106], [419.5, 136], [412.5, 136]],
      [[412.5, 147], [419.5, 147], [419.5, 160], [412.5, 160]],
      [[282, 224], [300, 221], [332, 227], [368, 226], [378, 226], [400, 226], [412, 240], [424, 250], [424, 262], [396, 264], [396, 252], [350, 252], [318, 250], [290, 242], [276, 230]],
      [[401, 201], [444, 203], [450, 226], [436, 248], [406, 250], [394, 240], [398, 226], [400, 212]],
      [[405, 262], [419, 262], [421, 276], [412, 294], [350, 294], [340, 278], [346, 262], [396, 262]],
      // the forecourt of the tea house, and the shrine's yard on top of Inari Hill
      [[200, 42.7], [212, 42.7], [212.6, 48.4], [199.6, 48.4]],
      [[168, 147.6], [184, 147.6], [181.6, 156.4], [170.4, 156.4]],
    ],
    // the road network: named points, and the ways that join them
    nodes: {
      // the falls valley
      wb: [47, 114], eb: [69, 110], e1: [84, 106], e2: [104, 100], e3: [120, 88], e4: [113, 74], e5: [110, 60], dbw: [126, 50],
      fe1: [118, 36], fn3: [124, 22], fn2: [108, 14], fn1: [94, 20], ft2: [92, 31], ft1: [71, 33], fw8: [58, 34], fw7: [40, 34], fw6: [24, 42], fw5: [27, 56], fw4: [36, 70], fw3: [24, 84], fw2: [26, 100], fw1: [36, 112],
      ca0: [106, 33], mi1: [42, 88], mi2: [50, 95],
      // the plains and the farms
      wr1: [44, 128], wr2: [28, 146], wr3: [26, 162], wr4: [46, 174], wr5: [72, 180], j1: [90, 190],
      m1: [104, 172], m2: [99, 156], m3: [104, 146], rbw: [116, 149], p1: [50, 150], p2: [72, 146], p3: [88, 150],
      l1: [122, 208], l2: [150, 198], l3: [176, 201], l4: [188, 214], l5: [188, 228], js: [184, 240], la1: [158, 186],
      s1: [70, 218], s2: [36, 224], s3: [20, 240], s4: [22, 262], s5: [50, 276], s6: [100, 279], s7: [136, 270], s8: [150, 252], t1: [104, 236], t2: [124, 248], ba1: [62, 208], ba2: [50, 208], ba3: [39, 206.5],
      or1: [82, 250], or2: [58, 252], or3: [52, 238],
      // the desert island
      dbe: [154, 50], dr1: [162, 38], dr2: [176, 28], dr3: [198, 24], dr4: [222, 14], dr5: [246, 19], dr6: [262, 32], dr7: [264, 46], dr8: [248, 58], dr9: [224, 63], dr10: [198, 69], dr11: [176, 63], dr12: [162, 55],
      dt1: [196, 38], dt2: [197, 56], ca1: [231, 34], ca2: [232, 48], oa1: [252, 46], ch0: [197, 45.5], ch1: [205.6, 46.4], tr1: [189, 41.6], tr2: [181, 43.6], sp1: [239, 37], sp2: [261, 38.8],
      // stepping stones to the snow
      ia: [294, 58], ib: [304, 78], snc: [328, 81], sn0: [337, 76],
      // the snowy land
      sw1: [323, 66], sw1b: [313.2, 61.5], sw2: [310, 49], sw3: [310, 37], sw4: [326, 29], sw5: [340, 37], sw6: [346, 50], sn1: [344, 68], sn2: [352, 60], sn3: [366, 51], sn4: [384, 47], sn5: [398, 50], sn6: [412, 42], sn7: [404, 31], sn8: [416, 23], sn9: [432, 27], sn10: [446, 38], icw: [398, 56], fj1: [385, 44], fj2: [386.5, 39.5], yk0: [327, 45], yk1: [318, 47], yk2: [337, 48],
      // the city: the road over from the snow, the west arc, the boulevard and the streets off it
      csb: [352, 78], a1: [350, 107], a2: [330, 119], a3: [314, 134], a4: [306, 150], cW: [306, 161],
      hN: [416, 88], hNE: [443, 95], hE: [454, 112], hSE: [443, 129], hS: [416, 136], hSW: [389, 129], hW: [378, 112], hNW: [389, 95],
      b1: [340, 162], b1e: [392, 161], b2: [416, 161], b3: [440, 161], cE: [456, 161], ee1: [458, 145], sl0: [392, 145], sl1: [440, 145],
      in1: [358, 113], in2: [354, 130], in3: [360, 146], wq1: [334, 137], wq2: [336, 150],
      ms1: [373, 177], cs1: [342, 176], cs3: [410, 177], cs4: [438, 177],
      // the harbour
      tip: [262, 190], h1: [276, 186], h2: [302, 192], hq1: [306, 210], h3: [336, 200], h3c: [352, 203], h4: [404, 199], h5: [430, 193], h6: [452, 177],
      q0: [373, 238], q1: [352, 238], q2: [326, 236], q3: [308, 232], q4: [396, 237], q5: [411, 247], q6: [414, 262], q7: [392, 275], q8: [362, 276], mk1: [404, 214], mk2: [446, 206], mk3: [450, 226], mk4: [434, 243],
      // the ferry's new ports (prompt 15): Hibari's pier, the lane and pier below Shimizu Spring, and the lane and pier past Miharashi's watchtower
      hp1: [160, 177], sh1: [275.5, 31.5], sh2: [282, 31.5], mh1: [464, 40], mh2: [470.5, 40],
      // the ferry's island piers (prompt 19): Sakura's at the channel's mouth, Lighthouse Isle's on the strait, Fuji-minami's below the White
      // Hills, and Old Town West's on the city's shore of the middle sea
      sk1: [245.4, 172.6], sk2: [252.6, 172.2], lt1: [266.6, 105.6], lt2: [274.6, 105.5], fm1: [330, 89.4], fm2: [330, 95.6], ow1: [291.6, 160.6], ow2: [284.6, 160.6],
      qk: [340, 237.6], qp: [373, 243], pa: [373, 248], pb: [373, 258], pc: [358, 258], pd: [388, 258], qf: [340, 243], pe: [340, 256], pg: [306, 238], pf: [282, 243],
      // the isles in the bay
      rbe: [136, 149], ru1: [152, 143], ru2: [176, 138], ru3: [196, 142], ru4: [205, 152], ru5: [188, 161], ru6: [160, 159], lk1: [186, 126], ci: [192, 111],
      // the Hanare Bridge, from the little island up to the Tea Hills
      hb0: [197.5, 110], hb1: [197.4, 104], hb2: [197.2, 83], hb3: [197.6, 76],
      lh1: [246, 114], lh2: [258, 106], lh3: [254, 93], lh4: [236, 92],
      bl0: [241, 193], bl1: [222, 193], bl2: [210, 182], bl3: [222, 172], bl4: [241, 176],
      dd: [222, 233], sb1: [197, 238], ee0: [232, 255], ff0: [262, 266], ff1: [272, 262],
      // the expressway: from the south road at Wara Hollow, along the coast, out over the bay south of Kojima, over the railway, and in beside
      // it to Minato's quay, where the old wooden pier was
      hw1: [152, 274.5], hw2: [170, 277.5], hw3: [188, 281], hw4: [210, 288], hw5: [232, 290], hw6: [252, 292], hw7: [268, 292.5], hw8: [276, 288],
      hw9: [278.5, 279], hw10: [284, 270], hw11: [291, 261], hw12: [298, 252], hw13: [304, 244],
    },
    // roundabouts: the road goes round them one way, and each gets a point named for its north, east, south and west
    rings: {
      R1: { x: 97, y: 214, r: 6 },
      C1: { x: 373, y: 161, r: 6.5, kind: 'street', fountain: true },
      C2: { x: 373, y: 204, r: 5.5, kind: 'street' },
      C0: { x: 372, y: 99, r: 4.6, kind: 'street' },
      L1: { x: 222, y: 110, r: 4.6 },
      R2: { x: 242, y: 215, r: 4.6 },
    },
    // bridge: how its bridges are built, where it crosses water. Every road bridge is concrete, with the road's own surface, unless it says
    // 'stone' (the red Akabashi Bridge) or 'wood' (the little ones out to Kojima). The old Hanare bridge is wood too: Ren builds it from a cedar
    ways: [
      // the great loop round the bay
      { kind: 'highway', nodes: ['wb', 'eb', 'e1', 'e2', 'e3', 'e4', 'e5', 'dbw', 'dbe'] },
      { kind: 'highway', nodes: ['dbe', 'dr1', 'dr2', 'dr3', 'dr4', 'dr5', 'dr6', 'dr7', 'dr8', 'dr9', 'dr10', 'dr11', 'dr12', 'dbe'] },
      { kind: 'highway', nodes: ['dr7', 'ia', 'ib', 'snc', 'sn0', 'sn1', 'csb', 'C0n'] },
      { kind: 'highway', nodes: ['C0w', 'a1', 'a2', 'a3', 'a4', 'cW'] },
      { kind: 'highway', nodes: ['wb', 'wr1', 'wr2', 'wr3', 'wr4', 'wr5', 'j1', 'R1n'] },
      { kind: 'highway', nodes: ['R1e', 'l1', 'l2', 'l3', 'l4', 'l5', 'js'] },
      { kind: 'highway', nodes: ['js', 'sb1', 'dd', 'R2w'], bridge: 'stone' },
      { kind: 'highway', nodes: ['R2e', 'tip', 'h1', 'h2', 'h3', 'h3c', 'C2w'] },
      { kind: 'highway', nodes: ['C2e', 'h4', 'h5', 'h6', 'cE'] },
      // the falls loop, up over the top of the waterfall
      { kind: 'highway', nodes: ['wb', 'fw1', 'fw2', 'fw3', 'fw4', 'fw5', 'fw6', 'fw7', 'fw8', 'ft1', 'ft2', 'fn1', 'fn2', 'fn3', 'fe1', 'dbw'] },
      { kind: 'lane', nodes: ['ft2', 'ca0', 'fe1'] },
      { kind: 'lane', nodes: ['fw3', 'mi1', 'mi2'] },
      // the plains and the farms
      { kind: 'highway', nodes: ['j1', 'm1', 'm2', 'm3', 'rbw', 'rbe'] },
      { kind: 'lane', nodes: ['wr3', 'p1', 'p2', 'p3', 'm2'] },
      { kind: 'highway', nodes: ['R1w', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 'js'] },
      { kind: 'highway', nodes: ['R1s', 't1', 't2', 's8'] },
      { kind: 'lane', nodes: ['s1', 'ba1', 'ba2', 'ba3'] },
      { kind: 'lane', nodes: ['l2', 'la1'] },
      { kind: 'lane', nodes: ['t1', 'or1', 'or2', 'or3', 's2'] },
      // the desert's lanes
      { kind: 'lane', nodes: ['dr3', 'dt1', 'ch0', 'dt2', 'dr10'] },
      { kind: 'lane', nodes: ['dr4', 'ca1', 'ca2', 'dr9'] },
      { kind: 'lane', nodes: ['dr7', 'oa1', 'dr8'] },
      { kind: 'lane', nodes: ['ch0', 'ch1'] },
      { kind: 'lane', nodes: ['dt1', 'tr1', 'tr2'] },
      { kind: 'lane', nodes: ['ca1', 'sp1', 'sp2', 'dr6'] },
      // the snow road
      { kind: 'highway', nodes: ['sn0', 'sw1', 'sw1b', 'sw2', 'sw3', 'sw4', 'sw5', 'sw6', 'sn2', 'sn3', 'sn4', 'sn5', 'sn6', 'sn7', 'sn8', 'sn9', 'sn10'] },
      { kind: 'highway', nodes: ['sn1', 'sn2'] },
      { kind: 'lane', nodes: ['sn5', 'icw'] },
      { kind: 'lane', nodes: ['sn4', 'fj1', 'fj2'] },
      { kind: 'lane', nodes: ['sw2', 'yk1', 'yk0', 'yk2', 'sw6'] },
      // the city
      { kind: 'street', nodes: ['hN', 'hNE', 'hE', 'hSE', 'hS', 'hSW', 'hW', 'hNW', 'hN'] },
      { kind: 'street', nodes: ['C0e', 'hNW'] },
      { kind: 'street', nodes: ['hSE', 'ee1', 'cE'] },
      { kind: 'street', nodes: ['C0s', 'in1', 'in2', 'in3', 'C1n'] },
      { kind: 'street', nodes: ['cW', 'b1', 'C1w'] },
      { kind: 'street', nodes: ['C1e', 'b1e', 'b2', 'b3', 'cE'] },
      { kind: 'street', nodes: ['a3', 'wq1', 'in2'] },
      { kind: 'street', nodes: ['a4', 'wq2', 'in3'] },
      { kind: 'street', nodes: ['wq1', 'wq2', 'b1'] },
      { kind: 'street', nodes: ['b1e', 'sl0'] },
      { kind: 'street', nodes: ['b3', 'sl1'] },
      { kind: 'street', nodes: ['C1s', 'ms1', 'C2n'] },
      { kind: 'street', nodes: ['b1', 'cs1', 'ms1', 'cs3', 'cs4', 'b3'] },
      { kind: 'street', nodes: ['b2', 'cs3', 'h4'] },
      // the harbour's quays, and the piers off them
      { kind: 'street', nodes: ['C2s', 'q0'] },
      { kind: 'street', nodes: ['q3', 'q2', 'qk', 'q1', 'q0', 'q4', 'q5', 'q6', 'q7', 'q8'] },
      { kind: 'street', nodes: ['h4', 'mk1', 'q4'] },
      { kind: 'street', nodes: ['h5', 'mk2', 'mk3', 'mk4', 'q5'] },
      { kind: 'street', nodes: ['h2', 'hq1', 'q3'] },
      { kind: 'street', nodes: ['h3c', 'q1'] },
      { kind: 'street', nodes: ['q0', 'qp'] },
      { kind: 'pier', nodes: ['qp', 'pa', 'pb'] },
      { kind: 'pier', nodes: ['pc', 'pb', 'pd'] },
      { kind: 'street', nodes: ['qk', 'qf'] },
      { kind: 'pier', nodes: ['qf', 'pe'] },
      { kind: 'street', nodes: ['q3', 'pg'] },
      // the old wooden pier, taken down for the expressway. gone: it's only kept so that the rocks round it are laid out as they always were
      { kind: 'pier', nodes: ['pg', 'pf'], gone: true },
      // the isles
      { kind: 'lane', nodes: ['rbe', 'ru1', 'ru2', 'ru3', 'ru4', 'ru5', 'ru6', 'rbe'] },
      { kind: 'lane', nodes: ['ru2', 'lk1', 'ci', 'hb0', 'L1w'] },
      // the old bridge: only its two ends stand, until `until` is done. closed: the stretch you can't ride. stub: how far out each end still reaches, in units
      { kind: 'lane', nodes: ['hb0', 'hb1', 'hb2', 'hb3', 'dr10'], closed: ['hb1', 'hb2'], until: 's3', stub: 3 },
      { kind: 'lane', nodes: ['L1e', 'lh1', 'lh2', 'lh3', 'lh4', 'L1n'] },
      { kind: 'lane', nodes: ['R2n', 'bl0'] },
      { kind: 'lane', nodes: ['bl0', 'bl1', 'bl2', 'bl3', 'bl4', 'bl0'] },
      // out to the Kojima islands, over little wooden bridges
      { kind: 'lane', nodes: ['dd', 'ee0', 'ff0', 'ff1'], bridge: 'wood' },
      /* The expressway, two lanes each way, from Wara Hollow to Minato. lanes: how many each way. high: how high its bridge stands over the water,
         in units, so the trains and the boats go under it. It comes last of all the ways, so nothing laid out along the others moves */
      { kind: 'expressway', lanes: 2, high: 4.6, nodes: ['s7', 'hw1', 'hw2', 'hw3', 'hw4', 'hw5', 'hw6', 'hw7', 'hw8', 'hw9', 'hw10', 'hw11', 'hw12', 'hw13', 'pg'] },
      // the ferry's piers (prompt 15): at the end of the lane north of Hibari, below Shimizu Spring, and past Miharashi's watchtower. Last of
      // all, so that nothing laid out along the other ways moves
      { kind: 'pier', nodes: ['la1', 'hp1'] },
      { kind: 'lane', nodes: ['dr6', 'sh1'] },
      { kind: 'pier', nodes: ['sh1', 'sh2'] },
      { kind: 'lane', nodes: ['sn10', 'mh1'] },
      { kind: 'pier', nodes: ['mh1', 'mh2'] },
      // and the island piers (prompt 19), last too
      { kind: 'lane', nodes: ['bl4', 'sk1'] },
      { kind: 'pier', nodes: ['sk1', 'sk2'] },
      { kind: 'lane', nodes: ['lh2', 'lt1'] },
      { kind: 'pier', nodes: ['lt1', 'lt2'] },
      { kind: 'lane', nodes: ['snc', 'fm1'] },
      { kind: 'pier', nodes: ['fm1', 'fm2'] },
      { kind: 'lane', nodes: ['cW', 'ow1'] },
      { kind: 'pier', nodes: ['ow1', 'ow2'] },
      // a street from the harbour road up to the end of Old Town's west arc (prompt 19: they were 31 units apart and 177 by road). Last, so
      // only the buildings along it move
      { kind: 'street', nodes: ['h2', 'cW'] },
    ],
    // traffic goes round these for ever, by the shortest way between the named places. lane: how far left of the middle of the road it
    // keeps. back: true also sends some the other way; shuttle: there and back along the same road
    routes: [
      { via: ['R1n', 'wb', 'dbw', 'dr7', 'sn1', 'cW', 'C1w', 'C2w', 'tip', 'dd', 'js', 'R1e'], lane: 12, speed: 92, kinds: ['car', 'van', 'car', 'truck', 'car', 'bus', 'car', 'van', 'car', 'truck', 'car', 'car'], back: true },
      { via: ['R1w', 's3', 's6', 's8', 't1', 'R1s'], lane: 12, speed: 66, kinds: ['tractor', 'car', 'van', 'tractor'] },
      { via: ['R1n', 'wr3', 'p2', 'm2', 'j1'], lane: 10, speed: 62, kinds: ['tractor', 'car', 'van'] },
      { via: ['wb', 'fw3', 'fw6', 'ft1', 'fn2', 'dbw', 'e3', 'eb'], lane: 12, speed: 70, kinds: ['car', 'van', 'car', 'car'], back: true },
      { via: ['dbe', 'dr3', 'dr5', 'dr7', 'dr9', 'dr11'], lane: 12, speed: 70, kinds: ['truck', 'car', 'car', 'van'], back: true },
      { via: ['sn0', 'sw3', 'sw6', 'sn4', 'sn7', 'sn10'], lane: 12, speed: 56, kinds: ['van', 'car', 'truck'], shuttle: true },
      { via: ['hN', 'hE', 'hS', 'hW'], lane: 10, speed: 54, kinds: ['car', 'scooter', 'van', 'car'], back: true },
      { via: ['C1e', 'b3', 'cs4', 'cs3', 'ms1', 'C1s'], lane: 10, speed: 56, kinds: ['bus', 'car', 'scooter', 'car', 'van', 'scooter'] },
      { via: ['C1w', 'b1', 'wq1', 'in2', 'in3', 'C1n'], lane: 10, speed: 54, kinds: ['car', 'scooter', 'van', 'car'] },
      { via: ['cW', 'a3', 'a1', 'C0s', 'in2', 'wq1', 'wq2', 'b1'], lane: 10, speed: 58, kinds: ['bus', 'scooter', 'car', 'van', 'scooter'], back: true },
      { via: ['b2', 'h4', 'h5', 'h6', 'cE', 'b3'], lane: 10, speed: 60, kinds: ['car', 'scooter', 'van', 'car'] },
      { via: ['C1w', 'b1', 'cs1', 'ms1', 'C1s'], lane: 10, speed: 50, kinds: ['scooter', 'car', 'scooter'] },
      { via: ['C2s', 'q5', 'q8'], lane: 10, speed: 46, kinds: ['truck', 'forklift', 'van'], shuttle: true },
      { via: ['C2s', 'q1', 'q3'], lane: 10, speed: 44, kinds: ['truck', 'forklift', 'car'], shuttle: true },
      { via: ['q1', 'q4'], lane: 10, speed: 34, kinds: ['forklift', 'forklift'], shuttle: true },
      // the expressway: one lot in the inside lane each way, and slower ones in the outside lane. after: nobody's on it till it opens
      { via: ['s8', 'pg', 'hq1'], lane: 12, speed: 112, kinds: ['car', 'bus', 'car', 'truck', 'car'], back: true, after: 's5' },
      { via: ['s8', 'pg', 'hq1'], lane: 33, speed: 84, kinds: ['truck', 'van', 'car'], back: true, after: 's5' },
      { via: ['h2', 'hq1', 'q3', 'q1', 'h3c'], lane: 10, speed: 50, kinds: ['truck', 'van', 'scooter'] },
      { via: ['h5', 'mk3', 'q5', 'q4', 'mk1', 'h4'], lane: 10, speed: 46, kinds: ['van', 'scooter', 'car'] },
      { via: ['C2e', 'h5', 'b3', 'b2', 'h4', 'mk1', 'q4', 'q0', 'C2s'], lane: 10, speed: 52, kinds: ['van', 'car', 'bus', 'scooter'] },
      { via: ['rbw', 'ru3', 'lk1', 'L1w', 'lh2', 'L1n'], lane: 8, speed: 48, kinds: ['van', 'car'], shuttle: true },
      { via: ['tip', 'R2n', 'bl2'], lane: 8, speed: 44, kinds: ['car'], shuttle: true },
    ],
    // the things that belong to one place: [what, x, y, options]. (x, y) is the middle of its south side
    pieces: [
      // the first region: the post office, the bakery, and the houses people's post goes to
      ['scarecrow', 66, 155], ['postOffice', 108, 204.6], ['shedSite', 100.8, 204.4], ['bakery', 141, 197, { after: 'a1' }], ['cottage', 130, 202, { w: 3.2, d: 2.4, h: .8, rise: .7, roof: 'roofRed', roofB: 'roofRedB', ridge: 'x' }], ['well', 134.8, 200], ['cottage', 38, 203, { w: 2.8, d: 2.2, h: .8, rise: .9, roof: 'roofYellow', ridge: 'x' }], ['cottage', 122, 270.6, { w: 4, d: 3, h: .9, rise: 1, roof: 'roofYellow', ridge: 'x' }], ['hay', 109, 273.2], ['hay', 112.4, 272.8], ['logs', 113, 31],
      // the falls valley
      ['watermill', 56, 90], ['cottage', 108, 29, { w: 4.4, d: 3.2, h: .95, rise: 1, roof: 'roofGreen', wall: 'log', ridge: 'x' }], ['dock', 40, 31], ['hay', 58, 66], ['hay', 62, 67], ['cottage', 106, 86, { w: 2.8, d: 2.2, roof: 'roofOrange', ridge: 'y' }], ['cottage', 91.5, 90, { w: 2.6, d: 2, roof: 'roofRed' }],
      // the plains
      ['hay', 44, 142], ['hay', 46.8, 145.2], ['hay', 42, 146], ['hay', 66, 164], ['hay', 70, 166], ['hay', 76, 152], ['hay', 82, 156],
      // the farms
      ['barn', 46, 204], ['cottage', 132, 200, { w: 3.8, d: 2.8, h: .9, rise: .9, roof: 'roofYellow', ridge: 'x' }], ['cottage', 142, 232, { w: 3.8, d: 3, h: .9, rise: 1, roof: 'roofYellow', ridge: 'y' }], ['hay', 59.6, 246], ['hay', 63.2, 247], ['hay', 74, 244], ['hay', 92, 262], ['hay', 44, 261.6], ['hay', 40, 258], ['silo', 52.5, 203], ['silo', 100, 252],
      // the desert
      ['tradingPost', 206, 42], ['shelter', 222, 53], ['shelter', 188, 58], ['stall', 202, 60, { paint: 'awningRed' }], ['stall', 212, 60, { paint: 'awningGold' }], ['well', 240, 34],
      // the snowy land
      ['lodge', 326, 40], ['snowman', 342, 56], ['snowman', 356, 66], ['snowman', 376, 56], ['watchtower', 447, 34], ['logs', 334, 41], ['logs', 318, 40], ['cottage', 340, 80, { w: 2.8, d: 2.2, roof: 'snow', roofB: 'snowShade', wall: 'log', ridge: 'y' }], ['cottage', 396, 62, { w: 3, d: 2.2, roof: 'snow', roofB: 'snowShade', wall: 'log', ridge: 'x' }],
      // Mount Fuji: the shrine at its foot
      ['chapel', 392.5, 40.5], ['column', 389.6, 41], ['column', 395.6, 41],
      // the White Hills: Sumi's cart in Matsumi
      ['potatoCart', 403.6, 37.4],
      // the isles
      ['toriiSea', 206, 229], ['lighthouse', 245, 88], ['cottage', 234, 104, { w: 3.2, d: 2.4, roof: 'roofRed', wall: 'plaster', ridge: 'x' }], ['cottage', 264, 262, { w: 2.6, d: 2.1, roof: 'roofBrown', wall: 'plasterCool', ridge: 'y' }], ['crates', 272, 268], ['shelter', 234, 252],
      // the Tea Hills: the shed at the top of the rows, the way into the village, and the spring
      ['teaShed', 177.6, 42.4], ['column', 199.6, 48], ['column', 212.4, 48], ['shishiOdoshi', 236.6, 40.2], ['column', 236, 42.4], ['column', 260, 42.6], ['iceCart', 246.6, 46.4],
      // Inari Hill: the hall at the top, foxes at the foot of the steps and the head of them, stone lanterns up the yard, the sacred cedar and somewhere to buy a fortune
      ['inariHall', 176, 147], ['fox', 171.8, 158.6, { face: 1 }], ['fox', 180.2, 158.6, { face: -1 }], ['fox', 172.2, 155, { face: 1 }], ['fox', 179.8, 155, { face: -1 }],
      ['column', 171.6, 150.6], ['column', 180.4, 150.6], ['column', 171.2, 153.4], ['column', 180.8, 153.4], ['column', 168.8, 158.3], ['column', 183.4, 159.6], ['column', 165, 157.7], ['column', 187.2, 158.8],
      ['ropeTree', 163.6, 150], ['fortuneStall', 186.4, 150.6], ['emaRack', 167.8, 153.4],
      // Hanarejima, and the old bridge's two ends
      ['pavilion', 187.8, 108.6],
      // the isles
      ['bottleRow', 256.6, 270.4],
      // Old Town: Lantern Row, Goro's cart and the fish market
      ['inkShop', 345, 158.4], ['lanternShop', 354, 158.4], ['noodleStall', 379, 174.2], ['fishStall', 406.4, 221.6],
      // the city
      ['palace', 416, 103], ['fountain', 416, 120], ['hedge', 404, 122, { w: 10, d: 7 }], ['hedge', 428, 122, { w: 10, d: 7 }], ['hedge', 404, 131, { w: 9, d: 6 }], ['hedge', 428, 131, { w: 9, d: 6 }], ['hedge', 390, 118, { w: 9, d: 8 }], ['hedge', 442, 118, { w: 9, d: 8 }], ['hedge', 397, 108, { w: 12, d: 9 }], ['hedge', 435, 108, { w: 12, d: 9 }],
      ['gate', 416, 141, { wide: 7, low: 2.2, top: 4 }], ['clockTower', 388, 155],
      ['stall', 361, 168, { paint: 'awningRed' }], ['stall', 365, 171, { paint: 'awningBlue' }], ['stall', 385, 168, { paint: 'awningGold' }], ['stall', 381, 171, { paint: 'awningGreen' }], ['cafe', 356, 171, { paint: 'awningRed' }], ['cafe', 390, 171, { paint: 'awningBlue' }], ['cafe', 386, 153, { paint: 'awningGold' }], ['cafe', 356, 153, { paint: 'awningGreen' }],
      ['stall', 412, 154, { paint: 'awningBlue' }], ['stall', 421, 154, { paint: 'awningRed' }], ['planter', 411, 149], ['planter', 421, 149], ['planter', 411, 158], ['planter', 421, 158],
      // the harbour
      ['crane', 301, 236], ['lightTower', 318, 232.4], ['warehouse', 340, 233, { w: 13, d: 6.5 }], ['crates', 348.4, 233], ['crates', 331, 233], ['barrels', 327, 233], ['crates', 362, 243.6], ['containers', 354, 243.8, { paint: 'carRed' }], ['barrels', 346, 243.8], ['nets', 327, 241], ['nets', 331.5, 241], ['crates', 335, 244], ['barrels', 382, 242.4], ['containers', 390, 243, { paint: 'carTeal' }], ['nets', 366, 243.5], ['crates', 396, 242.4], ['barrels', 312, 238], ['crates', 316, 240.4], ['planter', 362, 234], ['planter', 384, 234], ['bench', 368, 234], ['bench', 378, 234],
      // the market
      ['marketHall', 424, 241], ['kiosk', 412, 210], ['stall', 409, 215.5, { paint: 'awningRed' }], ['stall', 414.6, 217.4, { paint: 'awningBlue' }], ['stall', 410, 221, { paint: 'awningGold' }], ['stall', 417, 222.4, { paint: 'awningGreen' }], ['stall', 408.6, 226.4, { paint: 'awningBlue' }], ['stall', 414, 227.6, { paint: 'awningRed' }], ['stall', 410.4, 232, { paint: 'awningGreen' }], ['stall', 416.6, 232.8, { paint: 'awningGold' }], ['crates', 419.4, 217], ['barrels', 412.6, 224], ['well', 413, 212.6], ['cafe', 408, 207, { paint: 'awningRed' }], ['cafe', 416, 205, { paint: 'awningBlue' }], ['cafe', 408, 237, { paint: 'awningGold' }], ['cafe', 414, 238, { paint: 'awningGreen' }], ['crates', 438, 245], ['barrels', 413, 244], ['planter', 407.6, 212], ['planter', 404.5, 232], ['crates', 421, 228],
      // the mole
      ['containers', 382, 272, { paint: 'truckGreen' }], ['crates', 372, 272], ['barrels', 364, 272], ['containers', 386, 284, { paint: 'carBlue' }], ['containers', 374, 285, { paint: 'carGold' }], ['crates', 402, 282], ['crates', 360, 284], ['barrels', 394, 283], ['nets', 351, 282], ['beacon', 349, 277], ['containers', 420, 268, { paint: 'carRed' }], ['crates', 406, 256], ['crates', 408, 279],
    ],
    // trees planted just so: [kind, x, y]
    planted: [['blackPine', 403, 91], ['blackPine', 429, 91], ['blackPine', 397, 93], ['blackPine', 435, 93], ['blackPine', 390, 96], ['blackPine', 442, 96], ['blossom', 385, 106], ['blossom', 447, 106], ['blossom', 384, 112], ['blossom', 448, 112], ['blossom', 398, 112], ['blossom', 434, 112], ['blossom', 410, 110], ['blossom', 422, 110], ['blossom', 410, 116], ['blossom', 422, 116], ['blossom', 410, 128], ['blossom', 422, 128], ['blossom', 410, 133], ['blossom', 422, 133]],
    // one torii on each island you can ride to, across a road. Ride between the posts, and it's yours. id: its name in content.js. x, y: about where on the road.
    // The great gate in the sea is in `pieces`, and is only to look at
    /* The railway: the loop line, round the whole map, in the light green of Tokyo's Yamanote loop (prompt 18; it was red). From Chaya, in the Tea Hills, round the farmlands to Akabashi, over the sea to
       the city and up through it, over to the White Hills and Fuji, across the Tobishima strait, and back to Chaya. points: the middle of the
       line, in units, in order. It isn't bent to meet roads: it crosses each at whatever angle it meets it, so the points keep that near square. loop: whether it joins up. stations: each with a passing loop
       round an island platform. way: which end of the platform the way out leaves from, along the line (1 or -1), and which side, if not the
       nearest road. up: how far a station stands above the land, on a low bank. shut: stretches between two stations that open later, with the job that opens them, so that a train never gets you round a
       road block. viaducts: stretches up on piers, from the point of the line nearest `from` to the one nearest `to`. Roads pass under them
       instead of being crossed. See design/railway-network.md */
    rails: [{
      id: 'loop', colour: [128, 194, 65], loop: true,
      points: [[221.5, 69.8], [210.5, 73.8], [197.5, 75], [186, 74], [176, 70.5], [166, 66], [157, 62.5], [143, 61.5], [129, 61], [119, 62], [111, 62.8], [103.5, 64.2], [99.2, 68], [97.9, 75], [97.8, 84], [98.6, 93], [100.6, 101.2], [104.5, 107], [109.4, 117], [111.6, 130], [112.6, 141.5], [111.5, 147.9], [110.4, 153], [111.6, 165], [113.2, 176], [116.6, 187], [121.2, 199], [123.6, 208.4], [125, 222], [125.4, 230.5], [121.5, 234.5], [111, 232.5], [99.5, 228.5], [89, 232.5], [79, 238], [70, 241], [58, 243.5], [47, 246.5], [39, 252], [37, 259], [42, 264], [52, 266.5], [68, 267], [84, 266], [98, 263.5], [110, 261], [122, 259.8], [132, 260.5], [142, 263.5], [152, 267], [162, 268.5], [172, 267.4],
        // over the sea, south of both Kojima islands, to the city's south shore, and up through the city on the ground
        [181, 265.5], [189, 268], [198, 270.5], [208, 271.5], [218, 272], [230, 274.5], [243, 279], [258, 283], [273, 283], [286, 278], [297, 270], [306, 261], [313, 253], [318, 246], [321, 238],
        [322, 230], [322, 222], [322.5, 212], [323.5, 204], [324, 196], [324.5, 186], [324, 177], [324, 168], [324, 160], [324, 152], [324.5, 144], [326.5, 136], [331, 127.5], [338, 122], [345, 116.5], [348.5, 112.5],
        // over the arc road on the level, then up onto a viaduct: across the channel, and over the road between two junctions below Yukimura
        [348.6, 104.4], [347.2, 97.5], [345.4, 90], [343.4, 82.5], [341.6, 75.5], [340.2, 68.5], [338.4, 63.6], [335.4, 59.6], [331.4, 57.2],
        // Fuji, inside Yukimura's loop of road below the mountain. Then over the road on the level, and onto a long viaduct across the Tobishima
        // strait, high over the causeway and its islets
        [326.6, 56], [321.4, 55.6], [316.4, 56], [311, 57.6], [304.5, 61], [298, 64.6], [290, 66.8], [280, 67.6], [270, 67.4], [261, 66.2], [253.5, 64.4],
        // Tobishima, on the Tea Hills' cliff top across the strait, and round to Chaya, where the loop joins up
        [246, 63.9], [236.5, 66.3], [229, 68.6]],
      stations: [{ id: 'chaya', at: [210.5, 73.8] }, { id: 'takimi', at: [98, 84] }, { id: 'inari', at: [111.4, 162] }, { id: 'hibari', at: [125, 222] }, { id: 'akagura', at: [70, 241] }, { id: 'akabashi', at: [172, 267.4], way: { end: 1, side: -1 } },
        { id: 'minato', at: [322, 222] }, { id: 'oldtown', at: [324, 177] }, { id: 'castle', at: [338, 122] }, { id: 'fuji', at: [326.6, 56], up: .7 }, { id: 'tobishima', at: [236.5, 66.3] }],
      shut: [{ from: 'chaya', to: 'takimi', until: 'c2' }, { from: 'akabashi', to: 'minato', until: 's5' }, { from: 'castle', to: 'fuji', until: 'y1' }, { from: 'fuji', to: 'tobishima', until: 'y11' }],
      // crossings the trains keep off while you're on a ride (prompt 19): the post office road on the first job, and the lane past the Hanare
      // bridge on the way home with Hinata. at: the crossing, in units. while: the job you're carrying
      holds: [{ at: [123.5, 208], while: 'a1' }, { at: [197.5, 75], while: 'z1' }],
      // ships: where the ferry passes under, [x, y, the rails' height there] (prompt 17). The third is the sea bridge's hump east of where the
      // expressway crosses over the line, so the ferry can sail in from Minato to Kojima Bay and the Sakura channel (prompt 19)
      viaducts: [{ from: [348.5, 102.8], to: [332.7, 58] }, { from: [309.3, 58.5], to: [249.5, 64], ships: [[280, 67.6, 4.8]] }, { from: [286, 278], to: [318, 246], ships: [[302, 265.5, 4]] }],
    },
    /* The yellow Isles Line. It leaves the loop line just north of Inari-mae, crosses the strait, runs along the north side of Inari Hill, crosses to
       Sakura Isle and through it, crosses back to the farmland's east coast and runs down it to join the loop line again just east of Akabashi.
       start, end: the line it joins at each end, near the point `at`, and the job that opens the stretch from there to the nearest station.
       Its stations are halts: one track and a platform beside it, on whichever side has the nearest road, since it only has one train of its
       own. trains: how many run on it. See design/railway-network.md */
    {
      id: 'yellow', colour: [236, 186, 36], trains: 1,
      start: { line: 'loop', at: [112.6, 141.6], until: 'b5' }, end: { line: 'loop', at: [188.5, 267.8], until: 'j1' },
      points: [[113.3, 136.5], [117, 132.6], [124, 131.4], [132, 131.6], [142, 132.2], [152, 132.4], [162, 132.4], [172, 132.6], [182, 133.4], [191, 136], [198, 140.5], [206, 146.5], [216, 153], [226, 159.5], [234, 165.5], [238, 171],
        [236, 176.5], [229, 179], [221, 180], [213, 181], [206, 185], [201, 192], [197.5, 200], [195.6, 210], [195.2, 220], [195, 230], [194.6, 240], [193.2, 246], [190.5, 251.5], [187, 256], [184.8, 260.4], [185.2, 264.4]],
      stations: [{ id: 'inarihill', at: [162, 132.4], halt: true }, { id: 'sakura', at: [224, 179.6], halt: true }],
      shut: [{ from: 'inarihill', to: 'sakura', until: 'j1' }],
      // its bridge from Inari Hill to Sakura stands high over the channel, so the ferry sails under it into Hibari's bay (prompt 17)
      // it comes down before the ring lane on Sakura, which it still crosses on the level
      viaducts: [{ from: [201, 143], to: [238.1, 171.3], ships: [[222, 156.9, 4.8]] }],
    },
    // the branch to Lighthouse Isle, from the yellow line by the lane to Hanarejima, past Hanarejima and along the island
    {
      id: 'lighthouse', colour: [236, 186, 36], trains: 1,
      start: { line: 'yellow', at: [186.1, 134.3], until: 'l2' },
      points: [[190.2, 134.2], [194.5, 131.2], [199, 126.8], [204.5, 122.4], [211, 119.6], [218, 118.6], [226, 118.8], [234, 119.2], [242, 119.4], [249, 119.6]],
      stations: [{ id: 'lighthouse', at: [236, 119.2], halt: true }],
    },
    /* The Kagami Line, asked for on 9 November 2026 (prompt 15), and red since prompt 18 (it was green). It leaves the loop line just west of
       Akagura, where the loop turns south, and runs north up the west side of the farmlands: east of Akagura Farm's barn and silo, over the road and the lanes, past the pond and
       the plains to Mizuno, and up to the foot of the slope below Kagami Lake, where it ends. Halts, and one train of its own. Nothing blocks the
       west, so it's open from the start. See design/map-trains-ferry.md */
    {
      id: 'kagami', colour: [208, 58, 50], trains: 1,
      end: { line: 'loop', at: [38.6, 253.5] },
      points: [[41.3, 52], [41, 60], [41, 66], [40.7, 78], [40.6, 85], [41.2, 90], [43.6, 95.5], [47.3, 103.7], [49.6, 109], [51.4, 113], [50.8, 120], [49.4, 130], [49, 140], [50.4, 148], [51.6, 154.5], [52, 161], [52.2, 168], [52.6, 176], [54.8, 181], [56, 186], [56, 191], [56, 199], [56, 207], [55.5, 214], [54.3, 221], [50, 231], [44.5, 241], [40.3, 248.5]],
      // Akagura Farm's way out goes north to the road from the far end of its platform, so it keeps clear of the field beside it, which stays
      stations: [{ id: 'kagami', at: [41, 60], halt: true }, { id: 'mizuno', at: [47.3, 103.7], halt: true }, { id: 'inaho', at: [52, 161], halt: true }, { id: 'akaguraFarm', at: [56, 191], halt: true, way: { end: -1, side: -1 } }],
    }],
    gates: [
      { id: 'west', x: 118.5, y: 209.3 }, { id: 'inari', x: 165, y: 141 }, { id: 'tea', x: 196.8, y: 51 }, { id: 'fuji', x: 385.6, y: 43 }, { id: 'lantern', x: 366, y: 150 },
      { id: 'light', x: 252, y: 110 }, { id: 'sakura', x: 232, y: 193 }, { id: 'ring', x: 241.8, y: 207 }, { id: 'hanare', x: 192, y: 111 },
      { id: 'tobiN', x: 294, y: 58 }, { id: 'tobiS', x: 304, y: 78 }, { id: 'red', x: 219, y: 234 }, { id: 'kojiW', x: 232, y: 255 }, { id: 'kojiE', x: 268, y: 263.2 },
    ],
    windmills: [],
    // fenced fields: [x, y, width, depth, crop, rows run north-south]
    fields: [[60, 151, 12, 8, 'wheat', true], [60, 190, 13, 7, 'wheat', true], [27, 208, 9, 7, 'wheat', false], [78, 226, 10, 6, 'soil', true], [156, 216, 11, 8, 'greens', true], [160, 232, 9, 6, 'wheat', false], [110, 190, 10, 7, 'greens', false], [150, 240, 8, 5, 'soil', true], [106, 252, 11, 6, 'wheat', true], [130, 254, 9, 7, 'greens', false]],
    // land where more fields get scattered
    farmland: [{ x0: 30, y0: 186, x1: 90, y1: 204, count: 3 }, { x0: 30, y0: 228, x1: 100, y1: 272, count: 4 }, { x0: 106, y0: 214, x1: 180, y1: 246, count: 3 }, { x0: 48, y0: 140, x1: 96, y1: 180, count: 5 },
      { x0: 164, y0: 14, x1: 262, y1: 76, count: 16, crops: ['tea'] }],
    // sheep pens, with a gate in the south side so you can ride in: [x, y, width, depth]
    // the one on the plains stood where the Kagami Line goes (prompt 15), so it moved east of the line, between the rice and the road
    pens: [[58, 226, 19, 11], [56.5, 160.5, 13, 9], [156, 254, 14, 9]],
    flocks: [[33, 205], [67, 231], [63, 165], [163, 258], [78, 150], [62, 172], [108, 166], [122, 186], [30, 174], [78, 268]],
    // boats that sail round the bay for ever, and ones tied up in the harbour. A sailing loop keeps 6 units at least from every ferry berth,
    // so a boat never goes through the ferry while it waits (0.255v: one went through it at Fuji-minami, and others brushed it at the
    // Lighthouse and Old Town West piers)
    sails: [
      { line: [[285, 93], [288, 105], [286.5, 118], [284, 140], [272, 150], [240, 148], [226, 138], [262, 136], [281, 124]], speed: 18 },
      { line: [[256, 150], [273, 157], [287, 142], [266, 133], [228, 136], [222, 150]], speed: 14 },
      { line: [[262, 244], [276, 244], [278, 252], [268, 256], [258, 250]], speed: 15 },
      { line: [[200, 250], [214, 254], [218, 262], [208, 265], [198, 259]], speed: 12 },
      { line: [[304, 104], [318, 103], [324, 105.5], [308, 108]], speed: 10 },
    ],
    moored: [
      { kind: 'fishing', x: 346.6, y: 252, yaw: 1.57 }, { kind: 'fishing', x: 343.4, y: 251, yaw: 1.57 }, { kind: 'sail', x: 362, y: 256.2, yaw: 0 }, { kind: 'sail', x: 384, y: 256.2, yaw: 3.14 }, { kind: 'sail', x: 366, y: 260.2, yaw: .05 }, { kind: 'sail', x: 381, y: 260.2, yaw: 3.1 }, { kind: 'sail', x: 376.4, y: 250, yaw: 1.57 }, { kind: 'sail', x: 369.6, y: 251, yaw: -1.57 }, { kind: 'sail', x: 358, y: 263.4, yaw: .08 },
      { kind: 'row', x: 349, y: 249, yaw: 1.2 }, { kind: 'row', x: 393, y: 248, yaw: .4 }, { kind: 'row', x: 330, y: 244.6, yaw: 2 }, { kind: 'row', x: 397, y: 254, yaw: 1.4 }, { kind: 'row', x: 290, y: 237, yaw: .3 },
      { kind: 'row', x: 44, y: 27.5, yaw: .6, z: 5.4 },
    ],
    // flower beds and big blossom trees: [x, y, how big]
    beds: [[404, 118.5, 3.4], [428, 118.5, 3.4], [404, 128.5, 3.3], [428, 128.5, 3.3], [390, 114, 3.4], [442, 114, 3.4], [373, 161, 5.2], [416, 124, 2], [397, 103.5, 4], [435, 103.5, 4], [230, 182, 6], [97, 214, 3.4], [222, 110, 2.6], [242, 215, 2.6], [373, 204, 3], [372, 99, 2.6], [18, 56, 4], [24, 26, 4], [18, 100, 4], [68, 76, 3]],
    blossoms: [[230, 182, 1.9], [218, 178, 1.3], [238, 172, 1.3], [218.4, 188.4, 1.2], [239.8, 188, 1.25], [24, 28, 1.45], [20, 60, 1.35], [16, 100, 1.3], [64, 52, 1.1], [100, 44, 1.1], [114, 180, 1.2], [102, 168, 1], [18, 136, 1.2], [176, 196, 1.2], [146, 180, 1.1], [172, 262, 1.3], [404, 118.5, 1.25], [428, 118.5, 1.25], [390, 114, 1.05], [442, 114, 1.05], [397, 103.5, 1.15], [435, 103.5, 1.15], [236, 250, 1.1]],
    // the names that come up as you ride in, and where they sit on the map. The smallest one you're inside wins
    places: [
      { id: 'postoffice', x: 106, y: 207, r: 8 }, { id: 'pond', x: 33, y: 201, r: 9 }, { id: 'mill', x: 55, y: 90, r: 7 }, { id: 'cabin', x: 108, y: 30, r: 7 },
      { id: 'falls', x: 84, y: 56, r: 24 }, { id: 'lake', x: 48, y: 24, r: 24 }, { id: 'millford', x: 40, y: 92, r: 16 }, { id: 'plains', x: 62, y: 150, r: 50 }, { id: 'westfarm', x: 28, y: 150, r: 11 },
      { id: 'barnfarm', x: 50, y: 214, r: 34 }, { id: 'larkfield', x: 136, y: 196, r: 20 }, { id: 'hayhollow', x: 118, y: 268, r: 16 }, { id: 'stonebridge', x: 206, y: 238, r: 14 },
      { id: 'desert', x: 216, y: 26, r: 62 }, { id: 'drycreek', x: 205, y: 46, r: 16 }, { id: 'oasis', x: 250, y: 38, r: 12 },
      { id: 'steps', x: 296, y: 66, r: 16 }, { id: 'frostholm', x: 325, y: 45, r: 18 }, { id: 'snowland', x: 380, y: 40, r: 56 }, { id: 'fuji', x: 372, y: 30, r: 21 }, { id: 'pinewatch', x: 405, y: 39, r: 10 }, { id: 'frozenlake', x: 410, y: 54, r: 11 }, { id: 'watchpoint', x: 442, y: 30, r: 12 },
      { id: 'festival', x: 373, y: 204, r: 9 }, { id: 'row', x: 350, y: 161, r: 12 },
      { id: 'rows', x: 177, y: 46, r: 13 }, { id: 'shrine', x: 176, y: 150, r: 13 }, { id: 'hanare', x: 193, y: 110, r: 9 },
      { id: 'ruins', x: 172, y: 145, r: 36 }, { id: 'lighthouse', x: 238, y: 104, r: 30 }, { id: 'blossom', x: 228, y: 182, r: 22 }, { id: 'skerries', x: 250, y: 260, r: 26 },
      { id: 'palace', x: 416, y: 112, r: 42 }, { id: 'oldtown', x: 366, y: 150, r: 60 }, { id: 'square', x: 373, y: 161, r: 11 }, { id: 'market', x: 424, y: 222, r: 26 }, { id: 'harbor', x: 345, y: 240, r: 50 },
    ],
    /* ---------- the first region ---------- */
    // where each person stands. x, y: their spot. face: which way they look when nobody's about, as an angle. thing: there's nobody to draw.
    // top: how high their marker floats. sit: where they end up on a bench, once that job is done
    people: {
      genzo: { x: 106.2, y: 206, face: 1.57, sit: { after: 'z1', x: 105.2, y: 207.2, face: 1.57 } },
      hiro: { x: 142.6, y: 198, face: 1.57 },
      haru: { x: 132.6, y: 201.4, face: 1.57, sit: { after: 'b5', x: 137.4, y: 195, face: 1.57 } },
      kenta: { x: 136.2, y: 200, face: 1.57 },
      aya: { x: 34.6, y: 203.6, face: 3.14 },
      mio: { x: 54.2, y: 91.4, face: 1.57 },
      ren: { x: 106.4, y: 30.4, face: 1.57 },
      tetsu: { x: 122.8, y: 272.2, face: 1.57, sit: { after: 'b5', x: 135.8, y: 195, face: 1.57 } },
      scarecrow: { x: 66, y: 155, thing: true, top: 2 },
      // the Tea Hills
      chiyo: { x: 206, y: 43.6, face: 1.57, sit: { after: 's4', x: 186.5, y: 110.8, face: 0 } },
      fumi: { x: 180.4, y: 41.6, face: 1.57 },
      nao: { x: 248.4, y: 47.2, face: 1.57 },
      // Inari Hill
      kichi: { x: 176, y: 149.6, face: 1.57, sit: { after: 's3', x: 189.1, y: 110.8, face: 3.14 } },
      sana: { x: 185, y: 152.4, face: 1.57 },
      fox: { x: 171.8, y: 158.6, thing: true, top: 1.9 },
      crew: { x: 196.4, y: 104.8, face: 0 },
      // the White Hills
      yuki: { x: 378, y: 93.8, face: 1.57 },
      okami: { x: 326.6, y: 41.8, face: 1.57 },
      sumi: { x: 405.6, y: 38.4, face: 1.57 },
      tomo: { x: 409.4, y: 54.2, face: 1.57, sit: { after: 'y5', x: 402.4, y: 39.9, face: 1.57 } },
      kaze: { x: 446.2, y: 35.6, face: 1.57 },
      // prompt 19: Uki on Kagami Lake's jetty, Granny Ine at Westfarm, Kama outside the bathhouse at the city's east end, Ume at the end of
      // the south quay
      uki: { x: 40, y: 31.2, face: -1.57 }, ine: { x: 29.6, y: 152.2, face: 1.57 }, kama: { x: 455, y: 182, face: 3.14 }, ume: { x: 362, y: 278.4, face: 1.57 },
      mitsu: { x: 295, y: 55.4, face: 3.14 },
      rockcrew: { x: 273.4, y: 46.8, face: 1.2 },
      hinata: { x: 392.5, y: 43, face: 1.57, sit: { after: 'z1', x: 106.8, y: 207.2, face: 1.57 } },
      // the isles
      sato: { x: 243.6, y: 208.4, face: -2.4, sit: { after: 'j1', x: 227.6, y: 186.8, face: .4 } },
      momo: { x: 232.6, y: 188.4, face: 1.57 },
      shio: { x: 222.8, y: 240.6, face: 1.2 },
      ebi: { x: 266.6, y: 263.6, face: 1.57 },
      nami: { x: 256.6, y: 268.8, face: 1.57 },
      teru: { x: 245.6, y: 91, face: 1.57 },
      // Old Town and the harbour
      kuro: { x: 344.4, y: 159.8, face: 1.57 },
      akari: { x: 353.6, y: 159.8, face: 1.57 },
      goro: { x: 379, y: 175.4, face: 1.57 },
      uo: { x: 406.2, y: 223.2, face: 1.57 },
      nagi: { x: 342.8, y: 242, face: 1.57 },
      // and at Hibari Port in the first chapter, from b1 till his lap of the bay (prompt 22)
      nagiPort: { x: 156, y: 182.6, face: -.6 },
      tono: { x: 413.4, y: 134.2, face: 1.57 },
      towcrew: { x: 119.4, y: 147, face: 1.57 },
      // on the verge west of the level crossing. They stood at the bridge's head, which is where the yellow line's track went later: a train
      // ran straight through them (0.254v)
      paintcrew: { x: 192.6, y: 236.1, face: 1.57 },
      // at the barrier on the expressway, until it opens. gone: they leave when that job's done
      roadcrew: { x: 188.1, y: 278.94, face: -2.86, gone: 's5' },
    },
    // Mochi, lost in the hay until somebody finds him, and where he ends up
    mochi: { x: 110.7, y: 274.2, home: [37, 205] },
    // Genzo's shed, and the spot in front of it you ride into
    shed: { x: 100.8, y: 206.4 },
    /* what's on show in the shed: the red post scooter until you've bought it, something under a sheet until Genzo gives it to you, and Biscuit
       whenever you're not riding her. kind: a model, o: its options */
    /* the shed itself is put up with what's on show in it, as one thing, so its roof always covers what's inside. The plan only keeps its ground
       (shedSite, in pieces). On show, facing out with their fronts out in the sun, the way a bike shop lines them up: the red post scooter until
       you've bought it, something under a sheet until Genzo gives it to you, and Biscuit whenever you're not riding her. x, y: where each stands.
       turn: 1 faces south, out of the shed */
    shedShow: { at: [100.8, 204.4], postscoot: [99.4, 204.3], sheet: [101.05, 204.35], biscuit: [101.05, 204.35], turn: 1 },
    /* the title card's tour of the island, for a new game (prompt 80): where the camera stands, in units, and which way it looks to begin with
       (0 looks north). It turns slowly at each, then fades to the next */
    tour: [[373, 166, .5], [331, 48, .2], [184, 52, 2.4], [176, 158, 0], [228, 184, 3.6], [340, 244, 3], [84, 64, .3], [104, 209, 5.2], [245, 94, .4]],
    /* vending machines out of town (prompt 80). Up to 0.270v there were 27, every one of them in the city. Each spot here is where to look:
       the machine stands on the nearest free ground beside a road, facing it, and it's put up after everything else, so nothing moves.
       By every station and port outside the city, then where people stop: the post office, the shrine, the villages, the spring, the
       frozen lake, the lookout, the beaches. The falls had no room beside the road */
    vending: [
      // stations
      [210.5, 73.8], [99.6, 89.5], [111.2, 162.2], [121, 215.5], [70, 241], [172, 267.4], [326.6, 56], [236.5, 66.3], [162, 134], [224, 178.1], [235.9, 117.7], [39.4, 60], [48.7, 103.1], [50.4, 161.1], [57.6, 191],
      // ports
      [159.6, 179.2], [281, 31.5], [469.4, 40], [251.6, 172.2], [273.6, 105.5], [330, 94.6],
      // places
      [104, 211], [176, 162], [205, 46], [250, 38], [405, 39], [410, 54], [442, 30], [118, 268], [250, 260], [108, 30], [55, 90], [28, 150], [193, 110],
    ],
    // the round red post boxes. after: the job that means you can get there, if you can't to begin with
    boxes: [[111, 207], [127.2, 203.4], [68, 210.6], [31, 154], [33.6, 83.8], [127.6, 269.8], [201.6, 53.4, 'c2'], [240.6, 47.4, 'c2'], [160.6, 156.8, 'b5'], [198.4, 113.4, 'b5'], [349.6, 164.2, 's5'], [398, 158.2, 's5'], [405.5, 218.4, 's5'], [358, 241.6, 's5'], [409.6, 138, 's5'], [328.6, 47.2, 'y1'], [403.4, 45.8, 'y1'], [244.7, 191.2, 'j1'], [259, 262.6, 'l1'], [232, 96.6, 'l2'], [217.6, 230.4, 's5']],
    // the fallen cedar across the road to the Tea Hills, and the poor soul from the road crew standing by it
    fallen: [
      { x: 137.2, y: 49.3, ux: 0, uy: 1, sorry: [133.8, 47], logs: [131.4, 46.6] },
    ],
    // (0.254v: three posts moved to the roadside. ru2 stood in a level crossing, sn2 on the snow road and hb0 in the sea. Four hay bales in
    // `pieces` moved too: three were on the railway and one on its fence)
    // at: the junction a signpost stands at. x, y: where the post itself is. ways: the next point along each road, and the names on its board
    signposts: [
      { at: 'j1', x: 87, y: 191.4, ways: [['wr5', ['plains', 'westfarm']], ['m1', ['inari']], ['R1n', ['postoffice', 'larkfield']]] },
      { at: 'R1n', x: 93, y: 206, ways: [['j1', ['plains', 'millford']], ['R1e', ['larkfield', 'postoffice']], ['R1w', ['barnfarm', 'pond']], ['R1s', ['hayhollow']]] },
      { at: 's1', x: 73, y: 221.4, ways: [['ba1', ['pond', 'barnfarm']], ['s2', ['hayhollow']], ['R1w', ['postoffice']]] },
      { at: 'wr3', x: 22.4, y: 159, ways: [['wr2', ['millford', 'falls']], ['p1', ['plains']], ['wr4', ['postoffice']]] },
      { at: 'wb', x: 44, y: 118, ways: [['fw1', ['millford', 'lake']], ['eb', ['falls', 'cabin']], ['wr1', ['plains']]] },
      { at: 'fw3', x: 20.6, y: 86, ways: [['mi1', ['mill', 'millford']], ['fw4', ['lake', 'cabin']], ['fw2', ['plains']]] },
      { at: 'dbw', x: 122, y: 53, ways: [['fe1', ['cabin']], ['dbe', ['tea']], ['e5', ['plains']]] },
      { at: 'ft2', x: 90, y: 27, ways: [['ca0', ['cabin']], ['ft1', ['lake']]] },
      { at: 'fe1', x: 121.6, y: 34, ways: [['ca0', ['cabin']], ['dbw', ['tea', 'plains']]] },
      { at: 't1', x: 107.6, y: 233.4, ways: [['t2', ['hayhollow', 'red']], ['R1s', ['postoffice']], ['or1', ['barnfarm']]] },
      { at: 's8', x: 142.6, y: 255.6, ways: [['s7', ['hayhollow', 'harbor']], ['js', ['red']], ['t2', ['postoffice']]] },
      { at: 's7', x: 134, y: 266, ways: [['hw1', ['harbor']], ['s6', ['hayhollow']], ['s8', ['postoffice']]] },
      { at: 'l2', x: 153.6, y: 200.4, ways: [['l1', ['larkfield', 'postoffice']], ['l3', ['red']]] },
      { at: 'js', x: 180.4, y: 244, ways: [['sb1', ['red', 'sakura']], ['l5', ['larkfield']], ['s8', ['hayhollow']]] },
      { at: 'm2', x: 96, y: 157.2, ways: [['m3', ['inari']], ['m1', ['postoffice']], ['p3', ['plains']]] },
      { at: 'dt1', x: 193, y: 35, ways: [['tr1', ['rows']], ['ch0', ['drycreek']]] },
      { at: 'ca1', x: 234.6, y: 30.8, ways: [['sp1', ['oasis']], ['ca2', ['drycreek']]] },
      { at: 'ru2', x: 182.8, y: 136, ways: [['lk1', ['hanare', 'lighthouse']], ['ru3', ['shrine']], ['ru1', ['plains']]] },
      { at: 'sn1', x: 341, y: 65.6, ways: [['csb', ['oldtown']], ['sn2', ['shrine', 'pinewatch']], ['sn0', ['steps', 'tea']]] },
      { at: 'sn2', x: 351.4, y: 56.8, ways: [['sw6', ['frostholm']], ['sn3', ['shrine', 'pinewatch', 'watchpoint']], ['sn1', ['oldtown', 'steps']]] },
      { at: 'sn4', x: 381, y: 43.6, ways: [['fj1', ['shrine']], ['sn3', ['oldtown', 'frostholm']], ['sn5', ['pinewatch', 'frozenlake']]] },
      { at: 'sn5', x: 395.6, y: 53, ways: [['icw', ['frozenlake']], ['sn6', ['pinewatch', 'watchpoint']], ['sn4', ['shrine', 'frostholm']]] },
      { at: 'hb0', x: 199, y: 112, ways: [['ci', ['ruins']], ['L1w', ['lighthouse']], ['hb1', ['tea']]] },
    ],
    // people who come out once a place has woken up. x, y, r: the part of town they stay in. after: the job that brings them out. says: what they say, from content.js
    crowds: [
      { x: 136, y: 201, r: 13, count: 2, says: 'hibari' },
      { x: 136, y: 200, r: 18, count: 5, after: 'a1', says: 'hibari' },
      { x: 136, y: 200, r: 22, count: 12, after: 'c1', says: 'hibari' },
      { x: 38, y: 90, r: 15, count: 6, after: 'b1', says: 'mizuno' },
      { x: 118, y: 275, r: 15, count: 6, after: 'b3', says: 'wara' },
      { x: 46, y: 207, r: 13, count: 3, after: 'b4', says: 'farm' },
      { x: 70, y: 147, r: 16, count: 5, after: 'c4', says: 'plains' },
      { x: 205, y: 46, r: 13, count: 5, after: 'd1', says: 'chaya' },
      { x: 205, y: 52, r: 17, count: 8, after: 'e3', says: 'chaya' },
      // spots: where someone stands and stays, as [x, y, facing]. look: what they look like, if it's not just anybody
      { x: 186, y: 41, r: 7, count: 2, after: 'e2', says: 'rows', look: 'picker', spots: [[171, 38.4, 0], [166.6, 46, 1], [169.6, 54, 2], [179, 55.6, 3], [187, 51.6, 4], [185.6, 34.4, 5], [176, 33.6, 1], [209, 24, 0], [219, 29, 2], [214, 20.6, 4]] },
      { x: 247, y: 50, r: 11, count: 5, after: 'e5', says: 'spring' },
      { x: 176, y: 161, r: 18, count: 6, after: 'd2', says: 'inari' },
      { x: 198, y: 108, r: 10, count: 3, after: 's3', says: 'hanare' },
      { x: 198, y: 75, r: 9, count: 3, after: 's3', says: 'hanare' },
      { x: 352, y: 161, r: 15, count: 7, after: 'k1', says: 'lantern' },
      { x: 416, y: 222, r: 18, count: 9, after: 'm1', says: 'market' },
      { x: 416, y: 136, r: 16, count: 6, after: 'o1', says: 'castle' },
      { x: 342, y: 238, r: 16, count: 6, after: 'i2', says: 'quay' },
      // until: the job that sends them home
      // everybody's out, for the ride home. cheer: how close you have to get for them to jump up and down, in map pixels
      { x: 200, y: 110, r: 400, count: 0, after: 'h1', until: 'z1', says: 'homecoming', cheer: 110, spots: [[352.7, 57.3, 1.2], [353.2, 62.4, -2.1], [351.4, 64.1, -2.4], [336.2, 73.2, 0.7], [336.3, 80.1, -2.3], [310, 77.7, 1.8], [298.2, 58.9, 2.5], [293.2, 60.7, -0.8], [255.8, 50.8, 0.9], [257.2, 55.9, -2.2], [253.3, 52.5, 1], [254.3, 57.7, -2.1], [233.2, 58.9, 1.4], [232.2, 64.1, -1.7], [230, 59.4, 1.4], [229, 64.6, -1.7], [206.3, 65.3, 1.3], [207.5, 70.4, -1.8], [203.2, 66, 1.4], [202.3, 71.2, -1.7], [195.3, 72.1, 0.1], [200.2, 74.2, -3.1], [195.1, 75.4, 0.1], [200, 77.5, -3.1], [192.1, 107.7, 1.1], [194.1, 112.5, -2.5], [192.9, 114.9, -2.8], [175.7, 134.6, 0.7], [177.7, 139.6, -2.2], [174.6, 135.6, 1.4], [173.5, 140.7, -1.7], [151.2, 140.6, 1.3], [150.7, 145.9, -1.8], [148.1, 141.4, 1.3], [147.5, 146.7, -1.8], [101.5, 155.9, 3.1], [96.8, 158, -0.2], [102.1, 158.1, 2.7], [101.7, 170.3, 0], [106.3, 172.7, -2.9], [101.1, 172.5, 0.4], [104.8, 176.3, -2.6], [89.4, 186.9, 0.7], [92.9, 190.1, -3.1], [88.7, 192.5, -0.6], [94, 191.4, 2.6], [93.3, 204, -0.3], [93.1, 207.6, -0.3], [98.8, 205.7, 2.2]] },
      // and then at the post office, and at the festival
      { x: 106, y: 208, r: 14, count: 0, after: 'z1', says: 'festival', cheer: 90, spots: [[103.4, 205.4, .5], [110, 205.6, 2.6], [112.8, 205.8, 2.8], [103, 209.6, -.8], [105, 210, -1.2], [107.4, 210, -1.57], [109.4, 209.4, -2], [112.6, 208.4, -2.6], [114.6, 206.4, 3], [101.6, 205.4, .3]] },
      { x: 373, y: 204, r: 22, count: 0, after: 'z1', says: 'festival', cheer: 100000, spots: [[364.6, 199.1, 13.1], [368.1, 196.2, 13.6], [371.2, 195.2, 14.1], [381.1, 198.7, 15.1], [382.5, 201.2, 15.6], [382.5, 206.9, 16], [379.9, 210.6, 16.5], [375.7, 212.7, 17], [370.9, 212.8, 17.5], [366.6, 210.9, 18], [363.8, 207.5, 18.5], [362.6, 201.8, 18.9], [378, 214.8, 16.9], [374.8, 215.7, 17.3], [368.6, 215, 17.6], [364.4, 212.8, 18], [361.5, 209.4, 18.4], [360.3, 205.7, 18.7], [362.5, 197, 19.5], [375.3, 192.5, 20.6], [385.5, 200.8, 21.7], [385.9, 205.1, 22.1], [359.7, 195.9, 19.4], [367.2, 190.6, 20], [371.2, 189.8, 20.3], [376.7, 190, 20.6], [381.1, 191.6, 21], [387.5, 197.9, 21.6], [389.1, 204, 21.9], [388.8, 206.4, 22.2], [387.3, 210.5, 22.5], [384.4, 214.1, 22.8], [380.6, 216.7, 23.1], [376.1, 218.1, 23.4], [371.3, 218.3, 23.7], [366.6, 217.2, 24], [362.5, 214.9, 24.3], [359.4, 211.6, 24.6], [357.5, 207.6, 24.9], [356.8, 201.5, 25.2]] },
      { x: 330, y: 46, r: 12, count: 5, after: 'y2', says: 'onsen' },
      { x: 332, y: 46, r: 6, count: 0, after: 'y2', says: 'onsen', spots: [[331.4, 41.8, 1.57], [335.2, 44.6, 3.1], [330.8, 43, 0], [334.6, 41.6, 2.2]] },
      { x: 408, y: 44, r: 9, count: 4, after: 'y4', says: 'matsumi' },
      { x: 296, y: 60, r: 6, count: 2, after: 'y9', says: 'cats' },
      { x: 243, y: 208, r: 4, count: 0, until: 'j1', says: 'picnic', spots: [[239.8, 208.6, -.8], [245.4, 209.4, -2.4], [246.4, 207.8, 2.9]] },
      { x: 226, y: 185, r: 8, count: 0, after: 'j1', says: 'picnic', spots: [[224.6, 186.6, 0], [227.8, 184, 2], [224.2, 183.6, .6], [226, 182.4, 1.5], [228.2, 186.2, 3.6], [223, 185, .2]] },
      { x: 262, y: 266, r: 12, count: 4, after: 'l1', says: 'koji' },
      { x: 240, y: 92, r: 14, count: 4, after: 'l6', says: 'light' },
      { x: 373, y: 204, r: 14, count: 8, after: 'i1', says: 'lantern', spots: [[366, 212, 5.5], [368.6, 214, 5], [371.2, 215, 4.7], [377.4, 214, 4.4], [380, 212, 4], [381, 208, 3.5], [381, 200, 2.8], [379, 196.4, 2.4], [374.8, 194.6, 1.57], [367, 196.4, 1], [365, 200, .4], [364.6, 208, 6]] },
    ],
    // kites over the rice, once Kenta has told everyone: [x, y, how high, paint]
    kites: [{ after: 'c4', x: 70, y: 148, up: 7, paint: 'clothRed' }, { after: 'c4', x: 78, y: 142, up: 8.4, paint: 'clothBlue' }, { after: 'c4', x: 62, y: 142, up: 6.2, paint: 'clothGold' }, { after: 'f3', x: 140, y: 188, up: 7.6, paint: 'clothWhite' }],
    // what stands in the way until a job is done, and goes when it is
    before: {
      a1: [['shutters', 140.35, 197.04, { w: 3, h: .96 }]],
      // the storm that brought the cedar down on the road brought one down on the railway too, just before its bridge to the Tea Hills
      c2: [['fallenCedar', 124.5, 61.8, { ux: .06, uy: 1, len: 5 }]],
      // the bridges off the farmlands, each stopped for its own reason. wall: the traffic queues behind it. closes: the road that can't be ridden
      b5: [['brokenTractor', 121.8, 149.2, { wall: true, closes: ['rbw|rbe'] }]],
      s5: [['wetPaint', 198, 237.8, { wall: true, closes: ['sb1|dd'] }], ['roadBarrier', 187.4, 267.4, { ux: -.34, uy: .94, w: 1.2 }],
        // the new expressway, shut where its bridge leaves the shore, so there's no way round: the same crew open it when the Akabashi Bridge
        // is done. And a board where it leaves the south road, so nobody rides all the way out there for nothing
        ['laneClosed', 189.09, 281.3, { fx: -.961, fy: -.276, closes: ['hw3|hw4'] }], ['shutSign', 142.93, 268.32, { fx: -.958, fy: -.286 }]],
      d1: [['shutters', 206, 42.04, { w: 5.2, h: 1.04 }]],
      e4: [['iceTarp', 246.6, 46.4]],
      // the White Hills: a winter's snow, a rockfall with the digger on the wrong side of it, and a few cats looking at somebody
      // the railway to the White Hills is shut by the same snow, and the line over the Tobishima strait by the same rocks
      y1: [['snowDrift', 364.65, 88.55, { wall: true, closes: ['csb|C0n'], ux: -.62, uy: .79 }], ['plough', 381.6, 92.4], ['roadBarrier', 348.57, 112.44, { ux: .67, uy: .74, w: 1.2 }]],
      y5: [['iceHole', 410, 54.8]],
      y9: [['catsAbout', 295, 55.4, { few: true }]],
      y11: [['rockfall', 286, 54, { wall: true, closes: ['dr7|ia'] }], ['digger', 298, 54.6], ['roadBarrier', 247.38, 63.8, { ux: -.03, uy: -1, w: 1.2 }]],
      // the isles: a locked gate, the fishermen's gear, and a boat the typhoon left behind, each right across a bridge
      j1: [['gardenGate', 241.4, 199.4, { wall: true, closes: ['R2n|bl0'], w: 1.3 }], ['bench', 245, 207.9]],
      l1: [['gearStack', 225.5, 244.3, { wall: true, closes: ['dd|ee0'] }]],
      l2: [['washedBoat', 204, 110.2, { wall: true, closes: ['hb0|L1w'] }]],
      // Old Town
      k1: [['shutters', 352.6, 158.44, { w: 3.6, h: 1 }]],
      g1: [['shutters', 345.8, 158.44, { w: 2.8, h: 1 }]],
      o1: [['castleDoors', 416, 141, { wide: 7 }]],
    },
    // and what appears when a job is done: [what, x, y, options]. smoke: a chimney starts up. Everything else is a model from assets/japan.js
    after: {
      a1: [['shopFront', 140.35, 197.04, { w: 3.1, h: 1.04, paint: 'awningRed' }], ['flowerPots', 144.2, 197.5], ['banner', 137.8, 198.2, { paint: 'clothRed' }]],
      a2: [['jetty', 31.4, 199.2, { n: 4 }], ['washing', 41, 204.2, { w: 2.2 }], ['flowerPots', 36.4, 203.4]],
      a3: [['crows', 66, 155, { spots: [[-.62, 0, 1.1], [.6, 0, 1.1], [0, 0, 1.66]] }]],
      b1: [['sacks', 53.4, 90.5], ['flowerPots', 56.6, 90.4], ['smoke', 55, 87.8, { up: 3 }], ['carpPole', 47, 96.4]],
      b2: [['carvedDuck', 104.2, 30.2], ['smoke', 109, 27.4, { up: 2.7 }]],
      b3: [['porchLantern', 120.2, 271.2], ['flowerPots', 124.8, 271.2], ['smoke', 122, 269, { up: 2.9 }], ['carpPole', 116.4, 272.6]],
      b4: [['carpPole', 41.4, 203], ['flowerPots', 40, 203.3]],
      b5: [['bench', 136.6, 195]],
      c1: [
        ['breadStall', 147.4, 196], ['carpPole', 130, 197.6], ['banner', 128, 207.8, { paint: 'clothBlue' }], ['banner', 132, 206.2, { paint: 'clothGold' }], ['banner', 136, 204.5, { paint: 'clothRed' }], ['banner', 140, 202.9, { paint: 'clothBlue' }], ['banner', 144, 201.6, { paint: 'clothGold' }], ['banner', 148, 200.6, { paint: 'clothRed' }],
        ['lanternRope', 133.1, 201, { to: [134.9, 205.2] }], ['lanternRope', 145.5, 196.5, { to: [146.5, 201] }], ['banner', 139, 198.6, { paint: 'clothGold' }],
      ],
      c2: [['carpPole', 100.2, 203], ['banner', 104, 211, { paint: 'clothRed' }], ['banner', 112.4, 209.1, { paint: 'clothBlue' }], ['lanternRope', 102.4, 205.4, { to: [113.6, 205.4], h: 2.7, n: 9 }]],
      c3: [['carvedDuck', 33, 199.6], ['bench', 36.1, 207.7]],
      c4: [['carpPole', 137.6, 198.4], ['banner', 63.6, 148.6, { paint: 'clothGold' }], ['banner', 74, 148, { paint: 'clothRed' }]],
      // the Tea Hills
      d1: [['shopFront', 206, 42.04, { w: 5.2, h: 1.16, paint: 'awningGreen' }], ['cafe', 201.8, 47.6, { paint: 'awningRed' }], ['cafe', 210.4, 47.6, { paint: 'awningGreen' }], ['banner', 200, 43.2, { paint: 'clothGreen', h: 2.6 }], ['banner', 212, 43.2, { paint: 'clothGreen', h: 2.6 }], ['lanternRope', 200.4, 48.8, { to: [211.6, 48.8], h: 2.8, n: 8 }]],
      e2: [['smoke', 176.1, 41, { up: 2.6 }], ['dryingRack', 184, 38.8], ['teaBaskets', 186.2, 41], ['banner', 184.6, 45, { paint: 'clothGreen', h: 2.6 }]],
      e3: [['teaChests', 213.6, 43.6], ['dryingRack', 215, 46.2], ['dryingRack', 215, 48.6], ['carpPole', 199, 42.4]],
      e4: [['iceStall', 246.6, 46.4]],
      e5: [['cafe', 243.6, 50.2, { paint: 'awningBlue' }], ['cafe', 246.8, 51, { paint: 'awningRed' }], ['carpPole', 244, 44.6]],
      e1: [['banner', 126, 208.6, { paint: 'clothGreen' }], ['banner', 130, 207, { paint: 'clothGreen' }], ['banner', 134, 205.4, { paint: 'clothGreen' }], ['banner', 138, 203.8, { paint: 'clothGreen' }], ['banner', 142, 202.3, { paint: 'clothGreen' }], ['banner', 146, 201.2, { paint: 'clothGreen' }]],
      // Inari Hill
      d2: [['foxBib', 171.8, 158.6, { face: 1 }], ['foxBib', 180.2, 158.6, { face: -1 }], ['foxBib', 172.2, 155, { face: 1 }], ['foxBib', 179.8, 155, { face: -1 }], ['fortuneSlips', 190, 152], ['banner', 169.4, 148, { paint: 'clothRed' }], ['banner', 182.6, 148, { paint: 'clothRed' }]],
      f1: [['fortuneSlips', 41.3, 204.5]],
      f3: [['carpPole', 126, 200.6]],
      s1: [['shogiTable', 178.8, 150.6]],
      // the bridge, and the two boards. The bridge's own deck is in world/changes.js
      s3: [['shogiBench', 187.8, 110.8], ['carvedDuck', 198.4, 104.2], ['lanternRope', 196.2, 102.6, { to: [198.6, 102.6], h: 2.6, n: 4 }], ['lanternRope', 196, 85.6, { to: [198.4, 85.6], h: 2.6, n: 4 }]],
      s4: [['shogiBoards', 187.8, 110.8]],
      // the White Hills
      y1: [['plough', 357, 78.6, { face: 1 }], ['snowHeap', 359.7, 81.2], ['snowHeap', 354, 84], ['smoke', 403, 37.2, { up: 1.5 }]],
      y2: [['onsenPool', 333, 43.4], ['smoke', 332.4, 43, { up: .5 }], ['smoke', 333.8, 44, { up: .5 }], ['smoke', 324.6, 38, { up: 3.1 }], ['banner', 322.6, 42.4, { paint: 'clothRed', h: 2.6 }], ['banner', 330.6, 42.2, { paint: 'clothRed', h: 2.6 }]],
      y5: [['bench', 403.2, 39.9]],
      y7: [['banner', 444.6, 34.6, { paint: 'clothGold', h: 3 }], ['banner', 449, 37, { paint: 'clothRed', h: 3 }]],
      y9: [['catsAbout', 295, 55.4]],
      y11: [['digger', 290.4, 59.8, { face: 1 }], ['rockHeap', 288.8, 58.4]],
      y10: [['lanternRope', 322.6, 41.4, { to: [330.6, 41.4], h: 2.7, n: 7 }]],
      // the way home: somewhere to sit at last, and the square dressed for the festival. Every post box gets its pile as well, at the bottom of this file
      z1: [['bench', 106, 207.2], ['lanternRope', 366, 199, { to: [380, 199], h: 3.2, n: 11 }], ['lanternRope', 366, 209.6, { to: [380, 209.6], h: 3.2, n: 11 }], ['lanternRope', 364, 201, { to: [364, 208], h: 3.2, n: 6 }], ['lanternRope', 382.6, 201, { to: [382.6, 208], h: 3.2, n: 6 }]],
      // the isles
      j1: [['picnicTree', 226, 185]],
      l1: [['fishRack', 268, 266.6], ['fishRack', 232.8, 258.3]],
      l4: [['carpPole', 259.6, 270], ['banner', 255.1, 266.3, { paint: 'clothGold' }]],
      l6: [['lanternRope', 243, 92.4, { to: [248, 92.4], h: 2.8, n: 5 }]],
      // Old Town and the harbour
      k1: [['lanternRack', 358.4, 159.3, { w: 1.5 }], ['banner', 350.8, 159.1, { paint: 'clothRed', h: 2.6 }], ['banner', 356, 159.1, { paint: 'clothGold', h: 2.6 }]],
      g1: [['banner', 342, 159.4, { paint: 'inkBlue', band: 'clothWhite', h: 2.6 }]],
      m1: [['banner', 402.8, 224, { paint: 'clothBlue', h: 2.8 }], ['banner', 405.4, 219.8, { paint: 'clothRed', h: 2.8 }], ['crates', 409.4, 224.4]],
      m2: [['lordTable', 419.4, 134.2]],
      o1: [['banner', 412, 131, { paint: 'clothRed' }], ['banner', 420, 131, { paint: 'clothRed' }], ['banner', 412, 124, { paint: 'clothGold' }], ['banner', 420, 124, { paint: 'clothGold' }], ['lanternRope', 412.2, 110, { to: [419.8, 110], h: 3, n: 6 }]],
      k3: [['yaguraFrame', 373, 204]],
      k5: [['yaguraDeck', 373, 204], ['lanternRack', 348.8, 159.3, { w: 1.2 }]],
      i1: [['cafe', 375.6, 176, { paint: 'awningRed' }], ['cafe', 382.4, 176, { paint: 'awningBlue' }], ['smoke', 378.66, 174.2, { up: 1.1 }]],
      i2: [['banner', 337, 241.6, { paint: 'clothBlue', h: 3 }], ['banner', 345, 241.6, { paint: 'clothRed', h: 3 }]],
      i3: [['lanternRope', 409, 218.6, { to: [417, 220], h: 2.8, n: 6 }]],
      i4: [['lordChair', 419.4, 132.8]],
      w1: [['yaguraTop', 373, 204]],
      x2: [['festivalLine', 373, 204, { to: [378.4, 209.4] }], ['festivalLine', 373, 204, { to: [367.6, 209.4] }], ['festivalLine', 373, 204, { to: [378.4, 198.6] }], ['festivalLine', 373, 204, { to: [367.6, 198.6] }]],
    },
    // the great lamp on Lighthouse Isle, which turns after dark, once it has oil and a glass. until: the jobs that light it, in either order
    lamp: { x: 245, y: 88, up: 6, until: ['l5', 'l6'] },
    /* The ferry: tied up by the pier until `until`, and then round the outer harbour for ever, south of the railway's sea bridge. From then on
       it also runs between the ports below, along its sea roads. sea: the sea roads, each a line of points in units; a point two of them
       share is where they meet, and every port's berth is a point on one. The main road runs from Minato's berth west under the loop line's
       hump and the expressway, up Kojima Bay, under the Wajima lift bridge and through the Sakura channel into the middle sea, then north up
       the Tobishima strait under the causeway's lift bridge to Shimizu, and along the north past the map's edge to Miharashi. Hibari's
       branches off in the middle sea, west under the yellow line's high bridge. The harbour's is the stretch from Minato's berth out to the
       loop Minato's own ferry sails round, where a trip that ends at Minato hands the boat back to it (handBack). Since prompt 19 it no longer
       sails down the east edge: the channel cut between Sakura and the city opened a way through the middle */
    ferry: { x: 333.4, y: 250, yaw: 1.57, until: 'n2', speed: 24, line: [[333, 262], [341, 274], [338, 290], [318, 296], [294, 294], [300, 284], [320, 273]],
      sea: {
        main: [[337.8, 253], [336, 258.5], [331, 261], [323.5, 262], [316, 262], [309, 264], [302, 265.5], [294, 266], [287, 265.5], [281.5, 261.5], [278, 252], [274, 240], [270, 227.5], [265.5, 214.5], [259.5, 206.5], [254.3, 202.5], [250.8, 197.5], [252.6, 190], [254.4, 182], [254.7, 172.2],
          [254, 160], [259.5, 147.5], [266.5, 134.5], [273.8, 121], [276.7, 105.5], [278.4, 96], [279.5, 77], [280, 67.5], [280.6, 59], [281.6, 51.6], [282.8, 43.5], [284, 37], [284.1, 31.5],
          [285.6, 25], [288, 17], [290.5, 8], [296, 1], [306, -2.5], [330, -3.5], [370, -4], [410, -4], [450, -4], [469, -2.5], [476.5, 2.5], [479, 10], [478, 19], [475.5, 27], [473.4, 34], [472.6, 40]],
        hibari: [[254, 160], [243, 155.5], [232, 155], [222, 157], [211.5, 163], [203, 169.5], [190, 172.3], [176, 173.6], [166, 174.6], [160.5, 174.9]],
        harbour: [[337.8, 253], [337.3, 258], [338.8, 266], [341.5, 274]],
        // the island piers' own (prompt 19): east from the middle sea to Old Town West, and east along the White Hills' shore to Fuji-minami
        oldtown: [[254, 160], [265, 165.5], [275, 166.6], [282.5, 163.8], [282.5, 160.6]],
        fuji: [[278.4, 96], [288, 99.8], [300, 100], [312, 99.4], [322, 98.2], [330, 97.7]],
      },
      // Captain Nagi's lap of Hibari's bay (prompt 22), from Hibari's berth and back to it, in deep water at least 3 units from land
      lap: [[160.5, 174.9], [168, 178.4], [180, 180.8], [193, 180.4], [201.5, 176.4], [198, 172], [186, 171.6], [172, 172.4], [160.5, 174.9]],
      handBack: [341.5, 274] },
    /* The lift bridges (prompt 17, and a second in prompt 19). Each one's middle span rises straight up between two pairs of towers to let the
       ferry under, then comes down again, with barriers and lamps either side while it's up. at: a point on the bridge, where the ferry passes.
       long: how long the span that lifts is, in units. up: how far it rises. back: how far back from the span the barriers stand. Tobishima's
       is the first bridge out from the Tea Hills on the causeway; Wajima's carries the road from the ring isle over to the city's tip, where
       the ferry comes out of the Sakura channel into Kojima Bay */
    lifts: [{ id: 'tobishima', at: [281.5, 51.9], long: 6.4, up: 3, back: 6.4 }, { id: 'wajima', at: [254.3, 202.5], long: 6.4, up: 3, back: 5 }],
    /* The ferry's ports (prompt 15). at: where you stand on the pier to call it. off: where you're put when you get off, and which way you
       face. berth: where it ties up across the end of the pier, a point on its sea roads. sign, shelter: what stands at a new port, [x, y, yaw]
       and [x, y]. until: the job that opens a port, beyond the ferry's own, so it never takes you round a road block. See
       design/map-trains-ferry.md */
    ports: [
      { id: 'minato', at: [340, 252], off: [340, 249, -1.57], berth: [337.8, 253] },
      { id: 'hibari', at: [159.6, 179.2], off: [159.4, 180.4, 1.8], berth: [160.5, 174.9], sign: [156.6, 185.4, 0] },
      { id: 'shimizu', at: [281, 31.5], off: [280.6, 31.5, 3.14], berth: [284.1, 31.5], sign: [274.2, 33.4, 1.57], shelter: [270, 29.8], until: 'c2' },
      { id: 'miharashi', at: [469.4, 40], off: [469, 40, 3.14], berth: [472.6, 40], sign: [463, 42, 1.57], shelter: [456, 37.8], until: 'y1' },
      // the island piers (prompt 19), each open once its island is: Sakura with the gate (j1), Lighthouse Isle once Ebi's boat is off the
      // bridge (l2), Fuji-minami with the White Hills (y1). Old Town West is open whenever the ferry is
      { id: 'sakura', at: [251.6, 172.2], off: [251.2, 172.2, 3.1], berth: [254.7, 172.2], sign: [244.2, 174.8, 1.57], until: 'j1' },
      { id: 'lighthouse', at: [273.6, 105.5], off: [273.2, 105.5, 3.14], berth: [276.7, 105.5], sign: [264.8, 107.8, 1.57], until: 'l2' },
      { id: 'fujiminami', at: [330, 94.6], off: [330, 94.2, -1.57], berth: [330, 97.7], sign: [332.2, 88.4, 0], until: 'y1' },
      { id: 'oldtown', at: [285.6, 160.6], off: [286, 160.6, 0], berth: [282.5, 160.6], sign: [293.4, 162.8, 1.57] },
    ],
    // the cameras on tripods. x, y: where it stands, by the road. look: what's in the middle of the picture it takes, and yaw: which way it's looking. They go on the helmet in this order
    photos: [
      { id: 'postoffice', x: 114.8, y: 205.4, look: [106, 205], yaw: .3 },
      { id: 'falls', x: 100, y: 62, look: [86, 50], yaw: .2 },
      { id: 'mill', x: 50.2, y: 91.2, was: [48, 92.6], look: [58, 88], yaw: -1.1 },
      { id: 'rows', x: 186, y: 44.6, look: [177, 46], yaw: .3 },
      { id: 'inari', x: 178.4, y: 163.4, look: [176, 151], yaw: 0 },
      { id: 'seagate', x: 193.4, y: 241, look: [205, 231], yaw: .2 },
      { id: 'square', x: 381.6, y: 196.6, look: [373, 203], yaw: .3 },
      { id: 'castle', x: 421, y: 148.6, look: [416, 107], yaw: .25 },
      { id: 'harbour', x: 346.4, y: 240.4, look: [338, 248], yaw: .2 },
      { id: 'lighthouse', x: 248.6, y: 93.4, look: [245, 87], yaw: .2 },
      { id: 'sakura', x: 233.6, y: 190.6, look: [227, 184], yaw: .2 },
      { id: 'fuji', x: 386.5, y: 50.5, was: [387.4, 48.6], look: [388, 38], yaw: .35 },
    ],
    // pages that blew away. Each is a spot off the road, and its words are in content.js under the same id
    pages: [
      { id: 'p1', x: 113.6, y: 199.6 }, { id: 'p2', x: 50.2, y: 196 }, { id: 'p3', x: 73, y: 162 }, { id: 'p4', x: 190.5, y: 29 },
      { id: 'p5', x: 192, y: 130 }, { id: 'p6', x: 438, y: 112 }, { id: 'p7', x: 388, y: 258 }, { id: 'p8', x: 444, y: 41 },
    ],
    // who stands where for the big moments of the hills, and where the camera looks
    scenes: { gift: { look: [101.2, 205.4], yaw: .28, genzo: [102.5, 205.8] }, plough: { look: [366, 91] }, home: { look: [107, 207], hinata: [108.6, 206.2], park: [107.2, 208.8] }, festival: { look: [373, 207] }, bridge: { look: [197.3, 98], ren: [197, 103.2], aya: [198.4, 103.6], mochi: [199.2, 104.4] }, boards: { look: [187.8, 110], sana: [186.8, 112.8] } },
    // where the sea birds fly
    gulls: [[240, 130], [160, 110], [300, 160], [260, 250], [210, 60], [340, 240]],
  };
})();
// nor under a port's shelter (0.255v: bamboo grew up through the one at Shimizu Port)
for (const p of PLAN.ports) if (p.shelter) { const [x, y] = p.shelter; PLAN.clearings.push([x - 2.2, y - 3, x + 2.2, y + .8]); }
// nothing grows where a ferry pier leaves the land (prompt 19: a little fir tree stood at the top of two of them)
for (const way of PLAN.ways) if (way.kind === 'pier') { const [x, y] = PLAN.nodes[way.nodes[0]]; PLAN.clearings.push([x - 2.4, y - 2.4, x + 2.4, y + 2.4]); }
// a camera on a tripod at each photo spot, with nothing growing on it
PLAN.pieces.push(...PLAN.photos.map(q => ['photoPost', q.x, q.y]));
// was: where a tripod stood before it was moved off the road (0.255v). Its clearing stays there, as the farm fields and trees are laid out round
// the clearings by the same dice, so moving one would move them too
PLAN.clearings.push(...PLAN.photos.map(q => { const [x, y] = q.was || [q.x, q.y]; return [x - 1.2, y - 1.2, x + 1.2, y + 1.2]; }));
// on the way home, every post box on the island fills up
// on the side away from the road: at these three it went on the road's edge, and at Pinewatch on the road itself (0.255v)
const PILE_NORTH = new Set(['127.2,203.4', '33.6,83.8', '403.4,45.8']);
PLAN.after.z1.push(...PLAN.boxes.map(([x, y]) => ['letterPile', x + .5, y + (PILE_NORTH.has(`${x},${y}`) ? -.6 : .6)]));
/* Three humps in the roads round Hibari (0.281v): a bump a few units across, low enough that nothing counts it as too steep (land.js lifts
   the ground there after the roads are levelled). With the arcade feel, anything quick leaves the ground over one. x, y: its middle;
   r: how far it reaches; tall: how high, in world units */
PLAN.humps = [
  { x: 81.5, y: 216.2, r: 3.2, tall: .6 },
  { x: 164, y: 199.5, r: 3.4, tall: .62 },
  { x: 97, y: 181, r: 3.4, tall: .6 },
];
/* Shortcuts (0.281v): worn tracks over open ground that ride like a road. They aren't roads to anything else: the trails, Auto, the
   traffic and the Swift clock don't know of them, and nothing was laid out round them (trees, stones and flowers on one are left out,
   and the rest stay where they were). Each keeps to one region, off the rails, the water, the fields and the buildings: checked against
   the land as built, see design/shortcuts.md. pts: the way, in units; half: half its width in map pixels.
   Three were bent from the plan's line to go round a rice field or a house; a twelfth, through Old Town, had no way between the buildings */
PLAN.shortcuts = [
  { id: 'hibariSouth', pts: [[136, 204], [135, 224], [136, 250]], half: 10 },
  { id: 'hibariEast', pts: [[172, 201], [170.8, 210], [170.5, 223], [172.5, 244]], half: 10 },
  { id: 'scarecrow', pts: [[84, 186], [90, 173], [86, 160], [86, 150]], half: 10 },
  { id: 'meadow', pts: [[77, 183], [80, 200], [82, 216]], half: 10 },
  { id: 'westCoast', pts: [[26, 163], [19, 183], [18, 198], [22, 218], [29, 231]], half: 10 },
  { id: 'mizuno', pts: [[26.5, 101], [27, 121], [35.5, 137.5]], half: 10 },
  { id: 'teaForest', pts: [[236, 17], [245, 24.5], [257, 29]], half: 10 },
  { id: 'chaya', pts: [[197, 56.5], [211, 53], [216, 53], [228, 55]], half: 10 },
  { id: 'inari', pts: [[167, 139.5], [166.5, 145], [167, 150.5]], half: 10 },
  { id: 'watchtower', pts: [[414, 42], [429, 42], [445, 38]], half: 10 },
  { id: 'fuji', pts: [[346, 50], [356, 51], [366, 51]], half: 10 },
];
/* Vehicle racks (0.283v): where each one from Island works stands once it's built (CONTENT.upgrades, kind 'rack'). Each is beside a post
   box, off the road and clear of everything, checked against the land as built. E at one lets you change what you ride */
PLAN.racks = [
  { id: 'rackChaya', x: 199.8, y: 51.6 },
  { id: 'rackOldtown', x: 406.3, y: 216 },
  { id: 'rackIsles', x: 245.7, y: 188.9 },
  { id: 'rackYukimura', x: 326.3, y: 48.2 },
];
