import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v31 — "Massa turlari: m₀, mₐ, Mr, Ar, M" (kadrlar/1797022884547113.mp4).
// Style follows the Bobodost "Referns" videos (Dec 9): one calm cream editorial panel below the chin
// (small-caps header + progress ticks, live caption line typing inside it, huge black section numerals
// 01–05, growing bars, a single orange accent underline) and a kinetic-type hook ("MASSA" rotating in).
// Long pauses (while he writes) are shortened; slow push-in per clip; face redness softened in the plate.
const F = (p: string) => staticFile(`v31/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const INK = "#121212";
const CREAM = "#f4f1ea";
const GREY = "#8c877d";
const LINE = "#d9d3c6";
const ORANGE = "#ff6a1a";
const TOP = 1228; // chin ≤ ~1190
const SIDE = 84;
const H = 430;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 96.0;
const SIL: [number, number][] = [
  [2.713, 3.135], [3.524, 3.941], [5.161, 5.609], [11.493, 11.905], [12.083, 12.446], [13.335, 13.781],
  [14.612, 15.183], [17.416, 17.928], [19.449, 20.255], [22.182, 22.566], [28.117, 28.485], [28.869, 29.238],
  [30.958, 31.544], [34.409, 34.815], [40.143, 40.562], [42.564, 43.0], [44.69, 45.046], [47.65, 48.005],
  [62.711, 63.187], [65.818, 66.381], [74.941, 76.115], [80.891, 81.249], [81.907, 82.713], [84.875, 85.229],
  [86.39, 86.797],
];
export const KEEP: [number, number][] = (() => {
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
export const MASSA31_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return MASSA31_DURATION;
};

// ── helpers ───────────────────────────────────────────────────────────────────
const useK = (t: number, cfg = { damping: 14, stiffness: 160 }) => {
  const f = useCurrentFrame();
  return spring({ frame: f - at(t), fps: FPS, config: cfg });
};
const Type: React.FC<{ t: number; text: string; cps?: number; style?: React.CSSProperties }> = ({ t, text, cps = 26, style }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - at(t)) / FPS) * cps));
  if (n <= 0) return null;
  return <span style={style}>{text.slice(0, n)}</span>;
};
const Rise: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number }> = ({ t, children, style, dy = 26 }) => {
  const k = useK(t);
  const f = useCurrentFrame();
  if (f < at(t)) return null;
  return <div style={{ ...style, opacity: Math.min(1, k * 1.3), transform: `translateY(${(1 - k) * dy}px)`, filter: `blur(${(1 - Math.min(1, k)) * 5}px)` }}>{children}</div>;
};
const Under: React.FC<{ t: number; children: React.ReactNode; w?: number }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at(t), at(t) + 12], [0, 1], { ...clamp, easing: EASE });
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <span style={{ position: "absolute", left: 0, bottom: -6, height: 6, width: `${k * 100}%`, background: ORANGE, borderRadius: 3 }} />
    </span>
  );
};

// ── sections (src seconds) ────────────────────────────────────────────────────
type Sec = { a: number; b: number; num?: string; label: string; body: React.ReactNode };
const Big: React.FC<{ t: number; txt: string }> = ({ t, txt }) => {
  const k = useK(t, { damping: 15, stiffness: 120 });
  return (
    <div style={{ overflow: "hidden", height: 170, width: 230, flexShrink: 0 }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 168, lineHeight: "170px", letterSpacing: -10, color: INK, transform: `translateY(${(1 - k) * 170}px)` }}>{txt}</div>
    </div>
  );
};
const Title: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <Rise t={t} style={{ fontFamily: INTER, fontWeight: 800, fontSize: 46, color: INK, letterSpacing: -1, lineHeight: 1.05 }}>{children}</Rise>
);
const Fx: React.FC<{ t: number; text: string; size?: number; color?: string }> = ({ t, text, size = 40, color = INK }) => (
  <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: size, color, marginTop: 10, minHeight: size * 1.2, letterSpacing: -0.5 }}>
    <Type t={t} text={text} />
  </div>
);
const Chip: React.FC<{ t: number; text: string; dark?: boolean }> = ({ t, text, dark }) => {
  const k = useK(t, { damping: 10, stiffness: 220 });
  const f = useCurrentFrame();
  if (f < at(t)) return null;
  return (
    <span style={{ display: "inline-block", marginTop: 12, marginRight: 10, padding: "6px 16px", borderRadius: 8, fontFamily: INTER, fontWeight: 700, fontSize: 28, background: dark ? INK : ORANGE, color: "white", transform: `scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.5) }}>
      {text}
    </span>
  );
};
// Two bars: 1 u vs N — "necha marta katta".
const Bars: React.FC<{ t: number; n: number; t2: number; max: number }> = ({ t, n, t2, max }) => {
  const f = useCurrentFrame();
  const k1 = useK(t, { damping: 13, stiffness: 150 });
  const k2 = interpolate(f, [at(t2), at(t2) + 26], [0, 1], { ...clamp, easing: EASE });
  if (f < at(t)) return null;
  const HB = 170;
  const bar = (h: number, lab: string, col: string, top: string) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: HB + 70, width: 88 }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, color: col, marginBottom: 6 }}>{top}</div>
      <div style={{ width: 60, height: Math.max(4, h), background: col, borderRadius: 4 }} />
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 22, color: GREY, marginTop: 8 }}>{lab}</div>
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-end", opacity: Math.min(1, k1 * 1.4) }}>
      {bar((HB / max) * k1, "1 u", "#bdb6a8", "1")}
      {bar((HB * n * k2) / max, N("marta"), k2 > 0 ? ORANGE : "#e6e0d3", k2 > 0 ? `×${Math.round(n * k2)}` : "")}
    </div>
  );
};

