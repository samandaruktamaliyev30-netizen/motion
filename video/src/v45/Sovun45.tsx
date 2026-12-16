import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { toNewAlphabet } from "../kiut2/alphabet";
import { INTER } from "../shared/StyleCaptions";

// v45 — "Nega qo'lni aynan sovun bilan yuvamiz?" (kadrlar/23.mp4). Apple / iOS dark-glass look:
// a glass "microscope lens" shows what happens on the skin — water drops bounce off the fat and the germs stay,
// then soap molecules (blue head + tail) wrap the fat into a micelle and the water carries it away.
// iOS segmented control "Faqat suv | Sovun bilan", checklist, share sheet, subscribe. Music: Metro Boomin — Superhero (instr.).
const F = (p: string) => staticFile(`v45/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SF = `${INTER}, sans-serif`;
const BLUE = "#0A84FF";
const SKY = "#8fd3ff";
const RED = "#ff453a";
const GREEN = "#30d158";
const TOP = 1040; // chin ≤ ~970

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 38.38;
const SIL: [number, number][] = [[4.448, 5.736], [9.151, 9.813], [19.649, 20.161], [23.932, 24.491], [37.003, 37.475]];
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
export const SOVUN45_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return SOVUN45_DURATION;
};

// ── glass + iOS bits ──────────────────────────────────────────────────────────
const glass = (r = 40): React.CSSProperties => ({
  background: "linear-gradient(150deg, rgba(40,46,58,0.62) 0%, rgba(22,26,34,0.55) 55%, rgba(14,16,22,0.6) 100%)",
  backdropFilter: "blur(30px) saturate(170%)",
  WebkitBackdropFilter: "blur(30px) saturate(170%)",
  border: "1.5px solid rgba(255,255,255,0.28)",
  borderRadius: r,
  boxShadow: "0 24px 60px rgba(0,0,0,0.30), inset 0 1.5px 0 rgba(255,255,255,0.35), inset 0 -1px 0 rgba(255,255,255,0.08)",
});
type G = "drop" | "soap" | "check" | "x" | "germ" | "send" | "bell" | "spark";
const Glyph: React.FC<{ k: G; s: number; c?: string }> = ({ k, s, c = "white" }) => {
  const st = { fill: "none", stroke: c, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const P: Record<G, React.ReactNode> = {
    drop: <path d="M12 3.2c3.2 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.8-6.8 6-11Z" fill={c} />,
    soap: <><rect x={4} y={11} width={16} height={9} rx={3} fill={c} /><circle cx={9} cy={7} r={2.6} {...st} /><circle cx={15.5} cy={5.5} r={1.8} {...st} /><circle cx={14} cy={9.2} r={1.1} fill={c} /></>,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" {...st} strokeWidth={2.8} />,
    x: <path d="M7 7l10 10M17 7 7 17" {...st} strokeWidth={2.8} />,
    germ: <><circle cx={12} cy={12} r={5.5} fill={c} />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d={`M${12 + 6 * Math.cos((a * Math.PI) / 180)} ${12 + 6 * Math.sin((a * Math.PI) / 180)}L${12 + 9 * Math.cos((a * Math.PI) / 180)} ${12 + 9 * Math.sin((a * Math.PI) / 180)}`} {...st} />)}</>,
    send: <path d="M4 12 20 4l-4.5 16-3.5-6.5Z" {...st} />,
    bell: <path d="M12 3.5a5.5 5.5 0 0 0-5.5 5.5v3.6L5 15.5h14l-1.5-2.9V9A5.5 5.5 0 0 0 12 3.5ZM10 18.5a2 2 0 0 0 4 0" {...st} />,
    spark: <path d="M12 2.5 13.8 10.2 21.5 12 13.8 13.8 12 21.5 10.2 13.8 2.5 12 10.2 10.2Z" fill={c} />,
  };
  return <svg width={s} height={s} viewBox="0 0 24 24">{P[k]}</svg>;
};
const AppIcon: React.FC<{ s: number; g: [string, string]; children: React.ReactNode }> = ({ s, g, children }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.235, background: `linear-gradient(180deg, ${g[0]}, ${g[1]})`, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.45)", overflow: "hidden", flexShrink: 0 }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "50%", background: "linear-gradient(180deg, rgba(255,255,255,0.3), rgba(255,255,255,0))" }} />
    <div style={{ position: "relative", display: "flex" }}>{children}</div>
  </div>
);
const Touch: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  if (t < -6 || t > 12) return null;
  const o = interpolate(t, [-6, -2, 4, 12], [0, 0.9, 0.9, 0], clamp);
  const sc = interpolate(t, [-6, 0, 3, 12], [1.3, 0.85, 1, 1.5], clamp);
  return <div style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: "rgba(255,255,255,0.55)", border: "2px solid rgba(255,255,255,0.9)", boxShadow: "0 4px 18px rgba(0,0,0,0.25)", opacity: o, transform: `scale(${sc})`, pointerEvents: "none" }} />;
};
const pressK = (t: number) => (t >= 0 && t < 8 ? 1 - Math.sin((t / 8) * Math.PI) * 0.1 : 1);
const useWin = (a: number, b: number, d = 8) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(f, [B - d, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { f, A, B, show: f >= A && f < B, inK, out };
};
// floating glass bubbles (fun background accent)
const Bubbles: React.FC<{ f: number; n: number; area: [number, number, number, number]; o: number }> = ({ f, n, area, o }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const r = 18 + ((i * 37) % 40);
      const x = area[0] + ((i * 173) % (area[2] - area[0]));
      const sp = 1.2 + (i % 4) * 0.5;
      const y = area[3] - ((f * sp + i * 97) % (area[3] - area[1]));
      return <div key={i} style={{ position: "absolute", left: x + Math.sin(f / 18 + i) * 14, top: y, width: r, height: r, borderRadius: r, opacity: o * 0.85, border: "1.5px solid rgba(255,255,255,0.75)", background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.75), rgba(143,211,255,0.18) 45%, rgba(255,255,255,0.05) 70%)" }} />;
    })}
  </>
);

// ── 1. hook (sink b-roll, 0–2.94) ─────────────────────────────────────────────
const Hook = () => {
  const { f, show, out } = useWin(0, 2.98);
  if (!show) return null;
  const k = spring({ frame: f - 2, fps: FPS, config: { damping: 15, stiffness: 120 } });
  const i1 = spring({ frame: f - 8, fps: FPS, config: { damping: 9, stiffness: 170 } });
  const i2 = spring({ frame: f - 14, fps: FPS, config: { damping: 9, stiffness: 170 } });
  const w = (d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const l1 = w(14), l2 = w(24), hl = interpolate(f, [36, 50], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
      <Bubbles f={f} n={14} area={[60, 700, 1000, 1700]} o={Math.min(1, k)} />
      <div style={{ position: "absolute", top: 820, left: 70, right: 70, transform: `translateY(${(1 - k) * 120}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.4) }}>
        <div style={{ ...glass(56), padding: "48px 50px 54px", fontFamily: SF, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 26, alignItems: "center", marginBottom: 30 }}>
            <div style={{ transform: `scale(${i1}) rotate(${(1 - i1) * -30}deg)` }}><AppIcon s={130} g={["#64d2ff", "#0a84ff"]}><Glyph k="drop" s={78} /></AppIcon></div>
            <div style={{ fontWeight: 800, fontSize: 56, color: "rgba(255,255,255,0.7)", opacity: i2 }}>vs</div>
            <div style={{ transform: `scale(${i2}) rotate(${(1 - i2) * 30}deg)` }}><AppIcon s={130} g={["#bf8cff", "#7d5cff"]}><Glyph k="soap" s={80} /></AppIcon></div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 60, color: "rgba(255,255,255,0.9)", letterSpacing: -1, opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>{N("Nega qo'lni aynan")}</div>
          <div style={{ position: "relative", marginTop: 8, opacity: l2, transform: `translateY(${(1 - l2) * 30}px)` }}>
            <div style={{ fontWeight: 900, fontSize: 108, letterSpacing: -3.5, lineHeight: 1.05, color: "white" }}>
              <span style={{ background: `linear-gradient(90deg, ${SKY}, #c9b6ff)`, WebkitBackgroundClip: "text", color: "transparent" }}>{N("sovun")}</span>{N(" bilan?")}
            </div>
            <div style={{ position: "absolute", left: 0, bottom: -6, height: 7, borderRadius: 4, width: `${hl * 46}%`, background: `linear-gradient(90deg, ${SKY}, #c9b6ff)` }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── iOS segmented control ─────────────────────────────────────────────────────
const Segmented: React.FC<{ sel: number; w?: number }> = ({ sel, w = 760 }) => (
  <div style={{ ...glass(36), width: w, height: 86, padding: 7, position: "relative", display: "flex", fontFamily: SF }}>
    <div style={{ position: "absolute", top: 7, bottom: 7, left: 7 + sel * ((w - 14) / 2 - 1.5), width: (w - 14) / 2, borderRadius: 30, background: sel < 0.5 ? "linear-gradient(180deg, #64d2ff, #0a84ff)" : "linear-gradient(180deg, #bf8cff, #7d5cff)", boxShadow: "0 6px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.45)" }} />
    {[["drop", N("Faqat suv")], ["soap", N("Sovun bilan")]].map(([g, t], i) => (
      <div key={t} style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontWeight: 700, fontSize: 36, color: "white", opacity: Math.abs(sel - i) < 0.5 ? 1 : 0.65 }}>
        <Glyph k={g as G} s={34} /> {t}
      </div>
    ))}
  </div>
);

