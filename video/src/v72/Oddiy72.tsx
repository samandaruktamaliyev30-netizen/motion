import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v72 — IMG_1413 (talk in the car about sertifikat results).
 * Full captions start-to-end + 4 motion blocks: intro (0–10 s), two in the middle (reasons, last year's
 * scores) and the outro advice. Motion lives in the lower safe band (≈1190–1480); while it is on screen the
 * captions move to the free area above the head so they never disappear. HDR source tonemapped.
 */
const F = (p: string) => staticFile(`v72/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const ODDIY72_DURATION = 5586;
const RED = "#ff4d5a";
const BLUE = "#4d8dff";
const GREEN = "#2fd48a";
const sp = (t: number, at: number, d = 13, st = 180) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: d, stiffness: st } }));

// ── captions (whole video) ────────────────────────────────────────────────────
const CH: [number, number, string][] = [
  [0.0, 3.3, "Sertifikat balini eshitib, mazasi qochib, depressiyaga kirib ketganlar ko'p."],
  [3.42, 5.36, "Ko'p ham depressiyaga kirmang, ko'p ham xafa bo'lmang."],
  [5.42, 7.96, "Endi shunday bo'lishi kerak edi, o'zi asli,"],
  [8.06, 9.4, "qachondir bu ish qilinishi kerak edi."],
  [9.6, 12.96, "Bilim va ko'nikmalarni baholash agentligimiz"],
  [13.0, 15.1, "shuni qilishi kerak edi va shuni qildi."],
  [15.68, 19.2, "Ya'ni savollarni unchalik qiyinlashtirmadi,"],
  [19.26, 21.7, "baholashni sal qattiqroq, jiddiyroq qildi."],
  [21.72, 25.9, "Kimlarga nol qo'ydi, deyishyapti,"],
  [25.9, 30.06, "ishlarini, natijalarini aralashtirib yubordi, deyishyapti."],
  [30.1, 31.18, "Endi, unday emas."],
  [31.24, 35.8, "Bilim va ko'nikmalarni baholash markazi kechagina tuzilgan agentlik emas."],
  [35.96, 39.1, "To'g'risi, ular bunaqa xatoni qilmaydi."],
  [39.54, 42.64, "Bu yerda shunchaki baholashda ozgina qattiqqo'llik bo'ldi."],
  [42.64, 47.78, "Avvallari salgina yozsangiz ham, chizib qo'ysangiz ham baho berishardi, endi unaqa bo'lmaydi."],
  [48.14, 49.56, "Endi sal qattiqroq. Nega deysizmi?"],
  [49.64, 50.4, "Ikkita sababi bor."],
  [50.7, 53.3, "Birinchi sababi, o'rtoqlar, bu moliyaga borib taqaladi:"],
  [53.38, 56.1, "o'qituvchilarni, pedagoglarni mukofotlash boshlandi."],
  [56.12, 58.4, "Ya'ni B, B+ olsa, oyligiga ustama qo'shiladi."],
  [58.56, 61.76, "Taxminan 10 million oladigan bo'lsa, 15 million olishi kerak."],
  [61.76, 64.4, "Endi bu B, B+ ga bog'liq turibdi."],
  [64.4, 66.94, "Har kim chizib qo'yib olsa, bu to'g'ri bo'lmaydi, to'g'rimi?"],
  [67.22, 69.26, "Ikkinchi masala — o'tgan yilgi holat."],
  [69.32, 75.06, "O'tgan yil o'zingiz ko'rdingiz: 189 ball atrofida, 2–3 ball farqi bilan turibdi."],
  [75.32, 76.74, "Kirish bali unaqa bo'lmasligi kerak."],
  [77.34, 78.48, "Yaxshiroq bo'lishi kerak."],
  [78.48, 82.62, "Nega deysizmi? Masalan, 15 ball, 16 ball orasida farq bo'lsin —"],
  [82.74, 84.2, "shundagina raqobat bo'ladi."],
  [84.3, 87.04, "Yaxshi kirish bali bo'lsa, yaxshi kirish ehtimoli oshadi."],
  [87.2, 91.68, "O'tgan yil faqat 189 ga yaqin ball olgan odam kirdi,"],
  [91.72, 94.16, "boshqalar kira olmadi. Unaqa bo'lishi kerak emas."],
  [94.24, 96.72, "Ozgina tanlov, raqobat bo'lishi kerak."],
  [97.4, 99.9, "Hamma ham A, A+ olib yurishi kerak emas, to'g'risi."],
  [100.12, 102.74, "Masalan, 3–4 marta imtihonga kirib turib,"],
  [102.78, 105.8, "yaxshi o'qimagan odam ham A, A+ olib yurdi — unaqa emas."],
  [106.0, 110.98, "Bilimi bor odamni jiddiyroq, qattiqroq baholash kerak edi, to'g'risi."],
  [111.04, 113.6, "Bu Rasch modeli O'zbekistonga kirganda"],
  [113.6, 117.6, "Rasch emas, Rashid yoki Rasul modeli bo'lib qoldi, deyishyapti."],
  [117.9, 121.9, "O'zbeklashtirib yuborishdi, deyishyapti — unaqa emas."],
  [122.1, 127.8, "U o'z matematik formulasi bilan, qobiliyat va savol qiyinligi farqi bilan ishlaydigan algoritm."],
  [127.9, 131.2, "U qanaqa qilib unaqa bo'lib qolishi mumkin, bilmadim."],
  [131.8, 136.36, "Ishqilib, hali taxminlar bor, mana bu taxminimga e'tibor qiling:"],
  [136.4, 139.7, "buni ikki oy oldin aytganman, shunday bo'lishi mumkinligini."],
  [140.12, 143.3, "Avval limit qo'yib ko'rdi — limit ishlamadi, oxiri jiddiy baholash qo'ydi."],
  [143.3, 147.1, "Keyingi yildan hali qarab turing: yilda ikki marta bo'lsa,"],
  [147.34, 151.74, "buni ham aytgandim, ko'p o'quvchilarimga aytgandim,"],
  [151.8, 153.5, "bu narsa taxminda bor."],
  [153.54, 157.7, "Keyingi yildan: birinchi chorakda bir marta, ikkinchi chorakda bir marta."],
  [157.7, 159.86, "Yana o'zgarishlar bo'lishi mumkin."],
  [159.92, 162.26, "Hamma yana o'sha yangi qarorni kutyapti:"],
  [163.0, 165.74, "butun O'zbekiston bo'yicha maktablarning umumiy imtihonlariga o'tadi."],
  [165.8, 169.72, "Ya'ni yangi kiritilgan imtihonlarga o'tkaziladi,"],
  [169.76, 172.28, "sertifikatga bo'lgan qiziqish ham shunga bog'liq bo'ladi."],
  [172.38, 175.0, "Keyingisiga topshirish-topshirmaslikni yana bir o'ylab ko'ring."],
  [175.04, 176.92, "Agar bilimingiz yetarli bo'lmasa,"],
  [177.04, 179.6, "o'zingizni yana bir marta sindirmaslik uchun topshirmagan ma'qul."],
  [179.6, 181.7, "Tayyorlanib kiring, yuqoriroq ball olasiz."],
  [181.72, 183.36, "Yangiliklardan xabardor bo'lib turasiz."],
  [183.46, 186.1, "Obuna bo'lib qo'ying. Sog' bo'linglar!"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));
// motion windows (captions jump above the head while these are on screen)
const MOTION: [number, number][] = [[0, 10.0], [48.14, 66.94], [67.22, 96.72], [172.38, 186.2]];
const HIDE_LOW = MOTION.map(([a, b]) => [s(a), s(b)] as [number, number]);
const HIDE_TOP: [number, number][] = [];
{
  let prev = 0;
  HIDE_LOW.forEach(([a, b]) => {
    if (a > prev) HIDE_TOP.push([prev, a]);
    prev = b;
  });
  HIDE_TOP.push([prev, ODDIY72_DURATION + 1]);
}

// ── shared card shell (lower safe band) ───────────────────────────────────────
const Band: React.FC<{ a: number; b: number; h?: number; children: (t: number) => React.ReactNode }> = ({ a, b, h = 290, children }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  const t = f - s(a);
  const p = sp(t, 0, 15, 160);
  const out = interpolate(f, [s(b) - 8, s(b)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 50, right: 170, top: 1480 - h, height: h, borderRadius: 30, background: "linear-gradient(160deg, rgba(20,28,48,0.92), rgba(8,12,22,0.95))", border: "1.5px solid rgba(255,255,255,0.18)", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", overflow: "hidden", opacity: out * Math.min(1, p * 1.5), transform: `translateY(${(1 - Math.min(p, 1)) * 80}px)`, fontFamily: INTER, color: "white" }}>
      {children(t)}
    </div>
  );
};
const Tag: React.FC<{ text: string; col?: string }> = ({ text, col = BLUE }) => (
  <div style={{ position: "absolute", left: 28, top: 22, display: "flex", alignItems: "center", gap: 10, fontSize: 20, fontWeight: 900, letterSpacing: 2, color: col }}>
    <span style={{ width: 10, height: 10, borderRadius: 5, background: col }} />
    {N(text).toUpperCase()}
  </div>
);

// ── M1: intro 0–10 s ──────────────────────────────────────────────────────────
const Intro = () => {
  const f = useCurrentFrame();
  if (f >= s(10.0)) return null;
  const t = f;
  const p1 = sp(t, 2);
  const out1 = interpolate(t, [s(3.3), s(3.6)], [1, 0], clamp);
  const p2 = sp(t, s(3.42));
  const out2 = interpolate(t, [s(9.3), s(9.6)], [1, 0], clamp);
  const p3 = sp(t, s(9.6));
  const outAll = interpolate(t, [s(10.0) - 6, s(10.0)], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: outAll, fontFamily: INTER }}>
      {/* 0–3.3: hook */}
      {out1 > 0 && (
        <div style={{ position: "absolute", left: 60, right: 170, top: 1210, opacity: out1 }}>
          <div style={{ display: "inline-block", background: RED, borderRadius: 10, padding: "6px 16px", fontWeight: 900, fontSize: 26, letterSpacing: 3, color: "white", transform: `scale(${p1})`, transformOrigin: "left center" }}>{N("SERTIFIKAT")}</div>
          <div style={{ marginTop: 12, fontSize: 78, fontWeight: 900, lineHeight: 1.0, color: "white", textShadow: "0 6px 26px rgba(0,0,0,0.7)" }}>
            {N("Ball past chiqdimi?").split(" ").map((w, i) => {
              const k = interpolate(t, [4 + i * 4, 12 + i * 4], [0, 1], { ...clamp, easing: EASE });
              return <span key={i} style={{ display: "inline-block", marginRight: 16, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>{w}</span>;
            })}
          </div>
        </div>
      )}
      {/* 3.4–9.5: don't panic */}
      {t >= s(3.42) && out2 > 0 && (
        <div style={{ position: "absolute", left: 60, right: 170, top: 1230, opacity: out2, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "inline-flex", alignSelf: "flex-start", alignItems: "center", gap: 12, background: GREEN, color: "#062a1a", borderRadius: 999, padding: "12px 28px", fontSize: 44, fontWeight: 900, transform: `scale(${p2})`, transformOrigin: "left center" }}>
            ✓ {N("Xafa bo'lmang")}
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color: "white", textShadow: "0 4px 18px rgba(0,0,0,0.7)", opacity: interpolate(t, [s(5.42), s(5.8)], [0, 1], clamp), transform: `translateX(${(1 - interpolate(t, [s(5.42), s(5.8)], [0, 1], clamp)) * -30}px)` }}>
            {N("Bu bo'lishi kerak edi")}
          </div>
        </div>
      )}
      {/* 9.6–10: agency */}
      {t >= s(9.6) && (
        <div style={{ position: "absolute", left: 50, right: 170, top: 1250, transform: `scale(${p3})`, transformOrigin: "left center" }}>
          <div style={{ borderRadius: 24, background: "white", color: "#111827", padding: "16px 22px", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
            <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2, color: BLUE }}>{N("AGENTLIK")}</div>
            <div style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.1 }}>{N("Bilim va ko'nikmalarni baholash")}</div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ── M2: two reasons → reason 1 money ─────────────────────────────────────────
const Sabab1 = () => (
  <Band a={48.14} b={66.94} h={300}>
    {(t) => {
      const r = (x: number) => s(x) - s(48.14);
      const num = sp(t, r(49.64));
      const b1 = interpolate(t, [r(58.6), r(59.4)], [0, 1], { ...clamp, easing: EASE });
      const b2 = interpolate(t, [r(59.8), r(60.8)], [0, 1], { ...clamp, easing: EASE });
      return (
        <>
          <Tag text="Nega qattiqroq?" />
          <div style={{ position: "absolute", left: 28, top: 64, display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 96, height: 96, borderRadius: 24, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 900, transform: `scale(${num})` }}>2</div>
            <div style={{ fontSize: 40, fontWeight: 900, opacity: interpolate(t, [r(49.9), r(50.3)], [0, 1], clamp) }}>{N("ta sabab")}</div>
          </div>
          <div style={{ position: "absolute", left: 28, right: 24, top: 180, opacity: interpolate(t, [r(50.7), r(51.2)], [0, 1], clamp) }}>
            <div style={{ fontSize: 26, fontWeight: 800, color: "rgba(255,255,255,0.75)" }}>{N("1 · Moliyaviy: B, B+ → oylikka ustama")}</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 18, marginTop: 10 }}>
              <div style={{ width: 230 * b1, height: 34, borderRadius: 8, background: "rgba(255,255,255,0.35)" }} />
              <div style={{ fontSize: 30, fontWeight: 900, opacity: b1 }}>10 mln</div>
              <div style={{ width: 300 * b2, height: 34, borderRadius: 8, background: GREEN }} />
              <div style={{ fontSize: 30, fontWeight: 900, color: GREEN, opacity: b2 }}>15 mln</div>
            </div>
          </div>
        </>
      );
    }}
  </Band>
);

// ── M3: reason 2 — last year's scores ────────────────────────────────────────
const Sabab2 = () => (
  <Band a={67.22} b={96.72} h={300}>
    {(t) => {
      const r = (x: number) => s(x) - s(67.22);
      const spread = interpolate(t, [r(78.5), r(80.5)], [0, 1], { ...clamp, easing: EASE });
      const dots = Array.from({ length: 26 }, (_, i) => {
        const tight = 540 + Math.sin(i * 7.1) * 34;
        const wide = 120 + (i / 25) * 640;
        return tight + (wide - tight) * spread;
      });
      return (
        <>
          <Tag text="2 · O'tgan yilgi holat" col={RED} />
          <div style={{ position: "absolute", left: 28, top: 60, display: "flex", alignItems: "baseline", gap: 14, opacity: interpolate(t, [r(70.6), r(71.2)], [0, 1], clamp) }}>
            <div style={{ fontSize: 64, fontWeight: 900 }}>189</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "rgba(255,255,255,0.75)" }}>{N("ball atrofida")}</div>
            <div style={{ fontSize: 28, fontWeight: 900, color: RED, opacity: interpolate(t, [r(72.5), r(73.0)], [0, 1], clamp) }}>{N("· 2–3 ball farq")}</div>
          </div>
          <svg width={860} height={110} style={{ position: "absolute", left: 0, top: 150 }}>
            <line x1={80} y1={60} x2={800} y2={60} stroke="rgba(255,255,255,0.3)" strokeWidth={3} />
            {dots.map((x, i) => <circle key={i} cx={x} cy={60 + Math.cos(i * 3.3) * 14 * (1 - spread)} r={9} fill={spread > 0.5 ? GREEN : RED} opacity={interpolate(t, [r(69.4) + i, r(69.4) + i + 6], [0, 1], clamp)} />)}
          </svg>
          <div style={{ position: "absolute", left: 28, right: 24, top: 240, fontSize: 26, fontWeight: 900, color: GREEN, opacity: interpolate(t, [r(82.7), r(83.2)], [0, 1], clamp) }}>
            {N("Kerak: ballar farqli bo'lsin → raqobat")}
          </div>
        </>
      );
    }}
  </Band>
);

// ── M4: outro advice ─────────────────────────────────────────────────────────
const Maslahat = () => (
  <Band a={172.38} b={181.7} h={290}>
    {(t) => {
      const r = (x: number) => s(x) - s(172.38);
      const row = (at: number, ok: boolean, txt: string) => {
        const p = sp(t, r(at));
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 16, transform: `translateX(${(1 - Math.min(p, 1)) * 40}px)`, opacity: Math.min(1, p * 2) }}>
            <div style={{ width: 52, height: 52, borderRadius: 26, background: ok ? GREEN : RED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: "white", flex: "none" }}>{ok ? "✓" : "✕"}</div>
            <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.15 }}>{N(txt)}</div>
          </div>
        );
      };
      return (
        <>
          <Tag text="Maslahat" col={GREEN} />
          <div style={{ position: "absolute", left: 28, right: 24, top: 70, display: "flex", flexDirection: "column", gap: 18 }}>
            {row(175.04, false, "Bilim yetarli bo'lmasa — topshirmang")}
            {row(179.6, true, "Tayyorlanib, yuqoriroq ball oling")}
          </div>
        </>
      );
    }}
  </Band>
);

// gentle punch-ins on new thoughts
const PUNCH: [number, number][] = [[0, 1.0], [3.42, 1.06], [9.6, 1.0], [30.1, 1.06], [42.64, 1.0], [48.14, 1.06], [67.22, 1.0], [77.34, 1.06], [97.4, 1.0], [111.04, 1.06], [140.12, 1.0], [153.54, 1.06], [172.38, 1.0], [181.72, 1.06]];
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

export const Oddiy72: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.35), rgba(0,0,0,0) 40%)" }} />
    <Intro />
    <Sabab1 />
    <Sabab2 />
    <Maslahat />
    <DoskaSub dur={ODDIY72_DURATION} top={1395} />
    <StyleCaptions phrases={PHRASES} top={1250} size={42} hide={HIDE_LOW} />
    <StyleCaptions phrases={PHRASES} top={250} size={40} hide={HIDE_TOP} />
  </AbsoluteFill>
);
