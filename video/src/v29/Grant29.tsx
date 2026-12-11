import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER, Phrase } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { CleanCaptions } from "../v23/SkyCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v29 — light edit (user: not too "professional", light motion, a couple of captions, a couple of good motions).
// Footage kept whole. Face redness softened in the plate (ffmpeg selectivecolor: a little cyan into reds only).
// Motions: grant pass-score range 2026 vs 2027 (bars), the "A+ olmasam o'tolmayman" myth crossed out,
// three "to'g'ri …" checks, and the share/subscribe ending. Music: "Your next opponent is you" (phonk), low.
const F = (p: string) => staticFile(`v29/${p}`);
const FPS = 30;
export const GRANT29_DURATION = 1695; // 56.5 s
const s = (t: number) => Math.round(t * FPS);
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const SKY = "#5aa9e6";
const MUTED = "#7d8ea8";
const TOP = 1185; // chin ≤ ~1135
const SCALE = 0.8;

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = s(a), B = s(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f <= B, inP, out };
};

const Box: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div
      style={{
        position: "absolute", left: 40, right: 40, top: TOP, background: "white", borderRadius: 40, padding: "28px 34px 30px",
        boxShadow: "0 24px 60px rgba(8,20,40,0.35)", fontFamily: INTER, color: NAVY, transformOrigin: "50% 0%", opacity: 1 - out,
        transform: `translateY(${(1 - inP) * 140 + out * 30}px) scale(${(0.9 + 0.1 * inP) * SCALE})`,
      }}
    >
      {children}
    </div>
  );
};

// ── grant pass-score range ────────────────────────────────────────────────────
const LO = 140, HI = 192, W = 660;
const xOf = (v: number) => ((v - LO) / (HI - LO)) * W;
const Bar: React.FC<{ year: string; from: number; to: number; grow: number; col: string; label: string }> = ({ year, from, to, grow, col, label }) => {
  const left = xOf(to) - (xOf(to) - xOf(from)) * grow;
  const v = Math.round(to - (to - from) * grow);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 18 }}>
      <div style={{ fontFamily: BEBAS, fontSize: 64, width: 130 }}>{year}</div>
      <div style={{ position: "relative", width: W, height: 54, background: "#eef2f7", borderRadius: 27 }}>
        <div style={{ position: "absolute", left, width: xOf(to) - left, top: 0, bottom: 0, background: col, borderRadius: 27, minWidth: 54 }} />
        <div style={{ position: "absolute", left: left - 6, top: 62, fontWeight: 800, fontSize: 32, transform: "translateX(-100%)" }}>{v}</div>
        <div style={{ position: "absolute", left: xOf(to), top: 62, fontWeight: 800, fontSize: 32, transform: "translateX(-50%)" }}>{to}</div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: MUTED, width: 70 }}>{label}</div>
    </div>
  );
};

const Range1 = () => {
  const { f, A } = useWin(4.0, 9.8);
  const g = interpolate(f, [A + 6, A + 26], [0, 1], { ...clamp, easing: EASE });
  return (
    <Box a={4.0} b={9.8}>
      <div style={{ fontWeight: 700, fontSize: 30, color: MUTED }}>{N("Grantga o'tish bali")}</div>
      <div style={{ paddingBottom: 40 }}>
        <Bar year="2026" from={185} to={189} grow={g} col={NAVY} label="ball" />
      </div>
    </Box>
  );
};

const Range2 = () => {
  const { f, A } = useWin(17.2, 21.3);
  const g2 = interpolate(f, [A + 14, A + 54], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  const tag = spring({ frame: f - A - 56, fps: FPS, config: { damping: 10, stiffness: 200 } });
  return (
    <Box a={17.2} b={21.3}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 30, color: MUTED }}>{N("Grantga o'tish bali")}</div>
        <div style={{ background: SKY, color: "white", fontWeight: 800, fontSize: 28, padding: "8px 20px", borderRadius: 22, transform: `scale(${tag})` }}>
          {N("oraliq kengayadi")}
        </div>
      </div>
      <Bar year="2026" from={185} to={189} grow={1} col="#9fb2c9" label="ball" />
      <div style={{ paddingBottom: 40 }}>
        <Bar year="2027" from={150} to={189} grow={g2} col={SKY} label="ball" />
      </div>
    </Box>
  );
};

