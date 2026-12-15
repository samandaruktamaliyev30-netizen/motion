import React from "react";
import { AbsoluteFill, Easing, interpolate, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import SHIFT from "./shift.json";

// v32 — "Massa ulushini topishning eng oson usuli" (kadrlar/1797023302675333.mp4). Light edit, own style:
// dark glass cards + sky-blue accent, white bold captions with the key numbers marked,
// a donut for ω(H)/ω(O), and the reference subscribe widget (avatar + ✈ ♥ "Obuna bo'lish",
// cursor taps) at the end. Only the 3 real pauses are trimmed.
const F = (p: string) => staticFile(`v32/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const Y = "#5aa9e6"; // sky accent (no yellow)
const GLASS = "rgba(14,17,23,0.74)";
const TOP = 1275; // chin ≤ ~1217
const CAP_TOP = 1300;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 82.66;
const SIL: [number, number][] = [[4.759, 5.719], [23.849, 24.548], [80.217, 80.688]];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = 0;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.12]);
    a = e - 0.12;
  }
  k.push([a, END_SRC]);
  return k;
})();
const CLIPS = (() => {
  let out = 0;
  return KEEP.map(([a, b]) => {
    const len = Math.round((b - a) * FPS);
    const c = { a, b, out, len };
    out += len;
    return c;
  });
})();
const MAIN = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const HOLD = 0; // no frozen tail (user: the 2 s freeze looked stuck)
export const ULUSH32_DURATION = MAIN + HOLD;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return MAIN + Math.round((t - END_SRC) * FPS);
};

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Card: React.FC<{ a: number; b: number; children: React.ReactNode; w?: number }> = ({ a, b, children, w = 800 }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: w, background: GLASS, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", borderRadius: 34,
          border: "1.5px solid rgba(255,255,255,0.14)", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", padding: "26px 34px 30px",
          color: "white", fontFamily: INTER, opacity: 1 - out, transform: `translateY(${(1 - inP) * 120 + out * 24}px) scale(${0.92 + 0.08 * inP})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
const Pop: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, children, style }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 200 } });
  if (f < at(t)) return null;
  return <span style={{ display: "inline-block", ...style, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 18}px) scale(${0.8 + 0.2 * k})` }}>{children}</span>;
};
const Mark: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at(t), at(t) + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
      <span style={{ position: "absolute", left: 0, top: "14%", bottom: "8%", width: `${k * 100}%`, background: Y, borderRadius: 8, transform: "skewX(-6deg)" }} />
      <span style={{ position: "relative", color: "white" }}>{children}</span>
    </span>
  );
};
const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ display: "inline-block", background: Y, color: "white", fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: "5px 14px", borderRadius: 8 }}>{children}</span>
);


// ── gold element tile "in the window" (covers the spot where a reflection was; anchored to the
//    background with the tracked camera shift, the teacher is matted back on top so it sits behind him)
const AU_END = 140;
export const AuTile = () => {
  const f = useCurrentFrame();
  if (f >= AU_END) return null;
  const [dx, dy] = (SHIFT as number[][])[Math.min(f, SHIFT.length - 1)];
  const k = spring({ frame: f - 4, fps: FPS, config: { damping: 13, stiffness: 120 } });
  const o = interpolate(f, [AU_END - 4, AU_END], [1, 0], clamp);
  const fl = Math.sin(f / 14) * 4;
  const W0 = 158, H0 = 186;
  const cx = 268 + dx, cy = 1128 + dy + fl;
  const rot = f * 6;
  return (
    <div style={{ position: "absolute", left: cx - W0 / 2, top: cy - H0 / 2, width: W0, height: H0, opacity: k * o, transform: `scale(${0.6 + 0.4 * k})`, fontFamily: INTER }}>
      <svg width={W0 + 90} height={H0 + 60} style={{ position: "absolute", left: -45, top: -30, overflow: "visible" }}>
        <g transform={`translate(${(W0 + 90) / 2},${(H0 + 60) / 2}) rotate(-18)`}>
          <ellipse rx={(W0 + 70) / 2} ry={34} fill="none" stroke="rgba(226,205,160,0.55)" strokeWidth={2} />
          <circle cx={Math.cos((rot * Math.PI) / 180) * ((W0 + 70) / 2)} cy={Math.sin((rot * Math.PI) / 180) * 34} r={6} fill="#f3e6c8" />
          <circle cx={Math.cos(((rot + 180) * Math.PI) / 180) * ((W0 + 70) / 2)} cy={Math.sin(((rot + 180) * Math.PI) / 180) * 34} r={5} fill="#e2cda0" />
        </g>
      </svg>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(150deg, rgba(40,34,26,0.92), rgba(18,16,14,0.92))", border: "2.5px solid #cdb17c", boxShadow: "0 10px 30px rgba(0,0,0,0.45), inset 0 0 22px rgba(205,177,124,0.18)" }} />
      <div style={{ position: "absolute", left: 14, top: 10, color: "#e8dcc0", fontWeight: 700, fontSize: 24 }}>79</div>
      <div style={{ position: "absolute", right: 12, top: 13, color: "rgba(232,220,192,0.7)", fontWeight: 600, fontSize: 17 }}>196,97</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 44, textAlign: "center", fontWeight: 900, fontSize: 82, letterSpacing: -2, lineHeight: 1,
        background: "linear-gradient(180deg, #f6ecd2 0%, #d8bd85 55%, #a8874f 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>Au</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", color: "#efe5cc", fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>Oltin</div>
    </div>
  );
};
const Matte = () => {
  const f = useCurrentFrame();
  if (f >= AU_END) return null;
  return <Img src={F(`matte/${String(f).padStart(3, "0")}.png`)} style={{ position: "absolute", left: 0, top: 800, width: 760, height: 700 }} />;
};

// ── hook title (his face, 0–3.3 s) ───────────────────────────────────────────
const Hook = () => {
  const { f, show, out } = useWin(0.15, 3.4);
  if (!show) return null;
  const k1 = spring({ frame: f - 4, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, textAlign: "center", fontFamily: INTER, opacity: 1 - out }}>
      <Pop t={0.15}><Tag>{N("KIMYO · 1 DAQIQADA")}</Tag></Pop>
      <div style={{ fontWeight: 900, fontSize: 104, color: "white", letterSpacing: -3, lineHeight: 1.05, marginTop: 14, transform: `scale(${0.85 + 0.15 * k1})`, opacity: k1, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        MASSA ULUSHI
      </div>
      <div style={{ fontWeight: 800, fontSize: 50, color: "white", marginTop: 12, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
        <Mark t={1.6}>{N("eng oson usuli")}</Mark>
      </div>
    </div>
  );
};

// ── step badge (top-left; only in the board close-ups, no face there) ─────────
const Step: React.FC<{ a: number; b: number; n: string; t: string }> = ({ a, b, n, t }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 50, display: "flex", alignItems: "center", gap: 12, fontFamily: INTER, opacity: 1 - out, transform: `translateX(${(1 - inP) * -260}px)` }}>
      <div style={{ background: Y, color: "white", fontWeight: 900, fontSize: 30, padding: "8px 16px", borderRadius: 12 }}>{n}</div>
      <div style={{ background: GLASS, color: "white", fontWeight: 700, fontSize: 30, padding: "8px 18px", borderRadius: 12 }}>{t}</div>
    </div>
  );
};

// ── Mr(H₂O) build ─────────────────────────────────────────────────────────────
const MrCard = () => (
  <Card a={17.1} b={27.35}>
    <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: 2 }}>{N("NISBIY MOLEKULYAR MASSA")}</div>
    <div style={{ fontSize: 58, fontWeight: 800, marginTop: 12, whiteSpace: "nowrap" }}>
      Mr(H₂O) = <Pop t={17.2}>1·2</Pop> <Pop t={20.0}>+ 16·1</Pop> <Pop t={23.75}><Mark t={23.9}>= 18</Mark></Pop>
    </div>
    <div style={{ display: "flex", gap: 30, marginTop: 14, fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.75)" }}>
      <Pop t={18.4}>{N("H — 2 ta atom")}</Pop>
      <Pop t={21.6}>{N("O — 1 ta atom")}</Pop>
    </div>
  </Card>
);

// ── ω donut ───────────────────────────────────────────────────────────────────
const Donut: React.FC<{ p: number; col: string; size?: number; label: string }> = ({ p, col, size = 210, label }) => {
  const r = size / 2 - 16, c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.14)" strokeWidth={24} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={col} strokeWidth={24} fill="none" strokeLinecap="round" strokeDasharray={`${c * p} ${c}`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 40 }}>{label}</div>
    </div>
  );
};
const Omega: React.FC<{ a: number; b: number; el: string; num: string; tf: number; val: number; col: string; note: string }> = ({ a, b, el, num, tf, val, col, note }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at(tf), at(tf) + 34], [0, 1], { ...clamp, easing: EASE });
  const v = val * k;
  return (
    <Card a={a} b={b}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <Donut p={v / 100} col={col} label={el} />
        <div>
          <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: 2 }}>{N("MASSA ULUSHI")}</div>
          <div style={{ fontSize: 46, fontWeight: 800, marginTop: 8, whiteSpace: "nowrap" }}>
            ω({el}) = <Pop t={a + 0.1}>{num}</Pop>
            <Pop t={a + 0.9}>
              <span style={{ fontSize: 34, color: "rgba(255,255,255,0.7)" }}> / 18 · 100</span>
            </Pop>
          </div>
          <div style={{ fontSize: 66, fontWeight: 900, marginTop: 6, color: k > 0 ? col : "transparent" }}>{v.toFixed(2).replace(".", ",")} %</div>
          <div style={{ fontSize: 24, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>{N(note)}</div>
        </div>
      </div>
    </Card>
  );
};

// ── summary split bar ─────────────────────────────────────────────────────────
const Summary = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at(67.2), at(67.2) + 30], [0, 1], { ...clamp, easing: EASE });
  return (
    <Card a={66.95} b={80.15}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: 2 }}>{N("SUV · H₂O · Mr = 18")}</div>
        <Tag>100 %</Tag>
      </div>
      <div style={{ display: "flex", height: 70, borderRadius: 18, overflow: "hidden", marginTop: 20, background: "rgba(255,255,255,0.1)" }}>
        <div style={{ width: `${11.11 * k}%`, background: "#dbe9f7" }} />
        <div style={{ width: `${88.89 * Math.max(0, (k - 0.2) / 0.8)}%`, background: Y }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontWeight: 800 }}>
        <Pop t={69.4}><span style={{ fontSize: 44, color: "#dbe9f7" }}>H · 11,11 %</span></Pop>
        <Pop t={78.0}><span style={{ fontSize: 44, color: Y }}>O · 88,88 %</span></Pop>
      </div>
    </Card>
  );
};

// ── subscribe widget (as in the Referns video) ───────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg)" strokeWidth={1.8} strokeLinejoin="round" />
  </svg>
);
const Heart: React.FC<{ s: number; col: string }> = ({ s, col }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path d="M12 21s-7.5-4.6-10-9.2C.3 8.4 2.2 4 6.3 4c2.2 0 3.7 1.3 4.6 2.6h2.2C14 5.3 15.5 4 17.7 4c4.1 0 6 4.4 4.3 7.8C19.5 16.4 12 21 12 21Z" fill={col} />
  </svg>
);
const Hand: React.FC = () => (
  <svg width={64} height={64} viewBox="0 0 24 24">
    <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.3V9.2a1.5 1.5 0 0 1 3 0v6.3c0 3.6-2.6 6.5-6.2 6.5-2.2 0-3.7-.8-4.9-2.4l-3.1-4.4a1.5 1.5 0 0 1 2.3-1.9L9 15V11Z" fill="white" stroke="#111" strokeWidth={1.1} strokeLinejoin="round" />
  </svg>
);
const Subscribe = () => {
  const { f, A, show, inP } = useWin(80.25, 99);
  if (!show) return null;
  const t = f - A;
  // cursor path: plane (18) → heart (34) → button (52)
  const PX = [-110, 0, 140], TAP = [12, 23, 36];
  const cx = interpolate(t, [3, TAP[0], TAP[0] + 4, TAP[1], TAP[1] + 4, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [3, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 8 ? 1 - Math.sin((d / 8) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const heartPop = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP - 20, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%" }}>
      <div style={{ width: 220, height: 220, borderRadius: 110, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={58} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, heartPop) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={62} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div
          style={{
            fontFamily: INTER, fontWeight: 600, fontSize: 36, color: "white", padding: "14px 30px", borderRadius: 14, minWidth: 270, textAlign: "center",
            background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})`,
          }}
        >
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [2, 6, TAP[2] + 14, TAP[2] + 22], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions ─────────────────────────────────────────────────────────────────
// [from, to, text, highlighted words…]
const RAW: [number, number, string, string[]?][] = [
  [3.4, 4.85, "Demak, qani ketdik.", []],
  [5.6, 7.5, "Avval moddaning formulasini yozamiz,", ["formulasini"]],
  [7.5, 9.4, "masalan, suvning formulasi.", ["suvning"]],
  [9.42, 12.85, "Uning yordamida birinchi navbatda nisbiy molekulyar massani topamiz.", ["nisbiy", "molekulyar"]],
  [12.96, 17.08, "Davriy jadvaldan vodorodning nisbiy atom massasi 1 ekanini topamiz.", ["1"]],
  [27.4, 30.28, "Endi uni aniqlab olganimizdan so'ng —", []],
  [30.28, 32.5, "nisbiy molekulyar massa 18 —", ["18"]],
  [32.56, 35.0, "vodorodning massa ulushini hisoblaymiz.", ["massa", "ulushini"]],
  [35.02, 35.62, "Qanday qilib?", []],
  [35.68, 37.4, "1 ko'paytiramiz 2 ga.", ["2"]],
  [37.48, 38.98, "Nega? Chunki vodorod 2 ta.", ["2"]],
  [47.3, 49.28, "Ikkinchisi — kislorodning massa ulushi.", ["kislorodning"]],
  [59.54, 63.26, "Ko'rdikki, 1-bosqichda suvning nisbiy molekulyar massasini topdik.", ["1-bosqichda"]],
  [63.28, 66.9, "2-bosqichda esa vodorod va kislorodning massa ulushlarini hisoblaymiz.", ["2-bosqichda"]],
];
const Captions: React.FC<{ hideCards: boolean }> = () => {
  const f = useCurrentFrame();
  const p = RAW.find(([a, b]) => f >= at(a) && f < at(b));
  if (!p) return null;
  const A = at(p[0]), B = at(p[1]);
  const hi = p[3] ?? [];
  const words = N(p[2]).split(" ");
  const hiN = hi.map((h) => N(h));
  const out = interpolate(f, [B - 4, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 80, right: 80, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px", opacity: out }}>
      {words.map((w, i) => {
        const k = spring({ frame: f - A - i * 2, fps: FPS, config: { damping: 12, stiffness: 220 } });
        const isHi = hiN.some((h) => w.replace(/[.,!?—]/g, "") === h);
        return (
          <span
            key={i}
            style={{
              display: "inline-block", fontFamily: INTER, fontWeight: 800, fontSize: 54, lineHeight: 1.18, letterSpacing: -0.6,
              color: "white", background: isHi ? Y : "transparent", borderRadius: 10, padding: isHi ? "0 10px" : 0,
              opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 20}px) scale(${0.9 + 0.1 * Math.min(1, k)})`,
              textShadow: isHi ? "none" : "0 3px 6px rgba(0,0,0,0.8), 0 0 24px rgba(0,0,0,0.5)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Ulush32: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <AbsoluteFill>
            <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
          </AbsoluteFill>
        </Sequence>
      ))}
      <AuTile />
      <Matte />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
      <Hook />
      <Step a={9.42} b={32.45} n="1" t={N("Mr ni topamiz")} />
      <Step a={32.56} b={59.5} n="2" t={N("ω — massa ulushi")} />
      <MrCard />
      <Omega a={39.04} b={47.25} el="H" num="1·2" tf={43.9} val={11.11} col="#dbe9f7" note="vodorod" />
      <Omega a={49.3} b={59.5} el="O" num="16·1" tf={54.5} val={88.88} col={Y} note="kislorod" />
      <Summary />
      <Captions hideCards />
      <Subscribe />
    </AbsoluteFill>
  );
};

// overlay-only pass (transparent): the gold tile, composited onto v32b in post
export const AuOnly: React.FC = () => <AbsoluteFill><AuTile /></AbsoluteFill>;
