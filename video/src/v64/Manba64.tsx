import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v64 — kadrlar/57 "Kimyoni uyda o'rganish: foydali manbalar" (savol–javob).
 * Off-camera questions → chat bubbles; answers → resource cards (Khan Academy, Atomika app, books, YouTube).
 * Jump-cut at 3.83 s hidden with a punch-in. Cards below the chin (chin ≤ 931).
 */
const F = (p: string) => staticFile(`v64/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const MANBA64_DURATION = 1086;
const INK = "#111827";
const MUTE = "#6b7280";
const GREEN = "#16a34a";
const PURPLE = "#8b45f0";
const RED = "#ef2b2b";
const BLUE = "#2563eb";
const sp = (t: number, at: number, d = 13, st = 180) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: d, stiffness: st } }));
const win = (f: number, a: number, b: number) => (f < s(a) || f >= s(b) ? null : { t: f - s(a), out: interpolate(f, [s(b) - 6, s(b)], [1, 0], clamp) });

// ── chat bubble for the off-camera question ───────────────────────────────────
const Ask: React.FC<{ a: number; b: number; text: string; top?: number }> = ({ a, b, text, top = 1080 }) => {
  const f = useCurrentFrame();
  const w = win(f, a, b);
  if (!w) return null;
  const p = sp(w.t, 0, 14, 200);
  const words = N(text).split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, opacity: w.out, transform: `translateX(${(1 - Math.min(p, 1)) * -80}px)`, fontFamily: INTER }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
        <div style={{ flex: "none", width: 64, height: 64, borderRadius: 32, background: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 36, color: INK, transform: `scale(${p})` }}>?</div>
        <div style={{ background: "white", borderRadius: "28px 28px 28px 8px", padding: "18px 26px", boxShadow: "0 16px 36px rgba(0,0,0,0.3)", maxWidth: 820, transform: `scale(${0.8 + 0.2 * Math.min(p, 1)})`, transformOrigin: "left bottom" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: MUTE, letterSpacing: 2, textTransform: "uppercase" }}>{N("Savol")}</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: INK, lineHeight: 1.15, marginTop: 4 }}>
            {words.map((wd, i) => {
              const k = interpolate(w.t, [3 + i * 2, 9 + i * 2], [0, 1], clamp);
              return <span key={i} style={{ opacity: k }}>{wd} </span>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ── resource card shell ──────────────────────────────────────────────────────
const Res: React.FC<{ a: number; b: number; num?: string; h: number; children: (t: number) => React.ReactNode }> = ({ a, b, num, h, children }) => {
  const f = useCurrentFrame();
  const w = win(f, a, b);
  if (!w) return null;
  const p = sp(w.t, 0, 15, 160);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1830 - h, height: h, opacity: w.out * Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(p, 1)) * 120}px) rotate(${(1 - Math.min(p, 1)) * 3}deg)`, fontFamily: INTER }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "white", boxShadow: "0 28px 60px rgba(0,0,0,0.4)" }} />
      {num && (
        <div style={{ position: "absolute", right: 28, top: -26, background: INK, color: "white", borderRadius: 999, padding: "8px 20px", fontWeight: 900, fontSize: 24, letterSpacing: 2 }}>{N(num)}</div>
      )}
      {children(w.t)}
    </div>
  );
};
const Chips: React.FC<{ t: number; at: number; items: [string, string][] }> = ({ t, at, items }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
    {items.map(([txt, col], i) => {
      const p = sp(t, at + i * 6);
      return <div key={i} style={{ background: `${col}1a`, color: col, border: `2px solid ${col}55`, borderRadius: 999, padding: "8px 18px", fontSize: 28, fontWeight: 800, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>{N(txt)}</div>;
    })}
  </div>
);

// ── hook: question + "Ha, bemalol!" ───────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  const w = win(f, 0, 3.8);
  if (!w) return null;
  const yes = sp(w.t, s(2.34));
  const words = N("Kimyoni uyda o'zim o'rgansam bo'ladimi?").split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1100, opacity: w.out, fontFamily: INTER }}>
      <div style={{ fontSize: 78, fontWeight: 900, lineHeight: 1.04, color: "white", letterSpacing: -1, textShadow: "0 6px 26px rgba(0,0,0,0.65)" }}>
        {words.map((wd, i) => {
          const k = interpolate(w.t, [2 + i * 4, 10 + i * 4], [0, 1], { ...clamp, easing: EASE });
          return <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, marginRight: 18 }}>{wd}</span>;
        })}
      </div>
      <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 12, background: GREEN, color: "white", borderRadius: 999, padding: "12px 30px", fontSize: 50, fontWeight: 900, transform: `scale(${yes}) rotate(-2deg)`, boxShadow: "0 14px 34px rgba(22,163,74,0.45)" }}>
        ✓ {N("Ha, bemalol!")}
      </div>
    </div>
  );
};

