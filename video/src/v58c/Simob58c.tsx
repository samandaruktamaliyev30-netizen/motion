import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";
import { Drop, HgDefs, Ico, STEPS, SIMOB58_DURATION } from "../v58/Simob58";

/**
 * v58c — kadrlar/48 "Simobli termometr" re-cut in a NEW style: bold kinetic typography + photo stickers.
 * Starts at 4.80 s of the source ("Agar sizlarning ham uyingizda…"). No dark cards: big words, white-outlined
 * stickers, one step at a time. Everything lives in the lower third so the thermometer in the hands stays visible.
 * All times below are SOURCE seconds; the inner timeline is shifted by CUT frames.
 */
const P = (p: string) => staticFile(`v58/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const CUT = 144;
export const SIMOB58C_DURATION = SIMOB58_DURATION - CUT;
const INK = "#0e1116";
const RED = "#ff3b3b";
const GREEN = "#22c37a";
const BLUE = "#3d7bff";
const sp = (t: number, at: number, d = 12, st = 190) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: d, stiffness: st } }));
const MERCURY = "linear-gradient(180deg, #ffffff 0%, #dfe5ee 30%, #8e98aa 55%, #eef2f8 72%, #9aa4b5 100%)";

/** big word with metallic (mercury) fill */
const Metal: React.FC<{ text: string; size: number; style?: React.CSSProperties }> = ({ text, size, style }) => (
  <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: -2, background: MERCURY, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.55))", ...style }}>{text}</div>
);
/** solid word with heavy shadow */
const Word: React.FC<{ text: string; size: number; color?: string; style?: React.CSSProperties }> = ({ text, size, color = "white", style }) => (
  <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -1, color, textShadow: "0 6px 24px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.5)", ...style }}>{text}</div>
);
/** pill label */
const Pill: React.FC<{ bg: string; children: React.ReactNode; size?: number }> = ({ bg, children, size = 30 }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: bg, color: "white", borderRadius: 999, padding: "8px 22px", fontFamily: INTER, fontWeight: 900, fontSize: size, letterSpacing: 1, boxShadow: "0 8px 22px rgba(0,0,0,0.35)" }}>{children}</div>
);
/** window helper (source seconds) */
const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  return { f, t: f - s(a), out: interpolate(f, [s(b) - 6, s(b)], [1, 0], clamp) };
};
const LowerShade: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [s(a), s(a) + 8, s(b) - 8, s(b)], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 48%)", opacity: o }} />;
};

// ── 1. 4.86–10.9  "uyingizda simobli termometr bo'lsa… sindirib qo'ysangiz" ──
const Intro = () => {
  const w = useWin(4.8, 10.95);
  if (!w) return null;
  const { t, out } = w;
  const r = (x: number) => s(x) - s(4.8);
  const a = sp(t, 2);
  const crack = interpolate(t, [r(9.4), r(9.4) + 6], [0, 1], clamp);
  const shake = t > r(9.4) && t < r(9.4) + 12 ? Math.sin(t * 3) * (1 - (t - r(9.4)) / 12) * 14 : 0;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 70, top: 1300, transform: `translateX(${shake}px)` }}>
        <div style={{ transform: `scale(${a})`, transformOrigin: "left bottom", display: "flex", alignItems: "flex-end", gap: 22 }}>
          <div style={{ width: 150, height: 170, borderRadius: 18, background: "linear-gradient(160deg,#f4f7fb,#a9b3c3)", color: INK, position: "relative", boxShadow: "0 14px 30px rgba(0,0,0,0.45)" }}>
            <div style={{ position: "absolute", left: 12, top: 8, fontFamily: INTER, fontWeight: 800, fontSize: 24 }}>80</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 36, textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 84 }}>Hg</div>
          </div>
          <Metal text={N("SIMOB")} size={170} />
        </div>
        <div style={{ marginTop: 14, opacity: interpolate(t, [r(7.2), r(7.6)], [0, 1], clamp), transform: `translateY(${(1 - interpolate(t, [r(7.2), r(7.6)], [0, 1], clamp)) * 20}px)` }}>
          <Pill bg="rgba(255,255,255,0.18)">{N("termometr ichidagi suyuq metall")}</Pill>
        </div>
      </div>
      {crack > 0 && (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d="M-20 1270 L180 1240 L240 1290 L390 1230 L470 1300 L620 1250 L700 1310 L860 1240 L1100 1290" fill="none" stroke="white" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} style={{ filter: "drop-shadow(0 0 8px rgba(255,255,255,0.9))" }} />
          </svg>
          <div style={{ position: "absolute", right: 70, top: 1170, transform: `rotate(-6deg) scale(${sp(t, r(9.4), 9, 260)})` }}>
            <Pill bg={RED} size={44}>{N("SINDI!")}</Pill>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ── 2. 11.0–14.5  "shoshilmang · xavotir yo'q · nima qilish kerak?" ────────────
const Calm = () => {
  const w = useWin(11.0, 14.5);
  if (!w) return null;
  const { t, out } = w;
  const r = (x: number) => s(x) - s(11.0);
  const lines: [number, React.ReactNode][] = [
    [r(11.3), <Word key="a" text={N("SHOSHILMANG")} size={110} />],
    [r(12.74), <Pill key="b" bg={GREEN} size={52}>✓ {N("Xavotir yo'q")}</Pill>],
    [r(13.6), <Word key="c" text={N("Nima qilish kerak?")} size={70} color="#ffe9a8" />],
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        {lines.map(([at, el], i) => {
          const p = sp(t, at);
          return <div key={i} style={{ transform: `scale(${p}) translateY(${(1 - Math.min(p, 1)) * 30}px)`, opacity: Math.min(1, p * 2) }}>{el}</div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 3. 14.54–20.6  broom & vacuum stickers → TAQIQ ─────────────────────────────
const Sticker: React.FC<{ src: string; t: number; at: number; x: number; rot: number; ban: number }> = ({ src, t, at, x, rot, ban }) => {
  const p = sp(t, at, 11, 170);
  const shake = ban > 0 && ban < 1 ? Math.sin(t * 2.4) * 6 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 1180, width: 420, height: 420, transform: `translateY(${(1 - Math.min(p, 1)) * 500}px) rotate(${rot + shake * 0.4}deg) scale(${0.9 + 0.1 * Math.min(p, 1)})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "white", border: "10px solid white", boxShadow: "0 24px 50px rgba(0,0,0,0.5)" }} />
      <Img src={P(src)} style={{ position: "absolute", left: 30, top: 30, width: 360, height: 360, objectFit: "contain", filter: ban > 0.5 ? "grayscale(0.7)" : undefined }} />
      {ban > 0 && (
        <svg width={420} height={420} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, transform: `scale(${1.6 - 0.6 * Math.min(ban, 1)})`, opacity: Math.min(1, ban * 2) }}>
          <circle cx={50} cy={50} r={40} fill="none" stroke={RED} strokeWidth={9} />
          <line x1={22} y1={22} x2={78} y2={78} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
