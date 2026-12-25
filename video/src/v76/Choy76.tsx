import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v76 — kadrlar/69 "Limonli choy: ko'kmi, qorami?" in the style of the user's Pinterest reference (pin.it/i1bJm6hco):
 * big title behind the speaker's head, full-bleed photos, photo stickers by the shoulders, white + glowing green keywords.
 * The kinetic captions replace StyleCaptions here because the reference asks for them. Footage colour untouched.
 */
const FPS = 30;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const CHOY76_DURATION = 2701;
const G = "#4dfa90";
const img = (n: string) => staticFile(`v76/img/${n}`);
const DARK = "0 2px 3px rgba(0,0,0,.95), 0 0 12px rgba(0,0,0,.85), 0 0 30px rgba(0,0,0,.75), 0 0 60px rgba(0,0,0,.55)";
const GLOW = `${DARK}, 0 0 26px rgba(77,250,144,.5)`;
const base: React.CSSProperties = { fontFamily: INTER, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.04, whiteSpace: "nowrap" };

// ── speaker ──────────────────────────────────────────────────────────────────
// hard punch-ins on sentence starts, a slow push inside every shot
const SHOTS: [number, number][] = [[0, 1], [3.66, 1], [5.4, 1.1], [8.46, 1], [10.88, 1.1], [14.2, 1], [17.7, 1.02], [20.6, 1.1], [23.14, 1], [27.4, 1.1], [31.7, 1.04], [34.4, 1.12], [38.2, 1], [41.38, 1.1], [45.85, 1], [47.8, 1.1], [50.2, 1], [53.5, 1.02], [56.7, 1], [59, 1.1], [61.2, 1], [64.6, 1.1], [68.55, 1], [71.34, 1.1], [73.3, 1], [81.1, 1.08], [85.1, 1], [87.94, 1.08]];
const Speaker: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let i = 0;
  SHOTS.forEach(([t], j) => { if (f >= s(t)) i = j; });
  const a = s(SHOTS[i][0]), b = i + 1 < SHOTS.length ? s(SHOTS[i + 1][0]) : CHOY76_DURATION;
  const k = SHOTS[i][1] + 0.035 * ((f - a) / (b - a));
  return <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 1040px" }}>{children}</AbsoluteFill>;
};

/** big title between the wall and the speaker: text, then the speaker's own pixels on top */
const Behind: React.FC<{ from: number; len: number; m: string; lines: string[]; size: number; top: number; at?: number }> = ({ from, len, m, lines, size, top, at = 4 }) => {
  const f = useCurrentFrame() - from;
  if (f < 0 || f >= len) return null;
  let n = 0;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}>
        {lines.map((l, li) => (
          <div key={li} style={{ ...base, fontWeight: 900, fontSize: size, lineHeight: 0.93, color: "white", textShadow: "0 6px 30px rgba(0,0,0,.55), 0 0 40px rgba(255,255,255,.35)" }}>
            {[...N(l)].map((c0, i) => {
              const c = c0 === " " ? "\u00a0" : c0;
              const d = at + n++ * 1.6;
              const p = interpolate(f, [d, d + 9], [0, 1], { ...clamp, easing: OUT });
              return <span key={i} style={{ display: "inline-block", opacity: p > 0.02 ? 1 : 0, clipPath: `inset(${(1 - p) * 100}% -20% -20% -20%)`, transform: `translateY(${(1 - p) * 70}px)` }}>{c}</span>;
            })}
          </div>
        ))}
      </div>
      <Img src={staticFile(`v76/fg/${m}_${String(f + 1).padStart(3, "0")}.webp`)} style={{ position: "absolute", width: 1080, height: 1920 }} />
    </>
  );
};

