import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";

// v39 — "3 ta YouTube kanal" (kadrlar/15.mp4). The teacher recommends three chemistry channels; each one gets a
// motion "channel card" (banner, avatar, name, live subscriber counter, feature ticks) as he names it, a subscribe
// widget before the third, and a comment-bot ending: viewer comments «3» → bot replies with the three links.
const MONT = "Montserrat39";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF" });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-cyrillic.woff2"), weight: "100 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });

const F = (p: string) => staticFile(`v39/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const RED = "#ff3b47";
const GOOD = "#5fe3a1";
const ICE = "#9ad8ff";
const DIM = "rgba(255,255,255,0.62)";
const GLASS = "rgba(14,18,28,0.8)";
const TOP = 1140; // chin ≤ ~1055
const CAP_TOP = 1250;
const SHADOW = "0 3px 8px rgba(4,10,24,0.85), 0 10px 30px rgba(4,10,24,0.6)";

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 53.55;
const SIL: [number, number][] = [
  [6.11, 6.721], [7.128, 7.672], [8.79, 9.246], [11.018, 11.499], [22.115, 22.58], [37.095, 37.802], [47.813, 48.343], [49.353, 49.758],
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
export const KANAL39_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return KANAL39_DURATION;
};
const PUNCH = [6.36, 19.5, 33.98, 37.28, 47.9];

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(f, [B - 9, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Pop: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties; dx?: number }> = ({ t, children, style, dx = 0 }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 12, stiffness: 200 } });
  if (f < at(t)) return null;
  return <div style={{ ...style, opacity: Math.min(1, k * 1.5), transform: `translate(${(1 - k) * dx}px, ${(1 - k) * 18}px) scale(${0.85 + 0.15 * k})` }}>{children}</div>;
};
const Check: React.FC<{ col?: string }> = ({ col = GOOD }) => (
  <svg width={30} height={30} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={col} />
    <path d="m7 12.5 3.2 3.2L17 9" fill="none" stroke="#0b1a12" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const PlayIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s * 1.4} height={s} viewBox="0 0 28 20">
    <rect x="0" y="0" width="28" height="20" rx="5.5" fill={RED} />
    <path d="M11 5.5v9l8-4.5z" fill="white" />
  </svg>
);

// ── channel card ──────────────────────────────────────────────────────────────
type Ch = { id: string; n: number; name: string; handle: string; subs: number; subsTxt: (v: number) => string; videos: string; a: number; b: number; nameT: number; feats: [number, string][] };
const CHANNELS: Ch[] = [
  {
    id: "easy", n: 1, name: "Химия – Просто", handle: "@ChemistryEasy", subs: 1.05, subsTxt: (v) => `${v.toFixed(2).replace(".", ",")} mln`, videos: "315", a: 8.1, b: 19.42, nameT: 9.74,
    feats: [[13.16, "Kimyoviy tajribalar"], [15.48, "Oddiy tilda tushuntiradi"], [18.08, "Qiyin reaksiyalar"]],
  },
  {
    id: "step", n: 2, name: "Степенин и Дацук", handle: "@stepenin", subs: 151, subsTxt: (v) => `${Math.round(v)} ming`, videos: "677", a: 20.7, b: 33.94, nameT: 20.78,
    feats: [[24.2, "MGU kimyo fakulteti bitiruvchisi"], [29.1, "Testlar va masalalar"], [33.04, "Sodda yechish usullari"]],
  },
  {
    id: "ums", n: 3, name: "Татьяна Граева | Умскул", handle: "@umschegechem", subs: 49.3, subsTxt: (v) => `${v.toFixed(1).replace(".", ",")} ming`, videos: "1,6 ming", a: 39.1, b: 47.8, nameT: 39.14,
    feats: [[41.78, "Organik kimyo"], [45.02, "Qiyin masalalar"], [46.38, "Oddiy tilda yechimlar"]],
  },
];
const ChannelCard: React.FC<{ c: Ch }> = ({ c }) => {
  const { f, A, show, inP, out } = useWin(c.a, c.b);
  if (!show) return null;
  const t = f - A;
  const cnt = interpolate(f, [at(c.nameT) + 6, at(c.nameT) + 36], [0, c.subs], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ava = spring({ frame: t - 6, fps: FPS, config: { damping: 10, stiffness: 180 } });
  const ring = ((t % 45) / 45);
  const kb = interpolate(t, [0, 400], [1.12, 1.0], clamp);
  const sub = t > 70 ? spring({ frame: t - 70, fps: FPS, config: { damping: 12, stiffness: 200 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", justifyContent: "center", perspective: 1400 }}>
      <div
        style={{
          width: 900, background: GLASS, backdropFilter: "blur(20px)", borderRadius: 40, border: "1.5px solid rgba(255,255,255,0.14)", overflow: "hidden",
          boxShadow: "0 30px 70px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)", fontFamily: MONT, color: "white", transformOrigin: "50% 100%",
          opacity: Math.min(1, inP * 1.5) * (1 - out),
          transform: `translateX(${out * -700}px) rotateX(${(1 - inP) * 55}deg) rotateY(${out * 25}deg) translateY(${(1 - inP) * 120}px) scale(${0.86 + 0.14 * inP})`,
          filter: out > 0 ? `blur(${out * 10}px)` : undefined,
        }}
      >
        {/* banner */}
        <div style={{ position: "relative", height: 248, overflow: "hidden" }}>
          <Img src={F(`${c.id}_banner.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb})` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(14,18,28,0) 45%, rgba(14,18,28,0.95) 100%)" }} />
          <div style={{ position: "absolute", top: 18, left: 20, display: "flex", alignItems: "center", gap: 10, background: "rgba(0,0,0,0.55)", borderRadius: 14, padding: "8px 14px" }}>
            <PlayIcon s={24} />
            <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: 1 }}>YOUTUBE</span>
          </div>
          <div style={{ position: "absolute", top: 12, right: 20, fontSize: 64, fontWeight: 900, color: "white", textShadow: SHADOW, letterSpacing: -2 }}>
            {c.n}<span style={{ fontSize: 30, color: DIM }}>/3</span>
          </div>
        </div>
        {/* identity row */}
        <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "0 30px", marginTop: -66 }}>
          <div style={{ position: "relative", width: 150, height: 150, flexShrink: 0, transform: `scale(${ava})` }}>
            <div style={{ position: "absolute", inset: -8 - ring * 18, borderRadius: "50%", border: `3px solid rgba(255,59,71,${0.8 * (1 - ring)})` }} />
            <Img src={F(`${c.id}_ava.png`)} style={{ width: 150, height: 150, borderRadius: 75, border: "5px solid #0e121c" }} />
          </div>
          <div style={{ paddingTop: 60, minWidth: 0 }}>
            <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.05, whiteSpace: "nowrap", clipPath: `inset(0 ${(1 - interpolate(t, [8, 22], [0, 1], { ...clamp, easing: EASE })) * 100}% 0 0)` }}>{c.name}</div>
            <div style={{ fontSize: 26, fontWeight: 600, color: DIM, marginTop: 6, whiteSpace: "nowrap" }}>
              {c.handle} · <span style={{ color: "white", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{c.subsTxt(cnt)}</span> {N("obunachi")}
            </div>
          </div>
        </div>
        {/* features + subscribe */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "20px 30px 28px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, minHeight: 138 }}>
            {c.feats.map(([ft, txt]) => (
              <Pop key={txt} t={ft} dx={-40} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <Check />
                <span style={{ fontSize: 29, fontWeight: 700 }}>{N(txt)}</span>
              </Pop>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: DIM }}>{c.videos} video</div>
            <div style={{ background: t > 80 ? "#3a3f4b" : RED, borderRadius: 28, padding: "14px 24px", fontSize: 26, fontWeight: 800, transform: `scale(${1 - Math.sin(Math.min(1, sub) * Math.PI) * 0.12})`, whiteSpace: "nowrap" }}>
              {t > 80 ? N("Obuna bo'lingan ✓") : N("Obuna bo'lish")}
            </div>
          </div>
        </div>
        {/* progress strip */}
        <div style={{ height: 6, background: "rgba(255,255,255,0.08)" }}>
          <div style={{ height: "100%", width: `${interpolate(f, [A, at(c.b)], [0, 100], clamp)}%`, background: RED }} />
        </div>
      </div>
    </div>
  );
};

// ── intro: before paying for courses → 3 free channels ────────────────────────
const Intro = () => {
  const { f, show, out } = useWin(1.58, 6.24);
  if (!show) return null;
  const strike = interpolate(f, [at(2.38), at(2.38) + 10], [0, 1], { ...clamp, easing: EASE });
  const three = at(4.32);
  return (
    <div style={{ position: "absolute", top: TOP + 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, color: "white", opacity: 1 - out }}>
      <Pop t={1.58} style={{ position: "relative", background: "rgba(14,18,28,0.75)", borderRadius: 20, padding: "12px 26px", fontSize: 34, fontWeight: 800, color: DIM }}>
        {N("Qimmat kurslarga pul to'lashdan oldin")}
        <div style={{ position: "absolute", left: 18, top: "52%", height: 5, width: `calc(${strike * 100}% - 36px)`, background: RED, borderRadius: 3, transform: "rotate(-2deg)" }} />
      </Pop>
      {f >= three ? (
        <>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 30 }}>
            {CHANNELS.map((c, i) => {
              const k = spring({ frame: f - three - i * 5, fps: FPS, config: { damping: 10, stiffness: 170 } });
              return <Img key={c.id} src={F(`${c.id}_ava.png`)} style={{ width: 150, height: 150, borderRadius: 75, border: "5px solid white", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", transform: `translateY(${(1 - k) * 80}px) scale(${k}) rotate(${(1 - k) * (i - 1) * 30}deg)`, marginLeft: i ? -30 : 0 }} />;
            })}
          </div>
          <Pop t={4.46} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 24 }}>
            <PlayIcon s={44} />
            <span style={{ fontSize: 64, fontWeight: 900, letterSpacing: -1, textShadow: SHADOW }}>{N("3 TA BEPUL KANAL")}</span>
          </Pop>
        </>
      ) : null}
    </div>
  );
};

// ── subscribe widget (Referns style) before the third channel ─────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg39" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg39)" strokeWidth={1.8} strokeLinejoin="round" />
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
  const { f, A, show, inP, out } = useWin(34.0, 37.3);
  if (!show) return null;
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [18, 34, 50];
  const cx = interpolate(t, [3, TAP[0], TAP[0] + 4, TAP[1], TAP[1] + 4, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [3, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 8 ? 1 - Math.sin((d / 8) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP + 20, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6) * (1 - out), transformOrigin: "50% 100%", fontFamily: MONT }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={56} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={60} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "14px 26px", borderRadius: 14, minWidth: 250, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [2, 6, TAP[2] + 12, TAP[2] + 20], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
      <Pop t={34.4} style={{ marginTop: 20, fontSize: 34, fontWeight: 800, color: "white", textShadow: SHADOW }}>{N("Uchinchisidan oldin — bizga obuna bo'ling")}</Pop>
    </div>
  );
};

// ── ending: comment «3» → bot DMs the three links ─────────────────────────────
const Bot = () => {
  const { f, A, show, inP } = useWin(49.28, 99);
  if (!show) return null;
  const t = f - A;
  const typed = t >= 14;
  const sent = t >= 22;
  const dm = t >= 34 ? spring({ frame: t - 34, fps: FPS, config: { damping: 14, stiffness: 160 } }) : 0;
  const tap = t >= 20 && t < 26 ? 0.9 : 1;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, color: "white", opacity: Math.min(1, inP * 1.5) }}>
      {/* comment box */}
      <div style={{ width: 880, display: "flex", alignItems: "center", gap: 18, background: GLASS, backdropFilter: "blur(18px)", borderRadius: 34, padding: "16px 18px", border: "1.5px solid rgba(255,255,255,0.14)", transform: `translateY(${(1 - inP) * 80}px)` }}>
        <Img src={F("avatar.png")} style={{ width: 64, height: 64, borderRadius: 32 }} />
        <div style={{ flex: 1, fontSize: 32, fontWeight: 600, color: typed ? "white" : DIM }}>
          {typed ? (
            <span style={{ fontSize: 44, fontWeight: 900 }}>3</span>
          ) : (
            <>
              {N("Izoh qoldiring…")}
              <span style={{ opacity: Math.floor(t / 8) % 2 ? 0 : 1, color: "white" }}>|</span>
            </>
          )}
        </div>
        <div style={{ background: typed ? "#2f7cf6" : "rgba(255,255,255,0.15)", borderRadius: 22, padding: "12px 22px", fontSize: 26, fontWeight: 800, transform: `scale(${tap})` }}>
          {sent ? N("Yuborildi ✓") : N("Yuborish")}
        </div>
      </div>
      {/* bot reply */}
      {dm > 0 ? (
        <div style={{ width: 880, marginTop: 18, background: "white", color: "#0e121c", borderRadius: 34, padding: "20px 24px 14px", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", transformOrigin: "10% 0%", transform: `scale(${0.8 + 0.2 * dm}) translateY(${(1 - dm) * 30}px)`, opacity: Math.min(1, dm * 1.4) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, fontWeight: 800, color: "#5b6478" }}>
            <div style={{ width: 14, height: 14, borderRadius: 7, background: GOOD }} />
            {N("Chatbot · hozir")}
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, margin: "8px 0 10px" }}>{N("Mana, uchala kanal:")}</div>
          {CHANNELS.map((c, i) => {
            const k = spring({ frame: t - 42 - i * 6, fps: FPS, config: { damping: 13, stiffness: 200 } });
            return (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 0", borderTop: "1px solid #e6e8ee", opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 40}px)` }}>
                <Img src={F(`${c.id}_ava.png`)} style={{ width: 58, height: 58, borderRadius: 29 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 26, fontWeight: 800, whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: "#2f7cf6", whiteSpace: "nowrap" }}>youtube.com/{c.handle}</div>
                </div>
                <PlayIcon s={30} />
              </div>
            );
          })}
        </div>
      ) : null}
      <Pop t={49.3} style={{ marginTop: 18, fontSize: 36, fontWeight: 900, textShadow: SHADOW, display: dm > 0 ? "none" : "block" }}>
        {N("Izohga «3» yozing — linklar keladi")}
      </Pop>
    </div>
  );
};

