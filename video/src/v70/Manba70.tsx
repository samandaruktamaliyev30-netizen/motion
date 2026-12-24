import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";
import { Hand } from "../v40/Kanal40";

/**
 * v70 — kadrlar/63 (yangilangan 57) "Kimyoni uyda o'rganish: foydali manbalar" (savol–javob).
 * Off-camera questions → chat bubbles; answers → resource cards (Khan Academy, Atomika app, books, YouTube).
 * Jump-cut at 3.83 s hidden with a punch-in. Cards below the chin (chin ≤ 931).
 */
const F = (p: string) => staticFile(`v70/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const MANBA70_DURATION = 1020;
const INK = "#111827";
const MUTE = "#6b7280";
const GREEN = "#16a34a";
const PURPLE = "#8b45f0";
const RED = "#ef2b2b";
const BLUE = "#2563eb";
const sp = (t: number, at: number, d = 13, st = 180) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: d, stiffness: st } }));
const win = (f: number, a: number, b: number) => (f < s(a) || f >= s(b) ? null : { t: f - s(a), out: interpolate(f, [s(b) - 6, s(b)], [1, 0], clamp) });

// ── chat bubble for the off-camera question ───────────────────────────────────
const Ask: React.FC<{ a: number; b: number; text: string; top?: number }> = ({ a, b, text, top = 1010 }) => {
  const f = useCurrentFrame();
  const w = win(f, a, b);
  if (!w) return null;
  const p = sp(w.t, 0, 14, 200);
  const words = N(text).split(" ");
  return (
    <div style={{ position: "absolute", left: 50, right: 170, top, opacity: w.out, transform: `translateX(${(1 - Math.min(p, 1)) * -80}px)`, fontFamily: INTER }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
        <div style={{ flex: "none", width: 64, height: 64, borderRadius: 32, background: "#e5e7eb", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 36, color: INK, transform: `scale(${p})` }}>?</div>
        <div style={{ background: "white", borderRadius: "28px 28px 28px 8px", padding: "18px 26px", boxShadow: "0 16px 36px rgba(0,0,0,0.3)", maxWidth: 760, transform: `scale(${0.8 + 0.2 * Math.min(p, 1)})`, transformOrigin: "left bottom" }}>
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
    <div style={{ position: "absolute", left: 50, right: 170, top: 1480 - h, height: h, opacity: w.out * Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(p, 1)) * 120}px) rotate(${(1 - Math.min(p, 1)) * 3}deg)`, fontFamily: INTER }}>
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
  const w = win(f, 0, 2.98);
  if (!w) return null;
  const yes = sp(w.t, s(2.5));
  const words = N("Kimyoni uyda o'zim o'rgansam bo'ladimi?").split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 170, top: 1010, opacity: w.out, fontFamily: INTER }}>
      <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.04, color: "white", letterSpacing: -1, textShadow: "0 6px 26px rgba(0,0,0,0.65)" }}>
        {words.map((wd, i) => {
          const k = interpolate(w.t, [1 + i * 3, 8 + i * 3], [0, 1], { ...clamp, easing: EASE });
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
  <Res a={4.42} b={10.5} num="1 · Veb-sayt" h={330}>
    {(t) => {
      const r = (x: number) => s(x) - s(4.42);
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
            <Chips t={t} at={r(6.6)} items={[["Bepul", GREEN], ["Noldan boshlab", BLUE], ["O'zbekcha · Ruscha", PURPLE]]} />
          </div>
        </>
      );
    }}
  </Res>
);

// ── 2. Atomika app ───────────────────────────────────────────────────────────
/** phone with a store page that opens, the button is tapped and the app downloads */
const Atomika = () => {
  const f = useCurrentFrame();
  const w = win(f, 11.5, 16.3);
  if (!w) return null;
  const { t, out } = w;
  const r = (x: number) => s(x) - s(11.5);
  const ph = sp(t, 0, 15, 150);
  const page = interpolate(t, [r(12.0), r(12.4)], [0, 1], { ...clamp, easing: EASE });
  const tap = r(13.5);
  const press = t >= tap && t < tap + 6 ? 1 - Math.sin(((t - tap) / 6) * Math.PI) * 0.12 : 1;
  const prog = interpolate(t, [tap + 4, tap + 26], [0, 1], clamp);
  const done = t >= tap + 27;
  const hand = interpolate(t, [r(12.8), tap, tap + 10, tap + 16], [0, 1, 1, 0], clamp);
  const handY = interpolate(t, [r(12.8), tap], [160, 0], { ...clamp, easing: EASE });
  const txt = interpolate(t, [r(12.0), r(12.5)], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* phone */}
      <div style={{ position: "absolute", left: 60, top: 770, width: 330, height: 690, borderRadius: 52, background: "#0b0b0f", padding: 12, boxShadow: "0 30px 70px rgba(0,0,0,0.55)", transform: `translateY(${(1 - Math.min(ph, 1)) * 500}px) rotate(${(1 - Math.min(ph, 1)) * -6}deg)` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 42, background: "white", overflow: "hidden", fontFamily: INTER }}>
          <div style={{ position: "absolute", left: "50%", top: 10, width: 96, height: 26, marginLeft: -48, borderRadius: 13, background: "#0b0b0f" }} />
          <div style={{ position: "absolute", left: 22, top: 14, fontSize: 15, fontWeight: 800, color: INK }}>9:41</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 50, opacity: page, transform: `translateY(${(1 - page) * 30}px)` }}>
            <div style={{ padding: "0 18px", fontSize: 15, fontWeight: 700, color: BLUE }}>‹ App Store</div>
            <div style={{ display: "flex", gap: 14, padding: "18px 18px 0" }}>
              <div style={{ width: 96, height: 96, borderRadius: 22, overflow: "hidden", flex: "none", boxShadow: "0 6px 14px rgba(139,69,240,0.35)" }}>
                <Img src={F("atomika_icon.png")} style={{ width: "112%", height: "112%", margin: "-6%" }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 27, fontWeight: 900, color: INK }}>atomika</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: MUTE, lineHeight: 1.2 }}>{N("Kimyo va biologiya darslari")}</div>
                <div style={{ marginTop: 10, display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 110, height: 34, borderRadius: 17, background: done ? "#eef2ff" : BLUE, color: done ? BLUE : "white", fontSize: 15, fontWeight: 900, transform: `scale(${press})` }}>
                  {prog > 0 && !done ? (
                    <svg width={26} height={26} viewBox="0 0 26 26"><circle cx={13} cy={13} r={10} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3} /><circle cx={13} cy={13} r={10} fill="none" stroke="white" strokeWidth={3} strokeDasharray={`${prog * 63} 63`} transform="rotate(-90 13 13)" /></svg>
                  ) : done ? N("OCHISH") : N("YUKLAB OLISH")}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-around", padding: "18px 10px", margin: "16px 14px 0", borderTop: "1px solid #e5e7eb", borderBottom: "1px solid #e5e7eb" }}>
              {[["4.9 ★", N("baho")], ["12+", N("yosh")], [N("Ta'lim"), N("bo'lim")]].map(([a2, b2], i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 17, fontWeight: 900, color: MUTE }}>{a2}</div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#9ca3af" }}>{b2}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, padding: "16px 14px" }}>
              {[0, 1].map((i) => (
                <div key={i} style={{ flex: 1, height: 250, borderRadius: 18, background: i ? "linear-gradient(160deg,#ede4ff,#d8c6ff)" : "linear-gradient(160deg,#a777f5,#7c3aed)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width={90} height={90} viewBox="-50 -50 100 100">
                    {[0, 60, 120].map((a3) => <ellipse key={a3} rx={42} ry={16} fill="none" stroke={i ? "#7c3aed" : "white"} strokeWidth={5} transform={`rotate(${a3})`} />)}
                    <circle r={8} fill={i ? "#7c3aed" : "white"} />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* tapping hand */}
        <div style={{ position: "absolute", left: 210, top: 200 + handY, opacity: hand, transform: `scale(${press})` }}>
          <Hand />
        </div>
      </div>
      {/* caption on the right, inside the safe area */}
      <div style={{ position: "absolute", left: 420, right: 170, top: 1090, fontFamily: INTER, opacity: txt, transform: `translateX(${(1 - txt) * 40}px)` }}>
        <div style={{ display: "inline-block", background: INK, color: "white", borderRadius: 999, padding: "6px 16px", fontSize: 20, fontWeight: 900, letterSpacing: 2 }}>{N("2 · MOBIL ILOVA")}</div>
        <div style={{ fontSize: 58, fontWeight: 900, color: "white", marginTop: 10, textShadow: "0 4px 18px rgba(0,0,0,0.6)" }}>atomika</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.92)", textShadow: "0 3px 12px rgba(0,0,0,0.6)" }}>{N("Kimyo va biologiya darslari")}</div>
        <div style={{ marginTop: 14 }}>
          <Chips t={t} at={r(13.0)} items={[["Uyda, noldan", "#ffffff"], ["O'zbekcha · Ruscha", "#ffffff"]]} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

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
  <Res a={18.06} b={25.3} num="+ Kitoblar" h={380}>
    {(t) => {
      const r = (x: number) => s(x) - s(18.06);
      return (
        <div style={{ position: "absolute", left: 30, right: 30, top: 60, display: "flex", justifyContent: "space-around" }}>
          <Book t={t} at={r(18.6)} grade="7" col="#9ca3af" dim tag="zerikarli bo'lishi mumkin" />
          <Book t={t} at={r(21.5)} grade="8" col={BLUE} tag="takrorlab oling" />
          <Book t={t} at={r(22.1)} grade="9" col={PURPLE} tag="takrorlab oling" />
        </div>
      );
    }}
  </Res>
);

// ── 4. YouTube ───────────────────────────────────────────────────────────────
const YouTube = () => (
  <Res a={26.88} b={34.0} num="3 · YouTube" h={340}>
    {(t) => {
      const r = (x: number) => s(x) - s(26.88);
      const c = sp(t, r(30.0), 9, 230);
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
  const inP = interpolate(f, [s(3.0), s(3.5)], [0, 1], { ...clamp, easing: EASE });
  const steps: [number, string][] = [[4.42, "Veb-sayt"], [11.5, "Ilova"], [26.88, "YouTube"]];
  let cur = -1;
  steps.forEach(([t0], i) => {
    if (f >= s(t0)) cur = i;
  });
  return (
    <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: inP, fontFamily: INTER }}>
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
const PUNCH: [number, number][] = [[0, 1.06], [3.17, 1.0], [4.42, 1.1], [10.52, 1.0], [11.67, 1.1], [16.36, 1.0], [18.06, 1.1], [25.46, 1.0], [26.88, 1.1], [28.8, 1.04]];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1.06;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1.06;
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 4], [prev, v], { ...clamp, easing: EASE });
  });
  const flash = Math.max(interpolate(f - s(3.17), [-1, 0, 5], [0, 0.35, 0], clamp), interpolate(f - s(11.67), [-1, 0, 5], [0, 0.3, 0], clamp));
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 520px" }}>
        <Video src={F("plate.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.25), rgba(0,0,0,0) 35%)" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "white", opacity: flash }} />}
    </>
  );
};

const CH: [number, number, string][] = [
  [2.34, 3.7, "Ha, bemalol o'rgansa bo'ladi."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text })).filter(() => false);

export const Manba70: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Hook />
    <TopBar />
    <Ask a={2.98} b={4.4} text="Bepul veb-sayt bormi?" />
    <Khan />
    <Ask a={10.52} b={11.48} text="Mobil ilova-chi?" />
    <Atomika />
    <Ask a={16.36} b={18.04} text="Qaysi kitobdan o'qisam bo'ladi?" />
    <Books />
    <Ask a={25.46} b={26.86} text="Bepul YouTube kanallar bormi?" />
    <YouTube />
    <DoskaSub dur={MANBA70_DURATION} top={995} />
    <StyleCaptions phrases={PHRASES} top={1000} size={42} />
  </AbsoluteFill>
);