// ── myth crossed out ──────────────────────────────────────────────────────────
const Myth = () => {
  const { f, show, inP, out } = useWin(33.6, 38.2);
  if (!show) return null;
  const strike1 = interpolate(f, [s(36.1), s(36.1) + 8], [0, 1], { ...clamp, easing: EASE });
  const strike2 = interpolate(f, [s(36.3), s(36.3) + 8], [0, 1], { ...clamp, easing: EASE });
  const l2 = spring({ frame: f - s(35.1), fps: FPS, config: { damping: 12, stiffness: 180 } });
  const go = spring({ frame: f - s(36.6), fps: FPS, config: { damping: 9, stiffness: 200 } });
  const line = (txt: string, k: number, st: number, rot: number) => (
    <div style={{ position: "relative", display: "inline-block", background: "white", borderRadius: 24, padding: "10px 30px 4px", transform: `scale(${k * 0.85}) rotate(${rot}deg)`, boxShadow: "0 16px 40px rgba(0,0,0,0.3)", marginTop: 12 }}>
      <span style={{ fontFamily: BEBAS, fontSize: 76, color: NAVY, opacity: 1 - 0.45 * st }}>{txt}</span>
      <div style={{ position: "absolute", left: 18, right: 18, top: "50%", height: 9, borderRadius: 5, background: "#d9534f", transform: `scaleX(${st}) rotate(-3deg)`, transformOrigin: "0 50%" }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", top: TOP - 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - out, transform: `translateY(${(1 - inP) * 60}px)` }}>
      {line(N("«A+ OLMASAM O'TOLMAYMAN»"), inP, strike1, -1.5)}
      {line(N("«A OLMASAM O'TOLMAYMAN»"), l2, strike2, 1.5)}
      <div style={{ marginTop: 18, background: NAVY, color: "white", fontFamily: INTER, fontWeight: 800, fontSize: 38, padding: "12px 30px", borderRadius: 30, transform: `scale(${go * 0.9})` }}>
        {N("bu fikrni xayoldan chiqaring!")}
      </div>
    </div>
  );
};

// ── three checks ──────────────────────────────────────────────────────────────
const Checks = () => {
  const { f } = useWin(39.9, 45.0);
  const items: [number, string][] = [
    [40.1, "To'g'ri yo'l"],
    [41.1, "To'g'ri region"],
    [42.0, "To'g'ri strategiya"],
  ];
  const res = spring({ frame: f - s(43.9), fps: FPS, config: { damping: 10, stiffness: 190 } });
  return (
    <Box a={39.9} b={45.0}>
      <div style={{ fontWeight: 700, fontSize: 30, color: MUTED }}>{N("Sertifikatni to'g'ri ishlating:")}</div>
      {items.map(([t, txt]) => {
        const k = spring({ frame: f - s(t), fps: FPS, config: { damping: 12, stiffness: 200 } });
        return (
          <div key={txt} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 14, opacity: Math.min(1, k * 1.4), transform: `translateX(${(1 - k) * 60}px)` }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: "#2fa36b", color: "white", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>✓</div>
            <div style={{ fontSize: 46, fontWeight: 800 }}>{N(txt)}</div>
          </div>
        );
      })}
      <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
        <div style={{ background: SKY, color: "white", fontWeight: 800, fontSize: 34, padding: "10px 26px", borderRadius: 26, transform: `scale(${res})` }}>
          → {N("grantga kirasiz")} 🎓
        </div>
      </div>
    </Box>
  );
};

