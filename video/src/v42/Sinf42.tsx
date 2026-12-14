import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";

// v42 — kadrlar/17.mp4: "Kimyoni nechanchi sinfdan qanday o'rganish kerak?" — a 7 → 11-sinf road-map.
// Below the chin: a rail of five grade stops that lights up as he names each grade, a glass card whose giant
// grade number slams in and whose topic chips drop in at the moment he names them, then a finish line
// (sertifikat / DTM / OTM), the "reja-dastur" document, and a comment box where «reja» gets typed.
const MONT = "Montserrat42";
const BEBAS = "Bebas42";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATX = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: LAT });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: LATX });
loadFont({ family: BEBAS, url: staticFile("fonts/bebasneue-latin.woff2"), weight: "400", unicodeRange: LAT });
loadFont({ family: BEBAS, url: staticFile("fonts/bebasneue-latin-ext.woff2"), weight: "400", unicodeRange: LATX });

const F = (p: string) => staticFile(`v42/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const U = (s: string) => N(s).toLocaleUpperCase("tr-TR").replace(/İ/g, "I");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const ICE = "#eef5ff";
const GLASS = "rgba(9,16,30,0.80)";
const OK = "#5fe0a8";

const TOP = 1240; // chin ≤ ~1175 (p90); bottom of graphics ≤ ~1740

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 104.36;
const SIL: [number, number][] = [
  [2.582, 3.002], [9.336, 9.778], [20.909, 21.53], [22.064, 22.613], [27.496, 27.941], [35.352, 35.832], [36.564, 37.022],
  [43.218, 43.766], [48.257, 48.671], [56.29, 56.702], [57.688, 58.109], [64.4, 64.813], [66.355, 66.8], [70.373, 70.777], [74.089, 74.505],
];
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
export const SINF42_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return SINF42_DURATION;
};

// ── grades ────────────────────────────────────────────────────────────────────
type Chip = [number, string, boolean?]; // [time, text, warning]
type Grade = { g: number; a: number; b: number; col: string; tag: string; chips: Chip[] };
const GR: Grade[] = [
  {
    g: 7, a: 1.88, b: 21.1, col: "#4fd6c4", tag: "Poydevor",
    chips: [[4.04, "Mendeleyev davriy sistemasi"], [6.74, "Kimyoviy formulalar"], [10.66, "Mol, massa ulush, hajmiy ulush"], [15.98, "Massaning saqlanish qonuni"], [17.02, "Tarkibning doimiylik qonuni"], [18.44, "Avogadro qonuni"]],
  },
  {
    g: 8, a: 21.1, b: 35.5, col: "#5aa9f0", tag: "Tizimli ishlash",
    chips: [[23.2, "Tizimli ishlash"], [26.46, "Ustoz yordamida yoki mustaqil"], [30.36, "Har kuni kamida 50–60 ta masala"], [34.12, "Har bir qonuniyat bo'yicha"]],
  },
  {
    g: 9, a: 35.5, b: 48.3, col: "#8a8dff", tag: "Anorganika",
    chips: [[40.14, "Umumiy kimyo: masala va mashqlar"], [44.08, "Anorganik kimyo — to'liq tugatish"], [46.94, "Organikaga tayyorgarlik"]],
  },
  {
    g: 10, a: 48.3, b: 64.4, col: "#b483ff", tag: "Organika",
    chips: [[50.06, "Organik kimyo darsligi"], [52.84, "Organik kimyo tushunchalari"], [53.92, "Moddalarning sinflanishi"], [56.06, "Masala va mashqlar"], [59.64, "Eng yuqori darajadagi masalalar"]],
  },
  {
    g: 11, a: 64.4, b: 84.2, col: "#ff6f9b", tag: "Mustaqil daraja",
    chips: [[67.28, "Hali boshlamaganmisiz? Kechikyapsiz!", true], [73.14, "Mustaqil ishlash"], [77.4, "Anorganik · organik · umumiy kimyo"], [81.86, "Masalalarni qisqa vaqtda yechish"]],
  },
];
const FIN = { a: 84.2, b: 92.14, chips: [[84.98, "Milliy sertifikat"], [86.44, "DTM imtihonlari"], [88.5, "Oliygohda o'qishni davom ettirish"]] as [number, string][] };
const DOC = { a: 92.14, b: 101.0 };
const COMMENT_A = 101.0;
const HOOK_B = 1.88;

// ── hook (0 – 1.9 s) ──────────────────────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  const B = at(HOOK_B) + 3;
  if (f >= B) return null;
  const out = interpolate(f, [B - 6, B], [1, 0], clamp);
  const slam = (d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 13, stiffness: 200 } });
  const a = slam(0), c = slam(9);
  const bar = interpolate(f, [12, 22], [0, 1], { ...clamp, easing: EASE });
  const SH = "0 3px 8px rgba(0,0,0,0.6), 0 10px 30px rgba(0,0,0,0.5)";
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 66%, rgba(0,0,0,0.72) 100%)" }} />
      <div style={{ position: "absolute", top: 1275, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", textShadow: SH }}>
        <div style={{ fontFamily: BEBAS, fontSize: 132, lineHeight: 0.95, color: "white", letterSpacing: 3, transform: `scale(${2 - a})`, opacity: Math.min(1, a * 1.5), filter: `blur(${(1 - a) * 10}px)` }}>
          {U("kimyoni qaysi sinfdan")}
        </div>
        <div style={{ position: "relative", marginTop: 12, transform: `scale(${0.6 + c * 0.4})`, opacity: Math.min(1, c * 1.4) }}>
          <div style={{ position: "absolute", left: -20, right: -20, top: 4, bottom: 0, background: "rgba(14,24,46,0.92)", border: "3px solid #8a8dff", borderRadius: 16, transformOrigin: "left", transform: `scaleX(${bar})`, boxShadow: "0 14px 34px rgba(0,0,0,0.45)" }} />
          <div style={{ position: "relative", fontFamily: BEBAS, fontSize: 112, lineHeight: 1, color: "white", letterSpacing: 3, padding: "8px 8px 0" }}>{U("boshlash kerak?")}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── grade table (reference format: grade | icon | one-line summary), upgraded ─
const SUM: Record<number, string> = {
  7: "Poydevor: davriy sistema va qonunlar",
  8: "Tizimli ishlash: har kuni 50–60 ta masala",
  9: "Anorganika + organikaga tayyorgarlik",
  10: "Organika: eng yuqori darajagacha",
  11: "Mustaqil va tez yechish. Kechikmang!",
};
const Icon: React.FC<{ g: number; c: string }> = ({ g, c }) => {
  const p = { fill: "none", stroke: c, strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={40} height={40} viewBox="0 0 24 24">
      {g === 7 ? (<><path d="M12 21v-9" {...p} /><path d="M12 12c0-4-3-6-7-6 0 4 3 6 7 6Z" {...p} fill={c + "55"} /><path d="M12 14c0-4 3-6 7-6 0 4-3 6-7 6Z" {...p} fill={c + "55"} /></>) : null}
      {g === 8 ? (<><circle cx={12} cy={12} r={8.5} {...p} /><path d="M12 7v5l3.5 2" {...p} /></>) : null}
      {g === 9 ? (<><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" {...p} /><path d="M7.5 15h9" {...p} /></>) : null}
      {g === 10 ? (<><path d="M4 20h16" {...p} /><path d="M5 16l4-4 3 3 7-7" {...p} /><path d="M15 8h4v4" {...p} /></>) : null}
      {g === 11 ? (<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" {...p} fill={c + "55"} />) : null}
    </svg>
  );
};
const T_A = GR[0].a, T_B = FIN.a;
const Table = () => {
  const f = useCurrentFrame();
  const A = at(T_A), B = at(T_B);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [B - 9, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cur = GR.findIndex((g) => f >= at(g.a) && f < at(g.b));
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: TOP - 5, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 90 + out * 50}px) scale(${0.94 + 0.06 * inK})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "rgba(8,14,28,0.78)", border: "2px solid rgba(143,211,255,0.22)", boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }} />
      <div style={{ position: "relative", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {GR.map((g, i) => {
          // rows appear one after another at the start, like the reference
          const rk = spring({ frame: f - A - i * 3, fps: FPS, config: { damping: 14, stiffness: 200 } });
          const reached = f >= at(g.a);
          const active = i === cur;
          const done = reached && !active;
          const ak = active ? spring({ frame: f - at(g.a), fps: FPS, config: { damping: 14, stiffness: 170 } }) : done ? 0 : 0;
          const H = 72 + ak * 58;
          // summary types in on activation
          const chars = SUM[g.g].length;
          const typed = reached ? Math.min(chars, Math.floor(interpolate(f - at(g.a), [3, 3 + Math.min(26, chars * 0.6)], [0, chars], clamp))) : 0;
          // latest named keyword while active
          const said = g.chips.filter(([t]) => f >= at(t));
          const last = said[said.length - 1];
          const lk = last ? spring({ frame: f - at(last[0]), fps: FPS, config: { damping: 12, stiffness: 220 } }) : 0;
          const ik = reached ? spring({ frame: f - at(g.a) - 2, fps: FPS, config: { damping: 9, stiffness: 230 } }) : 0;
          const cellBg = active ? `linear-gradient(90deg, ${g.col}38, ${g.col}14)` : "rgba(238,245,255,0.06)";
          const border = active ? `2px solid ${g.col}` : "2px solid rgba(238,245,255,0.08)";
          return (
            <div key={g.g} style={{ display: "flex", gap: 8, height: H, opacity: Math.min(1, rk * 1.5) * (reached || i <= cur + 1 ? 1 : 0.75), transform: `translateX(${(1 - rk) * -40}px)` }}>
              <div style={{ width: 150, borderRadius: 16, background: reached ? g.col : "rgba(238,245,255,0.08)", border, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: 30, color: reached ? "#0b1424" : "rgba(238,245,255,0.75)", boxShadow: active ? `0 0 26px ${g.col}88` : undefined }}>
                {g.g}-sinf
              </div>
              <div style={{ width: 76, borderRadius: 16, background: cellBg, border, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {reached ? (
                  <div style={{ transform: `scale(${ik}) rotate(${(1 - ik) * -30}deg)` }}>
                    {done ? <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 30, color: OK }}>✓</span> : <Icon g={g.g} c={g.col} />}
                  </div>
                ) : null}
              </div>
              <div style={{ flex: 1, borderRadius: 16, background: cellBg, border, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 18px", overflow: "hidden" }}>
                <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: active ? 29 : 25, lineHeight: 1.15, color: done ? "rgba(238,245,255,0.78)" : ICE }}>
                  {N(SUM[g.g]).slice(0, typed)}
                  {active && typed < chars ? <span style={{ opacity: 0.6 }}>|</span> : null}
                </div>
                {active && last ? (
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, opacity: Math.min(1, lk * 1.5) * ak, transform: `translateY(${(1 - lk) * 14}px)` }}>
                    <span style={{ width: 10, height: 10, borderRadius: 5, background: last[2] ? "#ff6b78" : g.col, boxShadow: `0 0 10px ${last[2] ? "#ff6b78" : g.col}` }} />
                    <span style={{ fontFamily: MONT, fontWeight: 700, fontSize: 24, color: last[2] ? "#ffb3bb" : g.col }}>{N(last[1])}</span>
                    <span style={{ fontFamily: MONT, fontWeight: 700, fontSize: 20, color: "rgba(238,245,255,0.5)" }}>{said.length}/{g.chips.length}</span>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CardShell: React.FC<{ k: number; out: number; col: string; children: React.ReactNode; flash: number }> = ({ k, out, col, children, flash }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: TOP + 110, opacity: Math.min(1, k * 1.5) * (1 - out), transform: `translateY(${(1 - k) * 80 + out * 40}px) scale(${0.94 + 0.06 * k})`, transformOrigin: "50% 0%" }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: GLASS, border: `2px solid ${col}66`, boxShadow: `0 24px 60px rgba(0,0,0,0.45), inset 0 0 60px ${col}14` }} />
    <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "white", opacity: flash }} />
    <div style={{ position: "relative", padding: "20px 26px 22px" }}>{children}</div>
  </div>
);

const ChipRow: React.FC<{ f: number; t: number; text: string; col: string; warn?: boolean; check?: boolean }> = ({ f, t, text, col, warn, check }) => {
  const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 12, stiffness: 210 } });
  const c = warn ? "#ff6b78" : col;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, k * 1.6), transform: `translateX(${(1 - k) * 60}px)` }}>
      <div style={{ width: 30, height: 30, borderRadius: 15, background: c, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#0b1424", fontFamily: MONT, fontWeight: 900, fontSize: 18, boxShadow: `0 0 14px ${c}99` }}>{check ? "✓" : warn ? "!" : ""}</div>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 34, color: warn ? "#ffb3bb" : ICE, lineHeight: 1.15 }}>{N(text)}</div>
    </div>
  );
};

// ── finish: what the road leads to ────────────────────────────────────────────
const Finish = () => {
  const f = useCurrentFrame();
  const A = at(FIN.a), B = at(FIN.b);
  if (f < A || f >= B) return null;
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], clamp);
  return (
    <CardShell k={k} out={out} col={OK} flash={0}>
      <div style={{ fontFamily: BEBAS, fontSize: 72, lineHeight: 1, color: ICE, letterSpacing: 2, paddingTop: 6 }}>
        {U("shundagina")} <span style={{ color: OK }}>{U("tayyor")}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 16 }}>
        {FIN.chips.filter(([t]) => f >= at(t)).map(([t, text]) => (
          <ChipRow key={text} f={f} t={t} text={text} col={OK} check />
        ))}
      </div>
    </CardShell>
  );
};

// ── the plan document ─────────────────────────────────────────────────────────
const Doc = () => {
  const f = useCurrentFrame();
  const A = at(DOC.a), B = at(DOC.b);
  if (f < A || f >= B) return null;
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 130 } });
  const out = interpolate(f, [B - 8, B], [0, 1], clamp);
  const ROWS = [94.6, 95.34, 96.02, 96.66, 97.5];
  const stamp = f >= at(98.7) ? spring({ frame: f - at(98.7), fps: FPS, config: { damping: 9, stiffness: 220 } }) : 0;
  return (
    <div style={{ position: "absolute", left: 160, right: 160, top: TOP + 10, opacity: Math.min(1, k * 1.5) * (1 - out), transform: `translateY(${(1 - k) * 160}px) rotate(${(1 - k) * 6 - 1.5}deg)` }}>
      <div style={{ background: "#fbfcff", borderRadius: 18, padding: "26px 32px 24px", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", fontFamily: MONT, color: "#16223a", position: "relative" }}>
        <div style={{ fontFamily: BEBAS, fontSize: 64, lineHeight: 1, letterSpacing: 2, color: "#16223a" }}>{U("reja-dastur")}</div>
        <div style={{ fontWeight: 700, fontSize: 24, color: "#5b6b88", marginBottom: 14 }}>{N("Kimyo · 7–11-sinf · har bir sinf kesimida")}</div>
        {GR.map((g, i) => {
          const rk = f >= at(ROWS[i]) ? spring({ frame: f - at(ROWS[i]), fps: FPS, config: { damping: 12, stiffness: 220 } }) : 0;
          return (
            <div key={g.g} style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 0", borderTop: "2px solid #e8edf6" }}>
              <div style={{ width: 54, height: 40, borderRadius: 10, background: g.col, color: "#0b1424", fontFamily: BEBAS, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 4 }}>{g.g}</div>
              <div style={{ flex: 1, height: 12, borderRadius: 6, background: "#e8edf6", overflow: "hidden" }}>
                <div style={{ width: `${rk * 100}%`, height: "100%", background: g.col }} />
              </div>
              <div style={{ width: 34, fontWeight: 900, fontSize: 28, color: "#21a36b", opacity: rk }}>✓</div>
            </div>
          );
        })}
        {stamp > 0 ? (
          <div style={{ position: "absolute", right: 26, top: 18, border: "5px solid #e0405a", color: "#e0405a", borderRadius: 12, padding: "4px 14px 0", fontFamily: BEBAS, fontSize: 46, letterSpacing: 3, transform: `rotate(-12deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.4) }}>{U("maxsus")}</div>
        ) : null}
      </div>
    </div>
  );
};

