import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v73 — kadrlar/66 "Imtihonsiz qabul": FULL-MOTION edit.
 * The speaker keeps the upper part (chin ≤ 1056), a living navy panel slides up under the chin and the scenes
 * are pushed through it in sync with the speech. Content stays inside x 50–910, y 1125–1480 (Instagram safe zone).
 * Captions only where the panel is down (house rule). Footage colour and voice untouched.
 */
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const MOTION73_DURATION = 1573;
const SKY = "#7fb2ff", BLUE = "#3d7bff", RED = "#ff5262", GREEN = "#2fd08a";
const sp = (t: number, at: number, d = 13, st = 180) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: d, stiffness: st } }));
const ez = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: EASE });
const T: React.CSSProperties = { fontFamily: INTER, color: "white" };

const PANEL_A = 0, PANEL_B = 47.62, TOP = 1090;

// ── hook 0–5 s ───────────────────────────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  if (f >= s(5.15)) return null;
  const out = interpolate(f, [s(4.9), s(5.1)], [1, 0], clamp);
  const strike = ez(f, s(3.7), s(4.1));
  const sheet = sp(f, 3);
  return (
    <div style={{ ...T, position: "absolute", left: -28, top: -TOP, width: 1080, height: 1920, opacity: out, transform: `translateX(${(1 - out) * -300}px)` }}>
      {/* exam sheet: answers fill in, then it gets crossed */}
      <svg width={230} height={290} viewBox="0 0 230 290" style={{ position: "absolute", left: 70, top: 1146, transform: `translateY(${(1 - Math.min(sheet, 1)) * 200}px) rotate(${-7 + (1 - Math.min(sheet, 1)) * -20}deg)`, opacity: Math.min(1, sheet * 2), filter: "drop-shadow(0 18px 30px rgba(0,0,0,.5))" }}>
        <rect width={230} height={290} rx={18} fill="white" />
        <rect x={24} y={24} width={120} height={16} rx={8} fill="#13203f" />
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2, 3].map((c) => {
            const pick = [1, 3, 0, 2, 1][r] === c;
            const k = pick ? ez(f, 14 + r * 9, 22 + r * 9) : 0;
            return (
              <g key={`${r}${c}`}>
                <circle cx={64 + c * 42} cy={76 + r * 42} r={13} fill="none" stroke="#b9c3d9" strokeWidth={4} />
                <circle cx={64 + c * 42} cy={76 + r * 42} r={13 * k} fill={BLUE} />
              </g>
            );
          }),
        )}
        <path d="M20 20 L210 270" stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - strike} opacity={strike > 0 ? 1 : 0} />
        <path d="M210 20 L20 270" stroke={RED} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ez(f, s(3.9), s(4.25))} opacity={f >= s(3.9) ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", left: 340, top: 1180, width: 580 }}>
        <div style={{ fontSize: 82, fontWeight: 900, letterSpacing: -2, lineHeight: 1, transform: `translateY(${(1 - ez(f, 4, 16)) * 50}px)`, opacity: ez(f, 4, 16) }}>{N("IMTIHON")}</div>
        {["hammaga kerak", "bo'lmasligi mumkin"].map((w, i) => {
          const k = ez(f, 18 + i * 9, 32 + i * 9);
          return <div key={w} style={{ marginTop: i ? 2 : 14, fontSize: 53, fontWeight: 800, lineHeight: 1.12, color: i ? SKY : "white", opacity: k, transform: `translateX(${(1 - k) * 60}px)`, whiteSpace: "nowrap" }}>{N(w)}</div>;
        })}
      </div>
    </div>
  );
};

