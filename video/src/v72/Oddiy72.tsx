import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v72 — IMG_1413 (talk in the car, sertifikat ballari). SIMPLE edit as requested:
 * hook title, our captions below the chin (chin ≤ 1182) inside the Instagram safe zone,
 * gentle punch-ins between thoughts, subscribe icon, low music. HDR source tonemapped.
 */
const F = (p: string) => staticFile(`v72/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ODDIY72_DURATION = 5586;
const CAP_TOP = 1250;

// captions (only lines that were heard clearly; unclear passages are left without text)
const CH: [number, number, string][] = [
  [3.42, 5.36, "Ko'p ham depressiyaga tushmang, ko'p ham xafa bo'lmang."],
  [5.4, 7.96, "Endi shunday bo'lishi kerak edi, o'zi asli."],
  [8.06, 9.24, "Qachondir bu ish qilinishi kerak edi."],
  [9.5, 12.96, "Bilim va ko'nikmalarni baholash agentligi"],
  [15.7, 19.2, "savollarni ancha qattiq, qiyinlashtirdi,"],
  [19.26, 21.72, "baholashni sal qattiqroq, jiddiyroq qildi."],
  [39.38, 42.6, "Bu yerda baholashda ozgina qattiqqo'llik bo'ldi."],
  [48.04, 49.62, "Endi sal qattiqroq bo'ladi. Nega deysizmi?"],
  [49.7, 50.38, "Ikkita sababi bor."],
  [50.52, 53.3, "Birinchi sababi, o'rtoqlar, bu moliyaga taqaladi:"],
  [53.38, 56.1, "o'qituvchilarni, pedagoglarni mukofotlash boshlanadi."],
  [56.12, 58.18, "B, B+ olsa, oyligiga ustama qo'shiladi."],
  [58.38, 61.74, "Taxminan 10 million olayotgan bo'lsa, 15 million olishi kerak."],
  [67.08, 69.26, "Ikkinchi masala — o'tgan yilgi holat."],
  [69.32, 75.06, "O'tgan yil o'zingiz ko'rdingiz: 189 ball, 2–3 ball farqi bilan turibdi."],
  [77.5, 79.0, "Yaxshiroq bo'lishi kerak. Nega deysizmi?"],
  [79.58, 82.62, "Kirish bali, masalan, 15 ball bo'lsin, 16 ball bo'lsin, orasida."],
  [82.74, 84.22, "Shundagina raqobat bo'ladi."],
  [91.72, 94.16, "Boshqalar kira olmadi. Unaqa bo'lishi kerak emas."],
  [94.24, 96.78, "Ozgina tanlov bo'lishi kerak, kurash bo'lishi kerak."],
  [97.0, 99.9, "Lekin hamma A, A+ olib topshirib yurgan edi,"],
  [100.12, 102.74, "masalan, 3–4 marta imtihonga kirib turib,"],
  [102.78, 105.8, "bo'yi-basti o'qimagan odam ham A, A+ olib yurdi."],
  [106.0, 110.98, "Bilimi bor odamni jiddiyroq, qattiqroq baholash kerak edi."],
  [153.54, 157.7, "Keyingi yildan: birinchi chorakda bir marta, ikkinchi chorakda bir marta."],
  [172.38, 175.0, "Keyingisiga topshirish-topshirmaslikni yana bir o'ylab ko'ring."],
  [175.04, 176.92, "Agar bilimingiz yetarli bo'lmasa, shoshilmang."],
  [179.6, 181.7, "Tayyorlanib, yuqoriroq ball oling."],
  [181.72, 183.36, "Yangiliklardan xabardor bo'lib turasiz."],
  [183.46, 186.1, "Obuna bo'lib qo'ying. Sog' bo'linglar!"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

// gentle punch-ins on new thoughts
const PUNCH: [number, number][] = [[0, 1.0], [3.42, 1.06], [9.5, 1.0], [30.08, 1.06], [42.6, 1.0], [48.04, 1.07], [67.08, 1.0], [77.5, 1.06], [97.0, 1.0], [111.04, 1.06], [140.12, 1.0], [153.54, 1.06], [172.38, 1.0], [181.72, 1.06]];

const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1;
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 8], [prev, v], clamp);
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 760px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

/** hook: first 3.3 s */
const Hook = () => {
  const f = useCurrentFrame();
  if (f >= s(3.4)) return null;
  const p = spring({ frame: f - 2, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const out = interpolate(f, [s(3.4) - 6, s(3.4)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 60, right: 170, top: 1240, opacity: out, fontFamily: INTER }}>
      <div style={{ display: "inline-block", background: "#e5484d", color: "white", borderRadius: 10, padding: "6px 16px", fontWeight: 900, fontSize: 24, letterSpacing: 2, transform: `scale(${p})`, transformOrigin: "left center" }}>{N("SERTIFIKAT")}</div>
      <div style={{ marginTop: 12, fontSize: 64, fontWeight: 900, lineHeight: 1.05, color: "white", textShadow: "0 6px 24px rgba(0,0,0,0.7)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - Math.min(p, 1)) * 30}px)` }}>
        {N("Ball past chiqdimi?")}
      </div>
      <div style={{ marginTop: 8, fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,0.9)", textShadow: "0 3px 12px rgba(0,0,0,0.7)", opacity: interpolate(f, [24, 34], [0, 1], clamp) }}>{N("Depressiyaga tushishga shoshilmang")}</div>
    </div>
  );
};

export const Oddiy72: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.35), rgba(0,0,0,0) 40%)" }} />
    <Hook />
    <DoskaSub dur={ODDIY72_DURATION} top={1395} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
