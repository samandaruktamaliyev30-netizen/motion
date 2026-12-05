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
  audio: 'audio.wav',
  beats: [
    { at: 0, say: 'Atom energiyasida ishlaydigan muzyorar kemalar qanday ishlaydi?', draw: p => {
        W('Atom muzyorar kemasi', 60, 95, seg(p, 0, .75), { size: 64, color: C.yellow });
        stroke(curve([58, 112], [560, 110], [310, 122]), seg(p, .75, .95), { color: C.yellow, width: 4 });
    } },
    { at: 4.06, say: 'Tasavvur qiling, oldingizda qalinligi bir necha metr ulkan muz.', draw: p => {
        stroke(line([60, 470], [1220, 470]), seg(p, 0, .25), { color: C.blue });
        stroke(box(760, 330, 460, 140), seg(p, .3, .65), { color: C.white, width: 5 });
        W('MUZ', 990, 415, seg(p, .65, .8), { size: 52, color: C.blue, center: true });
        arrow([1245, 400], [1245, 335], seg(p, .8, .88), { color: C.orange });
        arrow([1245, 400], [1245, 465], seg(p, .8, .88), { color: C.orange });
        W('bir neça metr', 990, 300, seg(p, .88, 1), { size: 44, color: C.orange, center: true });
    } },
    { at: 9.18, say: 'Oddiy kemalar undan oʻta olmaydi.', draw: p => {
        ship(420, 470, 1.6, seg(p, 0, .5), C.white);
        W('oddiy kema', 540, 560, seg(p, .5, .7), { size: 42, center: true });
        stroke(line([690, 360], [740, 410]), seg(p, .75, .87), { color: C.red, width: 7 });
        stroke(line([740, 360], [690, 410]), seg(p, .87, 1), { color: C.red, width: 7 });
    } },
    { at: 11.58, say: 'Lekin atom energiyasida ishlaydigan kemalar bu muzni bemalol yorib oʻtadi.', draw: p => {
        ship(70, 470, 1.8, seg(p, 0, .45), C.green);
        W('atom kemasi', 210, 570, seg(p, .45, .6), { size: 42, color: C.green, center: true });
        arrow([360, 620], [1000, 620], seg(p, .6, .8), { color: C.green, ctrl: [680, 660] });
        stroke(curve([800, 330], [860, 470], [840, 400]), seg(p, .8, .9), { color: C.yellow });
        stroke(curve([1170, 330], [1120, 470], [1160, 400]), seg(p, .9, 1), { color: C.yellow });
    } },
    { at: 16.94, clear: true, say: 'Qanday qilib?', draw: p => {
        W('Qanday qilib?', 640, 110, seg(p, 0, 1), { size: 64, color: C.yellow, center: true });
    } },
    { at: 18.06, say: 'Buning siri atom reaktorida.', draw: p => {
        stroke(box(70, 260, 210, 200), seg(p, .2, .7), { color: C.yellow, width: 5 });
        W('Reaktor', 175, 240, seg(p, .7, 1), { size: 42, color: C.yellow, center: true });
    } },
    { at: 20.74, say: 'Reaktor ichida uran atomlari parchalanadi', draw: p => {
        stroke(oval(140, 340, 22, 22), seg(p, 0, .25), { color: C.purple });
        W('uran', 140, 400, seg(p, .25, .45), { size: 36, color: C.purple, center: true });
        arrow([168, 340], [200, 312], seg(p, .55, .7), { color: C.white });
        arrow([168, 340], [200, 372], seg(p, .55, .7), { color: C.white });
        stroke(oval(222, 300, 13, 13), seg(p, .7, .85), { color: C.purple });
        stroke(oval(222, 384, 13, 13), seg(p, .85, 1), { color: C.purple });
    } },
    { at: 23.58, say: 'va juda katta miqdorda issiqlik ajralib chiqadi.', draw: p => {
        for (let k = 0; k < 3; k++)
          stroke(curve([300, 300 + k*50], [350, 300 + k*50], [325, 280 + k*50]), seg(p, k*.15, k*.15 + .2), { color: C.orange });
        W('issiqlik', 330, 470, seg(p, .5, 1), { size: 42, color: C.orange, center: true });
    } },
    { at: 26.76, say: 'Bu issiqlik suvni bugʻga aylantiradi.', draw: p => {
        stroke(box(390, 320, 150, 140), seg(p, 0, .3), { color: C.blue });
        W('suv', 465, 435, seg(p, .3, .5), { size: 44, color: C.blue, center: true });
        for (let k = 0; k < 3; k++)
          stroke(curve([425 + k*40, 315], [425 + k*40, 260], [445 + k*40, 290]), seg(p, .5 + k*.1, .62 + k*.1), { color: C.white });
        W('buğ', 465, 240, seg(p, .85, 1), { size: 48, center: true });
    } },
    { at: 30.00, say: 'Bugʻ esa turbinalarni harakatga keltirib, kemaning parraklarini aylantiradi.', draw: p => {
        arrow([550, 390], [620, 390], seg(p, 0, .1));
        stroke(oval(700, 390, 65, 65), seg(p, .1, .3), { color: C.pink });
        for (let k = 0; k < 4; k++) { const a = k * 1.571 + .4;
          stroke(line([700, 390], [700 + 55*Math.cos(a), 390 + 55*Math.sin(a)]), seg(p, .3 + k*.04, .34 + k*.04), { color: C.pink }); }
        W('turbina', 700, 500, seg(p, .46, .6), { size: 44, color: C.pink, center: true });
        arrow([775, 390], [850, 390], seg(p, .62, .7));
        prop(925, 390, 60, seg(p, .7, .88), C.green);
        W('parrak', 925, 500, seg(p, .88, 1), { size: 44, color: C.green, center: true });
    } },
    { at: 34.54, say: 'Natijada kema oldinga katta kuch bilan harakatlanadi.', draw: p => {
        arrow([1005, 390], [1215, 390], seg(p, 0, .5), { color: C.green });
        W('KUÇ!', 1110, 350, seg(p, .5, .8), { size: 52, color: C.green, center: true });
        W('oldinga', 1110, 450, seg(p, .8, 1), { size: 42, center: true });
    } },
    { at: 38.42, clear: true, say: 'Uning maxsus mustahkamlangan korpusi muz ustiga chiqib,', draw: p => {
        stroke(line([60, 520], [1220, 520]), seg(p, 0, .12), { color: C.blue });
        stroke(box(700, 470, 520, 70), seg(p, .12, .3), { color: C.white, width: 5 });
        W('muz', 1100, 515, seg(p, .3, .38), { size: 44, color: C.blue, center: true });
        stroke([[120, 470], [140, 560], [560, 560], [760, 440], [740, 420], [120, 420], [120, 470]], seg(p, .38, .75), { color: C.green, width: 6 });
        stroke(box(240, 350, 160, 70), seg(p, .75, .85), { color: C.green });
        W('mustahkam korpus', 380, 640, seg(p, .85, 1), { size: 44, color: C.green, center: true });
    } },
    { at: 42.22, say: 'oʻz ogʻirligi bilan uni pastga bosib sindiradi.', draw: p => {
        arrow([720, 230], [720, 410], seg(p, 0, .35), { color: C.orange });
        W('öz oğirligi', 720, 210, seg(p, .1, .45), { size: 48, color: C.orange, center: true });
        stroke(curve([780, 470], [830, 540], [820, 500]), seg(p, .55, .7), { color: C.yellow });
        stroke(curve([830, 470], [900, 540], [850, 510]), seg(p, .7, .85), { color: C.yellow });
        W('sinadi!', 900, 600, seg(p, .85, 1), { size: 48, color: C.yellow, center: true });
    } },
    { at: 45.26, clear: true, say: 'Eng qiziqi, bunday kemalar oddiy yoqilgʻi bilan ishlaydigan kemalarga qaraganda,', draw: p => {
        W('Yoqilği töldirmasdan', 60, 95, seg(p, 0, .35), { size: 56, color: C.yellow });
        W('oddiy kema', 160, 230, seg(p, .5, .75), { size: 48, center: true });
        stroke(box(300, 195, 180, 50), seg(p, .75, 1), { color: C.white });
    } },
    { at: 50.22, say: 'ancha uzoq vaqt yoqilgʻi toʻldirmasdan harakatlana oladi.', draw: p => {
        W('atom kema', 160, 330, seg(p, 0, .25), { size: 48, color: C.green, center: true });
        stroke(box(300, 295, 880, 50), seg(p, .25, .75), { color: C.green, width: 5 });
        W('ancha uzoq vaqt!', 740, 400, seg(p, .75, 1), { size: 48, color: C.green, center: true });
    } },
    { at: 53.94, say: 'Demak, atom energiyasi bu yerda muzni eritish uchun emas,', draw: p => {
        W('muzni eritiş', 330, 530, seg(p, .3, .7), { size: 46, color: C.blue, center: true });
        stroke(line([200, 560], [460, 500]), seg(p, .85, 1), { color: C.red, width: 6 });
    } },
    { at: 58.44, say: 'kemaga ulkan harakat kuchini berish uchun xizmat qiladi.', draw: p => {
        arrow([520, 520], [620, 520], seg(p, 0, .2));
        W('ulkan harakat kuçi', 890, 535, seg(p, .2, .85), { size: 52, color: C.green, center: true });
        stroke(curve([660, 560], [1120, 558], [890, 572]), seg(p, .85, 1), { color: C.green, width: 4 });
    } },
    { at: 61.98, clear: true, say: 'Video foydali boʻlgan boʻlsa, obuna boʻling.', draw: p => {
        W('Obuna böling!', 640, 380, seg(p, 0, .7), { size: 80, color: C.yellow, center: true });
        check(900, 330, seg(p, .75, 1), { size: 50, color: C.green });
    } },
  ],
});
