import { at } from "./timeline";
import type { Step } from "./Board";

const rel = (base: number, s: number) => at(s) - at(base);
// Board content, sentence by sentence (source seconds).
export const STEPS: Step[] = [
  { from: at(0), title: true, lines: [{ t: "TADBIRKORLARNING" }, { t: "ENG OJIZ" }, { t: "TARAFI", c: "orange", under: true }], marks: [0, 6, 14] },
  { from: at(3.3), kicker: "MUAMMO", lines: [{ t: "yangi xodim" }, { t: "oylikni qanday beraman?", c: "orange" }], marks: [0, rel(3.3, 5.0)] },
  { from: at(7.95), kicker: "ASLIDA", lines: [{ t: "muammo — oylikda emas", c: "grey" }, { t: "biznes tizimida", c: "orange", under: true }], marks: [0, 22] },
  { from: at(10.86), kicker: "SABAB", lines: [{ t: "vazifa", side: "belgilanmagan", c: "ink" }, { t: "natija", side: "belgilanmagan" }], marks: [0, rel(10.86, 12.8)] },
  { from: at(14.95), kicker: "SABAB", lines: [{ t: "vazifa" }, { t: "natija", under: true }, { t: "aniq emas", c: "orange" }], marks: [0, 0, 8] },
  { from: at(17.7), kicker: "MASALAN", lines: [{ t: "savdo menejeri", under: true }], marks: [0] },
  { from: at(20.94), kicker: "SAVDO MENEJERI", lines: [{ t: "savdo rejasi — ?" }, { t: "bonus — ?", c: "orange" }], marks: [0, rel(20.94, 26.54)] },
  { from: at(27.45), kicker: "SAVDO MENEJERI", lines: [{ t: "savdo rejasi", side: "belgilanmagan", c: "orange" }, { t: "bonus", side: "belgilanmagan", c: "orange" }], marks: [0, 0] },
  { from: at(29.78), kicker: "NATIJADA", lines: [{ t: "har oy — oylik" }], bars: 5, active: 0, marks: [0] },
  { from: at(32.78), kicker: "NATIJADA", lines: [{ t: "har oy — oylik" }, { t: "foyda — ?", c: "orange" }], bars: 5, active: 0, marks: [0, rel(32.78, 35.3)] },
  { from: at(38.1), kicker: "YECHIM", right: "— / 02", lines: [{ t: "buning uchun", c: "grey" }], bars: 2, active: 0, marks: [0] },
  { from: at(39.14), right: "01 / 02", big: "01", lines: [{ t: "aniq vazifa" }, { t: "va KPI", c: "orange" }], bars: 2, active: 1, marks: [0, rel(39.14, 42.0)] },
  { from: at(43.17), right: "02 / 02", big: "02", lines: [{ t: "doimiy oylik" }, { t: "+ natijaga bog‘liq", c: "orange" }], bars: 2, active: 2, marks: [0, rel(43.17, 44.5)] },
  { from: at(47.58), kicker: "MASALAN · SOTUV MENEJERI", lines: [{ t: "asosiy oylik", under: true }], marks: [0] },
  { from: at(52.1), kicker: "MASALAN · SOTUV MENEJERI", lines: [{ t: "asosiy oylik" }, { t: "+ bonus", c: "orange", side: "reja bajarilsa" }], marks: [0, 0] },
  { from: at(56.47), kicker: "SHUNDA", lines: [{ t: "xodim  → ko‘proq natija" }, { t: "biznes → ko‘proq daromad", c: "orange" }], bars: 5, active: 5, marks: [0, rel(56.47, 59.0)] },
  { from: at(61.8), kicker: "FOYDALI BO‘LSA", lines: [{ t: "saqlab qo‘ying", under: true }], marks: [rel(61.8, 63.6)] },
];