// ── full-bleed photos ────────────────────────────────────────────────────────
type Ph = { a: number; b: number; n: string; dir?: 1 | -1 };
const PHOTOS: Ph[] = [
  { a: 12.2, b: 14.2, n: "sunrise" },
  { a: 15.6, b: 17.7, n: "blacklemon", dir: -1 },
  { a: 25.5, b: 27.4, n: "green" },
  { a: 29.95, b: 31.7, n: "laptop", dir: -1 },
  { a: 36.55, b: 38.2, n: "gym" },
  { a: 38.95, b: 41.38, n: "blackglass", dir: -1 },
  { a: 48.6, b: 50.2, n: "sto2" },
  { a: 57.3, b: 59.0, n: "lemons", dir: -1 },
  { a: 63.05, b: 64.6, n: "moon1" },
  { a: 69.2, b: 69.86, n: "cham1", dir: -1 },
  { a: 69.86, b: 71.34, n: "mint" },
  { a: 78.25, b: 81.1, n: "ins3", dir: -1 },
  { a: 83.3, b: 83.95, n: "cham3" },
  { a: 83.95, b: 85.1, n: "herbal", dir: -1 },
];
const Photo: React.FC<Ph> = ({ a, b, n, dir = 1 }) => {
  const f = useCurrentFrame(), d = s(b) - s(a);
  const p = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: OUT });
  const k = 1.06 + 0.2 * (1 - p) + (dir > 0 ? 0.07 * (f / d) : 0.07 * (1 - f / d));
  const one = (dx: number, style: React.CSSProperties = {}) => (
    <Img src={img(`${n}.jpg`)} style={{ position: "absolute", width: 1080, height: 1920, objectFit: "cover", transform: `translateX(${dx}px) scale(${k})`, ...style }} />
  );
  const g = 1 - interpolate(f, [0, 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden", clipPath: dir > 0 ? `inset(0 ${(1 - interpolate(f, [0, 4], [0.45, 1], clamp)) * 100}% 0 0)` : `inset(0 0 0 ${(1 - interpolate(f, [0, 4], [0.45, 1], clamp)) * 100}%)` }}>
      {one(0, { filter: g > 0.02 ? `blur(${g * 14}px)` : undefined })}
      {g > 0.02 && [180, 620, 1010, 1420].map((y, i) => (
        <div key={y} style={{ position: "absolute", inset: 0, clipPath: `inset(${y}px 0 ${1920 - y - 90 - i * 22}px 0)` }}>{one((i % 2 ? -1 : 1) * 110 * g)}</div>
      ))}
    </AbsoluteFill>
  );
};