// ── living panel ─────────────────────────────────────────────────────────────
const Panel: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  if (f < s(PANEL_A) || f >= s(PANEL_B) + 14) return null;
  const up = sp(f, s(PANEL_A), 18, 120) * (1 - interpolate(f, [s(PANEL_B), s(PANEL_B) + 14], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }));
  return (
    <div style={{ position: "absolute", left: 28, width: 904, top: TOP + (1 - up) * 860, height: 412, borderRadius: 40, overflow: "hidden", background: "linear-gradient(170deg,#13265a 0%,#0b1636 45%,#070e24 100%)", boxShadow: "0 18px 44px rgba(7,14,36,.4)" }}>
      <svg width={1080} height={870} style={{ position: "absolute", inset: 0 }}>
        <g stroke="rgba(127,178,255,.09)" strokeWidth={2}>
          {Array.from({ length: 16 }, (_, i) => <line key={i} x1={((i * 80 - f * 0.6) % 1280 + 1280) % 1280 - 100} x2={((i * 80 - f * 0.6) % 1280 + 1280) % 1280 - 100} y1={0} y2={870} />)}
          {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1={0} x2={1080} y1={i * 80 + 30} y2={i * 80 + 30} />)}
        </g>
        {Array.from({ length: 18 }, (_, i) => {
          const y = 860 - ((f * (0.7 + (i % 4) * 0.25) + i * 97) % 900);
          return <circle key={i} cx={(i * 151) % 1080 + Math.sin(f / 30 + i) * 20} cy={y} r={3 + (i % 3) * 2} fill={SKY} opacity={0.22} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 5, background: `linear-gradient(90deg,${BLUE},${SKY},${BLUE})` }} />
      {children}
    </div>
  );
};
/** scene pushed through the panel: in from the right, out to the left. y is panel-relative (35…390 = safe) */
const Scene: React.FC<{ a: number; b: number; title: React.ReactNode; children: (t: number, r: (x: number) => number) => React.ReactNode }> = ({ a, b, title, children }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b) + 9) return null;
  const t = f - s(a);
  const x = (1 - ez(t, 5, 18)) * 500 - interpolate(f, [s(b), s(b) + 6], [0, 500], { ...clamp, easing: Easing.in(Easing.quad) });
  const o = Math.min(ez(t, 6, 13), 1 - interpolate(f, [s(b), s(b) + 5], [0, 1], clamp));
  return (
    <div style={{ ...T, position: "absolute", left: 22, top: 30, width: 860, height: 355, transform: `translateX(${x}px)`, opacity: o }}>
      <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{title}</div>
      {children(t, (v) => s(v) - s(a))}
    </div>
  );
};
const Hl: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = SKY }) => <span style={{ color: c }}>{children}</span>;

