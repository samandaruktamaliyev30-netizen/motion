import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Check, Send, UserPlus } from "lucide-react";
import { BEBAS, CAVEAT, MONT } from "../med/ui";
import { PAGES } from "../gl/captions";
import { s } from "../gl/timeline";

// "Yangi yil sovg‘asi" — second, more playful cut of the Bayram reel.
// Emerald + gold festive palette, falling snow, the shot itself turns into a
// wrapped gift card, a printed receipt, a handwritten DM letter, tear-off calendar.
export const DURATION = 1159; // 38.63 s (same cut as v2/v3)
const EM = "#0B3D2E";
const EM2 = "#062619";
const GOLD = "#F2C46D";
const CREAM = "#FFF4E0";
const RED = "#D7263D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.2, 0.9, 0.25, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const L = (sec: number, start: number) => s(sec) - s(start); // local frame of an absolute second

const useSp = (d = 0, damping = 14, stiffness = 180) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - d, fps, config: { damping, stiffness, mass: 0.8 } });
};

/* ---------------- layout: full shot <-> gift card ---------------- */
const CARD: [number, number][] = [
  [3.12, 8.46],
  [11.42, 17.86],
];
const cardK = (f: number) =>
  Math.max(0, ...CARD.map(([a, b]) => Math.min(p(f, s(a), s(a) + 12), 1 - p(f, s(b) - 10, s(b), Easing.inOut(Easing.cubic)))));
const SC = 0.6;
const CY = 620;

const Shot: React.FC = () => {
  const f = useCurrentFrame();
  const k = cardK(f);
  const punch = f >= 1043 ? 1.07 : 1; // hides the jump cut ("va yanvar oyidan" removed)
  const sc = interpolate(k, [0, 1], [punch, SC]);
  const ty = interpolate(k, [0, 1], [0, CY - 960]);
  const glint = CARD.map(([a]) => p(f, s(a) + 6, s(a) + 26, (x) => x)).find((x) => x > 0 && x < 1) ?? -1;
  return (
    <AbsoluteFill style={{ transform: `translateY(${ty}px) scale(${sc})`, transformOrigin: "50% 50%" }}>
      <AbsoluteFill style={{ borderRadius: (70 * k) / sc, overflow: "hidden", border: k > 0.01 ? `${(7 * k) / sc}px solid ${GOLD}` : "none", boxShadow: `0 ${40 * k}px ${120 * k}px rgba(0,0,0,${0.6 * k})` }}>
        <Video name="Speaker" src={staticFile("gl/cut2.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {glint >= 0 && (
          <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${glint * 140 - 30}%, rgba(255,240,200,0.55) ${glint * 140 - 15}%, transparent ${glint * 140}%)` }} />
        )}
      </AbsoluteFill>
      {k > 0.05 && <Bow k={k} />}
    </AbsoluteFill>
  );
};

// Gold ribbon bow on top of the gift card (drawn in the scaled shot's coordinates).
const Bow: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ position: "absolute", left: 540 - 170, top: -95, width: 340, height: 200, transform: `scale(${k * 1.4}) rotate(${(1 - k) * -40}deg)`, transformOrigin: "50% 60%" }}>
    <svg width={340} height={200} viewBox="0 0 340 200">
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE3A3" />
          <stop offset="0.5" stopColor={GOLD} />
          <stop offset="1" stopColor="#B98A2E" />
        </linearGradient>
      </defs>
      <path d="M170 100 C 110 20, 20 30, 40 100 C 55 150, 120 130, 170 100 Z" fill="url(#gold)" stroke="#9C7224" strokeWidth={4} />
      <path d="M170 100 C 230 20, 320 30, 300 100 C 285 150, 220 130, 170 100 Z" fill="url(#gold)" stroke="#9C7224" strokeWidth={4} />
      <path d="M160 105 L 110 195 L 135 190 L 150 200 L 170 110 Z" fill="url(#gold)" stroke="#9C7224" strokeWidth={3} />
      <path d="M180 105 L 230 195 L 205 190 L 190 200 L 170 110 Z" fill="url(#gold)" stroke="#9C7224" strokeWidth={3} />
      <circle cx={170} cy={102} r={26} fill="url(#gold)" stroke="#9C7224" strokeWidth={4} />
    </svg>
  </div>
);

/* ---------------- background + snow ---------------- */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const Snow: React.FC<{ n: number; o: number }> = ({ n, o }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const sp = 1.2 + rnd(i) * 2.6;
        const r = 3 + rnd(i + 7) * 7;
        const y = ((rnd(i + 3) * 2000 + f * sp) % 2040) - 60;
        const x = rnd(i + 11) * 1080 + Math.sin(f / 30 + i) * 22;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: "white", opacity: o * (0.4 + rnd(i + 5) * 0.6), filter: r > 7 ? "blur(1.5px)" : undefined }} />;
      })}
    </AbsoluteFill>
  );
};
const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 70% at 50% 35%, ${EM} 0%, ${EM2} 70%, #021108 100%)` }}>
    {new Array(26).fill(0).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: rnd(i + 40) * 1080, top: rnd(i + 90) * 1920, width: 6, height: 6, borderRadius: 3, background: GOLD, opacity: 0.25 + rnd(i) * 0.4, boxShadow: `0 0 14px ${GOLD}` }} />
    ))}
  </AbsoluteFill>
);