// ── 1. Khan Academy ──────────────────────────────────────────────────────────
const Khan = () => (
  <Res a={5.1} b={11.15} num="1 · Veb-sayt" h={340}>
    {(t) => {
      const r = (x: number) => s(x) - s(5.1);
      return (
        <>
          <div style={{ position: "absolute", left: 40, top: 46, display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ width: 130, height: 130, borderRadius: 32, background: "linear-gradient(150deg,#14bf96,#0c8a6c)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={80} height={80} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round"><circle cx={12} cy={12} r={9.5} /><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19" /></svg>
            </div>
            <div>
              <div style={{ fontSize: 60, fontWeight: 900, color: INK, letterSpacing: -1 }}>Khan Academy</div>
              <div style={{ fontSize: 32, fontWeight: 700, color: BLUE, marginTop: 4 }}>khanacademy.org</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 230 }}>
            <Chips t={t} at={r(7.0)} items={[["Bepul", GREEN], ["Noldan boshlab", BLUE], ["O'zbekcha · Ruscha", PURPLE]]} />
          </div>
        </>
      );
    }}
  </Res>
);

// ── 2. Atomika app ───────────────────────────────────────────────────────────
const Atomika = () => (
  <Res a={12.44} b={18.9} num="2 · Mobil ilova" h={360}>
    {(t) => {
      const r = (x: number) => s(x) - s(12.44);
      const ic = sp(t, 2, 10, 200);
      return (
        <>
          <div style={{ position: "absolute", left: 40, top: 46, display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ width: 160, height: 160, borderRadius: 38, overflow: "hidden", boxShadow: "0 14px 34px rgba(139,69,240,0.45)", transform: `scale(${ic}) rotate(${(1 - Math.min(ic, 1)) * -20}deg)` }}>
              <Img src={F("atomika_icon.png")} style={{ width: "112%", height: "112%", margin: "-6%" }} />
            </div>
            <div>
              <div style={{ fontSize: 72, fontWeight: 900, color: INK, letterSpacing: -2 }}>atomika</div>
              <div style={{ fontSize: 30, fontWeight: 600, color: MUTE, marginTop: 2 }}>{N("Kimyo va biologiya darslari")}</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 260 }}>
            <Chips t={t} at={r(15.6)} items={[["Uyda, noldan", BLUE], ["O'zbekcha · Ruscha", PURPLE], ["Telefonda", INK]]} />
          </div>
        </>
      );
    }}
  </Res>
);

// ── 3. books (bonus) ─────────────────────────────────────────────────────────
const Book: React.FC<{ t: number; at: number; grade: string; col: string; dim?: boolean; tag: string }> = ({ t, at, grade, col, dim, tag }) => {
  const p = sp(t, at);
  return (
    <div style={{ width: 250, textAlign: "center", transform: `translateY(${(1 - Math.min(p, 1)) * 60}px)`, opacity: Math.min(1, p * 2) * (dim ? 0.55 : 1) }}>
      <div style={{ margin: "0 auto", width: 170, height: 220, borderRadius: "10px 18px 18px 10px", background: `linear-gradient(90deg, ${col}cc 0 14px, ${col} 14px)`, boxShadow: "0 12px 26px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "white" }}>
        <div style={{ fontSize: 64, fontWeight: 900 }}>{grade}</div>
        <div style={{ fontSize: 24, fontWeight: 800 }}>{N("sinf")}</div>
        <div style={{ fontSize: 22, fontWeight: 700, opacity: 0.9 }}>{N("Kimyo")}</div>
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: dim ? MUTE : INK, marginTop: 12 }}>{N(tag)}</div>
    </div>
  );
};
const Books = () => (
  <Res a={20.48} b={28.1} num="+ Kitoblar" h={380}>
    {(t) => {
      const r = (x: number) => s(x) - s(20.48);
      return (
        <div style={{ position: "absolute", left: 30, right: 30, top: 60, display: "flex", justifyContent: "space-around" }}>
          <Book t={t} at={r(20.6)} grade="7" col="#9ca3af" dim tag="zerikarli bo'lishi mumkin" />
          <Book t={t} at={r(24.2)} grade="8" col={BLUE} tag="takrorlab oling" />
          <Book t={t} at={r(24.9)} grade="9" col={PURPLE} tag="takrorlab oling" />
        </div>
      );
    }}
  </Res>
);

