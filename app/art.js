// 128bitcalculator's pixel art. Everything is drawn in code from the theme's own colours, so
// icons, keycaps and the header scene all follow the colour picker.
//   ART.icon('pan')   → inline SVG sprite (16×16)
//   ART.glyph('pi')   → math symbol the pixel font doesn't have (8×8, sized to the text)
//   ART.train()       → send the freight train through the header
window.ART = (() => {
  const root = document.documentElement;
  const v = n => getComputedStyle(root).getPropertyValue('--' + n).trim();
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((c, i) => Math.round(c + (y[i] - c) * t).toString(16).padStart(2, '0')).join(''); };

  /* ---------- sprites ---------- */
  // One letter per colour. Capital = lit side, lower case = body, third letter = shaded side.
  const INKS = {
    k: '#0a0a12',
    O: 'color-mix(in srgb,var(--orange) 55%,#fff)', o: 'var(--orange)', q: 'color-mix(in srgb,var(--orange) 62%,#1a0a2a)',
    T: 'color-mix(in srgb,var(--teal) 50%,#fff)', t: 'var(--teal)', d: 'color-mix(in srgb,var(--teal) 55%,#0a0a2a)',
    B: 'color-mix(in srgb,var(--blue) 50%,#fff)', b: 'var(--blue)', p: 'color-mix(in srgb,var(--blue) 55%,#0a0a2a)',
    w: '#ffffff', W: '#d5d9ec', g: '#9aa0bd', s: '#5b6080', S: '#34384f',
    R: '#ff9a8a', r: '#ee4b4b', u: '#9c1f3c', Y: '#fff3b0', y: '#ffd23f', a: '#d98a1f',
    N: '#d9a066', n: '#a5673f', m: '#663931', E: '#a8f07a', e: '#4cc04a', f: '#1f7a4a',
    l: 'var(--lcd)', L: 'var(--lcd-ink)'
  };
  const ICONS = {
    calc: `
..kkkkkkkkkkkk..
.kOOOOOOOOOOook.
.kOkkkkkkkkkkqk.
.kOklllllllLkqk.
.kOkllLlLLlLkqk.
.kOkllLlLllLkqk.
.kOkkkkkkkkkkqk.
.kOooooooooooqk.
.kowWowWowWoTtk.
.kogsogsogsotdk.
.kooooooooooqqk.
.kowWowWowWoRrk.
.kogsogsogsoruk.
.kqqqqqqqqqqqqk.
..kkkkkkkkkkkk..
................`,
    graph: `
kkkkkkkkkkkkkkkk
kSSSSSSSSSSSSSSk
kSWSSSSSSSSSSOSk
kSWSSSSSSSSSSOSk
kSWSSTTSSSSSOoSk
kSWSTttTSSSSOoSk
kSWTtSStTSSOoqSk
kSWtdSSStTOoqSSk
kSWdSSSSSoTqSSSk
kSWSSSSSOotTSSSk
kSWSSSSOoqSttSTk
kSWSSOOoqSSdttdk
kSWoooqSSSSSddSk
kSwwwwwwwwwwwwSk
kSSSSSSSSSSSSSSk
kkkkkkkkkkkkkkkk`,
    pan: `
................
...kkkkkk.......
..kssggggkk.....
.ksSSSSSSggk....
.ksSwwwwSSSgk...
kgSwwwYYwwSSk...
kgSwwYyyawwSk...
kgSwwyyyaWwSk...
kgSSwwaaWwwSkk..
.ksSWwwwwwWSknk.
.kgSSWWwwWSSkNnk
..kgsSSSSSSkkkNn
...kkggsskk..kkN
.....kkkk......k
................
................`,
    bars: `
................
...........kkkk.
...........kOok.
...........kOoqk
......kkkk.kOoqk
......kTtk.kOoqk
......kTtdkkOoqk
......kTtdkkOoqk
.kkkk.kTtdkkOoqk
.kBbk.kTtdkkOoqk
.kBbpkkTtdkkOoqk
.kBbpkkTtdkkOoqk
.kBbpkkTtdkkOoqk
kkkkkkkkkkkkkkkk
kWWggggggggggssk
kkkkkkkkkkkkkkkk`,
    palette: `
.....kkkkkkk....
...kkNNNNNNNkk..
..kNNNRrNNyYNNk.
.kNNNNrrNNyyNNnk
.kNBbNNNNNNNNNnk
kNNbbNNNNNNEeNnk
kNNNNNNNNNNeeNnk
kNTtNNNkkkNNNnk.
kNttNNk..kNNnk..
kNNNNNk...kkk...
.kNOoNNkk.......
.kNooNNNNkk.....
..knNNNNNnnk....
...kknnnnnk.....
.....kkkkk......
................`,
    clock: `
.....kkkkkk.....
...kkOOOOookk...
..kOowwwwwwoqk..
.kOwwwwkkwwwwqk.
.kowwwwkkwwwWqk.
kOwwwwwkkwwwwWqk
kowwwwwkkwwwwWqk
kowkwwwkkwwwkWqk
kowwwwwwrrwwwWqk
kowwwwwwwrrwWWqk
kowwwwwwwwrrWgqk
.kowwwwwwwwwWqk.
.kqwwwwkkwWWgqk.
..kqqWWWWWggqk..
...kkqqqqqqkk...
.....kkkkkk.....`,
    swap: `
................
....kk..........
...kTTk....kkkk.
..kTttTk...kOok.
.kTttttTk..kOok.
kTttttttTk.kOok.
kkkkttkkkk.kOok.
...kttk....kOok.
...kttk....kook.
...kttk.kkkkookk
...kttk.kOoooooq
...kttk..kOoooqk
...kddk...kooqk.
...kkkk....kqk..
............k...
................`,
    butter: `
................
................
.....kkkkkkkkkk.
....kYYYYYYYYYYk
...kYYYYYYYYYYak
..kYYYYYYYYYYyak
.kYYYYkYYYYYyyak
kkkkkkkkkkkkyyak
kyyyykyyyyykyyak
kyyyykyyyyykyakk
kyyyykyyyyykakWk
kaaaakaaaaakkWWk
kkkkkkkkkkkkWWWk
kWWWWWWWWWWWWWgk
.kggggggggggggk.
..kkkkkkkkkkkk..`,
    ruler: `
................
...........kkk..
..........kYyyk.
.........kYyyyak
........kYkyyyak
.......kYyykyak.
......kYkyyyak..
.....kYyykyak...
....kYkyyyak....
...kYyykyak.....
..kYkyyyak......
.kYyykyak.......
.kyyyyak........
..kyyak.........
...kkk..........
................`,
    weight: `
......kkkk......
.....kWggsk.....
.....kgkksk.....
.....kgkksk.....
....kkkkkkkk....
...kggggggssk...
..kWgggggggssk..
..kWggkgkggssk..
.kWgggkkggggssk.
.kWgggkkggggssk.
.kWgggkgkgggssk.
kWggggggggggsssk
kWggggggggggsssk
kgssssssssssSSSk
kSSSSSSSSSSSSSSk
.kkkkkkkkkkkkkk.`,
    temp: `
......kkkk......
.....kwWWgk.....
.....kwSSgkkk...
.....kwSSgk.....
.....kwSSgkk....
.....kwRrgk.....
.....kwRrgkkk...
.....kwRrgk.....
.....kwRrgkk....
.....kwRrgk.....
....kwkRrkgk....
...kwkRRrrkgk...
...kwRwRrrugk...
...kwRRrrrugk...
....kgkuuukk....
.....kkkkkk.....`,
    speed: `
................
......kkkkk.....
.....kBBBbBk....
....kBwkBBbpk...
...kBwBkBBBbpk..
.kkkkkkkkkkkkkk.
kRRRRRRRRRRRRRrk
kYrrrrrrrrrrrryk
krrrkkkrrkkkrrrk
kuukgggkkgggkuuk
kkkkgwgkkgwgkkk.
...kgggkkgggk...
....kkk..kkk....
................
................
................`,
    area: `
................
kkkkkkkkkkkkkkkk
kEEEEEEkTTTTTTTk
kEeeeeekTttttttk
kEeeeeekTttttttk
kEeefefkTttttddk
kEfefefkTdtdtddk
kkkkkkkkTtttttdk
kOOOOOOkkkkkkkkk
kOoooookBBBBBBBk
kOoooookBbbbbbbk
kOoqoqokBbbbpbpk
kOqoqoqkBpbpbppk
kOqqqqqkBppppppk
kkkkkkkkkkkkkkkk
................`,
    cube: `
.......kk.......
.....kkBBkk.....
...kkBwBBBBkk...
.kkBwBBBBBBBBkk.
kBBBBBBBBBBBBBpk
kbbkkBBBBBBkkppk
kbbbbkkBBkkppppk
kbwbbbbkkppppppk
kbwbbbbbkppppppk
kbbbbbbbkppppppk
kbbbbbbbkppppppk
kbbbbbbbkpppppkk
.kkbbbbbkpppkk..
...kkbbbkpkk....
.....kkbkk......
.......kk.......`,
    glass: `
.kkkkkkkkkkkkkk.
.kNNNNNNNnnnnmk.
.kkkkkkkkkkkkkk.
..kwB......Bgk..
..kwByyyyyyBgk..
...kwYyyyyagk...
....kwYyyagk....
.....kwyagk.....
.....kwy.gk.....
....kwByBBgk....
...kwBByBBBgk...
..kwBBByYBBBgk..
..kwBYyyyyaBgk..
.kkkkkkkkkkkkkk.
.kNNNNNNNnnnnmk.
.kkkkkkkkkkkkkk.`,
    fuel: `
................
.kkkkkkkkk......
kRRRRRRRrrk.kk..
kRkkkkkkkrkkrrk.
kRkBBBBbkrk.krrk
kRkBBbbbkrkkkkrk
kRkkkkkkkrkrkkrk
kRrrrrrrrukkrkrk
kRrrwwwrruk.krrk
kRrrwrrrruk.krrk
kRrrwwrrruk.krrk
kRrrwrrrrukkkrk.
kRrrwrrrrukrrrk.
kruuuuuuuuk.kk..
kkkkkkkkkkkk....
kSSSSSSSSSSk....`,
    disk: `
kkkkkkkkkkkkkkk.
kBbkWWWWWWkkkbpk
kBbkWWWWWWkBkbpk
kBbkWWWWWWkBkbpk
kBbkggggggkkkbpk
kBbbkkkkkkkbbbpk
kBbbbbbbbbbbbbpk
kBbkkkkkkkkkkbpk
kBbkwwwwwwwwkbpk
kBbkwrrrrrrwkbpk
kBbkwwwwwwwwkbpk
kBbkwggggggwkbpk
kBbkwwwwwwwwkbpk
kBbkwggggwwwkppk
kppkWWWWWWWWkppk
kkkkkkkkkkkkkkkk`,
    bolt: `
........kkkkkkk.
.......kYYYYyk..
......kYYYyyk...
.....kYYYyyk....
....kYYYyyk.....
...kYYYyyykkkk..
..kYYYyyyyyyk...
..kkkkkYyyyk....
.....kYyyyk.....
.....kYyyk......
....kYyyk.......
....kyyk........
...kyak.........
...kak..........
...kk...........
................`,
    gauge: `
.....kkkkkk.....
...kkWWWWggkk...
..kWgwwwwwwgsk..
.kWwwwwwwwwwwsk.
.kgwewwwwwwrwsk.
kWweewwwwwrrwwsk
kgweewwwwkwrrwsk
kgwewwwwkkwwrwsk
kgwwwwwkkwwwwwsk
kgwwwwkkwwwwwwsk
kgwwwwwwwwwwwwsk
.kgwwskkkkkswsk.
.ksgwwwwwwwwssk.
..kssggggggssk..
...kkkNnnmkkk...
.....kkkkkk.....`,
    angle: `
................
..............k.
.............kOk
............kOok
..........kkOok.
.........kOook..
........kOook...
.......kOookk...
......kOookTk...
.....kOook.kTk..
....kOook..kTk..
...kOook....kTk.
..kOoookkkkkkkkk
.kOoooooooooooqk
.kqqqqqqqqqqqqqk
..kkkkkkkkkkkkk.`
  };
  // Math symbols missing from Press Start 2P, on the same 8×8 cell with 1px of breathing room.
  const GLYPHS = {
    root: ['...#####', '...#....', '...#....', '#..#....', '##.#....', '.###....', '..##....', '........'],
    pi: ['........', '#######.', '#######.', '.##.##..', '.##.##..', '.##.###.', '##...##.', '........'],
    minus: ['........', '........', '........', '.######.', '.######.', '........', '........', '........'],
    sum: ['#######.', '##...##.', '.##.....', '..##....', '.##.....', '##...##.', '#######.', '........'],
    delta: ['...#....', '..###...', '..#.#...', '.##.##..', '.#...#..', '##...##.', '#######.', '........'],
    sigma: ['........', '.######.', '##.##...', '##..##..', '##..##..', '##..##..', '.####...', '........'],
    xbar: ['.#####..', '........', '##...##.', '.##.##..', '..###...', '.##.##..', '##...##.', '........'],
    down: ['........', '........', '##...##.', '.##.##..', '..###...', '...#....', '........', '........'],
    up: ['........', '........', '...#....', '..###...', '.##.##..', '##...##.', '........', '........']
  };
  // Runs of same-coloured pixels become one path per colour, so a sprite is a handful of nodes.
  function paths(rows, fill){
    const d = {};
    rows.forEach((row, y) => { for (let x = 0; x < row.length;){ const c = row[x]; let n = 1; while (row[x + n] === c) n++; if (c !== '.') d[c] = (d[c] || '') + `M${x} ${y}h${n}v1h-${n}z`; x += n; } });
    return Object.entries(d).map(([c, p]) => `<path style="fill:${fill(c)}" d="${p}"/>`).join('');
  }
  const cache = {};
  const icon = n => cache[n] ||= `<svg class="spr" viewBox="0 0 16 16" aria-hidden="true">${paths(ICONS[n].trim().split('\n'), c => INKS[c])}</svg>`;
  const glyph = n => cache['g' + n] ||= `<svg class="gl" viewBox="0 0 8 8" aria-hidden="true">${paths(GLYPHS[n], () => 'currentColor')}</svg>`;

  /* ---------- keycaps & frames: 24×24 nine-slice sprites ---------- */
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // Distance outside a rounded pixel corner of radius r (stepped, not anti-aliased).
  const inside = (x, y, w, h, r) => { const dx = Math.max(r - x - .5, x + .5 - (w - r), 0), dy = Math.max(r - y - .5, y + .5 - (h - r), 0); return dx * dx + dy * dy <= r * r + .3; };
  function cap(c, down){
    const S = 24, cv = canvas(S, S), g = cv.getContext('2d'), lip = down ? 1 : 4, top = down ? 3 : 0;
    const lit = mix(c, '#ffffff', .42), hi = mix(c, '#ffffff', .2), lo = mix(c, '#05051a', .2), side = mix(c, '#05051a', .5), foot = mix(c, '#05051a', .68), rim = mix(c, '#05051a', .84);
    const dot = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){
      if (y < top || !inside(x, y - top, S, S - top, 4)) continue;
      const fx = x - 1, fy = y - top - 1, fw = S - 2, fh = S - top - 2 - lip;             // the face, inside the rim
      if (!inside(fx, fy, fw, fh + lip, 3) || fx < 0 || fy < 0 || fx >= fw || fy >= fh + lip){ dot(x, y, rim); continue; }
      if (fy >= fh || !inside(fx, fy, fw, fh, 3)){ dot(x, y, fy >= fh + lip - 1 ? foot : side); continue; } // front wall of the key
      if (fy === 0 || !inside(fx, fy - 1, fw, fh, 3)){ dot(x, y, lit); continue; }           // lit top edge
      if (fx === 0){ dot(x, y, hi); continue; }
      if (fx === fw - 1 || fy === fh - 1){ dot(x, y, lo); continue; }
      const t = fy / 7, b = BAYER[y & 3][x & 3] / 16;                                          // dithered sheen falling off from the top
      dot(x, y, t < 1 && 1 - t > b + .08 ? hi : fy >= fh - 4 && (fy - fh + 5) / 6 > b ? lo : c);
    }
    if (!down){ dot(3, 3, '#ffffff'); dot(4, 3, '#ffffff'); dot(3, 4, '#ffffff'); }              // glint
    return cv.toDataURL();
  }
  // Card frame: bevelled metal with a rivet in each corner.
  function frame(panel, line){
    const S = 24, cv = canvas(S, S), g = cv.getContext('2d'), box = (i, c) => { g.fillStyle = c; g.fillRect(i, i, S - 2 * i, S - 2 * i); };
    const hi = mix(line, '#ffffff', .28), lo = mix(line, '#05051a', .45);
    box(0, mix(panel, '#05051a', .75)); box(1, lo); g.fillStyle = hi; g.fillRect(1, 1, S - 3, 1); g.fillRect(1, 1, 1, S - 3);
    box(2, line); box(3, line); box(4, mix(panel, '#05051a', .55)); box(5, panel);
    g.fillStyle = panel; g.fillRect(5, 5, S - 10, S - 10);
    [[0, 0], [S - 1, 0], [0, S - 1], [S - 1, S - 1]].forEach(([x, y]) => g.clearRect(x, y, 1, 1));
    [[2, 2], [S - 4, 2], [2, S - 4], [S - 4, S - 4]].forEach(([x, y]) => { g.fillStyle = lo; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); });
    return cv.toDataURL();
  }
  // LCD bezel: thick plastic rim, then glass sunk below it, shaded from the top-left.
  function bezel(key, lcd){
    const S = 32, cv = canvas(S, S), g = cv.getContext('2d'), box = (i, c) => { g.fillStyle = c; g.fillRect(i, i, S - 2 * i, S - 2 * i); };
    box(0, mix(key, '#05051a', .8)); box(1, mix(key, '#05051a', .35)); g.fillStyle = mix(key, '#ffffff', .3); g.fillRect(1, 1, S - 3, 1); g.fillRect(1, 1, 1, S - 3);
    box(2, key); box(5, mix(key, '#05051a', .8)); box(6, lcd);
    const e = (a, c) => { g.fillStyle = c; g.fillRect(6, 6 + a, S - 12, 1); g.fillRect(6 + a, 6, 1, S - 12); };
    e(2, mix(lcd, '#000000', .06)); e(1, mix(lcd, '#000000', .14)); e(0, mix(lcd, '#000000', .28));
    g.fillStyle = mix(lcd, '#ffffff', .35); g.fillRect(7, S - 7, S - 13, 1); g.fillRect(S - 7, 7, 1, S - 13);
    [[0, 0], [S - 1, 0], [0, S - 1], [S - 1, S - 1]].forEach(([x, y]) => g.clearRect(x, y, 1, 1));
    return cv.toDataURL();
  }
  function paint(){
    const set = (k, url) => root.style.setProperty('--' + k, `url(${url})`);
    const key = v('key'), line = v('line'), acc = v('orange'), sec = v('teal'), thi = v('blue'), panel = v('panel');
    const op = mix(key, sec, .34);
    Object.entries({ num: mix(key, '#ffffff', .05), op, fn: mix(line, '#ffffff', .02), acc, thi, sec }).forEach(([n, c]) => { root.style.setProperty('--face-' + n, c); set('cap-' + n, cap(c)); set('cap-' + n + '-dn', cap(c, true)); });
    set('frame', frame(panel, line)); set('bezel', bezel(line, v('lcd')));
    scene.recolour();
  }

  /* ---------- header scene: dusk on the main line ---------- */
  // Drawn at 1 art pixel = 2 CSS pixels. Sky, hills and track are painted once; only stars and
  // the train are redrawn, and nothing runs while the app is hidden.
  const scene = (() => {
    const CALM = matchMedia('(prefers-reduced-motion: reduce)');
    let cv, g, back, W = 0, H = 0, C = {}, stars = [], x = null, timer = null, tick = 0;
    const R = (c, a, b, w, h, ctx = g) => { ctx.fillStyle = c; ctx.fillRect(a | 0, b | 0, w, h); };
    function mount(el){ cv = document.createElement('canvas'); cv.className = 'scene'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); g = cv.getContext('2d'); size(); new ResizeObserver(size).observe(el); document.addEventListener('visibilitychange', () => { if (document.hidden){ clearInterval(timer); timer = null; } else idle(); }); idle(); setInterval(() => { if (!document.hidden) train(); }, 45000); setTimeout(train, 1200); }
    function size(){ const r = cv.parentNode.getBoundingClientRect(), w = Math.round(r.width / 2), h = Math.round(r.height / 2); if (!w || (w === W && h === H)) return; W = cv.width = w; H = cv.height = h; recolour(); }
    function recolour(){
      if (!cv || !W) return;
      const bg = v('bg'), acc = v('orange'), sec = v('teal'), thi = v('blue'), ink = v('ink'), dusk = mix(bg, acc, .62), mid = mix(bg, mix(acc, '#c2188a', .7), .42);
      C = { bg, acc, sec, thi, ink, rail: mix(bg, '#c8cce0', .62), tie: mix(bg, '#6b4a3a', .7), bed: mix(bg, '#4a4658', .6), dark: mix(bg, '#000000', .45) };
      back = canvas(W, H); const b = back.getContext('2d'), gy = H - 6;
      for (let y = 0; y < gy; y++){ // two-step dithered sky
        const t = Math.min(1, y / (gy - 8)) * 2, a = t < 1 ? bg : mid, z = t < 1 ? mid : dusk, f = t % 1;
        for (let i = 0; i < W; i++) R(f > BAYER[y & 3][i & 3] / 16 ? z : a, i, y, 1, 1, b);
      }
      const sx = Math.round(W * .7), sy = gy - 9, sun = mix(acc, '#fff2c0', .6); // setting sun, sliced by haze
      for (let y = -8; y <= 8; y++){ const w = Math.round(Math.sqrt(72 - y * y)); if (y > 1 && y % 3 === 0) continue; R(y < -3 ? mix(sun, '#ffffff', .4) : sun, sx - w, sy + y, w * 2, 1, b); }
      const ridge = (amp, base, f, c, lit) => { for (let i = 0; i < W; i++){ const h = Math.round(base + amp * (Math.sin(i * f) + .6 * Math.sin(i * f * 2.3 + 1.7) + .3 * Math.sin(i * f * 5.1))), y = gy - h; R(c, i, y, 1, h, b); if (lit) { R(lit, i, y, 1, 1, b); if ((i + y) & 1) R(lit, i, y + 1, 1, 1, b); } } };
      ridge(3.2, 9, .055, mix(mid, sec, .22), mix(dusk, sec, .35));
      ridge(1.8, 4, .11, mix(C.dark, sec, .16), mix(mid, sec, .3));
      for (let i = 6; i < W; i += 13){ const h = 4 + (i * 7 % 4); for (let k = 0; k < h; k++){ const w = 1 + (k >> 1); R(C.dark, i - (w >> 1), gy - h + k, w, 1, b); } } // pines
      R(C.bed, 0, gy, W, 6, b); for (let i = 0; i < W; i++) if ((i * 7 + 3) % 5 < 2) R(mix(C.bed, '#ffffff', .12), i, gy + 3 + (i % 3), 1, 1, b);
      for (let i = 1; i < W; i += 5) R(C.tie, i, gy + 2, 3, 2, b);
      R(C.rail, 0, gy + 1, W, 1, b); R(mix(C.rail, '#000000', .45), 0, gy + 2, W, 1, b);
      stars = Array.from({ length: Math.round(W / 9) }, (_, i) => [(i * 47 + 11) % W, (i * 29 + 5) % Math.max(4, H - 26), i % 7]);
      draw();
    }
    const wheels = (a, y, list) => list.forEach(o => { R('#0a0a12', a + o, y - 2, 3, 3); R('#9aa0bd', a + o + 1, y - 1, 1, 1); });
    function loco(a, y){ // wide-cab freight engine, nose to the right
      const c = C.acc, hi = mix(c, '#ffffff', .45), lo = mix(c, '#05051a', .4), K = '#0a0a12';
      R(K, a, y - 12, 34, 11); R(K, a + 27, y - 14, 8, 13); R(K, a + 34, y - 9, 5, 8);
      R(c, a + 1, y - 11, 26, 7); R(hi, a + 1, y - 11, 26, 1); R(lo, a + 1, y - 5, 26, 1);
      R('#ffffff', a + 1, y - 8, 26, 1);                                                       // stripe
      for (let i = 3; i < 16; i += 3) R(lo, a + i, y - 10, 2, 1);                              // grilles
      R('#5b6080', a + 5, y - 13, 5, 1); R('#5b6080', a + 13, y - 13, 5, 1);                   // fans
      R(c, a + 28, y - 13, 6, 9); R(hi, a + 28, y - 13, 6, 1); R('#bfe9ff', a + 29, y - 11, 2, 3); R('#bfe9ff', a + 32, y - 11, 2, 3); R('#ffffff', a + 32, y - 11, 1, 1);
      R(c, a + 34, y - 8, 4, 5); R(hi, a + 34, y - 8, 4, 1); R(lo, a + 28, y - 5, 10, 1);
      R('#fff3b0', a + 37, y - 7, 1, 2); R('#34384f', a + 1, y - 3, 36, 1); R('#5b6080', a + 13, y - 3, 10, 2);
      wheels(a, y, [2, 6, 10, 25, 29, 33]);
      for (let i = 0; i < 9; i++) if ((i + tick) % 2) R('#fff3b0', a + 39 + i, y - 6 - (i >> 2), 1, 1 + (i >> 2) * 2); // headlight
    }
    function car(a, y, kind){
      const c = [C.sec, C.thi, mix(C.acc, '#7a3a2a', .6), mix(C.sec, '#8a8fa8', .6)][kind], hi = mix(c, '#ffffff', .4), lo = mix(c, '#05051a', .45), K = '#0a0a12';
      R(K, a - 3, y - 3, 3, 1);
      if (kind === 1){ R(K, a, y - 10, 24, 8); R(K, a + 9, y - 12, 6, 2); R(c, a + 1, y - 9, 22, 6); R(hi, a + 2, y - 9, 20, 1); R('#ffffff', a + 3, y - 8, 7, 1); R(lo, a + 1, y - 4, 22, 1); R(c, a + 10, y - 11, 4, 1); [6, 17].forEach(i => R(lo, a + i, y - 9, 1, 6)); }
      else { R(K, a, y - 12, 24, 11); R(c, a + 1, y - 11, 22, 8); R(hi, a + 1, y - 11, 22, 1); R(lo, a + 1, y - 4, 22, 1); for (let i = 3; i < 23; i += 3) R(lo, a + i, y - 10, 1, 6); if (kind !== 3){ R(lo, a + 9, y - 10, 6, 6); R(hi, a + 9, y - 10, 1, 6); } else for (let i = 1; i < 23; i += 2) R('#34384f', a + i, y - 12, 2, 1); }
      R('#34384f', a + 1, y - 3, 22, 1); wheels(a, y, [2, 6, 15, 19]);
    }
    const CARS = 5, LEN = 40 + CARS * 27;
    function draw(){
      if (!back) return;
      g.drawImage(back, 0, 0);
      stars.forEach(([a, b, p]) => { const on = (tick + p) % 7; if (on > 1) R(on > 4 ? C.ink : mix(C.bg, C.ink, .5), a, b, 1, 1); });
      if (x !== null && H >= 36){ const y = H - 5; for (let i = 0; i < CARS; i++) car(x - (i + 1) * 27, y, [0, 1, 3, 2, 1][i]); loco(x, y); }
    }
    function idle(){ clearInterval(timer); timer = null; draw(); if (!CALM.matches) timer = setInterval(() => { tick++; draw(); }, 700); }
    function train(){
      if (!cv || x !== null || H < 36) return;
      if (CALM.matches) return;
      x = -44; clearInterval(timer);
      timer = setInterval(() => { tick++; x += 3; if (x - LEN > W){ x = null; idle(); return; } draw(); }, 50);
    }
    return { mount, recolour, train };
  })();

  paint(); // before first paint, so keys never flash unstyled
  addEventListener('themechange', paint);
  return { icon, glyph, train: () => scene.train(), mount: el => scene.mount(el), ICONS };
})();