/** two teas, one above the other */
const Split: React.FC<{ a: number; b: number; t1: number; t2: number }> = ({ a, b, t1, t2 }) => {
  const f = useCurrentFrame() + s(a);
  const half = (n: string, top: number, at: number, label: string, y: number, dir: number) => {
    const p = interpolate(f, [s(at), s(at) + 9], [0, 1], { ...clamp, easing: OUT });
    const w = interpolate(f, [s(at) + 2, s(at) + 12], [0, 1], { ...clamp, easing: OUT });
    return (
      <div style={{ position: "absolute", left: 0, top, width: 1080, height: 960, overflow: "hidden", transform: `translateX(${(1 - p) * 1080 * dir}px)` }}>
        <Img src={img(`${n}.jpg`)} style={{ position: "absolute", width: 1080, height: 1800, top: y, objectFit: "cover", transform: `scale(${1.04 + 0.06 * ((f - s(a)) / (s(b) - s(a)))})` }} />
        <div style={{ ...base, position: "absolute", left: 60, bottom: top ? 330 : 56, fontSize: 170, fontWeight: 900, color: top ? "white" : G, textShadow: DARK, clipPath: `inset(-20% ${(1 - w) * 100}% -20% -10%)` }}>{N(label)}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill>
      {half("green", 0, t1, "KO'K", -400, -1)}
      {half("blackglass", 960, t2, "QORA", -330, 1)}
      <div style={{ position: "absolute", top: 956, left: 0, height: 8, width: 1080 * interpolate(f, [s(t2), s(t2) + 10], [0, 1], clamp), background: "white" }} />
    </AbsoluteFill>
  );
};

// ── stickers beside the head ─────────────────────────────────────────────────
type St = { a: number; b: number; n: string; x: number; y: number; w: number; r: number; cross?: number };
const STICK: St[] = [
  { a: 6.2, b: 8.4, n: "green", x: 172, y: 850, w: 300, r: -7 },
  { a: 7.68, b: 8.4, n: "blackcup", x: 905, y: 850, w: 280, r: 7 },
  { a: 33.8, b: 35.2, n: "green", x: 176, y: 850, w: 310, r: -7 },
  { a: 50.4, b: 53.45, n: "green", x: 168, y: 640, w: 270, r: -6 },
  { a: 50.75, b: 53.45, n: "blackcup", x: 168, y: 880, w: 250, r: 5 },
  { a: 51.55, b: 53.45, n: "lemoncut", x: 905, y: 800, w: 300, r: 6, cross: 52.35 },
  { a: 46.0, b: 47.75, n: "lemoncut", x: 172, y: 850, w: 290, r: -6 },
  { a: 65.7, b: 68.5, n: "green", x: 170, y: 850, w: 290, r: -7, cross: 67.65 },
  { a: 66.25, b: 68.5, n: "blackcup", x: 905, y: 850, w: 275, r: 7, cross: 67.75 },
  { a: 72.4, b: 73.25, n: "green", x: 170, y: 850, w: 290, r: -7 },
  { a: 72.7, b: 73.25, n: "blackcup", x: 905, y: 850, w: 275, r: 7 },
];
const Sticker: React.FC<St> = ({ a, b, n, x, y, w, r, cross }) => {
  const f = useCurrentFrame();
  const p = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 190 } });
  const o = interpolate(f, [s(b) - s(a) - 4, s(b) - s(a)], [1, 0], clamp);
  const c = cross ? interpolate(f, [s(cross) - s(a), s(cross) - s(a) + 7], [0, 1], { ...clamp, easing: OUT }) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translateX(${(1 - p) * (x < 540 ? -320 : 320)}px) rotate(${r * (1 + (1 - p) * 3) + Math.sin(f / 16) * 1.6}deg) scale(${o})`, filter: "drop-shadow(0 14px 22px rgba(0,0,0,.45))" }}>
      <Img src={img(`cut_${n}.png`)} style={{ width: w, display: "block" }} />
      {c > 0 && <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}><path d="M12 12 L88 88" stroke="white" strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - c} /><path d="M12 12 L88 88" stroke="#ff3b4e" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - c} /></svg>}
    </div>
  );
};

// ── full-screen scenes ───────────────────────────────────────────────────────
const Paper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: OUT });
  return (
    <AbsoluteFill style={{ clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, background: "radial-gradient(circle at 50% 38%, #0f5a37 0%, #07331f 58%, #041d12 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -40, backgroundImage: "radial-gradient(rgba(255,255,255,.12) 1.8px, transparent 2.4px)", backgroundSize: "22px 22px", transform: `translateY(${-f * 0.35}px)` }} />
      {children}
    </AbsoluteFill>
  );
};
const KOF_A = 19.8, KOF_B = 23.14;
const Kofein = () => {
  const f = useCurrentFrame() + s(KOF_A);
  const col = (x: number, n: string, name: string, note: string, h: number, at: number, noteAt: number, c: string, w: number) => {
    const p = interpolate(f, [s(at), s(at) + 20], [0, 1], { ...clamp, easing: OUT });
    const q = spring({ frame: f - s(noteAt), fps: FPS, config: { damping: 14, stiffness: 200 } });
    return (
      <div style={{ position: "absolute", left: x, bottom: 520, width: 330 }}>
        <div style={{ height: h * p, borderRadius: 34, background: c, boxShadow: `0 0 60px ${c}66`, position: "relative" }}>
          <Img src={img(`cut_${n}.png`)} style={{ position: "absolute", left: 165 - w / 2, bottom: `calc(100% - 54px)`, width: w, opacity: Math.min(1, p * 4), filter: "drop-shadow(0 14px 22px rgba(0,0,0,.45))" }} />
          <div style={{ ...base, position: "absolute", bottom: 26, width: "100%", textAlign: "center", fontSize: 58, color: "white", transform: `scale(${q})` }}>{N(note)}</div>
        </div>
        <div style={{ ...base, textAlign: "center", fontSize: 56, color: "white", marginTop: 22, opacity: Math.min(1, p * 3) }}>{N(name)}</div>
      </div>
    );
  };
  const t = interpolate(f, [s(KOF_A) + 3, s(KOF_A) + 14], [0, 1], { ...clamp, easing: OUT });
  return (
    <Paper>
      <div style={{ ...base, position: "absolute", top: 250, width: "100%", textAlign: "center", fontSize: 128, fontWeight: 900, color: "white", clipPath: `inset(-10% ${(1 - t) * 100}% -20% 0)` }}>KOFEIN</div>
      <div style={{ ...base, position: "absolute", top: 384, width: "100%", textAlign: "center", fontSize: 60, fontStyle: "italic", fontWeight: 600, color: G, opacity: t }}>miqdori</div>
      {col(150, "blackcup", "Qora choy", "ko'proq", 560, 19.95, 20.2, "#c8323c", 300)}
      {col(570, "green", "Ko'k choy", "kamroq", 270, 21.0, 22.5, "#1fa862", 320)}
      <div style={{ position: "absolute", left: 110, width: 830, bottom: 598, height: 6, borderRadius: 3, background: "white" }} />
    </Paper>
  );
};
const YUR_A = 76.2, YUR_B = 78.25;
const HEART = "M0 34 C-52 0 -44 -42 -16 -42 C-6 -42 0 -34 0 -26 C0 -34 6 -42 16 -42 C44 -42 52 0 0 34 Z";
const Yurak = () => {
  const f = useCurrentFrame(), len = s(YUR_B) - s(YUR_A);
  const fast = interpolate(f, [18, 38], [0, 1], clamp);
  const beat = 0.045 * f + 0.0011 * f * f, ph = beat % 1, pulse = Math.exp(-ph * 6) * 0.2;
  const pts = Array.from({ length: 220 }, (_, i) => {
    const x = i * 5, per = 340 - 170 * fast, u = ((x + beat * 300) % per) / per;
    const y = u < 0.1 ? Math.sin((u / 0.1) * Math.PI) * -18 : u < 0.2 ? 0 : u < 0.26 ? ((u - 0.2) / 0.06) * -190 : u < 0.34 ? -190 + ((u - 0.26) / 0.08) * 280 : u < 0.4 ? 90 - ((u - 0.34) / 0.06) * 90 : 0;
    return `${i ? "L" : "M"}${x} ${y}`;
  }).join(" ");
  const w = (at: number) => interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: OUT });
  return (
    <Paper>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d={pts} transform="translate(0 860)" fill="none" stroke={G} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - interpolate(f, [2, 22], [0, 1], clamp)} style={{ filter: `drop-shadow(0 0 16px ${G})` }} />
        <path d={HEART} transform={`translate(540 580) scale(${4 * w(2) * (1 + pulse)})`} fill="#ff3b4e" />
      </svg>
      <div style={{ position: "absolute", top: 1130, width: "100%", textAlign: "center", opacity: interpolate(f, [len - 3, len], [1, 0.6], clamp) }}>
        <div style={{ ...base, fontSize: 70, fontStyle: "italic", fontWeight: 600, color: "white", opacity: w(12) }}>{N("yurak urishini")}</div>
        <div style={{ ...base, fontSize: 112, fontWeight: 900, color: G, textShadow: `0 0 30px ${G}66`, clipPath: `inset(-20% ${(1 - w(36)) * 100}% -20% 0)` }}>{N("TEZLASHTIRADI")}</div>
      </div>
    </Paper>
  );
};

// ── kinetic captions: `|` = new line, *word* = big green keyword ─────────────
type Cap = [number, number, string];
const CAPS: Cap[] = [
  [0.3, 2.3, "Choy ichgim keldi"], [2.36, 2.88, "*Limon* choy"], [2.9, 3.64, "damlab beraymi?"],
  [5.45, 6.72, "Limonli *ko'k* choy"], [6.74, 7.44, "ichgan *ma'qulmi?*"], [7.46, 8.42, "yoki *qora* choy bilan?"],
  [8.46, 9.6, "Bu yerda gap"], [9.62, 10.86, "*maqsadga*|qarash kerak"],
  [10.88, 12.18, "Agar sizga"], [12.2, 14.2, "ertalab|*uyg'onish* uchun"], [14.24, 15.56, "*tetiklik* uchun bo'lsa"], [15.62, 17.7, "limonli *qora choy*|ma'qul"],
  [17.72, 18.62, "Sababi qora choy"], [18.64, 19.78, "tarkibida *kofein*"],
  [23.14, 24.06, "Demak, agar"], [24.08, 25.48, "*abetdan keyin*|bo'lsa"], [25.54, 27.4, "limonli *ko'k choy*"], [27.44, 28.92, "ichganingiz *ma'qul*"],
  [28.96, 29.93, "Ish agar"], [29.98, 31.7, "*uzoq* davom etadigan"], [31.74, 33.14, "*xotirjamlik*|talab qilsa"], [33.16, 34.4, "demak, *ko'k* bilan"],
  [34.46, 35.26, "Agar sizga"], [35.28, 36.54, "*tetiklik*"], [36.58, 38.2, "yuqori *energiya*|kerak bo'lsa"], [38.98, 41.36, "*qora* bilan|aralashtiramiz"],
  [41.4, 42.46, "*Salomatlik* uchun"], [42.48, 43.58, "*yurak* sog'lig'i uchun"], [45.88, 47.76, "limon bilan ichish|*foydali*"],
  [47.8, 48.58, "Lekin agar"], [48.64, 50.2, "*oshqozon*|kasalligi bo'lsa"], [50.4, 51.5, "har ikkalasini ham"], [51.55, 53.46, "limon bilan|*aralashtirmang*"],
  [54.4, 55.9, "*yarasi* bor yoki"], [55.95, 57.28, "*muammosi* bo'lganlarda"], [57.34, 59.0, "*limon* oshqozon"], [59.02, 61.18, "muammosini|*qo'zg'ab* qo'yishi mumkin"], [61.22, 62.78, "yomon oqibatga|olib *kelishi mumkin*"],
  [62.82, 64.6, "Agar *kechki mahal*|choy ichsangiz"], [64.98, 66.98, "na *ko'k*, na *qora*"], [67.0, 68.52, "limon bilan|*tavsiya etilmaydi*"],
  [68.6, 69.18, "Uning o'rniga"], [69.24, 69.86, "*moychechak*"], [69.88, 71.32, "yoki *yalpizli* choy"],
  [71.36, 73.28, "Chunki ikkala choyda"], [73.32, 74.9, "*kofein* miqdori"], [74.92, 76.18, "ozmi-ko'pmi,|baribir *bor*"],
  [78.3, 79.3, "va sizni"], [79.32, 81.08, "*uyqusizlikka*|olib kelishi mumkin"],
  [81.12, 82.14, "Yaxshisi *kechqurun*"], [82.16, 83.28, "*tinchlanish* uchun"], [83.34, 83.95, "*moychechak*"], [83.97, 85.08, "yoki *yalpizli* choy"],
  [85.12, 86.66, "Shunga o'xshagan|*qiziqarli* ma'lumotlardan"], [86.68, 87.92, "*xabardor* bo'lishni|istasangiz"], [87.94, 88.86, "menga *obuna* bo'ling"], [88.9, 89.95, "tez-tez *eslatib* turamiz"],
];
const Caption: React.FC<{ c: Cap }> = ({ c: [a, b, text] }) => {
  const f = useCurrentFrame(), d = s(b) - s(a);
  const total = text.replace(/[*|]/g, "").length, win = Math.min(d * 0.55, total * 1.1);
  const o = interpolate(f, [d - 3, d], [1, 0], clamp);
  // keep the widest line inside 900 px
  const wide = Math.max(...text.split("|").map((l) => l.split(/(\*[^*]+\*)/).reduce((n, x) => n + (x.startsWith("*") ? x.length * 58 : x.length * 38), 0)));
  const fit = Math.min(1, 900 / wide);
  let seen = 0, key = false;
  return (
    <div style={{ position: "absolute", top: 1180, left: 40, right: 40, transform: `translateY(-50%) scale(${1 + 0.025 * (f / d)})`, textAlign: "center", opacity: o }}>
      {text.split("|").map((line, li) => (
        <div key={li} style={{ ...base, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 20 }}>
          {line.split(" ").map((w0, i) => {
            if (w0.startsWith("*")) key = true;
            const k = key, w = w0.replace(/\*/g, "");
            if (w0.replace(/[?,.]$/, "").endsWith("*") || (w0.length > 1 && w0.slice(1).includes("*"))) key = false;
            const at = (seen / total) * win;
            seen += w.length + 1;
            const p = interpolate(f, [at, at + 7], [0, 1], { ...clamp, easing: OUT });
            return (
              <span key={i} style={{ fontSize: (k ? 100 : 72) * fit, fontWeight: k ? 900 : 700, fontStyle: k ? "normal" : "italic", color: k ? G : "white", textShadow: k ? GLOW : DARK, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 34}px)`, clipPath: p < 1 ? `inset(-60% ${(1 - p) * 100}% -60% -60%)` : undefined }}>{N(w)}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const At: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => <Sequence from={s(a)} durationInFrames={s(b) - s(a)}>{children}</Sequence>;