// ── 1. school record: activity + grades ──────────────────────────────────────
const Record = () => (
  <Scene a={5.05} b={13.0} title={<>{N("Asosiy narsa — ")}<Hl>{N("maktabdagi natija")}</Hl></>}>
    {(t, r) => (
      <>
        {([[10.1, "Faoliyat", 0], [12.0, "Baholar", 1]] as const).map(([at, l, i]) => {
          const p = sp(t, r(at) - 6);
          const wait = sp(t, 8 + i * 5);
          return (
            <div key={l} style={{ position: "absolute", left: i * 440, top: 74, width: 420, height: 270, borderRadius: 28, background: p > 0 ? "white" : "rgba(255,255,255,.08)", border: "2px solid rgba(127,178,255,.4)", color: p > 0 ? "#0d1834" : "rgba(255,255,255,.55)", transform: `scale(${wait * (1 + Math.sin(Math.min(1, p) * Math.PI) * 0.06)})` }}>
              <div style={{ position: "absolute", left: 28, top: 20, fontSize: 38, fontWeight: 900 }}>{N(l)}</div>
              {i === 0 ? (
                <svg width={420} height={270} style={{ position: "absolute", inset: 0 }}>
                  {[0, 1, 2].map((k) => {
                    const h = 36 + k * 34;
                    const g = p > 0 ? ez(t, r(at) + k * 5, r(at) + k * 5 + 14) : 0.25;
                    return <rect key={k} x={40 + k * 66} y={240 - h * g} width={48} height={h * g} rx={10} fill={p > 0 ? [SKY, "#5e97ff", BLUE][k] : "rgba(255,255,255,.2)"} />;
                  })}
                  <g transform={`translate(330 170) rotate(${Math.sin(t / 12) * 6}) scale(${p > 0 ? p : 0.8})`} opacity={p > 0 ? 1 : 0.3}>
                    <path d="M-24 20 L-34 74 L0 54 L34 74 L24 20" fill="#ff8a94" />
                    <circle r={42} fill={BLUE} /><circle r={30} fill="white" />
                    <path d="M0 -20 L6 -6 L21 -5 L9 4 L13 18 L0 10 L-13 18 L-9 4 L-21 -5 L-6 -6 Z" fill={BLUE} />
                  </g>
                </svg>
              ) : (
                <div style={{ position: "absolute", left: 28, top: 92, display: "flex", gap: 14 }}>
                  {[5, 4, 5, 5].map((g, k) => {
                    const q = p > 0 ? sp(t, r(at) + k * 4, 10, 220) : 0;
                    return <div key={k} style={{ width: 78, height: 130, borderRadius: 18, background: "#e8efff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 70, fontWeight: 900, color: BLUE, opacity: p > 0 ? 1 : 0.15 }}><span style={{ transform: `scale(${q}) rotate(${(1 - q) * -40}deg)` }}>{g}</span></div>;
                  })}
                </div>
              )}
            </div>
          );
        })}
      </>
    )}
  </Scene>
);

// ── 2. after grade 9: three routes ───────────────────────────────────────────
const Nine = () => {
  const D: [number, string, number][] = [[13.2, "Texnikum", 100], [14.5, "Kollej", 200], [15.3, "Litsey", 300]];
  return (
    <Scene a={13.05} b={20.0} title={<><Hl>{N("9-sinf")}</Hl>{N(" baholari asosida")}</>}>
      {(t, r) => (
        <svg width={880} height={355} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {D.map(([at, l, y], i) => {
            const k = ez(t, r(at), r(at) + 12);
            const p = sp(t, r(at) + 6);
            const path = `M200 210 C330 210 330 ${y} 470 ${y}`;
            const u = ((t * 1.6 + i * 22) % 60) / 60;
            const m = 1 - u;
            const bx = m * m * m * 200 + 3 * m * m * u * 330 + 3 * m * u * u * 330 + u * u * u * 470;
            const by = m * m * m * 210 + 3 * m * m * u * 210 + 3 * m * u * u * y + u * u * u * y;
            return (
              <g key={l}>
                <path d={path} fill="none" stroke={SKY} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} opacity={k > 0 ? 0.75 : 0} />
                {k >= 1 && <circle cx={bx} cy={by} r={11} fill="white" />}
                <g transform={`translate(470 ${y}) scale(${p})`}>
                  <rect x={0} y={-40} width={370} height={80} rx={24} fill="white" />
                  <path d="M20 14 V-6 L46 -22 L72 -6 V14 Z M40 14 V-2 H52 V14" fill={BLUE} fillRule="evenodd" />
                  <text x={96} y={15} fontFamily={INTER} fontWeight={900} fontSize={42} fill="#0d1834">{N(l)}</text>
                </g>
              </g>
            );
          })}
          <g transform={`translate(105 210) scale(${sp(t, 3)})`}>
            <circle r={104 + Math.sin(t / 8) * 5} fill="rgba(61,123,255,.25)" />
            <circle r={88} fill={BLUE} />
            <text y={22} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={96} fill="white">9</text>
            <text y={60} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={28} fill="white">{N("sinf")}</text>
          </g>
        </svg>
      )}
    </Scene>
  );
};

// ── 3. up to grade 11 ────────────────────────────────────────────────────────
const Eleven = () => (
  <Scene a={20.08} b={27.75} title={<><Hl>{N("11-sinf")}</Hl>{N("gacha bo'lgan natijalar")}</>}>
    {(t, r) => (
      <>
        <svg width={880} height={270} style={{ position: "absolute", left: 0, top: 60, overflow: "visible" }}>
          {Array.from({ length: 11 }, (_, i) => {
            const at = r(20.6) + i * 5;
            const g = ez(t, at, at + 14);
            const h = 44 + i * 11 + (i % 3) * 7;
            const last = i === 10;
            return (
              <g key={i}>
                <rect x={i * 78} y={200 - h * g} width={60} height={Math.max(0, h * g)} rx={12} fill={last ? GREEN : BLUE} opacity={last ? 1 : 0.55 + i * 0.04} />
                <text x={i * 78 + 30} y={234} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={28} fill={last ? GREEN : "rgba(255,255,255,.75)"} opacity={g}>{i + 1}</text>
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: 0, top: 306, display: "flex", gap: 14 }}>
          {([[24.6, "✓ Faoliyatlar"], [26.3, "✓ Maktab baholari"]] as const).map(([at, l]) => {
            const p = sp(t, r(at));
            return <div key={l} style={{ background: "white", color: "#0d1834", borderRadius: 999, padding: "7px 24px", fontSize: 31, fontWeight: 900, transform: `scale(${p})` }}>{N(l)}</div>;
          })}
        </div>
      </>
    )}
  </Scene>
);

// ── 4. without a test → university ───────────────────────────────────────────
const NoTest = () => (
  <Scene a={27.84} b={32.75} title={<>{N("Imtiyozli — ")}<Hl>{N("test topshirmasdan")}</Hl></>}>
    {(t, r) => {
      const cut = ez(t, r(30.6), r(31.0));
      const go = ez(t, r(31.2), r(32.0));
      return (
        <svg width={880} height={355} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* test gate opens */}
          <g transform={`translate(300 210) rotate(${cut * 14}) translate(0 ${cut * 6})`} opacity={1 - cut * 0.65}>
            <rect x={-105} y={-120} width={210} height={240} rx={22} fill="white" />
            <text y={-52} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={56} fill="#0d1834">TEST</text>
            {[0, 1, 2].map((i) => <g key={i}><circle cx={-66} cy={-8 + i * 42} r={12} fill="none" stroke="#9aa8c7" strokeWidth={4} /><rect x={-40} y={-15 + i * 42} width={110} height={13} rx={6} fill="#ccd6ea" /></g>)}
          </g>
          <path d="M190 95 L410 325" stroke={RED} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - cut} opacity={cut > 0 ? 1 : 0} />
          {/* university */}
          <g transform={`translate(700 215) scale(${0.9 + 0.1 * go})`} fill={go > 0.9 ? "white" : "rgba(255,255,255,.45)"}>
            <path d="M-130 -50 L0 -125 L130 -50 Z" /><rect x={-120} y={-40} width={240} height={18} />
            {[-95, -45, 5, 55].map((x) => <rect key={x} x={x} y={-14} width={36} height={86} rx={5} />)}
            <rect x={-135} y={80} width={270} height={24} rx={6} />
            <text y={-62} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={34} fill="#13265a">OTM</text>
          </g>
          {/* student moves over an arc */}
          {(() => {
            const x = 70 + go * 480, y = 250 - Math.sin(go * Math.PI) * 170;
            return (
              <g transform={`translate(${x} ${y}) scale(${sp(t, 5)})`}>
                <circle cy={-46} r={26} fill={GREEN} /><path d="M-40 44 Q-40 -12 0 -12 Q40 -12 40 44 Z" fill={GREEN} />
                <path d="M-40 -64 L0 -82 L40 -64 L0 -46 Z" fill="#0d1834" stroke="white" strokeWidth={3} />
              </g>
            );
          })()}
        </svg>
      );
    }}
  </Scene>
);

// ── 5. four fields ───────────────────────────────────────────────────────────
const Icon: React.FC<{ k: number }> = ({ k }) => (
  <svg width={92} height={92} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
    {k === 0 && <><rect x={8} y={8} width={48} height={48} rx={14} /><path d="M32 20 V44 M20 32 H44" /></>}
    {k === 1 && <path d="M22 18 L8 32 L22 46 M42 18 L56 32 L42 46 M36 12 L28 52" />}
    {k === 2 && <><circle cx={32} cy={32} r={10} /><path d="M32 6 V14 M32 50 V58 M6 32 H14 M50 32 H58 M14 14 L19 19 M45 45 L50 50 M50 14 L45 19 M14 50 L19 45" /></>}
    {k === 3 && <><path d="M32 16 Q20 8 6 12 V50 Q20 46 32 54 Q44 46 58 50 V12 Q44 8 32 16 Z M32 16 V54" /></>}
  </svg>
);
const Fields = () => {
  const F4: [number, string][] = [[32.9, "Meditsina"], [34.5, "IT"], [35.8, "Texnologiya"], [37.9, "Pedagogika"]];
  return (
    <Scene a={32.8} b={39.95} title={<>{N("Qaysi ")}<Hl>{N("sohalarga")}</Hl>?</>}>
      {(t, r) => {
        let cur = 0;
        F4.forEach(([at], i) => { if (t >= r(at)) cur = i; });
        return F4.map(([at, l], i) => {
          const p = sp(t, r(at), 11, 200);
          const on = i === cur && p > 0;
          return (
            <div key={l} style={{ position: "absolute", left: i * 217, top: 78, width: 205, height: 262, borderRadius: 28, background: on ? "white" : "rgba(255,255,255,.1)", border: `2px solid ${on ? "white" : "rgba(127,178,255,.35)"}`, color: on ? BLUE : "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: p > 0 ? 1 : 0.25, transform: `translateY(${on ? -8 : 0}px) scale(${p > 0 ? 0.8 + 0.2 * p : 0.92})` }}>
              <div style={{ transform: `rotate(${k3(i, on, t)}deg)`, height: 92 }}><Icon k={i} /></div>
              <div style={{ fontSize: 31, fontWeight: 900, color: on ? "#0d1834" : "white" }}>{N(l)}</div>
            </div>
          );
        });
      }}
    </Scene>
  );
};
const k3 = (i: number, on: boolean, t: number) => (on ? (i === 2 ? t * 2 : Math.sin(t / 6) * 6) : 0);

// ── 6. but the agency is not being closed ────────────────────────────────────
const NotClosed = () => (
  <Scene a={40.02} b={PANEL_B} title={<>{N("Lekin bu ")}<Hl c={RED}>{N("shuni anglatmaydi:")}</Hl></>}>
    {(t, r) => {
      const cut = ez(t, r(46.9), r(47.2));
      return (
        <>
          <div style={{ position: "absolute", left: 0, top: 78, width: 860, height: 150, borderRadius: 28, background: "white", color: "#0d1834", display: "flex", alignItems: "center", gap: 24, padding: "0 30px", boxSizing: "border-box", transform: `scale(${sp(t, r(41.4))})` }}>
            <svg width={92} height={92} viewBox="0 0 64 64" fill={BLUE}><path d="M4 24 L32 6 L60 24 Z" /><rect x={8} y={28} width={8} height={22} /><rect x={22} y={28} width={8} height={22} /><rect x={36} y={28} width={8} height={22} /><rect x={48} y={28} width={8} height={22} /><rect x={4} y={53} width={56} height={7} rx={2} /></svg>
            <div style={{ fontSize: 39, fontWeight: 900, lineHeight: 1.15 }}>{N("Bilim va ko'nikmalarni")}<br />{N("baholash agentligi")}</div>
          </div>
          <div style={{ position: "absolute", left: 0, top: 254, display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ position: "relative", fontSize: 60, fontWeight: 900, opacity: ez(t, r(45.9), r(46.2)) * (1 - cut * 0.4) }}>
              {N("tugatiladi")}
              <div style={{ position: "absolute", left: -8, right: -8, top: "54%", height: 11, borderRadius: 6, background: RED, transform: `scaleX(${cut})`, transformOrigin: "left" }} />
            </div>
            <div style={{ background: GREEN, color: "#05291a", borderRadius: 18, padding: "10px 26px", fontSize: 42, fontWeight: 900, transform: `rotate(-3deg) scale(${sp(t, r(47.0), 10, 260)})` }}>{N("degani emas")}</div>
          </div>
        </>
      );
    }}
  </Scene>
);

// ── speaker ──────────────────────────────────────────────────────────────────
// bottom-anchored punch-ins: the chin can only move up, never under the panel. 47.73 s hides the source jump-cut
const PUNCH: [number, number][] = [[0, 1.0], [3.7, 1.06], [5.2, 1.0], [11.3, 1.07], [13.05, 1.0], [20.08, 1.07], [27.84, 1.0], [30.6, 1.06], [32.8, 1.0], [40.02, 1.08], [47.73, 1.0]];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 6], [i ? PUNCH[i - 1][1] : 1, v], { ...clamp, easing: EASE });
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: `540px ${TOP}px` }}>
      <Video src={staticFile("v73/plate.mp4")} muted />
    </AbsoluteFill>
  );
};

const PHRASES = ([
  [48.1, 50.2, "Shunga o'xshash ma'lumotlardan tez xabardor bo'lishni xohlasangiz,"],
  [50.25, 51.15, "menga obuna bo'lib qo'ying,"],
  [51.18, 52.4, "tez xabardor qilib turaman."],
] as [number, number, string][]).map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

export const Motion73: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Plate />
      <Panel>
        <Hook />
        <Record />
        <Nine />
        <Eleven />
        <NoTest />
        <Fields />
        <NotClosed />
      </Panel>
      {f >= s(47.9) && <DoskaSub dur={MOTION73_DURATION} top={1370} />}
      <StyleCaptions phrases={PHRASES} top={1130} size={42} />
    </AbsoluteFill>
  );
};
