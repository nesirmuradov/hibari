/* Tiny pixel pictures, drawn in code: for the bag, the markers over people's heads, and the stamps. Each is a list of rows, one letter a
   pixel, and a dot is see-through. */
'use strict';
{
  const INK = {
    v: '#5fa35a', V: '#447f48', k: '#2b2430', w: '#fbf5e6', r: '#d8432c', R: '#a62c28', g: '#f6cf6a', G: '#d9a13e', b: '#3f6fb0', B: '#8fb7dc', t: '#e6d0a4', d: '#b4935f', y: '#f0c660', o: '#c98f3e', c: '#f4d6aa', l: '#d8d2c4', n: '#6b5f58',
  };
  const ART = {
    // the little signs that pop up over somebody's head (0.278v): a framed mark, 11 pixels across
    emBang: ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwwwrrrwwwk', 'kwwwrrrwwwk', 'kwwwwrwwwwk', 'kwwwwrwwwwk', 'kwwwwwwwwwk', 'kwwwwrwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emQuery: ['.kkkkkkkkk.', 'kwwwbbbwwwk', 'kwwbwwwbwwk', 'kwwwwwbwwwk', 'kwwwwbwwwwk', 'kwwwwbwwwwk', 'kwwwwwwwwwk', 'kwwwwbwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emHeart: ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwwrrwrrwwk', 'kwrrrrrrrwk', 'kwrrrrrrrwk', 'kwwrrrrrwwk', 'kwwwrrrwwwk', 'kwwwwrwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emAnger: ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwwrrwrrwwk', 'kwwrwwwrwwk', 'kwwwwwwwwwk', 'kwwrwwwrwwk', 'kwwrrwrrwwk', 'kwwwwwwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emSweat: ['.kkkkkkkkk.', 'kwwwwbwwwwk', 'kwwwwbwwwwk', 'kwwwbbbwwwk', 'kwwbbbbbwwk', 'kwwbBbbbwwk', 'kwwwbbbwwwk', 'kwwwwwwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emNote: ['.kkkkkkkkk.', 'kwwwwkkkwwk', 'kwwwwkwkwwk', 'kwwwwkwwwwk', 'kwwwwkwwwwk', 'kwwkkkwwwwk', 'kwwkkkwwwwk', 'kwwwwwwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emDots: ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwwwwwwwwwk', 'kwwwwwwwwwk', 'kwkkwkkwkkk', 'kwkkwkkwkkk', 'kwwwwwwwwwk', 'kwwwwwwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emBread: ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwwooooowwk', 'kwoyyyyyowk', 'kwoyoyoyowk', 'kwoyyyyyowk', 'kwwooooowwk', 'kwwwwwwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    emFish: ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwbwwbbbwwk', 'kwbbbbbbbwk', 'kwbbbbbkbwk', 'kwbbbbbbbwk', 'kwbwwbbbwwk', 'kwwwwwwwwwk', '.kkkkwkkkk.', '....kwk....', '.....k.....'],
    // for the favours (0.282v): an umbrella, and a boy in a yellow cap
    umbrella: ['............', '....rrrr....', '..rrrrrrrr..', '.rrwrrrrwrr.', 'krrrrrrrrrrk', '.....kk.....', '.....kk.....', '.....kk.....', '.....kk.k...', '......kk....'],
    kid: ['....yyyy....', '...yyyyyy...', '..yyyyyyyyy.', '..kttttttk..', '..ktkttktk..', '..kttttttk..', '...kkkkkk...', '..krrrrrrk..', '.krrrrrrrrk.', '............'],
    letter: ['............', 'kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwkwwwwwwkwk', 'kwwkwwwwkwwk', 'kwwwkrrkwwwk', 'kwwwwrrwwwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............'],
    blue: ['............', 'kkkkkkkkkkkk', 'kBBBBBBBBBBk', 'kBkBBBBBBkBk', 'kBBkBBBBkBBk', 'kBBBkrrkBBBk', 'kBnBBrrBBnBk', 'kBBnnBBnnBBk', 'kkkkkkkkkkkk', '............'],
    potato: ['...l....l...', '....l..l....', '..kkkkkkkk..', '.kRRRRRRyyk.', 'kRRRRRRyyyyk', 'kRRRRRRyyyyk', '.kRRRRRRyyk.', '..kkkkkkkk..', '............', '............'],
    teaset: ['.....kk.....', '....kwwk....', '..kkkkkkkk..', 'kkkwwbbwwkkk', 'k.kwbwwbwk.k', 'kkkwwbbwwk.k', '..kwwwwwwkk.', '...kkkkkk...', '............', '............'],
    hinata: ['....kkkk....', '...kllllk...', '...kkkkkkk..', '..kllllllk..', '..kttttttk..', '..ktkttktk..', '..kttttttk..', '...kkkkkk...', '..kwwrrwwk..', '.kwwwrrwwwk.'],
    mailsack: ['....kkkk....', '...kddddk...', '....kkkk....', '..kkttttkk..', '.kttttttttk.', 'kttkkkkkkttk', 'kttkwwwwkttk', 'kttkkkkkkttk', 'kttttttttddk', '.kkkkkkkkkk.'],
    keys: ['....kkkk....', '...kggggk...', '...kg..gk...', '...kggggk...', '....kggk....', '.....kgk....', '.....kgk....', '.....kggk...', '.....kgk....', '.....kggk...'],
    camera: ['............', '....kkkk....', '.kkkkwwkkkk.', 'kddddddddddk', 'kdddkkkkdddk', 'kddkBBBBkddk', 'kddkBwBBkddk', 'kdddkkkkdddk', 'kddddddddddk', '.kkkkkkkkkk.'],
    cameraNone: ['............', '....llll....', '.lllllllllll', 'l..........l', 'l...llll...l', 'l..l....l..l', 'l..l....l..l', 'l...llll...l', 'l..........l', '.llllllllll.'],
    helmet: ['............', '...kkkkkk...', '..kwwrrwwk..', '.kwwwrrwwwk.', 'kwwwwrrwwwwk', 'kwwwwrrwwwwk', 'kwwwwkkkkkkk', 'kwwwk.......', '.kkkk.......', '............'],
    tofu: ['............', '...kkkkkk...', '..kwwwwwwk..', '.kwwwwwwwwk.', '.kkkkkkkkkk.', '.kwwwwwwllk.', '.kwwwwwwllk.', '.kwwwwwwllk.', 'kkkkkkkkkkkk', 'kBBBBBBBBBBk', 'kkkkkkkkkkkk', '............'],
    sack: ['....kkkk....', '...kddddk...', '....kkkk....', '...kttttk...', '..kttttttk..', '.kttttttttk.', '.kttrrrrttk.', '.kttrwwrttk.', '.kttrrrrttk.', '.kttttttddk.', '..kttttddk..', '...kkkkkk...'],
    bread: ['............', '...kkkkkk...', '..kyyoyyok..', '.kyoyyoyyok.', '.kyyoyyoyyk.', '.koyyoyyoyk.', '.kyyoyyoyyk.', '.kkkkkkkkkk.', '..kooooook..', '...kkkkkk...', '............'],
    puppy: ['.kk......kk.', 'kcck....kcck', 'kcckkkkkkcck', 'kcccccccccck', 'kckcccccckck', 'kcccwwwwccck', 'kcccwkkwccck', '.kccwwwwcck.', '..kkkkkkkk..'],
    give: ['..kkkkkkkk..', '.kggggggggk.', 'kggggkkggggk', 'kggggkkggggk', 'kggggkkggggk', 'kggggkkggggk', 'kggggggggggk', 'kggggkkggggk', '.kggggggggk.', '..kkkkkkkk..', '....kk......'],
    stamp: ['.k.k.k.k.k..', 'kwwwwwwwwwk.', '.wwrrwrrww..', 'kwrrrrrrrwk.', '.wrrrrrrrw..', 'kwwrrrrrwwk.', '.wwwrrrwww..', 'kwwwwrwwwwk.', '.wwwwwwwww..', 'k.k.k.k.k.k.'],
    stampNone: ['............', '.l.l.l.l.l..', '............', '.l.......l..', '............', '.l.......l..', '............', '.l.......l..', '............', '.l.l.l.l.l..'],
    coin: ['...kkkkkk...', '..kggggggk..', '.kggggggGGk.', 'kgggkkkkgGGk', 'kgggk..kgGGk', 'kgggk..kgGGk', 'kgggkkkkgGGk', '.kgggggGGGk.', '..kGGGGGGk..', '...kkkkkk...'],
    sun: ['....g....', '.g..G..g.', '..g.G.g..', '...ggg...', 'gGGgggGGg', '...ggg...', '..g.G.g..', '.g..G..g.', '....g....'],
    moon: ['...wwww..', '..wwwl...', '.wwwl....', '.wwwl....', '.wwwl....', '.wwwwl..w', '..wwwwww.', '...wwww..'],
    rain: ['...llll....', '..lwwwwl...', '.lwwwwwwll.', 'lwwwwwwwwwl', 'lwwwwwwwwwl', '.lllllllll.', '..b..b..b..', '.b..b..b...'],
    snow: ['....B....', '.B..B..B.', '..B.B.B..', '...BBB...', 'BBBBwBBBB', '...BBB...', '..B.B.B..', '.B..B..B.', '....B....'],
    torii: ['kkkkkkkkkkkk', '.rrrrrrrrrr.', '...r....r...', '.RRRRRRRRRR.', '...r....r...', '...r....r...', '...r....r...', '...r....r...', '..kk....kk..'],
    toriiNone: ['llllllllllll', '.llllllllll.', '...l....l...', '.llllllllll.', '...l....l...', '...l....l...', '...l....l...', '...l....l...', '..ll....ll..'],
    ice: ['....wwww....', '...wwwwww...', '..wrrwwwww..', '..wrrrrwww..', '.kkkkkkkkkk.', '.kBBBBBBBBk.', '..kBwBBBBk..', '..kBwBBBBk..', '...kBBBBk...', '...kkkkkk...'],
    tin: ['...kkkkkk...', '..kggggggk..', '..kkkkkkkk..', '..kvvvvvvk..', '..kvwwwwvk..', '..kvwVVwvk..', '..kvwwwwvk..', '..kvvvvvvk..', '..kVVVVVVk..', '...kkkkkk...'],
    chest: ['............', '.kkkkkkkkkk.', '.kddddddddk.', '.kttttttttk.', '.kkkkkkkkkk.', '.ktttwwtttk.', '.kdddwwdddk.', '.kttttttttk.', '.kkkkkkkkkk.', '............'],
    board: ['kkkkkkkkkkkk', 'kyykyykyykyk', 'kkkkkkkkkkkk', 'kykwykyykyyk', 'kkkkkkkkkkkk', 'kyykyykwkyyk', 'kkkkkkkkkkkk', 'kyykyykyykyk', 'kkkkkkkkkkkk', '.oo......oo.'],
    pin: ['...kkkkkk...', '..krrrrrrk..', '.krwwrrrrrk.', '.krwrrrrrrk.', '.krrrrrrrrk.', '.krrrrrrrrk.', '..krrrrrrk..', '...krrrrk...', '....krrk....', '....krrk....', '.....kk.....', '............'],
    wrench: ['.........kk.', '........kl.k', '.......kll.k', '......klllk.', '.....klllk..', '....klllk...', '...klllk....', '..klllk.....', '.klllk......', 'kllk........', 'kkk.........'],
    satchel: ['...kkkkkk...', '..kk....kk..', '.kkkkkkkkkk.', '.kttttttttk.', '.kttttttttk.', '.kkkkkkkkkk.', '.kddddggddk.', '.kddddggddk.', '.kddddddddk.', '.kkkkkkkkkk.'],
    gear: ['.....kk.....', '.k..kllk..k.', 'klkkllllkklk', '.kllllllllk.', '..kllkkllk..', 'kkllk..kllkk', 'kkllk..kllkk', '..kllkkllk..', '.kllllllllk.', 'klkkllllkklk', '.k..kllk..k.', '.....kk.....'],
    paint: ['...kkkkkk...', '..krrrrrrk..', '.kkkkkkkkkk.', '.kllllllllk.', '.klrrrrrrlk.', '.klrrrrrrlk.', '.kllllllllk.', '.kllllllllk.', '.kkkkkkkkkk.', '............'],
    fish: ['............', '.......kkk..', '.kk..kkBBBk.', 'kBBkkBBBBBBk', '.kBBBBBBkBBk', '.kBBBBwwwwwk', 'kBBkkwwwwwk.', '.kk..kkkkk..', '............'],
    ink: ['....kkkk....', '....kddk....', '...kkkkkk...', '..kbbbbbbk..', '..kbbbbbbk..', '.kbbwwwwbbk.', '.kbbwbbwbbk.', '.kbbwwwwbbk.', '.kbbbbbbbbk.', '.kkkkkkkkkk.'],
    paper: ['............', '.kkkkkkkkkk.', '.kwwwwwwwwk.', '.klllllllk..', '.kwwwwwwwwk.', '.klllllllk..', '.kwwwwwwwwk.', '.kdddddddk..', '.kkkkkkkkkk.', '............'],
    soup: ['....w..w....', '...w..w.....', '....w..w....', '.kkkkkkkkkk.', '.kyyyyyyyyk.', '.kryyyyoyrk.', '..krrrrrrk..', '..krrrrrrk..', '...kkkkkk...', '............'],
    page: ['.kkkkkkkk...', '.kwwwwwwkk..', '.kwbbbbwwk..', '.kwwwwwwwk..', '.kwbbbbbwk..', '.kwwwwwwwk..', '.kwbbbwwwk..', '.kwwwwwwwk..', '.kkkkkkkkk..'],
    branch: ['.......rw...', '.....rwwr...', '...kkkrw....', '..rwkrw.....', '.rwwkk......', '.rwkkrw.....', '...kkrwwr...', '..kk..rw....', '.kk.........', 'kk..........'],
    oil: ['...kkkkkk...', '.kkddddddkk.', '.kkkkkkkkkk.', '.koooooook.', '.koooooook.', '.kkkkkkkkkk.', '.koooooook.', '.koooooook.', '.kkkkkkkkkk.'],
    bottle: ['.....dd.....', '.....kk.....', '....kvvk....', '....kvvk....', '...kvwwvk...', '...kvwwvk...', '...kvwwvk...', '...kvvvvk...', '...kkkkkk...'],
    lantern: ['.....kk.....', '...kkkkkk...', '..krrrrrrk..', '.krrrggrrrk.', '.krrggggrrk.', '.krrggggrrk.', '.krrrggrrrk.', '..krrrrrrk..', '...kkkkkk...', '.....kk.....'],
    // a ferry port, and the ferry itself, for the map (prompt 15)
    anchor: ['...kkkkkk...', '..kbbbbbbk..', '.kbbbwwbbbk.', 'kbbbwbbwbbbk', 'kbbbbwwbbbbk', 'kbbwwwwwwbbk', 'kbbbbwwbbbbk', 'kbwbbwwbbwbk', 'kbbwbwwbwbbk', '.kbbwwwwbbk.', '..kbbbbbbk..', '...kkkkkk...'],
    anchorNone: ['...llllll...', '..l......l..', '.l...ll...l.', 'l...l..l...l', 'l....ll....l', 'l..llllll..l', 'l....ll....l', 'l.l..ll..l.l', 'l..l.ll.l..l', '.l..llll..l.', '..l......l..', '...llllll...'],
    ship: ['.....kk.....', '.....kRk....', '...kkkkkkk..', '...kwbwbwkk.', 'kkkkkkkkkkkk', 'kwwwwwwwwwwk', '.kbbbbbbbbk.', '..kkkkkkkk..'],
    box: ['...kkkkkk...', '..kkkkkkkk..', '.kkkkkkkkkk.', '..krrrrrrk..', '..krkkkkrk..', '..krrrrrrk..', '..krwwwwrk..', '..krwwwwrk..', '..krrrrrrk..', '..kRRRRRRk..', '..kkkkkkkk..'],
  };
  // these sit on all sorts of colours, so they get a dark edge of their own
  const EDGED = new Set(['sun', 'moon', 'rain', 'snow']);
  const made = {};
  CP.Icons = {
    has: name => !!ART[name],
    get(name) {
      if (made[name]) return made[name];
      const rows = ART[name], c = document.createElement('canvas'), g = c.getContext('2d'), edge = EDGED.has(name) ? 1 : 0;
      c.width = Math.max(...rows.map(r => r.length)) + edge * 2;
      c.height = rows.length + edge * 2;
      if (edge) {
        g.fillStyle = INK.k;
        rows.forEach((row, y) => [...row].forEach((ch, x) => { if (INK[ch]) g.fillRect(x, y + 1, 3, 1), g.fillRect(x + 1, y, 1, 3); }));
      }
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (INK[ch]) { g.fillStyle = INK[ch]; g.fillRect(x + edge, y + edge, 1, 1); } }));
      return made[name] = c;
    },
    // a copy for the screen around the picture: it's scaled up there by the stylesheet
    node(name, className = '') {
      const from = CP.Icons.get(name), c = document.createElement('canvas');
      c.width = from.width;
      c.height = from.height;
      c.className = 'pix ' + className;
      c.getContext('2d').drawImage(from, 0, 0);
      return c;
    },
  };
}