// ── ending: comment with «reja» typed ─────────────────────────────────────────
const Comment = () => {
  const f = useCurrentFrame();
  const A = at(COMMENT_A);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const word = "reja";
  const t0 = at(102.62);
  const typed = Math.max(0, Math.min(word.length, Math.floor((f - t0) / 3) + 1));
  const caret = Math.floor((f - A) / 8) % 2 === 0;
  const sent = f >= t0 + 18;
  const sk = sent ? spring({ frame: f - t0 - 18, fps: FPS, config: { damping: 10, stiffness: 240 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP + 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, opacity: Math.min(1, inP * 1.5), transform: `translateY(${(1 - inP) * 80}px)` }}>
      <div style={{ fontFamily: BEBAS, fontSize: 54, color: ICE, letterSpacing: 2, marginBottom: 14, textShadow: "0 4px 14px rgba(0,0,0,0.6)" }}>
        {U("izohda yozing:")} <span style={{ color: "#8fd3ff" }}>«{U("reja")}»</span>
      </div>
      <div style={{ width: 780, display: "flex", alignItems: "center", gap: 18, background: "white", borderRadius: 30, padding: "14px 20px", boxShadow: "0 20px 50px rgba(0,0,0,0.45)", color: "#16223a" }}>
        <Img src={F("avatar.png")} style={{ width: 62, height: 62, borderRadius: 31 }} />
        <div style={{ flex: 1, display: "flex", alignItems: "center", fontSize: 40, fontWeight: 800 }}>
          {f >= t0 ? word.slice(0, typed) : <span style={{ opacity: 0.45, fontSize: 30, fontWeight: 600 }}>{N("Izoh qoldiring…")}</span>}
          <span style={{ width: 3, height: 44, marginLeft: 4, background: "#16223a", opacity: caret && !sent ? 0.8 : 0 }} />
        </div>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: sent ? "#21a36b" : "#2f6ff0", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.25 * Math.sin(Math.min(1, sk) * Math.PI)})` }}>
          {sent ? (
            <span style={{ color: "white", fontWeight: 900, fontSize: 32 }}>✓</span>
          ) : (
            <svg width={32} height={32} viewBox="0 0 24 24"><path d="M3 11.5 21 3l-8.5 18-2-7.5z" fill="white" /></svg>
          )}
        </div>
      </div>
    </div>
  );
};

// ── footage: gentle push + punch on every grade change ────────────────────────
const PUNCH = [...GR.map((g) => g.a), FIN.a, DOC.a];
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let z = 1 + 0.04 * (f / SINF42_DURATION);
  for (const t of PUNCH) z += interpolate(f - at(t), [0, 4, 36], [0, 0.035, 0], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 30%" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Sinf42: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    <Table />
    <Finish />
    <Doc />
    <Comment />
    <Hook />
  </AbsoluteFill>
);