// ── 4. YouTube ───────────────────────────────────────────────────────────────
const YouTube = () => (
  <Res a={29.8} b={36.2} num="3 · YouTube" h={340}>
    {(t) => {
      const r = (x: number) => s(x) - s(29.8);
      const c = sp(t, r(32.3), 9, 230);
      return (
        <>
          <div style={{ position: "absolute", left: 40, top: 46, display: "flex", alignItems: "center", gap: 26 }}>
            <div style={{ width: 150, height: 106, borderRadius: 30, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={56} height={56} viewBox="0 0 24 24"><path d="M8 5 L19 12 L8 19 Z" fill="white" /></svg>
            </div>
            <div>
              <div style={{ fontSize: 54, fontWeight: 900, color: INK, letterSpacing: -1 }}>{N("Bepul YouTube kanallar")}</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 220, display: "flex", alignItems: "center", gap: 20, transform: `scale(${c})`, transformOrigin: "left center", opacity: Math.min(1, c * 2) }}>
            <div style={{ background: "#f3f4f6", borderRadius: "22px 22px 22px 6px", padding: "14px 28px", fontSize: 64, fontWeight: 900, color: INK }}>3</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: INK, lineHeight: 1.2 }}>
              {N("Izohga «3» yozing —")}<br />
              <span style={{ color: BLUE }}>{N("linklarni jo'natamiz")}</span>
            </div>
          </div>
        </>
      );
    }}
  </Res>
);

// ── top bar: progress through the 3 resources ────────────────────────────────
const TopBar = () => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [s(3.9), s(4.4)], [0, 1], { ...clamp, easing: EASE });
  const steps: [number, string][] = [[5.1, "Veb-sayt"], [12.44, "Ilova"], [29.8, "YouTube"]];
  let cur = -1;
  steps.forEach(([t0], i) => {
    if (f >= s(t0)) cur = i;
  });
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: inP, fontFamily: INTER }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(17,24,39,0.85)", borderRadius: 40, padding: "10px 22px 10px 10px" }}>
        <div style={{ background: "white", color: INK, borderRadius: 30, padding: "6px 14px", fontWeight: 900, fontSize: 20, letterSpacing: 2 }}>{N("3 FOYDALI MANBA")}</div>
        {steps.map(([, name], i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, color: i <= cur ? "white" : "rgba(255,255,255,0.4)", fontWeight: 800, fontSize: 22 }}>
            <span style={{ width: 26, height: 26, borderRadius: 13, background: i < cur ? GREEN : i === cur ? BLUE : "rgba(255,255,255,0.15)", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{i < cur ? "✓" : i + 1}</span>
            {N(name)}
          </div>
        ))}
      </div>
    </div>
  );
};

// ── speaker: punch-ins (also hides the jump-cut at 3.83 s) ────────────────────
const PUNCH: [number, number][] = [[0, 1.06], [3.83, 1.0], [5.1, 1.1], [11.24, 1.0], [12.44, 1.1], [19.02, 1.0], [20.48, 1.1], [28.3, 1.0], [29.8, 1.1], [31.6, 1.04]];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1.06;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1.06;
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 4], [prev, v], { ...clamp, easing: EASE });
  });
  const flash = interpolate(f - s(3.83), [-1, 0, 5], [0, 0.35, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 520px" }}>
        <Video src={F("plate.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.55), rgba(0,0,0,0) 40%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "white", opacity: flash }} />}
    </>
  );
};

const CH: [number, number, string][] = [
  [2.34, 3.7, "Ha, bemalol o'rgansa bo'ladi."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text })).filter(() => false);

export const Manba64: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Hook />
    <TopBar />
    <Ask a={3.72} b={5.08} text="Bepul veb-sayt bormi?" />
    <Khan />
    <Ask a={11.24} b={12.42} text="Mobil ilova-chi?" />
    <Atomika />
    <Ask a={19.02} b={20.46} text="Qaysi kitobdan o'qisam bo'ladi?" />
    <Books />
    <Ask a={28.3} b={29.78} text="Bepul YouTube kanallar bormi?" />
    <YouTube />
    <DoskaSub dur={MANBA64_DURATION} top={1150} />
    <StyleCaptions phrases={PHRASES} top={1000} size={42} />
  </AbsoluteFill>
);
