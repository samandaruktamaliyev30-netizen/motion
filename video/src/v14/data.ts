// v14 "Sertifikat formati" — one take, voice not cleaned or re-levelled. Times in frames (30 fps).
// the first 2.77 s ("Yaxshimisiz? Xo‘p") are cut off, as asked
export const CUT = 83;
const at = (s: number) => Math.round(s * 30) - CUT;
export const DURATION = 1045 - CUT;

export const M = {
  hook: { from: 0, to: at(4.85) },
  stamp: { from: at(5.05), to: at(6.84) },
  old: { from: at(8.9), to: at(17.6) },
  neu: { from: at(19.8), to: at(28.4) },
  scale: { from: at(28.8), to: at(32.44) },
  cta: { from: at(32.44), to: DURATION },
};
// moments inside the cards (relative to card start)
export const OLD_AT = [0, at(10.4) - M.old.from, at(13.44) - M.old.from, at(15.32) - M.old.from];
export const NEW_AT = [0, at(22.0) - M.neu.from, at(25.2) - M.neu.from];
export const SCALE_AT = at(30.46) - M.scale.from; // "kimga foydasi, kimga zarari"

export const PHRASES = [
  { from: 0, to: at(5.05), text: "Sertifikat formati o‘zgaradi degan gaplar yuribdi." },
  { from: at(5.05), to: at(6.84), text: "Demak, bu ma’lumotlar hali tasdiqlanmagan." },
  { from: at(6.84), to: at(8.9), text: "Agar tasdiqlansa, quyidagicha o‘zgarish bo‘ladi." },
  { from: at(8.9), to: at(10.4), text: "Avvallari 35, 5, 3." },
  { from: at(10.4), to: at(13.42), text: "Ya’ni 35 ta variantli savol," },
  { from: at(13.42), to: at(15.3), text: "5 ta variantsiz savollar" },
  { from: at(15.3), to: at(17.6), text: "va 3 ta yozma ish edi." },
  { from: at(17.6), to: at(19.82), text: "Endi kutilayotgan formatda bo‘lsa," },
  { from: at(19.82), to: at(21.98), text: "bizda yana 35 ta variantli savol," },
  { from: at(21.98), to: at(25.18), text: "10 ta variantsiz savollar, masalalar" },
  { from: at(25.18), to: at(28.4), text: "va 2 ta yozma ish masalasi berilishi kutilmoqda." },
  { from: at(28.8), to: at(30.44), text: "Demak, bu foydalimi yoki zararlimi?" },
  { from: at(30.44), to: at(32.44), text: "Ya’ni kimga foydasi, kimga zarari bo‘ladi?" },
  { from: at(32.44), to: DURATION, text: "Bu haqda keyingi videomizda gaplashamiz." },
];