export const Choy76: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Speaker>
      <Video src={staticFile("v76/plate.mp4")} muted />
      <Behind from={0} len={88} m="mA" lines={["LIMONLI CHOY"]} size={146} top={226} at={1} />
      <Behind from={540} len={54} m="mC" lines={["KOFEIN"]} size={250} top={240} at={18} />
      <Behind from={1605} len={95} m="mB" lines={["OSHQOZON"]} size={196} top={250} at={3} />
    </Speaker>
    {STICK.map((x, i) => <At key={i} a={x.a} b={x.b}><Sticker {...x} /></At>)}
    {PHOTOS.map((x) => <At key={x.a} a={x.a} b={x.b}><Photo {...x} /></At>)}
    <At a={3.66} b={5.4}><Split a={3.66} b={5.4} t1={3.66} t2={4.28} /></At>
    <At a={43.62} b={45.86}><Split a={43.62} b={45.86} t1={43.62} t2={44.2} /><Farqi /></At>
    <At a={KOF_A} b={KOF_B}><Kofein /></At>
    <At a={YUR_A} b={YUR_B}><Yurak /></At>
    {CAPS.map((c) => <At key={c[0]} a={c[0]} b={c[1]}><Caption c={c} /></At>)}
    <DoskaSub dur={CHOY76_DURATION} top={1385} />
  </AbsoluteFill>
);
const Farqi = () => {
  const f = useCurrentFrame() - s(45.14 - 43.62);
  const p = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 200 } });
  return <div style={{ position: "absolute", top: 960, left: 540, transform: `translate(-50%,-50%) scale(${p})`, ...base, fontSize: 92, fontWeight: 900, color: "#06351f", background: G, borderRadius: 40, padding: "18px 48px" }}>{N("farqi yo'q")}</div>;
};