const SECS: Sec[] = [
  {
    a: 0, b: 3.55, label: "KIMYO · MASSA",
    body: <Hook />,
  },
  {
    a: 3.62, b: 19.85, num: "01", label: "MOLEKULYAR MASSA",
    body: (
      <>
        <Title t={3.9}>{N("molekulyar massa")}</Title>
        <Fx t={5.9} text="m₀(H₂O) = 18 u" />
        <Fx t={11.7} text="= 29,88 · 10⁻²⁷ kg" size={36} color="#3a3a3a" />
        <Chip t={9.96} text={N("1 ta molekula uchun")} />
      </>
    ),
  },
  {
    a: 19.94, b: 34.42, num: "02", label: "ATOM MASSA",
    body: (
      <>
        <Title t={20.1}>{N("atom massa")}</Title>
        <Fx t={22.3} text="mₐ(O) = 16 u" />
        <Fx t={28.1} text="1 u = 1,66 · 10⁻²⁷ kg" size={34} color="#3a3a3a" />
        <Chip t={25.6} text={N("1 ta atom uchun")} />
        <Chip t={33.0} text="× 16" dark />
      </>
    ),
  },
  {
    a: 34.52, b: 55.3, num: "03", label: "NISBIY MOLEKULYAR MASSA",
    body: (
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <Title t={34.8}>{N("nisbiy")}<br />{N("molekulyar massa")}</Title>
          <Fx t={42.5} text="Mr(H₂O) = 18" />
          <Chip t={53.0} text={N("birligi yo'q")} dark />
        </div>
        <Bars t={39.9} n={18} t2={48.35} max={18} />
      </div>
    ),
  },
  {
    a: 55.44, b: 65.95, num: "04", label: "NISBIY ATOM MASSA",
    body: (
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <Title t={55.6}>{N("nisbiy")}<br />{N("atom massa")}</Title>
          <Fx t={59.8} text="Ar(Na) = 23" />
        </div>
        <Bars t={57.7} n={23} t2={63.9} max={23} />
      </div>
    ),
  },
  {
    a: 66.0, b: 80.95, num: "05", label: "MOLYAR MASSA",
    body: (
      <>
        <Title t={67.75}>{N("molyar massa")} · M</Title>
        <Fx t={69.9} text={N("1 mol = 6,02 · 10²³ dona")} size={38} />
        <GMol />
      </>
    ),
  },
  {
    a: 81.02, b: 93.45, label: "XULOSA · BIRLIKLAR",
    body: <Summary />,
  },
  {
    a: 93.52, b: 99, label: "KIMYO · MASSA",
    body: <Ending />,
  },
];

function GMol() {
  const f = useCurrentFrame();
  return (
    <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 54, color: INK, marginTop: 8, minHeight: 66 }}>
      {f >= at(79.3) ? (
        <Rise t={79.3}>
          <Under t={79.6}>g / mol</Under>
        </Rise>
      ) : null}
    </div>
  );
}

