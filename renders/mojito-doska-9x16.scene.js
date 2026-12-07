// Classic Mojito — chalk recipe, empty glass to finished cocktail. 9:16, 65 s.
const GT = 520, GB = 960;                                   // glass top / bottom (inner)
const xl = y => 400 + 22 * (y - GT) / (GB - GT) + 7;        // inner left wall at height y
const xr = y => 650 - 22 * (y - GT) / (GB - GT) - 7;        // inner right wall
function hatch(yTop, yBot, p, color) {                      // chalk fill between two levels
  const ys = []; for (let y = yBot - 6; y >= yTop; y -= 24) ys.push(y);
  ys.forEach((y, i) => stroke(line([xl(y) + 4, y], [xr(y - 8) - 4, y - 8]), seg(p, i / ys.length, (i + 1) / ys.length), { color, width: 2 }));
}
function leaf(cx, cy, r, ang) {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * 2 * Math.PI;
    const lx = r * Math.cos(a), ly = r * .45 * Math.sin(a) * Math.abs(Math.cos(a / 2) + .3);
    pts.push([cx + lx * Math.cos(ang) - ly * Math.sin(ang), cy + lx * Math.sin(ang) + ly * Math.cos(ang)]); }
  return pts;
}
function wedge(cx, cy, r) {                                   // half lime, flat side up
  const pts = [[cx - r, cy]];
  for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; pts.push([cx - r * Math.cos(a), cy + r * .8 * Math.sin(a)]); }
  pts.push([cx - r, cy]); return pts;
}
const item = (n, text, p, col) => write(`${n}. ${text}`, 55, 330 + (n - 1) * 62, p, { size: 34, color: col });
const into = (n, to, p, col) => arrow([360, 320 + (n - 1) * 62], to, p, { color: col, ctrl: [(360 + to[0]) / 2, Math.min(320 + (n - 1) * 62, to[1]) - 30] });

scene({
  size: [720, 1280], audio: 'silence.wav',
  beats: [
    { at: 0, say: 'title', draw: p => {
        write('Classic Mojito', 360, 200, seg(p, 0, .6), { size: 66, color: C.yellow, center: true });
        stroke(curve([150, 222], [570, 220], [360, 234]), seg(p, .6, .75), { color: C.yellow, width: 4 });
        write('1 glass  ·  5 min', 360, 270, seg(p, .75, 1), { size: 34, center: true });
    } },
    { at: 4, say: 'empty glass', draw: p => {
        stroke([[398, 515], [420, 968], [630, 968], [652, 515]], seg(p, 0, .7), { color: C.white, width: 5 });
        stroke(line([408, 984], [642, 984]), seg(p, .7, 1), { color: C.white, width: 6 });
    } },
    { at: 8, say: 'lime', draw: p => {
        item(1, '½ lime · 4 wedges', seg(p, 0, .35), C.green);
        [[455, 925], [505, 935], [555, 930], [600, 922]].forEach(([x, y], i) => {
          stroke(wedge(x, y, 22), seg(p, .5 + i * .12, .6 + i * .12), { color: C.green, width: 4 });
          stroke(line([x - 14, y + 4], [x + 14, y + 4]), seg(p, .6 + i * .12, .62 + i * .12), { color: C.yellow, width: 2 });
        });
    } },
    { at: 14, say: 'syrup', draw: p => {
        item(2, '20 ml sugar syrup', seg(p, 0, .35), C.orange);
        hatch(915, GB, seg(p, .5, 1), C.orange);
    } },
    { at: 20, say: 'mint', draw: p => {
        item(3, '10 mint leaves', seg(p, 0, .3), C.green);
        const L = [[450, 880, .5], [490, 868, -.4], [530, 884, .2], [575, 870, -.7], [605, 888, .6],
                   [470, 900, -.2], [520, 902, .8], [560, 896, -.3], [455, 858, 1.1], [600, 860, -1]];
        L.forEach(([x, y, a], i) => stroke(leaf(x, y, 20, a), seg(p, .42 + i * .058, .48 + i * .058), { color: C.green, width: 3 }));
    } },
    { at: 26, say: 'muddle', draw: p => {
        item(4, 'Muddle gently · 6×', seg(p, 0, .35), C.pink);
        arrow([545, 420], [545, 500], seg(p, .35, .5), { color: C.pink });
        arrow([545, 500], [545, 420], seg(p, .5, .65), { color: C.pink });
        for (let k = 0; k < 4; k++)
          stroke([[450 + k * 45, 852], [462 + k * 45, 842], [474 + k * 45, 856], [486 + k * 45, 844]], seg(p, .75 + k * .06, .81 + k * .06), { color: C.pink, width: 3 });
    } },
    { at: 32, say: 'ice', draw: p => {
        item(5, 'Fill with crushed ice', seg(p, 0, .3), C.blue);
        const cubes = [];
        for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
          const y = 830 - r * 52 + (c % 2) * 10, x = xl(y) + 14 + c * 52 + (r % 2) * 18;
          if (x + 30 < xr(y) - 4 && (r + c) % 3 !== 2) cubes.push([x, y, 26 + ((r + c) % 3) * 4]);
        }
        cubes.forEach(([x, y, s], i) => stroke(box(x, y - s, s, s), seg(p, .3 + i * .7 / cubes.length, .3 + (i + 1) * .7 / cubes.length), { color: C.blue, width: 3 }));
    } },
    { at: 39, say: 'rum', draw: p => {
        item(6, '60 ml white rum', seg(p, 0, .3), C.white);
        hatch(760, 912, seg(p, .3, 1), C.white);
    } },
    { at: 46, say: 'soda', draw: p => {
        item(7, 'Top: 60 ml soda', seg(p, 0, .3), C.blue);
        hatch(575, 758, seg(p, .3, .85), C.blue);
        [[450, 640], [500, 700], [590, 620], [470, 740], [610, 690], [540, 600]].forEach(([x, y], i) =>
          stroke(oval(x, y, 6, 6), seg(p, .85 + i * .025, .875 + i * .025), { color: C.white, width: 2 }));
    } },
    { at: 52, say: 'stir and garnish', draw: p => {
        item(8, 'Stir · garnish', seg(p, 0, .25), C.yellow);
        stroke(line([560, 940], [610, 420]), seg(p, .25, .4), { color: C.red, width: 7 });     // straw
        stroke(line([610, 420], [640, 400]), seg(p, .4, .45), { color: C.red, width: 7 });
        stroke(oval(652, 525, 34, 34), seg(p, .45, .6), { color: C.green, width: 4 });         // lime wheel on rim
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3;
          stroke(line([652, 525], [652 + 28 * Math.cos(a), 525 + 28 * Math.sin(a)]), seg(p, .6 + k * .02, .62 + k * .02), { color: C.green, width: 2 }); }
        stroke(curve([470, 530], [470, 450], [480, 490]), seg(p, .72, .78), { color: C.green, width: 3 }); // mint sprig
        [[450, 470, -.9], [492, 462, .9], [455, 430, -1.2], [488, 425, 1.2], [471, 405, 1.57]].forEach(([x, y, a], i) =>
          stroke(leaf(x, y, 18, a), seg(p, .78 + i * .044, .82 + i * .044), { color: C.green, width: 3 }));
    } },
    { at: 58, say: 'cheers', draw: p => {
        write('Cheers!', 200, 920, seg(p, 0, .5), { size: 72, color: C.yellow, center: true });
        check(310, 880, seg(p, .5, .7), { size: 46, color: C.green });
        stroke(curve([70, 945], [340, 943], [200, 958]), seg(p, .7, .85), { color: C.yellow, width: 4 });
    } },
  ],
});