// ── ending ────────────────────────────────────────────────────────────────────
const Ending = () => {
  const { f } = useWin(52.5, 99);
  const done = spring({ frame: f - s(55.3), fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <Box a={52.5} b={99}>
      <div style={{ fontWeight: 700, fontSize: 32, color: MUTED, textAlign: "center" }}>{N("Video foydali bo'lsa")}</div>
      <div style={{ fontFamily: BEBAS, fontSize: 70, lineHeight: 1.02, textAlign: "center", marginTop: 6 }}>
        {N("KIMYO-BIOLOGIYAGA TAYYORLANAYOTGAN")}
        <br />
        {N("TANISHLARINGIZGA JO'NATING")}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
        <div
          style={{
            fontWeight: 800, fontSize: 34, padding: "14px 40px", borderRadius: 40, background: done > 0.5 ? "#eef2f7" : NAVY, color: done > 0.5 ? NAVY : "white",
            transform: `scale(${1 + Math.sin(Math.min(done, 1) * Math.PI) * 0.08})`,
          }}
        >
          {done > 0.5 ? N("✓ Obuna bo'ldingiz") : N("Obuna bo'ling")}
        </div>
      </div>
    </Box>
  );
};


// Instagram-style "share" paper plane: pops in under the ending card, spins, flies off with a trail, comes back
const SharePlane = () => {
  const f = useCurrentFrame();
  const A = s(53.2);
  if (f < A) return null;
  const t = f - A;
  const pop = spring({ frame: t, fps: FPS, config: { damping: 10, stiffness: 200 } });
  const fly = interpolate(t, [26, 52], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.6, 1) });
  const back = spring({ frame: t - 60, fps: FPS, config: { damping: 12, stiffness: 160 } });
  const spin = interpolate(t, [8, 26], [0, 360], { ...clamp, easing: EASE });
  const k = fly * (1 - back);
  // curved path up-right
  const px = 380 * k + Math.sin(k * Math.PI) * 60, py = -420 * k;
  const pulse = 1 + 0.08 * Math.sin(Math.max(0, t - 75) * 0.25) * (t > 75 ? 1 : 0);
  const trail = [0.15, 0.3, 0.45, 0.6, 0.75].map((d) => {
    const kk = Math.max(0, k - d * 0.25);
    return { x: 380 * kk + Math.sin(kk * Math.PI) * 60, y: -420 * kk, o: k > 0.02 && k < 0.98 ? 0.6 - d * 0.6 : 0 };
  });
  return (
    <div style={{ position: "absolute", left: 540 - 60, top: 1520, width: 120, height: 120 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: "white", boxShadow: "0 14px 34px rgba(0,0,0,0.35)", transform: `scale(${pop * pulse})` }} />
      {trail.map((p, i) => (
        <div key={i} style={{ position: "absolute", left: 56 + p.x, top: 56 + p.y, width: 10, height: 10, borderRadius: 5, background: "white", opacity: p.o }} />
      ))}
      <svg
        width={120} height={120} viewBox="0 0 24 24"
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `translate(${px}px, ${py}px) rotate(${spin + k * 20}deg) scale(${pop * (1 - 0.3 * k)})`, opacity: k > 0.97 ? 0 : 1 }}
      >
        <g transform="translate(12 12) scale(0.62) translate(-12 -12)">
          <path d="M22 3 L9.2 10.8 M22 3 L15.5 21 L11.6 12.8 L2.5 9.2 Z" fill="none" stroke={NAVY} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
};

const RAW: [number, number, string][] = [
  [30.0, 31.8, "Faqat bu sertifikatlarni"],
  [31.8, 33.45, "to'g'ri ishlatish kerak, xolos."],
  [45.2, 48.9, "Shunaqangi strategiyalarni"],
  [49.2, 50.7, "to'g'ri yo'lda ishlatishni bilish uchun"],
  [50.7, 52.4, "menga obuna bo'ling — o'zim tushuntirib beraman."],
];
const PHRASES: Phrase[] = RAW.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

export const Grant29: React.FC = () => {
  const f = useCurrentFrame();
  // light camera: slow push over the whole video + a gentle punch-in on the "A+" myth line
  const base = interpolate(f, [0, GRANT29_DURATION], [1.0, 1.05], clamp);
  const punch = interpolate(f, [s(33.5), s(34.0), s(38.0), s(38.5)], [0, 1, 1, 0], { ...clamp, easing: EASE });
  const z = base + 0.06 * punch;
  const musicVol = (fr: number) => 0.35 * interpolate(fr, [0, 15, GRANT29_DURATION - 45, GRANT29_DURATION], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 760px" }}>
        <Video src={F("plate.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
      <Range1 />
      <Range2 />
      <Myth />
      <Checks />
      <Ending />
      <SharePlane />
      <CleanCaptions phrases={PHRASES} top={1200} size={52} />
      <Audio src={F("voice.wav")} />
      <Audio name="Music: Your next opponent is you (low)" src={F("music.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