function Hook() {
  const f = useCurrentFrame();
  const k = spring({ frame: f - 2, fps: FPS, config: { damping: 13, stiffness: 90 } });
  const syms = [
    { s: "m₀", x: 600, y: 10, r: -8, t: 0.5 },
    { s: "mₐ", x: 700, y: 120, r: 6, t: 0.8 },
    { s: "Mr", x: 560, y: 190, r: -4, t: 1.1 },
    { s: "Ar", x: 760, y: 10, r: 10, t: 1.4 },
    { s: "M", x: 720, y: 220, r: -10, t: 1.7 },
  ];
  return (
    <div style={{ position: "relative", height: 280 }}>
      <div
        style={{
          position: "absolute", left: 0, top: 40, fontFamily: INTER, fontWeight: 900, fontSize: 150, letterSpacing: -6, color: INK,
          transformOrigin: "0% 100%", transform: `rotate(${(1 - k) * -90}deg) scale(${1.4 - 0.4 * k})`, filter: `blur(${Math.max(0, 1 - k) * 8}px)`,
        }}
      >
        MASSA
      </div>
      {syms.map((o, i) => {
        const kk = spring({ frame: f - Math.round(o.t * FPS), fps: FPS, config: { damping: 9, stiffness: 200 } });
        if (f < o.t * FPS) return null;
        return (
          <div key={i} style={{ position: "absolute", left: o.x - 40, top: o.y, fontFamily: INTER, fontWeight: 800, fontSize: 52, color: i === 4 ? ORANGE : "#5a554c", transform: `rotate(${o.r}deg) scale(${kk})` }}>
            {o.s}
          </div>
        );
      })}
      {f >= 1.95 * FPS ? (
        <div style={{ position: "absolute", left: 6, top: 210, fontFamily: INTER, fontWeight: 700, fontSize: 38, color: INK }}>
          <Under t={2.0}>{N("farqi nimada?")}</Under>
        </div>
      ) : null}
    </div>
  );
}