/* ---------------- top ribbon banner ---------------- */
const Banner: React.FC<{ lines: string[]; dur: number; top?: number; size?: number; accent?: string }> = ({ lines, dur, top = 210, size = 112, accent = EM }) => {
  const f = useCurrentFrame();
  const inn = useSp(0, 9, 170);
  const out = p(f, dur - 7, dur, Easing.in(Easing.cubic));
  const swing = Math.sin(f / 6) * 4 * Math.exp(-f / 14);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, transform: `translateY(${(1 - inn) * -260 - out * 40}px) rotate(${swing - 2}deg) scale(${1 - out * 0.1})`, opacity: 1 - out, transformOrigin: "50% 0%" }}>
        <div style={{ position: "relative", padding: "18px 70px 10px", background: `linear-gradient(180deg, ${accent}, ${accent === EM ? EM2 : accent})`, border: `5px solid ${GOLD}`, clipPath: "polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
          {lines.map((l, i) => (
            <div key={i} style={{ fontFamily: BEBAS, fontSize: size, lineHeight: 0.98, color: CREAM, textAlign: "center", letterSpacing: 2, textShadow: `0 4px 0 rgba(0,0,0,0.35)` }}>{l}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- stamp ---------------- */
const Stamp: React.FC<{ text: string[]; color?: string; top?: number; size?: number }> = ({ text, color = RED, top = 1300, size = 300 }) => {
  const f = useCurrentFrame();
  const k = p(f, 0, 6, Easing.in(Easing.quad));
  const sc = interpolate(k, [0, 1], [2.4, 1]);
  const shake = f > 6 && f < 14 ? Math.sin(f * 3) * 6 : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, width: size, height: size, borderRadius: size, border: `10px solid ${color}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateX(${shake}px) scale(${sc}) rotate(-12deg)`, opacity: k, background: "rgba(255,244,224,0.92)", boxShadow: `inset 0 0 0 6px rgba(255,244,224,0.92), inset 0 0 0 10px ${color}, 0 14px 30px rgba(0,0,0,0.4)` }}>
        {text.map((t, i) => (
          <div key={i} style={{ fontFamily: BEBAS, fontSize: size * (i === 0 ? 0.26 : 0.2), color, lineHeight: 0.95, letterSpacing: 2 }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S1 hook ---------------- */
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sw = L(2.37, 0);
  return f < sw ? <Banner lines={["BIZNES", "EGASIMISIZ?"]} dur={sw} /> : <Sequence from={sw}><Banner lines={["OXIRIGACHA", "KO‘RING ↓"]} dur={dur - sw} accent={RED} /></Sequence>;
};

/* ---------------- S2 gift: 2 owners, target free ---------------- */
const Gift: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 3.12;
  const tag = useSp(8, 12, 160);
  const two = useSp(L(5.23, t0), 8, 200);
  const free = p(f, L(7.26, t0), L(7.26, t0) + 6, Easing.in(Easing.quad));
  const out = p(f, dur - 8, dur);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {/* gift tag on a string */}
      <div style={{ position: "absolute", left: 90, top: 1250, transform: `rotate(${-8 + Math.sin(f / 9) * 2}deg) scale(${tag})`, transformOrigin: "0 0" }}>
        <div style={{ padding: "16px 34px 16px 60px", background: CREAM, clipPath: "polygon(12% 0, 100% 0, 100% 100%, 12% 100%, 0 50%)", boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 64, color: RED, lineHeight: 1 }}>Bayram sovg‘asi</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, opacity: two }}>
        <div style={{ fontFamily: BEBAS, fontSize: 300, lineHeight: 0.8, color: GOLD, transform: `scale(${0.4 + 0.6 * two})`, textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>2</div>
        <div style={{ fontFamily: BEBAS, fontSize: 92, lineHeight: 0.92, color: CREAM, transform: `translateX(${(1 - two) * 60}px)` }}>
          TA BIZNES
          <br />
          EGASIGA
        </div>
      </div>
      {f >= L(7.26, t0) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1660, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 40px", background: RED, transform: `scale(${interpolate(free, [0, 1], [2.2, 1])}) rotate(-3deg)`, opacity: free, boxShadow: "0 10px 24px rgba(0,0,0,0.45)", border: `4px solid ${GOLD}` }}>
            <span style={{ fontFamily: BEBAS, fontSize: 110, color: CREAM, letterSpacing: 3 }}>TARGET — BEPUL</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- S3 question + stamp ---------------- */
const Question: React.FC<{ dur: number }> = ({ dur }) => {
  const t0 = 8.46;
  const st = L(10.62, t0);
  return (
    <>
      <Banner lines={["YA’NI QANAQA?"]} dur={dur} />
      <Sequence from={st}>
        <Stamp text={["HAMMASI", "TEKIN"]} />
      </Sequence>
    </>
  );
};

/* ---------------- S4 receipt ---------------- */
const ROWS: [string, number][] = [
  ["Target sozlash", 11.6],
  ["Kreativ yozish", 12.63],
  ["Kuchli offer", 15.07],
];
const Receipt: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 11.42;
  const rows = ROWS.filter(([, t]) => f >= L(t, t0) - 2).length;
  const total = f >= L(17.0, t0);
  const target = 120 + rows * 96 + (total ? 150 : 0);
  const grow =
    120 * p(f, 0, 12) +
    ROWS.reduce((acc, [, t]) => acc + 96 * p(f, L(t, t0) - 2, L(t, t0) + 8), 0) +
    150 * p(f, L(17.0, t0), L(17.0, t0) + 8);
  const out = p(f, dur - 8, dur);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {/* printer slot */}
      <div style={{ position: "absolute", left: 130, width: 820, top: 1222, height: 30, borderRadius: 15, background: "#0A0A0A", boxShadow: `0 0 0 4px ${GOLD}` }} />
      <div style={{ position: "absolute", left: 170, width: 740, top: 1237, height: grow, overflow: "hidden", transition: "none" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, minHeight: target, background: CREAM, padding: "24px 40px 34px", boxSizing: "border-box", fontFamily: MONT, color: "#1B1B1B", WebkitMaskImage: "linear-gradient(transparent 0, black 0)", clipPath: "polygon(0 0,100% 0,100% calc(100% - 14px),95% 100%,90% calc(100% - 14px),85% 100%,80% calc(100% - 14px),75% 100%,70% calc(100% - 14px),65% 100%,60% calc(100% - 14px),55% 100%,50% calc(100% - 14px),45% 100%,40% calc(100% - 14px),35% 100%,30% calc(100% - 14px),25% 100%,20% calc(100% - 14px),15% 100%,10% calc(100% - 14px),5% 100%,0 calc(100% - 14px))" }}>
          <div style={{ textAlign: "center", fontWeight: 800, fontSize: 34, letterSpacing: 6, borderBottom: "3px dashed #1B1B1B", paddingBottom: 14, marginBottom: 6 }}>NANO · CHEK</div>
          {ROWS.slice(0, rows).map(([l], i) => (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 10, height: 96, alignContent: "center", paddingTop: 30, boxSizing: "border-box" }}>
              <span style={{ fontWeight: 700, fontSize: 44 }}>{l}</span>
              <span style={{ flex: 1, borderBottom: "4px dotted #1B1B1B", transform: "translateY(-8px)" }} />
              <span style={{ fontWeight: 800, fontSize: 44, color: "#0B7A3E" }}>0 so‘m</span>
            </div>
          ))}
          {total && (
            <div style={{ borderTop: "3px dashed #1B1B1B", marginTop: 14, paddingTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: BEBAS, fontSize: 96 }}>JAMI</span>
              <span style={{ fontFamily: BEBAS, fontSize: 96, color: RED }}>0 SO‘M</span>
            </div>
          )}
        </div>
      </div>
      {f >= L(17.19, t0) && (
        <Sequence from={L(17.19, t0)}>
          <Stamp text={["TEKIN"]} size={210} top={1560} color="#0B7A3E" />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- S5 Direct letter ---------------- */
const LINES: [string, number][] = [
  ["1. Xizmatingiz", 20.47],
  ["2. Biznes yo‘nalishingiz", 22.15],
  ["3. Oylik target budjeti", 24.99],
];
const Letter: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 17.86;
  const dm = L(19.79, t0);
  const inn = spring({ frame: f - dm, fps: 30, config: { damping: 14, stiffness: 150 } });
  const out = p(f, dur - 8, dur);
  return (
    <>
      {f < dm ? <Banner lines={["QANDAY", "ANIQLANADI?"]} dur={dm} /> : (
        <Sequence from={dm}>
          <Banner lines={["DIRECT’GA", "YOZING"]} dur={dur - dm} accent={RED} />
        </Sequence>
      )}
      {f >= dm && (
        <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
          <div style={{ position: "absolute", top: 1250, width: 880, padding: "30px 44px 40px", background: CREAM, borderRadius: 18, transform: `translateY(${(1 - inn) * 500}px) rotate(${(1 - inn) * 8 - 1.5}deg)`, boxShadow: "0 24px 50px rgba(0,0,0,0.5)", backgroundImage: "repeating-linear-gradient(180deg, transparent 0 78px, rgba(11,61,46,0.18) 78px 80px)", backgroundPosition: "0 52px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
              <div style={{ width: 58, height: 58, borderRadius: 29, background: "linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Send size={30} color="white" />
              </div>
              <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 34, color: EM }}>@samandar_uktamal1yev</div>
            </div>
            {LINES.map(([t, sec], i) => {
              const st = L(sec, t0);
              const n = Math.floor(interpolate(f, [st, st + 16], [0, t.length], clamp));
              if (f < st) return <div key={i} style={{ height: 80 }} />;
              return (
                <div key={i} style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 72, lineHeight: "80px", color: EM2 }}>
                  {t.slice(0, n)}
                  {n < t.length && <span style={{ opacity: f % 10 < 5 ? 1 : 0 }}>|</span>}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </>
  );
};

/* ---------------- S6 selection scan ---------------- */
const CHIPS: [string, number][] = [
  ["Kriteriya", 28.09],
  ["Filtr", 30.1],
  ["Mos ✓", 31.26],
];
const Scan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 27.2;
  const box = { x: 270, y: 690, w: 420, h: 490 };
  const k = useSp(0, 16, 160);
  const sweep = (f % 40) / 40;
  const out = p(f, dur - 7, dur);
  const corner = (r: number, extra: React.CSSProperties) => (
    <div style={{ position: "absolute", width: 70, height: 70, borderColor: GOLD, borderStyle: "solid", borderWidth: 0, borderRadius: r, ...extra }} />
  );
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Banner lines={["SARALASH"]} dur={dur} />
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, transform: `scale(${1.3 - 0.3 * k})`, opacity: k }}>
        {corner(10, { left: 0, top: 0, borderLeftWidth: 8, borderTopWidth: 8 })}
        {corner(10, { right: 0, top: 0, borderRightWidth: 8, borderTopWidth: 8 })}
        {corner(10, { left: 0, bottom: 0, borderLeftWidth: 8, borderBottomWidth: 8 })}
        {corner(10, { right: 0, bottom: 0, borderRightWidth: 8, borderBottomWidth: 8 })}
        <div style={{ position: "absolute", left: 10, right: 10, top: sweep * box.h, height: 4, background: GOLD, opacity: 0.55, boxShadow: `0 0 20px ${GOLD}` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", gap: 22 }}>
        {CHIPS.map(([t, sec], i) => {
          const c = spring({ frame: f - L(sec, t0), fps: 30, config: { damping: 10, stiffness: 220 } });
          const last = i === 2;
          return (
            <div key={i} style={{ padding: "16px 34px", borderRadius: 999, background: last ? "#1FA855" : CREAM, border: `4px solid ${GOLD}`, transform: `scale(${c})`, opacity: c, display: "flex", alignItems: "center", gap: 10 }}>
              {!last && <Check size={44} color={EM} strokeWidth={4} />}
              <span style={{ fontFamily: BEBAS, fontSize: 74, color: last ? "white" : EM, letterSpacing: 1 }}>{t}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- S7 tear-off calendar ---------------- */
const Calendar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 31.77;
  const inn = useSp(0, 12, 160);
  const flips = [L(33.24, t0), L(33.36, t0) + 2, L(33.5, t0) + 4];
  const day = 28 + flips.filter((x) => f >= x).length;
  const lastFlip = Math.max(...flips.filter((x) => f >= x), -99);
  const leaf = p(f, lastFlip, lastFlip + 8, Easing.in(Easing.quad));
  const out = p(f, dur - 7, dur);
  const start = L(34.22, t0);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: "absolute", left: 540 - 190, top: 150, width: 380, transform: `translateY(${(1 - inn) * -500}px)`, perspective: 900 }}>
        <div style={{ height: 30, display: "flex", justifyContent: "space-around" }}>
          {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 16, height: 46, borderRadius: 8, background: "#888", marginTop: -14 }} />)}
        </div>
        <div style={{ background: RED, color: CREAM, fontFamily: BEBAS, fontSize: 70, textAlign: "center", padding: "8px 0 2px", borderRadius: "18px 18px 0 0", border: `5px solid ${GOLD}`, borderBottom: "none" }}>DEKABR</div>
        <div style={{ position: "relative", height: 300, background: CREAM, borderRadius: "0 0 18px 18px", border: `5px solid ${GOLD}`, borderTop: "none", boxShadow: "0 24px 50px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 280, color: day === 31 ? RED : EM2, lineHeight: 1 }}>{day}</div>
          {lastFlip > -99 && leaf < 1 && (
            <div style={{ position: "absolute", inset: 0, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 280, color: EM2, transformOrigin: "50% 0%", transform: `rotateX(${leaf * 100}deg) translateY(${leaf * 80}px)`, opacity: 1 - leaf, borderRadius: "0 0 18px 18px" }}>{day - 1}</div>
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
          <div style={{ fontFamily: BEBAS, fontSize: 72, color: CREAM, background: EM, border: `4px solid ${GOLD}`, borderRadius: 999, padding: "4px 34px", letterSpacing: 2 }}>YIL OXIRIGACHA</div>
        </div>
      </div>
      {f >= start && (
        <Sequence from={start}>
          <Stamp text={["START"]} size={230} color="#0B7A3E" />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- S8 outro ---------------- */
const Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 35.0;
  const btn = useSp(L(35.5, t0), 12, 180);
  const tap = L(37.7, t0);
  const pressed = f >= tap + 3;
  const sc = interpolate(f, [tap, tap + 4, tap + 10], [1, 0.9, 1], clamp);
  const pill = (bg: string, fg: string, icon: React.ReactNode, label: string, extra = 1) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 40px", borderRadius: 999, background: bg, border: `5px solid ${GOLD}`, transform: `scale(${btn * extra})`, boxShadow: "0 14px 30px rgba(0,0,0,0.45)" }}>
      {icon}
      <span style={{ fontFamily: BEBAS, fontSize: 80, color: fg, letterSpacing: 2 }}>{label}</span>
    </div>
  );
  return (
    <>
      <Banner lines={["BIZNES EGALARIGA", "YUBORING"]} dur={dur + 30} size={100} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", gap: 24 }}>
        {pill(CREAM, EM, <Send size={52} color={EM} strokeWidth={2.6} />, "ULASHISH")}
        {pill(pressed ? GOLD : RED, pressed ? EM2 : CREAM, pressed ? <Check size={52} color={EM2} strokeWidth={3.5} /> : <UserPlus size={52} color={CREAM} strokeWidth={2.6} />, pressed ? "OBUNADASIZ" : "OBUNA", sc)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontFamily: CAVEAT, fontWeight: 700, fontSize: 66, color: GOLD, opacity: btn, textShadow: "0 3px 10px rgba(0,0,0,0.7)" }}>@samandar_uktamal1yev</div>
    </>
  );
};

const SCENES: [number, number, React.FC<{ dur: number }>][] = [
  [0, 3.12, Hook],
  [3.12, 8.46, Gift],
  [8.46, 11.42, Question],
  [11.42, 17.86, Receipt],
  [17.86, 27.2, Letter],
  [27.2, 31.77, Scan],
  [31.77, 34.77, Calendar],
  [35.0, 38.63, Outro],
];

/* ---------------- captions: Bebas, active word on a gold block ---------------- */
const BUSY: [number, number][] = [
  [3.0, 8.46],
  [10.55, 17.86],
  [19.7, 27.2],
  [27.9, 31.77],
  [34.15, 38.63],
];
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  if (BUSY.some(([a, b]) => f >= s(a) && f < s(b))) return null;
  const page = PAGES.find((q) => f >= q.from && f < q.to);
  if (!page) return null;
  const cur = page.words.reduce((acc, w, i) => (f >= w.from ? i : acc), -1);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 18px" }}>
      {page.words.map((w, i) => {
        if (f < w.from) return null;
        const pop = spring({ frame: f - w.from, fps: 30, config: { damping: 12, stiffness: 260 } });
        const on = i === cur;
        return (
          <span key={i} style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 1.05, padding: "0 14px", color: on ? EM2 : w.key ? GOLD : CREAM, background: on ? GOLD : "transparent", borderRadius: 10, transform: `scale(${0.6 + 0.4 * pop}) rotate(${on ? -2 : 0}deg)`, display: "inline-block", textShadow: on ? "none" : "0 5px 0 rgba(0,0,0,0.55), 0 0 20px rgba(0,0,0,0.5)", textTransform: "uppercase" }}>
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

const Progress: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(f / DURATION) * 100}%`, background: `linear-gradient(90deg, ${RED}, ${GOLD})`, boxShadow: `0 0 16px ${GOLD}` }} />
  );
};

export const Gl2: React.FC = () => (
  <AbsoluteFill style={{ background: EM2 }}>
    <Backdrop />
    <Snow n={40} o={0.5} />
    <Shot />
    <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 45%, transparent 55%, rgba(2,17,8,0.55) 100%)" }} />
    {SCENES.map(([a, b, El], i) => (
      <Sequence key={i} name={`Scene ${i + 1}`} from={s(a)} durationInFrames={s(b) - s(a)}>
        <El dur={s(b) - s(a)} />
      </Sequence>
    ))}
    <Captions />
    <Snow n={22} o={0.75} />
    <Progress />
    <Audio name="Voice (original)" src={staticFile("gl/voice2.wav")} />
    <Audio name="Music: YOM – Garden of Eden" src={staticFile("gl/music3.wav")} volume={0.8} />
  </AbsoluteFill>
);
