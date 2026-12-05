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
scene({
  size: [720, 1280], audio: 'audio.wav',
  beats: [
    { at: 0, draw: p => {
        write('Atom muzyorar kemasi', 360, 230, seg(p, 0, .75), { size: 58, color: C.yellow, center: true });
        stroke(curve([105, 250], [615, 248], [360, 262]), seg(p, .75, .95), { color: C.yellow, width: 4 });
    } },
    { at: 4.06, draw: p => {
        stroke(line([50, 640], [670, 640]), seg(p, 0, .25), { color: C.blue });
        stroke(box(400, 520, 255, 120), seg(p, .3, .65), { color: C.white, width: 5 });
        write('MUZ', 527, 597, seg(p, .65, .8), { size: 56, color: C.blue, center: true });
        write('bir neça metr', 527, 495, seg(p, .8, 1), { size: 42, color: C.orange, center: true });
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
        write('atom kemasi', 190, 985, seg(p, .45, .6), { size: 42, color: C.green, center: true });
        arrow([330, 860], [470, 655], seg(p, .6, .78), { color: C.green, ctrl: [450, 800] });
        stroke(curve([450, 520], [500, 640], [490, 580]), seg(p, .8, .9), { color: C.yellow });
        stroke(curve([625, 520], [585, 640], [615, 580]), seg(p, .9, 1), { color: C.yellow });
    } },
    { at: 16.94, clear: true, draw: p => {
        write('Qanday qilib?', 360, 210, seg(p, 0, 1), { size: 62, color: C.yellow, center: true });
    } },
    { at: 18.06, draw: p => {
        stroke(box(70, 320, 210, 170), seg(p, .2, .7), { color: C.yellow, width: 5 });
        write('Reaktor', 175, 300, seg(p, .7, 1), { size: 44, color: C.yellow, center: true });
    } },
    { at: 20.74, draw: p => {
        stroke(oval(135, 400, 22, 22), seg(p, 0, .25), { color: C.purple });
        write('uran', 135, 465, seg(p, .25, .45), { size: 34, color: C.purple, center: true });
        arrow([162, 400], [200, 370], seg(p, .55, .7), { color: C.white });
        arrow([162, 400], [200, 430], seg(p, .55, .7), { color: C.white });
        stroke(oval(225, 360, 14, 14), seg(p, .7, .85), { color: C.purple });
        stroke(oval(225, 440, 14, 14), seg(p, .85, 1), { color: C.purple });
    } },
    { at: 23.58, draw: p => {
        for (let k = 0; k < 3; k++)
          stroke(curve([300, 360 + k*45], [400, 360 + k*45], [350, 335 + k*45]), seg(p, k*.15, k*.15 + .2), { color: C.orange });
        write('issiqlik', 350, 530, seg(p, .5, 1), { size: 40, color: C.orange, center: true });
    } },
    { at: 26.76, draw: p => {
        stroke(box(430, 340, 200, 150), seg(p, 0, .3), { color: C.blue });
        write('suv', 530, 470, seg(p, .3, .5), { size: 44, color: C.blue, center: true });
        for (let k = 0; k < 3; k++)
          stroke(curve([485 + k*45, 335], [485 + k*45, 285], [505 + k*45, 310]), seg(p, .5 + k*.1, .62 + k*.1), { color: C.white });
        write('buğ', 530, 275, seg(p, .85, 1), { size: 46, center: true });
    } },
    { at: 30.00, draw: p => {
        arrow([530, 495], [530, 570], seg(p, 0, .1));
        stroke(oval(530, 640, 65, 65), seg(p, .1, .3), { color: C.pink });
        for (let k = 0; k < 4; k++) { const a = k * 1.571 + .4;
          stroke(line([530, 640], [530 + 55*Math.cos(a), 640 + 55*Math.sin(a)]), seg(p, .3 + k*.04, .34 + k*.04), { color: C.pink }); }
        write('turbina', 530, 755, seg(p, .46, .6), { size: 44, color: C.pink, center: true });
        arrow([455, 640], [275, 640], seg(p, .62, .7));
        prop(190, 640, 65, seg(p, .7, .88), C.green);
        write('parrak', 190, 755, seg(p, .88, 1), { size: 44, color: C.green, center: true });
    } },
    { at: 34.54, draw: p => {
        arrow([100, 880], [620, 880], seg(p, 0, .5), { color: C.green });
        write('KUÇ!', 360, 850, seg(p, .5, .8), { size: 60, color: C.green, center: true });
        write('oldinga', 360, 945, seg(p, .8, 1), { size: 42, center: true });
    } },
    { at: 38.42, clear: true, draw: p => {
        stroke(line([50, 700], [670, 700]), seg(p, 0, .12), { color: C.blue });
        stroke(box(420, 660, 245, 60), seg(p, .12, .3), { color: C.white, width: 5 });
        write('muz', 600, 705, seg(p, .3, .38), { size: 38, color: C.blue, center: true });
        stroke([[60, 660], [80, 740], [320, 740], [450, 630], [440, 610], [60, 610], [60, 660]], seg(p, .38, .75), { color: C.green, width: 6 });
        stroke(box(140, 540, 110, 70), seg(p, .75, .85), { color: C.green });
        write('mustahkam korpus', 260, 830, seg(p, .85, 1), { size: 44, color: C.green, center: true });
    } },
    { at: 42.22, draw: p => {
        arrow([445, 430], [445, 600], seg(p, 0, .35), { color: C.orange });
        write('öz oğirligi', 445, 405, seg(p, .1, .45), { size: 48, color: C.orange, center: true });
        stroke(curve([480, 660], [520, 720], [510, 690]), seg(p, .55, .7), { color: C.yellow });
        stroke(curve([530, 660], [575, 720], [550, 700]), seg(p, .7, .85), { color: C.yellow });
        write('sinadi!', 560, 800, seg(p, .85, 1), { size: 46, color: C.yellow, center: true });
    } },
    { at: 45.26, clear: true, draw: p => {
        write('Yoqilği töldirmasdan', 360, 220, seg(p, 0, .35), { size: 54, color: C.yellow, center: true });
        write('oddiy kema', 110, 335, seg(p, .5, .75), { size: 44 });
        stroke(box(110, 355, 120, 50), seg(p, .75, 1), { color: C.white });
    } },
    { at: 50.22, draw: p => {
        write('atom kema', 110, 485, seg(p, 0, .25), { size: 44, color: C.green });
        stroke(box(110, 505, 500, 50), seg(p, .25, .75), { color: C.green, width: 5 });
        write('ancha uzoq vaqt!', 360, 615, seg(p, .75, 1), { size: 46, color: C.green, center: true });
    } },
    { at: 53.94, draw: p => {
        write('muzni eritiş', 360, 750, seg(p, .3, .7), { size: 52, color: C.blue, center: true });
        stroke(line([215, 775], [505, 715]), seg(p, .85, 1), { color: C.red, width: 6 });
    } },
    { at: 58.44, draw: p => {
        arrow([360, 790], [360, 855], seg(p, 0, .2));
        write('ulkan harakat kuçi', 360, 925, seg(p, .2, .85), { size: 54, color: C.green, center: true });
        stroke(curve([140, 950], [580, 948], [360, 962]), seg(p, .85, 1), { color: C.green, width: 4 });
    } },
    { at: 61.98, clear: true, draw: p => {
        write('Obuna böling!', 360, 600, seg(p, 0, .7), { size: 80, color: C.yellow, center: true });
        check(345, 680, seg(p, .75, 1), { size: 60, color: C.green });
    } },
  ],
});