// ── captions (house premium style) ────────────────────────────────────────────
type Cap = [number, number, string, string[]?];
const CAPS: Cap[] = [
  [0.0, 1.56, "Kimyodan tayyorlanishni boshlagan bo'lsangiz,", ["Kimyodan"]],
  [6.3, 8.1, "Birinchisi — bu,", ["Birinchisi"]],
  [19.5, 20.7, "Ikkinchisi —", ["Ikkinchisi"]],
  [37.28, 39.1, "Demak, uchinchisi — bu", ["uchinchisi"]],
  [47.9, 49.28, "Uchala kanal linkini olmoqchi bo'lsangiz,", ["linkini"]],
];
const Captions = () => {
  const f = useCurrentFrame();
  const c = CAPS.find(([a, b]) => f >= at(a) && f < at(b));
  if (!c) return null;
  const A = at(c[0]), B = at(c[1]);
  const words = N(c[2]).split(" ");
  const hi = (c[3] ?? []).map((h) => N(h));
  const out = interpolate(f, [B - 4, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 30, left: 40, right: 40, opacity: out }}>
      <div style={{ position: "absolute", inset: "-10px 30px", borderRadius: 120, background: "radial-gradient(ellipse at center, rgba(6,14,30,0.62) 0%, rgba(6,14,30,0.38) 45%, rgba(6,14,30,0) 72%)", filter: "blur(18px)" }} />
      <div style={{ position: "relative", padding: "30px 40px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 16px" }}>
        {words.map((w, i) => {
          const k = interpolate(f - A, [i * 2, 8 + i * 2], [0, 1], { ...clamp, easing: EASE });
          const isHi = hi.some((h) => w.replace(/[.,!?:;—]/g, "") === h.replace(/[.,!?:;—]/g, ""));
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: MONT, fontWeight: 800, fontSize: 50, lineHeight: 1.3, letterSpacing: 0.2, color: isHi ? ICE : "#eef5ff", opacity: k, transform: `translateY(${(1 - k) * 22}px)`, filter: `blur(${(1 - k) * 6}px)`, textShadow: "0 3px 6px rgba(4,10,24,0.85), 0 8px 24px rgba(4,10,24,0.55)" }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let z = 1 + 0.035 * (f / KANAL39_DURATION);
  for (const t of PUNCH) {
    const P = at(t);
    if (f >= P) z += interpolate(f - P, [0, 7], [0.08, 0], { ...clamp, easing: EASE });
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px", filter: "contrast(1.05) saturate(1.04)" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const Scrim = () => {
  const f = useCurrentFrame();
  const wins: [number, number][] = [[1.58, 6.24], [8.1, 19.42], [20.7, 33.94], [34.0, 37.3], [39.1, 47.8], [49.28, 99]];
  let o = 0;
  for (const [a, b] of wins) o = Math.max(o, interpolate(f, [at(a) - 4, at(a) + 6, at(b) - 6, at(b)], [0, 1, 1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, background: "linear-gradient(to bottom, rgba(4,8,16,0) 54%, rgba(4,8,16,0.5) 68%, rgba(4,8,16,0.75) 100%)" }} />;
};

export const SFX39_WHOOSH = [1.58, 8.1, 20.7, 34.0, 39.1, 49.28];
export const SFX39_POP = [4.32, 13.16, 15.48, 18.08, 24.2, 29.1, 33.04, 41.78, 45.02, 46.38];

export const Kanal39: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.3) 100%)" }} />
    <Scrim />
    <Intro />
    {CHANNELS.map((c) => (
      <ChannelCard key={c.id} c={c} />
    ))}
    <Subscribe />
    <Bot />
    <Captions />
  </AbsoluteFill>
);
