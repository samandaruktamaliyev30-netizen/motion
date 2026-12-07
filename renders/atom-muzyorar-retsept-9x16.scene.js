// Atom muzyorar kemasi — real audio (spiker ovozi), bo'r doskada.
const W = (s, x, y, p, o) => write(s, x, y, p, o);
function ship(x, y, s, p, col) {          // simple side-view hull + cabin, (x,y) = waterline left
  stroke([[x, y], [x + 10*s, y + 22*s], [x + 120*s, y + 22*s], [x + 150*s, y - 8*s], [x, y - 8*s], [x, y]], seg(p, 0, .6), { color: col });
  stroke(box(x + 30*s, y - 32*s, 50*s, 24*s), seg(p, .6, .85), { color: col });
  stroke(line([x + 55*s, y - 32*s], [x + 55*s, y - 50*s]), seg(p, .85, 1), { color: col });
}
function prop(cx, cy, r, p, col) {
  for (let k = 0; k < 3; k++) {
    const a = k * 2.094 - 1.57, e = [cx + r*Math.cos(a), cy + r*Math.sin(a)];
    const c = [cx + r*.7*Math.cos(a + .6), cy + r*.7*Math.sin(a + .6)];
    stroke(curve([cx, cy], e, c), seg(p, k/3, (k+1)/3), { color: col });
  }
}
const item2 = (n, text, p, col) => write(`${n}. ${text}`, n <= 4 ? 60 : 380, 270 + ((n - 1) % 4) * 52, p, { size: 38, color: C.white });
const num = (n, x, y, p, col) => write(String(n), x, y, p, { size: 30, color: C.white, center: true });
scene({
  size: [720, 1280], audio: 'audio.wav',
  beats: [
    { at: 0, draw: p => {
        write('Atom muzyorar kemasi', 360, 230, seg(p, 0, .75), { size: 58, color: C.white, center: true });
        stroke(curve([105, 250], [615, 248], [360, 262]), seg(p, .75, .95), { color: C.white, width: 4 });
    } },
    { at: 4.06, draw: p => {
        stroke(line([50, 640], [670, 640]), seg(p, 0, .25), { color: C.blue });
        stroke(box(400, 520, 255, 120), seg(p, .3, .65), { color: C.white, width: 5 });
        write('MUZ', 527, 597, seg(p, .65, .8), { size: 56, color: C.white, center: true });
        write('bir neça metr', 527, 495, seg(p, .8, 1), { size: 42, color: C.white, center: true });
    } },
    { at: 9.18, draw: p => {
        ship(120, 640, 1.2, seg(p, 0, .5), C.white);
        write('oddiy kema', 210, 720, seg(p, .5, .7), { size: 42, center: true });
        stroke(line([335, 545], [380, 590]), seg(p, .75, .87), { color: C.red, width: 7 });
        stroke(line([380, 545], [335, 590]), seg(p, .87, 1), { color: C.red, width: 7 });
    } },
    { at: 11.58, draw: p => {
        stroke(line([50, 900], [670, 900]), seg(p, 0, .1), { color: C.blue });
        ship(70, 900, 1.5, seg(p, .1, .45), C.green);
        write('atom kemasi', 190, 985, seg(p, .45, .6), { size: 42, color: C.white, center: true });
        arrow([330, 860], [470, 655], seg(p, .6, .78), { color: C.green, ctrl: [450, 800] });
        stroke(curve([450, 520], [500, 640], [490, 580]), seg(p, .8, .9), { color: C.yellow });
        stroke(curve([625, 520], [585, 640], [615, 580]), seg(p, .9, 1), { color: C.yellow });
    } },
    { at: 16.94, clear: true, say: 'Qanday qilib?', draw: p => {
        write('Atom kema retsepti', 360, 190, seg(p, 0, .45), { size: 58, color: C.white, center: true });
        stroke(line([50, 760], [670, 760]), seg(p, .45, .55), { color: C.blue });
        stroke([[80, 600], [640, 600], [620, 860], [200, 860], [80, 600]], seg(p, .55, .9), { color: C.white, width: 5 });
        stroke(box(450, 525, 140, 75), seg(p, .9, 1), { color: C.white });
    } },
    { at: 18.06, say: 'Buning siri atom reaktorida.', draw: p => {
        item2(1, 'Reaktor', seg(p, 0, .35), C.yellow);
        stroke(box(215, 640, 110, 125), seg(p, .35, .8), { color: C.yellow, width: 4 });
        num(1, 228, 662, seg(p, .8, 1), C.yellow);
    } },
    { at: 20.74, say: 'Reaktor ichida uran atomlari parchalanadi', draw: p => {
        item2(2, 'Uran', seg(p, 0, .3), C.purple);
        stroke(oval(250, 715, 14, 14), seg(p, .3, .5), { color: C.purple });
        arrow([266, 715], [292, 695], seg(p, .5, .65), { color: C.white });
        arrow([266, 715], [292, 737], seg(p, .5, .65), { color: C.white });
        stroke(oval(305, 688, 9, 9), seg(p, .65, .82), { color: C.purple });
        stroke(oval(305, 744, 9, 9), seg(p, .82, 1), { color: C.purple });
    } },
    { at: 23.58, say: 'va juda katta miqdorda issiqlik ajralib chiqadi.', draw: p => {
        item2(3, 'Issiqlik', seg(p, 0, .35), C.orange);
        for (let k = 0; k < 3; k++)
          stroke(curve([332, 670 + k * 35], [368, 670 + k * 35], [350, 652 + k * 35]), seg(p, .35 + k * .15, .5 + k * .15), { color: C.orange });
        num(3, 350, 800, seg(p, .85, 1), C.orange);
    } },
    { at: 26.76, say: 'Bu issiqlik suvni bugʻga aylantiradi.', draw: p => {
        item2(4, 'Suv va buğ', seg(p, 0, .35), C.blue);
        stroke(box(378, 680, 80, 90), seg(p, .35, .6), { color: C.blue });
        for (let k = 0; k < 3; k++)
          stroke(curve([392 + k * 26, 676], [392 + k * 26, 632], [404 + k * 26, 654]), seg(p, .6 + k * .1, .7 + k * .1), { color: C.white });
        num(4, 418, 800, seg(p, .9, 1), C.blue);
    } },
    { at: 30.00, say: 'Bugʻ esa turbinalarni harakatga keltirib, kemaning parraklarini aylantiradi.', draw: p => {
        item2(5, 'Turbina', seg(p, 0, .2), C.pink);
        stroke(oval(520, 725, 36, 36), seg(p, .2, .35), { color: C.pink });
        for (let k = 0; k < 4; k++) { const a = k * 1.571 + .4;
          stroke(line([520, 725], [520 + 30 * Math.cos(a), 725 + 30 * Math.sin(a)]), seg(p, .35 + k * .03, .38 + k * .03), { color: C.pink }); }
        num(5, 520, 800, seg(p, .47, .52), C.pink);
        item2(6, 'Parrak', seg(p, .6, .78), C.green);
        stroke(line([556, 725], [640, 820]), seg(p, .78, .86), { color: C.white, width: 3 });
        prop(650, 830, 22, seg(p, .86, 1), C.green);
    } },
    { at: 34.54, say: 'Natijada kema oldinga katta kuch bilan harakatlanadi.', draw: p => {
        item2(7, 'KUÇ!', seg(p, 0, .3), C.green);
        arrow([300, 945], [80, 945], seg(p, .3, .75), { color: C.green });
        write('oldinga', 340, 958, seg(p, .75, 1), { size: 40, color: C.white });
    } },
    { at: 38.42, say: 'Uning maxsus mustahkamlangan korpusi muz ustiga chiqib,', draw: p => {
        item2(8, 'Korpus', seg(p, 0, .3), C.white);
        stroke([[86, 600], [204, 854]], seg(p, .3, .55), { color: C.white, width: 10 });
        stroke(box(50, 735, 95, 50), seg(p, .55, .8), { color: C.blue, width: 4 });
        write('muz', 97, 820, seg(p, .8, 1), { size: 36, color: C.white, center: true });
    } },
    { at: 42.22, say: 'oʻz ogʻirligi bilan uni pastga bosib sindiradi.', draw: p => {
        arrow([120, 500], [120, 650], seg(p, 0, .3), { color: C.orange });
        write('öz oğirligi', 70, 485, seg(p, .1, .45), { size: 40, color: C.white });
        stroke(curve([70, 735], [95, 785], [90, 760]), seg(p, .55, .7), { color: C.yellow });
        stroke(curve([110, 735], [130, 785], [115, 765]), seg(p, .7, .85), { color: C.yellow });
        check(560, 400, seg(p, .85, 1), { size: 44, color: C.green });
    } },
    { at: 45.26, clear: true, draw: p => {
        write('Yoqilği töldirmasdan', 360, 220, seg(p, 0, .35), { size: 54, color: C.white, center: true });
        write('oddiy kema', 110, 335, seg(p, .5, .75), { size: 44 });
        stroke(box(110, 355, 120, 50), seg(p, .75, 1), { color: C.white });
    } },
    { at: 50.22, draw: p => {
        write('atom kema', 110, 485, seg(p, 0, .25), { size: 44, color: C.white });
        stroke(box(110, 505, 500, 50), seg(p, .25, .75), { color: C.green, width: 5 });
        write('ancha uzoq vaqt!', 360, 615, seg(p, .75, 1), { size: 46, color: C.white, center: true });
    } },
    { at: 53.94, draw: p => {
        write('muzni eritiş', 360, 750, seg(p, .3, .7), { size: 52, color: C.white, center: true });
        stroke(line([215, 775], [505, 715]), seg(p, .85, 1), { color: C.red, width: 6 });
    } },
    { at: 58.44, draw: p => {
        arrow([360, 790], [360, 855], seg(p, 0, .2));
        write('ulkan harakat kuçi', 360, 925, seg(p, .2, .85), { size: 54, color: C.white, center: true });
        stroke(curve([140, 950], [580, 948], [360, 962]), seg(p, .85, 1), { color: C.green, width: 4 });
    } },
    { at: 61.98, clear: true, draw: p => {
        write('Obuna böling!', 360, 600, seg(p, 0, .7), { size: 80, color: C.white, center: true });
        check(345, 680, seg(p, .75, 1), { size: 60, color: C.green });
    } },
  ],
});