// ── 2. "Oddiy suv bilan yuvsak bo'lmaydimi?" (3.08–4.45) ──────────────────────
const Question = () => {
  const { f, A, show, inK, out } = useWin(3.04, 4.56, 6);
  if (!show) return null;
  const sel = interpolate(f - A, [10, 20], [1, 0], { ...clamp, easing: EASE });
  const q = spring({ frame: f - A - 18, fps: FPS, config: { damping: 9, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: SF, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 80}px)` }}>
      <Segmented sel={sel} />
      <div style={{ ...glass(40), marginTop: 26, padding: "22px 40px", fontWeight: 700, fontSize: 54, color: "white", letterSpacing: -1, display: "flex", alignItems: "center", gap: 18 }}>
        {N("Oddiy suv yetmaydimi")}
        <span style={{ display: "inline-flex", width: 70, height: 70, borderRadius: 35, background: BLUE, alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 50, transform: `scale(${q}) rotate(${(1 - q) * 90}deg)` }}>?</span>
      </div>
    </div>
  );
};

// ── 3. the lens: water vs soap ────────────────────────────────────────────────
const LENS_A = 7.06, WATER_END = 19.7, SOAP_A = 20.1, LENS_B = 26.42;
const L = 600; // lens svg size (drawn at LS px)
const LS = 540;
const GERMS: [number, number, string][] = [[200, 395, "#b07cff"], [300, 405, "#30d158"], [395, 392, "#ff6b9a"], [250, 420, "#5ac8fa"]];
const EXTRA: [number, number, string][] = [[160, 418, "#30d158"], [440, 415, "#b07cff"], [345, 385, "#ff6b9a"]];
const Germ: React.FC<{ x: number; y: number; c: string; f: number; s?: number; i: number }> = ({ x, y, c, f, s = 1, i }) => {
  const wob = Math.sin(f / 5 + i * 1.7);
  return (
    <g transform={`translate(${x + wob * 2},${y + Math.cos(f / 6 + i) * 2}) scale(${s}) rotate(${wob * 10})`}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <line key={a} x1={Math.cos((a * Math.PI) / 180) * 14} y1={Math.sin((a * Math.PI) / 180) * 14} x2={Math.cos((a * Math.PI) / 180) * 21} y2={Math.sin((a * Math.PI) / 180) * 21} stroke={c} strokeWidth={3.5} strokeLinecap="round" />
      ))}
      <circle r={15} fill={c} />
      <circle r={15} fill="url(#germShine)" />
      <circle cx={-5} cy={-3} r={3.4} fill="white" /><circle cx={5} cy={-3} r={3.4} fill="white" />
      <circle cx={-4.4} cy={-2.4} r={1.7} fill="#1c1c1e" /><circle cx={5.6} cy={-2.4} r={1.7} fill="#1c1c1e" />
      <path d="M-4 5 Q0 8 4 5" stroke="#1c1c1e" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </g>
  );
};
const Lens = () => {
  const f = useCurrentFrame();
  const A = at(LENS_A), B = at(LENS_B), WE = at(WATER_END), SA = at(SOAP_A);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const soap = f >= SA;
  const sel = interpolate(f, [WE - 2, SA + 6], [0, 1], { ...clamp, easing: EASE });
  // phase times (output frames)
  const tNo = at(13.68), tStay = at(16.2), tGrow = at(18.4);
  const tSurf = at(21.52), tWrap = at(22.3), tAway = at(24.78);
  const g = f - SA; // soap-local
  // fat: flat film → rounded droplet (soap) → floats away
  const round = soap ? interpolate(f, [tSurf, tWrap + 20], [0, 1], { ...clamp, easing: EASE }) : 0;
  const away = soap ? interpolate(f, [tAway, tAway + 40], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) }) : 0;
  const fx = 300 + away * 40, fy = interpolate(round, [0, 1], [405, 330]) - away * 520;
  const frx = interpolate(round, [0, 1], [190, 118]), fry = interpolate(round, [0, 1], [38, 108]);
  // germs: follow the fat; scale into the droplet
  const gerPos = (x: number, y: number): [number, number] => {
    const nx = (x - 300) / 190, ny = (y - 405) / 38;
    return [fx + nx * frx * 0.7, fy + ny * fry * 0.55];
  };
  const extraK = !soap ? spring({ frame: f - tGrow, fps: FPS, config: { damping: 9, stiffness: 180 } }) : 1;
  const allGerms = [...GERMS, ...(f >= tGrow ? EXTRA : [])];
  // water drops (water phase): fall and splash off the fat
  const drops = !soap ? Array.from({ length: 7 }).map((_, i) => {
    const per = 26, ph = ((f - A + i * (per / 7) * 3) % per) / per;
    const x = 150 + ((i * 53) % 300);
    const y = interpolate(ph, [0, 0.6], [-30, 362], clamp);
    const splash = interpolate(ph, [0.6, 1], [0, 1], clamp);
    return { x, y, splash, i };
  }) : [];
  // soap molecules: fly in, then sit radially around the droplet
  const NM = 14;
  const mols = soap ? Array.from({ length: NM }).map((_, i) => {
    const k = spring({ frame: g - 4 - i * 1.5, fps: FPS, config: { damping: 14, stiffness: 120 } });
    const ang = (i / NM) * Math.PI * 2 - Math.PI / 2;
    const wrap = interpolate(f, [tWrap + i, tWrap + 18 + i], [0, 1], { ...clamp, easing: EASE });
    const sx = 300 + Math.cos(ang) * 420, sy = 300 + Math.sin(ang) * 420;
    const freeX = 80 + ((i * 97) % 440), freeY = 90 + ((i * 61) % 200) + Math.sin(f / 9 + i) * 8;
    const rX = fx + Math.cos(ang) * (frx + 34), rY = fy + Math.sin(ang) * (fry + 34);
    const x = interpolate(k, [0, 1], [sx, freeX]) * (1 - wrap) + rX * wrap;
    const y = interpolate(k, [0, 1], [sy, freeY]) * (1 - wrap) + rY * wrap;
    const rot = (1 - wrap) * (i * 40 + f * 3) + wrap * ((ang * 180) / Math.PI + 180);
    return { x, y, rot, o: Math.min(1, k * 1.5), i };
  }) : [];
  const clean = soap ? interpolate(f, [tAway + 20, tAway + 40], [0, 1], clamp) : 0;
  const label = !soap
    ? f >= tStay ? { t: N("Mikroblar joyida qoladi"), c: RED, i: "x" as G } : f >= tNo ? { t: N("Yog' suvda erimaydi"), c: RED, i: "x" as G } : { t: N("Teri yuzasi · yog' qatlami"), c: "rgba(255,255,255,0.25)", i: "germ" as G }
    : f >= tAway + 20 ? { t: N("Mikroblar yuvilib ketdi"), c: GREEN, i: "check" as G } : f >= tSurf ? { t: N("Sovun — sirt-faol modda"), c: "#7d5cff", i: "soap" as G } : { t: N("Sovun molekulalari"), c: "#7d5cff", i: "soap" as G };
  const lk = spring({ frame: f - (soap ? (f >= tAway + 20 ? tAway + 20 : f >= tSurf ? tSurf : SA) : f >= tStay ? tStay : f >= tNo ? tNo : A + 10), fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: SF, opacity: Math.min(1, inK * 1.4) * (1 - out), transform: `translateY(${(1 - inK) * 120 + out * 40}px) scale(${0.94 + 0.06 * inK})` }}>
      <Segmented sel={sel} w={720} />
        {/* label pill */}
      <div style={{ marginTop: 14, height: 66, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 24px 12px 14px", borderRadius: 30, background: "rgba(20,22,28,0.6)", border: "1.5px solid rgba(255,255,255,0.3)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)", transform: `scale(${0.85 + 0.15 * lk})`, opacity: Math.min(1, lk * 1.5) }}>
          <span style={{ display: "flex", width: 46, height: 46, borderRadius: 23, background: label.c, alignItems: "center", justifyContent: "center" }}><Glyph k={label.i} s={28} /></span>
          <span style={{ fontWeight: 700, fontSize: 32, color: "white", whiteSpace: "nowrap" }}>{label.t}</span>
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 14, width: LS, height: LS, borderRadius: LS / 2, overflow: "hidden", ...glass(LS / 2), boxShadow: "0 30px 70px rgba(0,0,0,0.35), inset 0 0 0 10px rgba(255,255,255,0.08), inset 0 2px 0 rgba(255,255,255,0.4)" }}>
        <svg width={LS} height={LS} viewBox={`0 0 ${L} ${L}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="germShine" cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="white" stopOpacity={0.55} /><stop offset="0.5" stopColor="white" stopOpacity={0} /></radialGradient>
            <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0c2ae" /><stop offset="1" stopColor="#c98a76" /></linearGradient>
            <radialGradient id="fat" cx="45%" cy="35%" r="70%"><stop offset="0" stopColor="#fff6f0" stopOpacity={0.95} /><stop offset="1" stopColor="#f3d6c8" stopOpacity={0.8} /></radialGradient>
            <linearGradient id="drop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe9ff" /><stop offset="1" stopColor="#3aa0ff" /></linearGradient>
          </defs>
          {/* water flow background tint in soap phase */}
          <rect x={0} y={0} width={L} height={L} fill="rgba(90,170,255,0.10)" />
          {/* skin with pores */}
          <path d={`M0 440 Q150 425 300 438 T600 432 V600 H0Z`} fill="url(#skin)" />
          {[60, 140, 230, 330, 420, 510].map((x, i) => <ellipse key={x} cx={x} cy={490 + (i % 2) * 30} rx={7} ry={3} fill="rgba(140,70,55,0.35)" />)}
          {/* fat + germs */}
          <g opacity={1 - clean * 0.0}>
            <ellipse cx={fx} cy={fy} rx={frx} ry={fry} fill="url(#fat)" stroke="rgba(255,255,255,0.8)" strokeWidth={2} />
            {allGerms.map(([x, y, c], i) => {
              const [gx, gy] = gerPos(x, y);
              const s = i >= GERMS.length ? extraK : 1;
              return <Germ key={i} x={gx} y={gy} c={c} f={f} s={s * (1 - round * 0.12)} i={i} />;
            })}
          </g>
          {/* water drops splash */}
          {drops.map((d) => (
            <g key={d.i}>
              {d.splash <= 0 ? (
                <path transform={`translate(${d.x},${d.y})`} d="M0 -22 C8 -10 12 -2 12 6 A12 12 0 0 1 -12 6 C-12 -2 -8 -10 0 -22Z" fill="url(#drop)" opacity={0.95} />
              ) : (
                <>
                  {[-1, 1].map((s) => <circle key={s} cx={d.x + s * d.splash * 60} cy={362 - Math.sin(d.splash * Math.PI) * 50} r={7 * (1 - d.splash * 0.6)} fill="url(#drop)" opacity={1 - d.splash} />)}
                </>
              )}
            </g>
          ))}
          {/* soap molecules: blue head (water-loving) + tail (fat-loving) */}
          {mols.map((m) => (
            <g key={m.i} transform={`translate(${m.x},${m.y}) rotate(${m.rot})`} opacity={m.o}>
              <path d="M0 0 l7 -6 l7 6 l7 -6 l7 6 l7 -6" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" transform="translate(10,3)" />
              <circle r={11} fill="#5ac8fa" stroke="white" strokeWidth={2} />
            </g>
          ))}
          {/* sparkle when clean */}
          {clean > 0 ? [[150, 420], [300, 400], [450, 425]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x},${y}) scale(${Math.sin(Math.min(1, clean + i * 0.1) * Math.PI) * 1.6 + 0.2})`} d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z" fill="white" />
          )) : null}
        </svg>
      </div>
    </div>
  );
};

// ── 4. result checklist (26.46–32.48) ─────────────────────────────────────────
const ROWS: [number, string, G, [string, string]][] = [
  [26.5, "Sovun yog'ni eritadi", "soap", ["#bf8cff", "#7d5cff"]],
  [28.2, "Mikroblar chiqib ketadi", "germ", ["#64d2ff", "#0a84ff"]],
  [29.9, "Bakteriyalar yuviladi", "drop", ["#5be0c8", "#20a8a0"]],
];
const Result = () => {
  const { f, show, inK, out } = useWin(26.44, 32.5);
  if (!show) return null;
  const done = at(31.0);
  const dk = f >= done ? spring({ frame: f - done, fps: FPS, config: { damping: 10, stiffness: 180 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP + 10, left: 90, right: 90, fontFamily: SF, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 120 + out * 50}px) scale(${0.95 + 0.05 * inK})`, filter: `blur(${out * 10}px)` }}>
      <div style={{ ...glass(46), overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "24px 30px", borderBottom: "1.5px solid rgba(255,255,255,0.16)" }}>
          <AppIcon s={74} g={["#bf8cff", "#7d5cff"]}><Glyph k="soap" s={46} /></AppIcon>
          <div style={{ flex: 1, fontWeight: 800, fontSize: 44, color: "white", letterSpacing: -1 }}>{N("Sovun bilan yuvsak")}</div>
        </div>
        {ROWS.map(([t, txt, ic, gr], i) => {
          const s = at(t);
          const k = f >= s ? spring({ frame: f - s, fps: FPS, config: { damping: 15, stiffness: 170 } }) : 0;
          const ck = f >= s + 8 ? spring({ frame: f - s - 8, fps: FPS, config: { damping: 10, stiffness: 220 } }) : 0;
          return (
            <div key={txt} style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 30px", borderBottom: "1px solid rgba(255,255,255,0.12)", opacity: 0.25 + 0.75 * Math.min(1, k) }}>
              <div style={{ transform: `scale(${0.6 + 0.4 * k})` }}><AppIcon s={70} g={k > 0 ? gr : ["#8e8e93", "#636366"]}><Glyph k={ic} s={42} /></AppIcon></div>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 40, color: "white", letterSpacing: -0.5, transform: `translateX(${(1 - k) * 30}px)` }}>{N(txt)}</div>
              <div style={{ width: 48, height: 48, borderRadius: 24, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ck})`, boxShadow: "0 4px 12px rgba(48,209,88,0.4)" }}><Glyph k="check" s={30} /></div>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14, padding: "22px 0 24px", fontWeight: 800, fontSize: 44, color: "white", opacity: dk, transform: `scale(${0.7 + 0.3 * dk})` }}>
          <Glyph k="spark" s={40} c={SKY} /> {N("Qo'l toza!")} <Glyph k="spark" s={40} c={SKY} />
        </div>
      </div>
    </div>
  );
};

// ── 5. share sheet (32.5–36.95) ───────────────────────────────────────────────
const PEOPLE: [string, [string, string], string][] = [["A", ["#64d2ff", "#0a84ff"], "Akmal"], ["D", ["#ff8fab", "#ff375f"], "Dilnoza"], ["S", ["#5be0c8", "#20a8a0"], "Sardor"], ["M", ["#bf8cff", "#7d5cff"], "Madina"]];
const Share = () => {
  const { f, A, show, inK, out } = useWin(32.48, 36.95);
  if (!show) return null;
  const taps = [A + 34, A + 52, A + 70];
  return (
    <div style={{ position: "absolute", top: TOP + 30, left: 80, right: 80, fontFamily: SF, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 200 + out * 60}px)` }}>
      <div style={{ ...glass(48), padding: "26px 30px 34px" }}>
        <div style={{ width: 90, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.35)", margin: "0 auto 22px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, paddingBottom: 22, borderBottom: "1px solid rgba(255,255,255,0.14)" }}>
          <AppIcon s={80} g={["#64d2ff", "#0a84ff"]}><Glyph k="drop" s={48} /></AppIcon>
          <div>
            <div style={{ fontWeight: 700, fontSize: 36, color: "white" }}>{N("Nega aynan sovun?")}</div>
            <div style={{ fontWeight: 500, fontSize: 27, color: "rgba(255,255,255,0.65)" }}>{N("Sovun bilan yuvmaydigan tanishlarga")}</div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26 }}>
          {PEOPLE.map(([ini, gr, name], i) => {
            const k = spring({ frame: f - A - 8 - i * 3, fps: FPS, config: { damping: 12, stiffness: 180 } });
            const ti = i < 3 ? taps[i] : 1e9;
            const sent = f >= ti + 3;
            const sk = sent ? spring({ frame: f - ti - 3, fps: FPS, config: { damping: 9, stiffness: 240 } }) : 0;
            return (
              <div key={ini} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${k * pressK(f - ti)})` }}>
                <div style={{ width: 128, height: 128, borderRadius: 64, background: `linear-gradient(180deg, ${gr[0]}, ${gr[1]})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 56, color: "white", boxShadow: "0 8px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.45)" }}>{ini}</div>
                <div style={{ fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.85)" }}>{name}</div>
                {sent ? <div style={{ position: "absolute", right: -4, top: -4, width: 46, height: 46, borderRadius: 23, background: GREEN, border: "3px solid rgba(20,22,28,0.8)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sk})` }}><Glyph k="check" s={28} /></div> : null}
                <Touch t={f - ti} x={64} y={64} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── 6. subscribe (36.95–end) ──────────────────────────────────────────────────
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(36.95);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const T = A + 16;
  const subbed = f >= T + 3;
  const sk = subbed ? spring({ frame: f - T - 3, fps: FPS, config: { damping: 10, stiffness: 220 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP + 60, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: SF, opacity: Math.min(1, inP * 1.5), transform: `translateY(${(1 - inP) * 80}px) scale(${0.9 + 0.1 * inP})` }}>
      <div style={{ ...glass(60), padding: "18px 20px 18px 18px", display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 96, height: 96, borderRadius: 48, overflow: "hidden", border: "2px solid rgba(255,255,255,0.6)" }}><Img src={F("avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
        <div style={{ position: "relative", height: 96, borderRadius: 48, padding: "0 40px", background: subbed ? "rgba(255,255,255,0.18)" : BLUE, border: "1.5px solid rgba(255,255,255,0.35)", display: "flex", alignItems: "center", gap: 14, fontWeight: 700, fontSize: 40, color: "white", transform: `scale(${pressK(f - T)})` }}>
          {subbed ? <span style={{ display: "flex", transform: `scale(${sk})` }}><Glyph k="check" s={38} /></span> : <Glyph k="bell" s={40} />}
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
          <Touch t={f - T} x={170} y={48} />
        </div>
      </div>
    </div>
  );
};

// ── glass caption (only where no graphic is on screen) ────────────────────────
const CAPS: [number, number, string][] = [[5.7, 7.04, "Sababini tushuntiraman."]];
const Caption = () => {
  const f = useCurrentFrame();
  const c = CAPS.find(([a, b]) => f >= at(a) && f < at(b));
  if (!c) return null;
  const A = at(c[0]), B = at(c[1]);
  const words = N(c[2]).split(" ");
  const prog = interpolate(f, [A, B], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: TOP + 40, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: SF }}>
      <div style={{ ...glass(40), padding: "20px 40px 24px", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 16 }}>
          {words.map((w, i) => {
            const k = spring({ frame: f - A - i * 4, fps: FPS, config: { damping: 14, stiffness: 200 } });
            return <span key={i} style={{ display: "inline-block", fontWeight: 700, fontSize: 60, color: "white", letterSpacing: -1, transform: `translateY(${(1 - k) * 40}px)`, opacity: k }}>{w}</span>;
          })}
        </div>
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${SKY}, #c9b6ff)` }} />
      </div>
    </div>
  );
};

const Plate: React.FC = () => {
  const f = useCurrentFrame();
  const z = 1 + 0.03 * (f / SOVUN45_DURATION);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
// tiny white flash on each jump cut (keeps the pace lively)
const CutFlash = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const c of CLIPS.slice(1)) o = Math.max(o, interpolate(f - c.out, [0, 6], [0.22, 0], clamp));
  return o > 0 ? <AbsoluteFill style={{ background: "white", opacity: o }} /> : null;
};

export const Sovun45: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.28) 100%)" }} />
    <Hook />
    <Question />
    <Caption />
    <Lens />
    <Result />
    <Share />
    <Subscribe />
    <CutFlash />
  </AbsoluteFill>
);