function Summary() {
  const row = (t: number, l: string, r: string, strike?: boolean) => (
    <Rise t={t} dy={34} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${LINE}`, padding: "12px 0" }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color: INK }}>{l}</div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 36, color: strike ? GREY : INK }}>{r}</div>
    </Rise>
  );
  return (
    <div style={{ marginTop: 4 }}>
      {row(81.95, "m₀ · mₐ", "g · kg · mg")}
      {row(86.14, "Mr · Ar", N("birligi yo'q"), true)}
      <Rise t={91.2} dy={34} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0" }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color: INK }}>M</div>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: INK }}>
          <Under t={92.3}>g / mol</Under>
        </div>
      </Rise>
    </div>
  );
}

function Ending() {
  const f = useCurrentFrame();
  const done = spring({ frame: f - at(95.2), fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 26 }}>
      <Title t={93.6}>{N("Video foydali bo'ldimi?")}</Title>
      <Rise t={94.3} style={{ marginTop: 26 }}>
        <div
          style={{
            fontFamily: INTER, fontWeight: 800, fontSize: 44, padding: "18px 54px", borderRadius: 14, background: done > 0.5 ? "#e8e2d5" : INK,
            color: done > 0.5 ? INK : "white", transform: `scale(${1 + Math.sin(Math.min(done, 1) * Math.PI) * 0.1})`,
          }}
        >
          {done > 0.5 ? N("✓ Obuna bo'ldingiz") : N("Obuna bo'ling")}
        </div>
      </Rise>
    </div>
  );
}

// ── live caption line (inside the panel, like the reference) ──────────────────
const RAW: [number, number, string][] = [
  [0.0, 2.72, "Massalar farqini bilmaganlar bor-ku, doim gangib yurgan bo'ladi."],
  [2.86, 3.55, "Tushuntirib beray."],
  [3.62, 5.1, "Birinchisi — molekulyar massa."],
  [5.16, 7.75, "Suvning molekulyar massasi 18 emas,"],
  [7.82, 9.94, "u 18 unitga teng bo'ladi."],
  [9.96, 11.45, "Chunki u bitta molekulaga tegishli."],
  [11.5, 18.42, "Demak, 29,88 · 10⁻²⁷ kilogrammga teng."],
  [18.48, 19.85, "U bitta molekulaga tegishli."],
  [19.94, 21.2, "Ikkinchisi — atom massa."],
  [21.32, 24.46, "Misol uchun, kislorod uchun 16 unit."],
  [24.48, 27.5, "Nega? Chunki u bittagina kislorod atomiga tegishli."],
  [27.56, 31.0, "Ya'ni o'sha bir unit — 1,66 · 10⁻²⁷ kilogrammni"],
  [31.0, 34.42, "16 ga ko'paytirganimiz."],
  [34.52, 36.3, "Va nihoyat — nisbiy molekulyar massa."],
  [36.38, 38.4, "Bu — necha marta katta ekanligi."],
  [38.44, 41.8, "Ya'ni bitta molekulaning massasi bir unitdan necha marta katta."],
  [41.86, 44.0, "Misol uchun, suv uchun 18 ga teng."],
  [44.04, 47.5, "Bu degani, uning bitta molekulasining haqiqiy massasi"],
  [47.5, 49.75, "bir unitdan 18 marta katta degani."],
  [49.8, 50.62, "Necha marta katta?"],
  [50.66, 51.7, "18 marta katta."],
  [51.72, 52.58, "Necha marta katta?"],
  [52.62, 53.72, "16 marta katta."],
  [53.76, 55.3, "Demak, bu — nisbiy molekulyar massa."],
  [55.44, 56.48, "Nisbiy atom massa —"],
  [56.52, 57.52, "bu ham xuddi shunday:"],
  [57.56, 59.12, "bir unitdan necha marta katta ekanligi."],
  [59.16, 62.5, "Masalan, natriyning nisbiy atom massasi 23."],
  [62.76, 65.9, "Bu degani — bir unitdan 23 marta katta."],
  [66.0, 68.6, "Eng oxirgisi — bu nima? Molyar massa."],
  [68.78, 71.7, "Molyar massa bir mol uchun ishlatiladi."],
  [71.74, 74.38, "Bir mol — bu necha million, trillion molekula,"],
  [74.4, 78.6, "ya'ni 6,02 · 10²³ dona molekulaning massasi."],
  [78.74, 80.95, "Demak, uning birligi — gramm taqsim mol."],
  [81.02, 83.3, "Esda tuting: molekulyar va atom massaning"],
  [83.3, 86.1, "birligi bor — gramm, kilogramm, milligramm."],
  [86.14, 88.9, "Nisbiy molekulyar va nisbiy atom massaning birligi yo'q,"],
  [88.9, 90.66, "chunki ular nisbiy kattalik."],
  [90.7, 93.45, "Molyar massaning birligi esa — gramm taqsim mol."],
  [93.52, 96.0, "Video foydali bo'lgan bo'lsa, obuna bo'lishni unutmang."],
];
const LiveLine = () => {
  const f = useCurrentFrame();
  const p = RAW.find(([a, b]) => f >= at(a) && f < at(b));
  if (!p) return <div style={{ height: 84 }} />;
  const A = at(p[0]);
  const words = N(p[2]).split(" ");
  return (
    <div style={{ height: 84, display: "flex", flexWrap: "wrap", alignContent: "flex-start", gap: "0 9px", overflow: "hidden" }}>
      {words.map((w, i) => {
        const k = interpolate(f - A, [i * 2, 7 + i * 2], [0, 1], { ...clamp, easing: EASE });
        return (
          <span key={i} style={{ fontFamily: INTER, fontWeight: 600, fontSize: 31, lineHeight: "40px", color: "#4a463f", opacity: k, transform: `translateY(${(1 - k) * 12}px)`, display: "inline-block" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ── the panel ─────────────────────────────────────────────────────────────────
const Panel = () => {
  const f = useCurrentFrame();
  const enter = spring({ frame: f, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const i = SECS.findIndex((s) => f >= at(s.a) && f < at(s.b));
  const cur = i >= 0 ? SECS[i] : SECS.slice().reverse().find((s) => f >= at(s.a)) ?? SECS[0];
  const ci = SECS.indexOf(cur);
  const A = at(cur.a);
  const swap = interpolate(f, [A, A + 10], [0, 1], { ...clamp, easing: EASE });
  const step = cur.num ? parseInt(cur.num, 10) : ci === 0 ? 0 : 5;
  return (
    <div
      style={{
        position: "absolute", left: SIDE, right: SIDE, top: TOP, height: H, background: CREAM, borderRadius: 10, padding: "22px 34px 26px",
        boxShadow: "0 22px 60px rgba(0,0,0,0.32)", transform: `translateY(${(1 - enter) * 520}px)`, overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: INTER, fontWeight: 700, fontSize: 19, letterSpacing: 2, color: INK }}>
        <div style={{ opacity: swap }}>{N(cur.label)}</div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} style={{ width: 30, height: 6, borderRadius: 3, background: s < step ? INK : s === step ? ORANGE : LINE }} />
          ))}
        </div>
      </div>
      <div style={{ height: 1, background: LINE, margin: "14px 0 14px" }} />
      <LiveLine />
      <div style={{ display: "flex", gap: 18, opacity: swap, transform: `translateY(${(1 - swap) * 20}px)` }}>
        {cur.num ? <Big t={cur.a} txt={cur.num} /> : null}
        <div style={{ flex: 1, minWidth: 0 }}>{cur.body}</div>
      </div>
    </div>
  );
};

export const Massa31: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <PushClip a={c.a} len={c.len} odd={i % 2 === 1} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 58%, rgba(0,0,0,0.30) 100%)" }} />
      <Panel />
    </AbsoluteFill>
  );
};

const PushClip: React.FC<{ a: number; len: number; odd: boolean }> = ({ a, len, odd }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], odd ? [1.04, 1.015] : [1.0, 1.03], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};