const NoSweep = () => {
  const w = useWin(14.54, 20.6);
  if (!w) return null;
  const { t, out } = w;
  const r = (x: number) => s(x) - s(14.54);
  const ban1 = sp(t, r(17.2), 10, 240);
  const ban2 = sp(t, r(17.45), 10, 240);
  const head = sp(t, r(18.9));
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Sticker src="vacuum.png" t={t} at={r(15.1)} x={60} rot={-7} ban={ban1} />
      <Sticker src="broom.png" t={t} at={r(16.2)} x={600} rot={6} ban={ban2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1660, display: "flex", justifyContent: "center", transform: `scale(${head})`, opacity: Math.min(1, head * 2) }}>
        <Pill bg={RED} size={46}>{N("SUPURMANG · SO'RMANG")}</Pill>
      </div>
    </AbsoluteFill>
  );
};

// ── 4. 20.64–29.15  why: evaporates; vacuum spreads vapour ─────────────────────
const Vapour = () => {
  const w = useWin(20.64, 29.15);
  if (!w) return null;
  const { t, out } = w;
  const r = (x: number) => s(x) - s(20.64);
  const split = interpolate(t, [r(27.1), r(28.6)], [0, 1], { ...clamp, easing: EASE });
  const vac = sp(t, r(25.95));
  const n = Math.round(18 + split * 50);
  const w1 = interpolate(t, [r(20.8), r(21.3)], [0, 1], { ...clamp, easing: EASE });
  const w2 = interpolate(t, [r(22.9), r(23.4)], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <HgDefs />
        {Array.from({ length: n }, (_, i) => {
          const ph = ((t * (0.8 + (i % 5) * 0.12) + i * 29) % 110) / 110;
          const x = 80 + ((i * 137) % 920) + Math.sin(t / 9 + i) * 20;
          const y = 1840 - ph * 560;
          return <circle key={i} cx={x} cy={y} r={12 + ph * 34} fill="rgba(215,225,240,0.32)" opacity={Math.sin(ph * Math.PI) * w1} style={{ filter: "blur(8px)" }} />;
        })}
        {Array.from({ length: 24 }, (_, i) => {
          const big = i < 5;
          const x0 = 330 + (i % 5) * 100, x1 = 90 + ((i * 97) % 900);
          const x = big ? x0 + (x1 - x0) * split : x1;
          const rr = big ? 26 - split * 14 : 7 + (i % 3) * 2;
          return <Drop key={i} x={x} y={1830} r={rr} o={big ? w1 : split} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 70, top: 1250 }}>
        <Word text={N("NEGA?")} size={64} color="#ffe9a8" style={{ opacity: w1 }} />
        <Metal text={N("Tez bug'lanadi")} size={104} style={{ opacity: w2, transform: `translateX(${(1 - w2) * -40}px)`, marginTop: 6 }} />
        <div style={{ marginTop: 14, opacity: w2 }}>
          <Pill bg="rgba(255,255,255,0.18)">{N("bug'i havoga tarqaladi")}</Pill>
        </div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 1230, width: 230, height: 230, borderRadius: 30, background: "white", border: "8px solid white", transform: `rotate(8deg) scale(${vac})`, boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
        <Img src={P("vacuum.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        <div style={{ position: "absolute", left: -40, bottom: -36 }}>
          <Pill bg={RED} size={28}>× {N("bug' ko'payadi")}</Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── 5. 29.22–55.1  steps: ONE big sticker at a time ──────────────────────────
const Steps = () => {
  const w = useWin(29.22, 55.1);
  if (!w) return null;
  const { f, out } = w;
  let cur = 0;
  STEPS.forEach(([a], i) => {
    if (f >= s(a)) cur = i;
  });
  const head = sp(f - s(29.22), 0);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 70, top: 1220, display: "flex", alignItems: "center", gap: 18, transform: `scale(${head})`, transformOrigin: "left center" }}>
        <Word text={N("Nima qilish kerak?")} size={52} color="#ffe9a8" />
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1300, display: "flex", gap: 10 }}>
        {STEPS.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: i < cur ? GREEN : i === cur ? "white" : "rgba(255,255,255,0.25)" }} />
        ))}
      </div>
      {STEPS.map(([a, title, sub], i) => {
        const b = i + 1 < STEPS.length ? STEPS[i + 1][0] : 55.1;
        if (f < s(a) - 2 || f >= s(b) + 8) return null;
        const p = sp(f - s(a), 0, 13, 170);
        const leave = interpolate(f, [s(b), s(b) + 8], [0, 1], { ...clamp, easing: EASE });
        return (
          <div key={i} style={{ position: "absolute", left: 60, right: 60, top: 1350, transform: `translateX(${(1 - Math.min(p, 1)) * 700 - leave * 900}px) rotate(${(1 - Math.min(p, 1)) * 6 - 1.2}deg)`, opacity: 1 - leave }}>
            <div style={{ position: "relative", background: "white", borderRadius: 34, padding: "30px 34px 32px 150px", minHeight: 210, boxShadow: "0 24px 50px rgba(0,0,0,0.45)", fontFamily: INTER }}>
              <div style={{ position: "absolute", left: 28, top: 30, width: 96, height: 96, borderRadius: 26, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Ico k={i} />
              </div>
              <div style={{ position: "absolute", left: 28, top: 138, width: 96, textAlign: "center", fontWeight: 900, fontSize: 40, color: BLUE }}>{i + 1}</div>
              <div style={{ fontWeight: 900, fontSize: 48, lineHeight: 1.08, color: INK }}>{N(title)}</div>
              <div style={{ fontWeight: 600, fontSize: 30, color: "#5b6476", marginTop: 10 }}>{N(sub)}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── speaker plate with punch-ins ──────────────────────────────────────────────
const PUNCH: [number, number][] = [[4.8, 1.0], [7.2, 1.12], [9.4, 1.0], [11.04, 1.1], [12.74, 1.0], [14.54, 1.08], [17.2, 1.0], [20.64, 1.12], [25.92, 1.0], [29.22, 1.1], [34.5, 1.0], [38.36, 1.1], [43.76, 1.0], [50.12, 1.1], [55.16, 1.0]];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1;
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 4], [prev, v], { ...clamp, easing: EASE });
  });
  const flash = PUNCH.reduce((o, [t0]) => Math.max(o, interpolate(f - s(t0), [0, 1, 6], [0, 0.18, 0], clamp)), 0);
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 520px" }}>
        <Video src={P("plate.mp4")} muted />
        {/* hide the leftover previous shot before the source jump-cut at frame 154 */}
        {f < 154 && <Img src={P("first154.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />}
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "white", opacity: flash }} />}
    </>
  );
};

/** thin progress line at the very bottom */
const Progress = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [CUT, SIMOB58_DURATION], [0, 1], clamp);
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${p * 100}%`, background: `linear-gradient(90deg, ${BLUE}, #9ec2ff)` }} />;
};

const CH: [number, number, string][] = [
  [55.16, 57.75, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang."],
  [57.78, 59.16, "Keyingi saboqlarda ko'rishguncha!"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

const Inner = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <LowerShade a={4.8} b={55.1} />
    <Intro />
    <Calm />
    <NoSweep />
    <Vapour />
    <Steps />
    <Progress />
    <DoskaSub dur={SIMOB58_DURATION} top={1105} />
    <StyleCaptions phrases={PHRASES} top={1240} size={42} />
  </AbsoluteFill>
);

export const Simob58c: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Sequence from={-CUT}>
      <Inner />
    </Sequence>
  </AbsoluteFill>
);
