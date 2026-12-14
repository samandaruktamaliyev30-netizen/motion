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

// ── rail with five grade stops ────────────────────────────────────────────────
const RAIL_X0 = 150, RAIL_X1 = 930, RAIL_Y = 40;
const Rail: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  // progress: index of current grade (fractional while moving)
  let p = 0;
  GR.forEach((g, i) => {
    p = Math.max(p, interpolate(f, [at(g.a), at(g.a) + 14], [i - 1, i], { ...clamp, easing: EASE }));
  });
  const fin = interpolate(f, [at(FIN.a), at(FIN.a) + 16], [0, 1], { ...clamp, easing: EASE });
  p = Math.max(p, 0) + fin * 0.0;
  const step = (RAIL_X1 - RAIL_X0) / 4;
  const cur = GR.findIndex((g) => f >= at(g.a) && f < at(g.b));
  const xEnd = RAIL_X0 + step * Math.min(4, p) + fin * 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 100, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      <div style={{ position: "absolute", left: RAIL_X0, width: RAIL_X1 - RAIL_X0, top: RAIL_Y - 4, height: 8, borderRadius: 4, background: "rgba(238,245,255,0.18)" }} />
      <div style={{ position: "absolute", left: RAIL_X0, width: xEnd - RAIL_X0, top: RAIL_Y - 4, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${GR.map((g) => g.col).join(", ")})`, backgroundSize: `${RAIL_X1 - RAIL_X0}px 8px`, boxShadow: "0 0 14px rgba(140,160,255,0.6)" }} />
      {GR.map((g, i) => {
        const x = RAIL_X0 + step * i;
        const reached = f >= at(g.a);
        const active = i === cur;
        const done = reached && !active;
        const pk = reached ? spring({ frame: f - at(g.a), fps: FPS, config: { damping: 10, stiffness: 200 } }) : 0;
        const size = active ? 74 : 56;
        return (
          <div key={g.g} style={{ position: "absolute", left: x - size / 2, top: RAIL_Y - size / 2, width: size, height: size, borderRadius: size / 2, background: reached ? g.col : "rgba(20,30,52,0.9)", border: `3px solid ${reached ? "white" : "rgba(238,245,255,0.35)"}`, boxShadow: active ? `0 0 0 ${8 + 4 * Math.sin(f / 5)}px ${g.col}44, 0 0 30px ${g.col}` : "0 6px 16px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: active ? 46 : 36, paddingTop: 5, color: reached ? "#0b1424" : ICE, transform: `scale(${reached ? 0.85 + 0.15 * pk : 1})` }}>
            {done || (fin > 0 && reached) ? "✓" : g.g}
          </div>
        );
      })}
    </div>
  );
};

// ── grade card ────────────────────────────────────────────────────────────────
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

const GradeCard = () => {
  const f = useCurrentFrame();
  const g = GR.find((x) => f >= at(x.a) && f < at(x.b));
  if (!g) return null;
  const A = at(g.a), B = at(g.b);
  const first = g.g === 7;
  const k = first ? spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 140 } }) : 1;
  const out = g.g === 11 ? interpolate(f, [B - 8, B], [0, 1], clamp) : 0;
  const flash = interpolate(f - A, [0, 3, 10], [0, first ? 0 : 0.35, 0], clamp);
  const num = spring({ frame: f - A - 2, fps: FPS, config: { damping: 11, stiffness: 170 } });
  const shown = g.chips.filter(([t]) => f >= at(t));
  // giant grade number fills the card until the first chip arrives, then docks into the header
  const dock = interpolate(f, [at(g.chips[0][0]) - 8, at(g.chips[0][0]) + 4], [0, 1], { ...clamp, easing: EASE });
  return (
    <CardShell k={k} out={out} col={g.col} flash={flash}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, height: 74 + (1 - dock) * 210 }}>
        <div style={{ fontFamily: BEBAS, fontSize: 100 + (1 - dock) * 230, lineHeight: 0.85, paddingTop: 10, color: g.col, textShadow: `0 0 30px ${g.col}88`, transform: `scale(${num}) rotate(${(1 - num) * -10}deg)`, transformOrigin: "0% 60%" }}>{g.g}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: BEBAS, fontSize: 60 + (1 - dock) * 40, lineHeight: 0.95, color: ICE, letterSpacing: 2 }}>{U("sinf")}</div>
          <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 26, color: g.col, opacity: num }}>{N(g.tag)}</div>
        </div>
      </div>
      {shown.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
          {shown.slice(-4).map(([t, text, warn]) => (
            <ChipRow key={text} f={f} t={t} text={text} col={g.col} warn={warn} />
          ))}
        </div>
      ) : null}
    </CardShell>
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

// ── rail lifetime: from the first grade to the end of the finish card ─────────
const RailLayer = () => {
  const f = useCurrentFrame();
  const A = at(GR[0].a), B = at(FIN.b);
  if (f < A || f >= B) return null;
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [B - 8, B], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, top: TOP, width: 1080, opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: -6, height: 92, borderRadius: 46, background: "rgba(9,16,30,0.62)", opacity: k }} />
      <Rail f={f} k={k} />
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
    <RailLayer />
    <GradeCard />
    <Finish />
    <Doc />
    <Comment />
    <Hook />
  </AbsoluteFill>
);
