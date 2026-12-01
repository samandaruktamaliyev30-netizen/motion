import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; captions convert it to the new alphabet).
// [start sec, text, end sec]. Lines covered by the title or a factor card are left out on purpose.
const SRC: [number, string, number][] = [
  [6.02, "Hattoki uning noto‘g‘ri qarorlari", 8.37],
  [8.37, "biznesga zarar yetkazsa ham,", 10.54],
  [10.54, "aybdorni boshqa birovdan qidiradi.", 13.6],
  [16.84, "munosabatda bo‘ladigan odam.", 18.62],
  [18.62, "U davlat va ta’sir doirasi keng", 20.52],
  [20.52, "insonlar bilan do‘stona munosabatda bo‘ladi,", 23.4],
  [23.47, "ammo o‘ziga foydasi tegmaydigan", 25.66],
  [25.66, "odamlarga mensimay qaraydi.", 28.29],
  [35.58, "U allaqachon hamma narsani", 37.39],
  [37.39, "bilishiga ishonadi,", 38.8],
  [38.8, "yangi bilimlarni o‘zlashtirmaydi", 41.29],
  [41.46, "va tajribaliroq insonlarning", 43.18],
  [43.18, "fikriga quloq solmaydi.", 44.68],
  [47.3, "U oson va’da beradi,", 49.06],
  [49.06, "va’dalarini o‘ziga qulay bo‘lgan", 51.14],
  [51.14, "paytdagina bajaradi.", 52.76],
  [52.98, "Bunday inson bilan uzoq muddatli", 54.61],
  [54.61, "hamkorlik qilish juda qiyin.", 56.4],
  [61.72, "Hammasi yaxshi ketayotganida", 63.83],
  [63.83, "u diqqat markazida bo‘lishga intiladi", 66.26],
  [66.26, "va jamoaning hissasini unutadi.", 68.4],
  [68.48, "Ammo muammolar boshlanganida", 71.14],
  [71.14, "sekingina chetga chiqib,", 72.99],
  [72.99, "aybdorni qidirishni boshlaydi.", 74.79],
  [77.36, "Siz yana qanday belgilarni", 78.54],
  [78.54, "kuzatgan bo‘lardingiz?", 79.9],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
