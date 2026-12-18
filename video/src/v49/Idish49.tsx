import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { MONT, CAVEAT } from "../med/ui";
import { Plane, Heart, Hand } from "../v40/Kanal40";

/**
 * v49 — "Idishlar" (24.mp4) re-edited from scratch in a new style:
 * paper "eco stickers" (cream card, white die-cut border, slight tilt) with outline icons,
 * sage = safe, clay = not safe, handwritten Caveat notes. Calm opening title (no scary red FX).
 */
const P = (p: string) => staticFile(`v46/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const INK = "#22302a";
const MUTED = "#7b8680";
const SAGE = "#4f9a6c";
const CLAY = "#cf5a43";
const CREAM = "#faf6ee";
const ST_TOP = 960; // chin ≤ ~880
const CAP_TOP = 1080;

// ── cuts (same as v46) ────────────────────────────────────────────────────────
const END_SRC = 47.9;
const SIL: [number, number][] = [[7.797, 8.206], [8.554, 9.044], [16.59, 17.114]];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = 0;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.1]);
    a = e - 0.1;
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
export const IDISH49_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return IDISH49_DURATION;
};

// ── sticker shell ─────────────────────────────────────────────────────────────
const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 12, stiffness: 170 } });
  const out = interpolate(f, [B - 7, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { f, A, B, show: f >= A && f < B, k, out, t: f - A, T: (s: number) => f - at(s) };
};
const Sticker: React.FC<{ k: number; out: number; rot: number; left?: number; right?: number; top?: number; children: React.ReactNode }> = ({ k, out, rot, left = 90, right = 90, top = ST_TOP, children }) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      right,
      fontFamily: MONT,
      opacity: Math.min(1, k * 2) * (1 - out),
      transform: `translateY(${out * 50}px) rotate(${rot + (1 - k) * rot * 3}deg) scale(${1.18 - 0.18 * k - out * 0.06})`,
      transformOrigin: "50% 30%",
    }}
  >
    <div style={{ background: CREAM, border: "9px solid white", borderRadius: 40, boxShadow: "0 22px 50px rgba(0,0,0,0.35), 0 2px 0 rgba(0,0,0,0.05)", padding: "26px 34px 30px", color: INK }}>{children}</div>
  </div>
);
const Chip: React.FC<{ ok: boolean; text: string; k: number }> = ({ ok, text, k }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 22px 10px 14px", borderRadius: 40, background: ok ? SAGE : CLAY, color: "white", fontWeight: 800, fontSize: 32, transform: `scale(${k})`, transformOrigin: "0% 50%", boxShadow: "0 6px 14px rgba(0,0,0,0.15)" }}>
    <svg width={34} height={34} viewBox="0 0 24 24">
      <circle cx={12} cy={12} r={11} fill="rgba(255,255,255,0.25)" />
      {ok ? <path d="M6.5 12.5l3.6 3.6L17.5 8.5" stroke="white" strokeWidth={2.8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M8 8l8 8M16 8l-8 8" stroke="white" strokeWidth={2.8} strokeLinecap="round" />}
    </svg>
    {N(text)}
  </div>
);
const Note: React.FC<{ text: string; k: number; col?: string; size?: number }> = ({ text, k, col = MUTED, size = 44 }) => (
  <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: size, color: col, lineHeight: 1.05, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>{N(text)}</div>
);
const Kicker: React.FC<{ text: string; col?: string }> = ({ text, col = MUTED }) => (
  <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: 3, color: col, marginBottom: 6 }}>{N(text)}</div>
);
const st = { stroke: INK, strokeWidth: 5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

// ── icons ─────────────────────────────────────────────────────────────────────
const RecycleTri: React.FC<{ n: string; col: string; s?: number; t: number }> = ({ n, col, s = 190, t }) => {
  const d = interpolate(t, [0, 22], [1, 0], { ...clamp, easing: EASE });
  const ar = (x1: number, y1: number, x2: number, y2: number) => {
    const ang = Math.atan2(y2 - y1, x2 - x1), h = 13;
    return `M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} L${x2 - h * Math.cos(ang - 0.6)} ${y2 - h * Math.sin(ang - 0.6)} M${x2} ${y2} L${x2 - h * Math.cos(ang + 0.6)} ${y2 - h * Math.sin(ang + 0.6)}`;
  };
  return (
    <svg width={s} height={s} viewBox="0 0 120 120">
      <g stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} strokeDashoffset={120 * d}>
        <path d={ar(52, 18, 20, 74)} />
        <path d={ar(28, 96, 92, 96)} />
        <path d={ar(100, 74, 68, 18)} />
      </g>
      <text x={60} y={80} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={44} fill={col} opacity={1 - d}>{n}</text>
    </svg>
  );
};
const BoxBottom: React.FC<{ t: number }> = ({ t }) => {
  const r = interpolate(t, [4, 26], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width={210} height={170} viewBox="0 0 210 170">
      <g transform={`translate(105 90) rotate(${-14 + r * 14}) scale(1 ${1 - r * 0.45})`}>
        <path d="M-80 -48 L80 -48 L66 48 L-66 48 Z" {...st} fill="white" />
        {r < 0.5 ? <path d="M-80 -48 L-66 48 M80 -48 L66 48" {...st} strokeWidth={3} opacity={0.4} /> : null}
      </g>
      <g opacity={r} transform="translate(105 90)">
        <path d="M0 -24 L22 14 L-22 14 Z" stroke={SAGE} strokeWidth={5} fill="none" strokeLinejoin="round" />
        <text x={0} y={10} textAnchor="middle" fontFamily={MONT} fontWeight={900} fontSize={20} fill={SAGE}>5</text>
      </g>
    </svg>
  );
};
const ForkGlass: React.FC<{ t: number }> = ({ t }) => {
  const d = interpolate(t, [0, 18], [1, 0], { ...clamp, easing: EASE });
  return (
    <svg width={130} height={130} viewBox="0 0 100 100">
      <g {...st} strokeWidth={5} strokeDasharray={160} strokeDashoffset={160 * d}>
        <path d="M24 14 C24 36 46 36 46 14 Z M35 32 V78 M24 82 H46" />
        <path d="M64 14 V36 M72 14 V36 M80 14 V36 M64 36 C64 44 80 44 80 36 M72 42 V86" />
      </g>
    </svg>
  );
};
const Thermo: React.FC<{ t: number; lvl: number }> = ({ t, lvl }) => {
  const h = interpolate(t, [6, 36], [0.1, lvl], { ...clamp, easing: EASE });
  return (
    <svg width={110} height={210} viewBox="0 0 60 120">
      <rect x={22} y={8} width={16} height={84} rx={8} fill="white" stroke={INK} strokeWidth={4} />
      <rect x={27} y={14 + 74 * (1 - h)} width={6} height={74 * h + 4} rx={3} fill={CLAY} />
      <circle cx={30} cy={100} r={14} fill={CLAY} stroke={INK} strokeWidth={4} />
      {[20, 36, 52, 68].map((y) => <path key={y} d={`M40 ${y} H46`} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}
    </svg>
  );
};
const Melt: React.FC<{ t: number }> = ({ t }) => {
  const m = interpolate(t, [8, 50], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const flick = Math.sin(t / 2.2) * 3;
  return (
    <svg width={220} height={190} viewBox="0 0 220 190">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${80 + i * 30} 170 c -10 -14 ${-6 + flick} -26 ${4 + i * 2} -40 c 4 12 14 18 6 40 Z`} fill={CLAY} opacity={0.85} />
      ))}
      <path d={`M40 ${40 + m * 14} L180 ${40 + m * 14} L168 ${110 + m * 6} C150 ${118 + m * 20} 140 ${110 + m * 4} 126 ${116 + m * 26} C112 ${110 + m * 4} 96 ${118 + m * 30} 80 ${112 + m * 8} L52 ${110 + m * 6} Z`} fill="white" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M126 ${116 + m * 26} q 0 ${10 + m * 26} 0 ${m * 30}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};
const Foil: React.FC<{ t: number }> = ({ t }) => {
  const sh = interpolate(t % 50, [0, 30], [-60, 260], clamp);
  return (
    <svg width={230} height={150} viewBox="0 0 230 150">
      <defs>
        <linearGradient id="fl" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#e9ecef" />
          <stop offset="0.5" stopColor="#c3c9cf" />
          <stop offset="1" stopColor="#eef1f3" />
        </linearGradient>
        <clipPath id="fc"><path d="M20 40 L210 40 L190 130 L40 130 Z" /></clipPath>
      </defs>
      <path d="M20 40 L210 40 L190 130 L40 130 Z" fill="url(#fl)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[60, 90, 120, 150, 180].map((x) => <path key={x} d={`M${x} 44 L${x - 6} 126`} stroke="#9aa3ab" strokeWidth={2.5} />)}
      <rect x={sh} y={30} width={40} height={110} fill="rgba(255,255,255,0.7)" transform="skewX(-20)" clipPath="url(#fc)" />
      <path d="M12 40 H218" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

// ── opening title (calm, typographic) ─────────────────────────────────────────
const TITLE_END = 45;
const Title = () => {
  const f = useCurrentFrame();
  if (f >= TITLE_END) return null;
  const out = interpolate(f, [TITLE_END - 6, TITLE_END], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const l1 = "O'limga olib keluvchi";
  const word = N("IDISH");
  const line = interpolate(f, [12, 30], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", top: 990, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, opacity: 1 - out, transform: `translateY(${out * -30}px)` }}>
      <div style={{ fontWeight: 600, fontSize: 64, color: "white", letterSpacing: 1, textShadow: "0 4px 18px rgba(0,0,0,0.55)", clipPath: `inset(0 ${(1 - interpolate(f, [0, 12], [0, 1], { ...clamp, easing: EASE })) * 100}% 0 0)` }}>{N(l1)}</div>
      <div style={{ display: "flex", marginTop: -4 }}>
        {word.split("").map((ch, i) => {
          const k = spring({ frame: f - 6 - i * 2, fps: FPS, config: { damping: 13, stiffness: 180 } });
          return (
            <span key={i} style={{ display: "inline-block", fontWeight: 900, fontSize: 210, lineHeight: 1, color: CREAM, letterSpacing: 10, textShadow: "0 8px 30px rgba(0,0,0,0.5)", transform: `translateY(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 1.5) }}>{ch}</span>
          );
        })}
      </div>
      <svg width={620} height={40} viewBox="0 0 620 40" style={{ marginTop: -6 }}>
        <path d="M10 26 C 160 6, 420 6, 610 24" stroke={CREAM} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={640} strokeDashoffset={640 * (1 - line)} style={{ filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.4))" }} />
      </svg>
    </div>
  );
};

// ── stickers ──────────────────────────────────────────────────────────────────
const S1 = () => {
  const { show, k, out, t } = useWin(2.76, 5.16);
  if (!show) return null;
  return (
    <Sticker k={k} out={out} rot={-2}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <BoxBottom t={t} />
        <div>
          <Kicker text="1-QADAM" />
          <div style={{ fontWeight: 800, fontSize: 52, lineHeight: 1.05 }}>{N("Idish tagiga qarang")}</div>
          <Note text="belgisi shu yerda bo'ladi" k={interpolate(t, [24, 44], [0, 1], clamp)} />
        </div>
      </div>
    </Sticker>
  );
};
const S2 = () => {
  const { show, k, out, t, T } = useWin(5.22, 12.58);
  if (!show) return null;
  const fg = T(7.8), ok = T(10.6);
  return (
    <Sticker k={k} out={out} rot={1.5}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <RecycleTri n="5" col={SAGE} t={t} />
        <div style={{ flex: 1 }}>
          <Kicker text="XAVFSIZ BELGI" col={SAGE} />
          <div style={{ fontWeight: 900, fontSize: 78, lineHeight: 1 }}>PP</div>
          <div style={{ fontWeight: 600, fontSize: 34, color: MUTED }}>{N("polipropilen")}</div>
        </div>
        {fg >= 0 ? <div style={{ transform: `scale(${spring({ frame: fg, fps: FPS, config: { damping: 12, stiffness: 190 } })})` }}><ForkGlass t={fg} /></div> : null}
      </div>
      <div style={{ marginTop: 14, minHeight: 60 }}>
        {fg >= 0 && ok < 0 ? <Note text="vilka va qadah rasmi bo'lsa —" k={interpolate(fg, [0, 20], [0, 1], clamp)} /> : null}
        {ok >= 0 ? <Chip ok text="Ovqat tashish va saqlash mumkin" k={spring({ frame: ok, fps: FPS, config: { damping: 11, stiffness: 200 } })} /> : null}
      </div>
    </Sticker>
  );
};
const S3 = () => {
  const { show, k, out, t, T } = useWin(12.6, 16.62);
  if (!show) return null;
  const n2 = T(14.92);
  return (
    <Sticker k={k} out={out} rot={-1.5}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Thermo t={t} lvl={0.62} />
        <div style={{ flex: 1 }}>
          <Kicker text="HARORAT" />
          <div style={{ fontWeight: 800, fontSize: 46, lineHeight: 1.1 }}>{N("Ma'lum haroratgacha qizdirish mumkin")}</div>
          {n2 >= 0 ? <Note text="chegarasi idishda yozilgan" k={interpolate(n2, [0, 20], [0, 1], clamp)} col={CLAY} /> : null}
        </div>
      </div>
    </Sticker>
  );
};
const S4 = () => {
  const { show, k, out, t } = useWin(19.12, 22.02);
  if (!show) return null;
  return (
    <Sticker k={k} out={out} rot={2}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Melt t={t} />
        <div style={{ flex: 1 }}>
          <Kicker text="QIZDIRMANG" col={CLAY} />
          <div style={{ fontWeight: 800, fontSize: 50, lineHeight: 1.05 }}>{N("Issiqda tez eriydi")}</div>
          <Note text="bunday idishlar xavfli" k={interpolate(t, [20, 40], [0, 1], clamp)} col={CLAY} />
        </div>
      </div>
    </Sticker>
  );
};
const S5 = () => {
  const { show, k, out, T } = useWin(22.1, 25.88);
  if (!show) return null;
  const items: [number, string, string, string][] = [[22.3, "6", "PS", "polistirol · köpik idish"], [24.12, "3", "PVC", "polivinilxlorid"]];
  return (
    <Sticker k={k} out={out} rot={-1}>
      <Kicker text="ISITIB BO'LMAYDI" col={CLAY} />
      {items.map(([tt, n, code, name], i) => {
        const p = T(tt);
        if (p < 0) return <div key={i} style={{ height: 150 }} />;
        const kk = spring({ frame: p, fps: FPS, config: { damping: 12, stiffness: 180 } });
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "6px 0", borderTop: i ? "2px dashed rgba(34,48,42,0.18)" : "none", opacity: Math.min(1, kk * 1.5), transform: `translateX(${(1 - kk) * 50}px)` }}>
            <RecycleTri n={n} col={CLAY} s={140} t={p} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 64, lineHeight: 1 }}>{code}</div>
              <div style={{ fontWeight: 600, fontSize: 30, color: MUTED }}>{N(name)}</div>
            </div>
          </div>
        );
      })}
    </Sticker>
  );
};
const S6 = () => {
  const { show, k, out, T } = useWin(25.9, 33.2);
  if (!show) return null;
  const steps: [number, string][] = [[25.9, "Yuqori haroratda eriydi"], [27.18, "Ovqatga o'tib ketadi"], [28.4, "Organizmga kiradi"], [29.78, "Gormonal va reproduktiv kasalliklar"]];
  return (
    <Sticker k={k} out={out} rot={1}>
      <Kicker text="NIMA BO'LADI?" col={CLAY} />
      {steps.map(([tt, text], i) => {
        const p = T(tt) + (i === 0 ? 6 : 0);
        const kk = p >= 0 ? spring({ frame: p, fps: FPS, config: { damping: 14, stiffness: 190 } }) : 0;
        const last = i === steps.length - 1;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10, opacity: 0.18 + 0.82 * Math.min(1, kk * 1.4) }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: last ? CLAY : "white", border: `4px solid ${last ? CLAY : INK}`, color: last ? "white" : INK, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 28, flexShrink: 0, transform: `scale(${0.7 + 0.3 * kk})` }}>{i + 1}</div>
            <div style={{ fontWeight: last ? 800 : 700, fontSize: last ? 38 : 36, color: last ? CLAY : INK, lineHeight: 1.1 }}>{N(text)}</div>
          </div>
        );
      })}
    </Sticker>
  );
};
const S7 = () => {
  const { show, k, out, t, T } = useWin(34.48, 42.4);
  if (!show) return null;
  const c = T(37.42);
  return (
    <Sticker k={k} out={out} rot={-1.5}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Foil t={t} />
        <div style={{ flex: 1 }}>
          <Kicker text="YECHIM" col={SAGE} />
          <div style={{ fontWeight: 800, fontSize: 46, lineHeight: 1.08 }}>{N("Alyuminiy folgadan qilingan idish")}</div>
        </div>
      </div>
      <div style={{ marginTop: 16, minHeight: 60 }}>
        {c >= 0 ? <Chip ok text="Issiq ovqat tashish va saqlash mumkin" k={spring({ frame: c, fps: FPS, config: { damping: 11, stiffness: 200 } })} /> : <Note text="eng yaxshi tanlov" k={interpolate(t, [20, 40], [0, 1], clamp)} col={SAGE} />}
      </div>
    </Sticker>
  );
};

// ── share: "nearby" radar — the video flies out to people around it ──────────
const SHARE_A = 44.8, SUB_A = 46.74;
const RING: [string, string, number][] = [["A", "#5aa9e6", -150], ["D", "#e58aa6", -30], ["S", "#5fb88a", 90], ["M", "#a48be0", 210]];
const Share = () => {
  const f = useCurrentFrame();
  const A = at(SHARE_A), B = at(SUB_A);
  if (f < A || f >= B) return null;
  const t = f - A;
  const inK = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const out = interpolate(f, [B - 6, B], [0, 1], clamp);
  const cx = 540, cy = 1320, R = 270;
  return (
    <AbsoluteFill style={{ fontFamily: MONT, opacity: 1 - out }}>
      {[0, 1, 2].map((i) => {
        const p = ((t + i * 12) % 36) / 36;
        return <div key={i} style={{ position: "absolute", left: cx - R * p, top: cy - R * p, width: R * 2 * p, height: R * 2 * p, borderRadius: "50%", border: "3px solid rgba(250,246,238,0.6)", opacity: (1 - p) * inK }} />;
      })}
      {RING.map(([ini, col, deg], i) => {
        const a = (deg * Math.PI) / 180;
        const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.78;
        const pk = spring({ frame: t - 4 - i * 3, fps: FPS, config: { damping: 12, stiffness: 200 } });
        const fly0 = 14 + i * 7;
        const fp = interpolate(t, [fly0, fly0 + 9], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const got = t >= fly0 + 9;
        const gk = got ? spring({ frame: t - fly0 - 9, fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
        return (
          <React.Fragment key={ini}>
            {fp > 0 && fp < 1 ? <div style={{ position: "absolute", left: cx + (x - cx) * fp - 22, top: cy + (y - cy) * fp - 30, width: 44, height: 60, borderRadius: 10, background: CREAM, border: "4px solid white", boxShadow: "0 6px 14px rgba(0,0,0,0.3)", transform: `rotate(${fp * 30}deg)` }} /> : null}
            <div style={{ position: "absolute", left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: 62, background: col, border: "6px solid white", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 800, fontSize: 52, boxShadow: "0 10px 24px rgba(0,0,0,0.3)", transform: `scale(${pk * (1 + Math.sin(Math.min(1, gk) * Math.PI) * 0.15)})` }}>
              {ini}
              {got ? <div style={{ position: "absolute", right: -8, bottom: -8, width: 50, height: 50, borderRadius: 25, background: SAGE, border: "4px solid white", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${gk})` }}><svg width={28} height={28} viewBox="0 0 24 24"><path d="M5.5 12.5l4 4L18.5 7.5" stroke="white" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div> : null}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: cx - 95, top: cy - 125, width: 190, height: 250, borderRadius: 30, background: CREAM, border: "8px solid white", boxShadow: "0 18px 40px rgba(0,0,0,0.4)", transform: `scale(${inK}) rotate(-3deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <RecycleTri n="5" col={SAGE} s={100} t={t} />
        <div style={{ fontWeight: 800, fontSize: 24, color: INK, textAlign: "center", lineHeight: 1.1 }}>{N("Idish")}<br />{N("tanlash")}</div>
      </div>
      <div style={{ position: "absolute", top: ST_TOP - 10, left: 0, right: 0, textAlign: "center", transform: `scale(${inK})` }}>
        <span style={{ display: "inline-block", background: CREAM, border: "6px solid white", borderRadius: 30, padding: "10px 28px", fontWeight: 800, fontSize: 36, color: INK, boxShadow: "0 10px 24px rgba(0,0,0,0.3)" }}>{N("Tanishlaringizga ulashing")}</span>
      </div>
    </AbsoluteFill>
  );
};
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(SUB_A);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [6, 13, 21];
  const cx = interpolate(t, [1, TAP[0], TAP[0] + 2, TAP[1], TAP[1] + 2, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [1, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: ST_TOP + 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: "Inter" }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={P("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={56} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={60} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "14px 26px", borderRadius: 14, minWidth: 250, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (house style) ────────────────────────────────────────────────────
const CH: [number, number, string][] = [
  [1.5, 2.74, "videoni oxirigacha ko'ring!"],
  [16.76, 17.72, "Endi, nimani"],
  [17.72, 19.1, "qizdirish mumkin emas desangiz,"],
  [33.24, 34.46, "Unda nima qilish kerak?"],
  [43.06, 44.8, "Agar videomiz foydali bo'lgan bo'lsa,"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));
const HIDE: [number, number][] = [[0, TITLE_END], [at(2.76), at(16.7)], [at(19.12), at(33.2)], [at(34.48), at(42.4)], [at(SHARE_A), 1e9]];

// ── camera ────────────────────────────────────────────────────────────────────
const Clip: React.FC<{ i: number; len: number; a: number }> = ({ i, len, a }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], i % 2 ? [1.06, 1.02] : [1.02, 1.06], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "620px 560px" }}>
      <Video src={P("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};

export const Idish49: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {CLIPS.map((c, i) => (
      <Sequence key={i} from={c.out} durationInFrames={c.len}>
        <Clip i={i} len={c.len} a={c.a} />
      </Sequence>
    ))}
    <Title />
    <S1 />
    <S2 />
    <S3 />
    <S4 />
    <S5 />
    <S6 />
    <S7 />
    <Share />
    <Subscribe />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />
  </AbsoluteFill>
);
