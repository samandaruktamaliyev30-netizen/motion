import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { FlaskConical, Send } from "lucide-react";
import { INTER } from "../v4/ui";
import { PAGES } from "./captions";

// "Targetologlar orasidagi mif" — source: user upload 5624444890990305067.mp4.
// public/mif/cut.mp4 + voice.wav are cut (pauses removed); the voice is untouched (no processing).
// The burnt-in label "TARGETOLOGLAR ORASIDAGI MIF" (x 208–870, y 1224–1442, frames 0–89) is covered
// from frame 0 by an opaque title panel. Overlays sit below the chin (face y ≈ 600–1200);
// captions are hidden while an overlay is on screen.
export const FPS = 30;
export const DURATION = 2248;
const s = (sec: number) => Math.round(sec * FPS);
const CUTS = [0, 105, 239, 295, 360, 510, 608, 760, 820, 1080, 1124, 1296, 1469, 1913, 2133, 2186];
const FACE = { cx: 530, cy: 880 };
const LAPTOP = [24.0, 43.6]; // screen recording of Ads Manager, no face

const INK = "#0B0C0F";
const W = "#FFFFFF";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const at = (sec: number, start: number) => s(sec) - s(start);
const useSp = (d = 0, damping = 14, stiffness = 170) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - d, fps, config: { damping, stiffness, mass: 0.6 } });
};
const shadow = "0 4px 18px rgba(0,0,0,0.6)";
const T: React.FC<{ size: number; weight?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size, weight = 800, color = W, style, children }) => (
  <div style={{ fontFamily: INTER, fontSize: size, fontWeight: weight, color, letterSpacing: -size * 0.035, lineHeight: 1.05, textShadow: color === W ? shadow : undefined, ...style }}>{children}</div>
);

const OV = {
  title: [0, 3.36],
  myth: [3.42, 8.68],
  test: [20.2, 23.9],
  split: [27.52, 31.38],
  results: [31.44, 43.08],
  myths: [51.9, 63.36],
  share: [72.8, 74.93],
} as const;

const Zone: React.FC<{ dur: number; top?: number; children: React.ReactNode; enter?: boolean }> = ({ dur, top = 1270, children, enter = true }) => {
  const f = useCurrentFrame();
  const sp = useSp(0, 15, 170);
  const inn = enter ? sp : 1;
  const out = p(f, dur - 7, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(inn, 1 - out), transform: `translateY(${(1 - inn) * 60 + out * 30}px)` }}>{children}</div>
    </AbsoluteFill>
  );
};

/* 0 — title panel: opaque from frame 0, covers the burnt-in label */
const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const eyebrow = p(f, 2, 14);
  const big = useSp(6, 11, 190);
  const strike = p(f, 40, 56);
  const out = p(f, dur - 8, dur, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: 1180,
          width: 980,
          height: 320,
          borderRadius: 40,
          background: INK,
          boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
          transform: `translateY(${out * 120}px) scale(${1 - out * 0.1})`,
          opacity: 1 - out,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, letterSpacing: 12, color: "rgba(255,255,255,0.75)", opacity: eyebrow, transform: `translateY(${(1 - eyebrow) * -20}px)` }}>TARGETOLOGLAR ORASIDAGI</div>
        <div style={{ position: "relative", marginTop: 6 }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 190, lineHeight: 1, letterSpacing: -6, color: W, transform: `scale(${0.6 + 0.4 * big})`, opacity: Math.min(1, big * 1.5) }}>MIF</div>
          <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 14, borderRadius: 7, background: W, transformOrigin: "0 50%", transform: `scaleX(${strike}) rotate(-4deg)` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* 1 — the myth as a quote */
const Myth: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const q = useSp(0, 12, 160);
  const red = p(f, at(8.33, 3.42) - 4, at(8.33, 3.42) + 6);
  return (
    <Zone dur={dur}>
      <div style={{ position: "relative", width: 920, padding: "40px 50px 44px", borderRadius: 36, background: "rgba(255,255,255,0.95)", fontFamily: INTER, color: INK, boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ position: "absolute", top: -60, left: 30, fontSize: 200, fontWeight: 800, lineHeight: 1, color: W, textShadow: shadow, transform: `scale(${q})` }}>“</div>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 6, color: "#777" }}>ULAR AYTADI:</div>
        <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1.5, marginTop: 10, lineHeight: 1.1 }}>
          Interes belgilasangiz,
          <br />
          target{" "}
          <span style={{ position: "relative", display: "inline-block" }}>
            ishlamaydi
            <span style={{ position: "absolute", left: -6, right: -6, bottom: 4, height: 10, background: INK, transformOrigin: "0 50%", transform: `scaleX(${red})` }} />
          </span>
        </div>
      </div>
    </Zone>
  );
};

/* 2 — let's test it */
const Test: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const flask = useSp(0, 10, 200);
  const bubbles = new Array(6).fill(0).map((_, i) => {
    const k = ((f + i * 9) % 40) / 40;
    return <div key={i} style={{ position: "absolute", left: 90 + Math.sin(i * 2) * 26, top: 120 - k * 150, width: 14 + (i % 3) * 6, height: 14 + (i % 3) * 6, borderRadius: "50%", border: `3px solid ${W}`, opacity: 1 - k }} />;
  });
  return (
    <Zone dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <div style={{ position: "relative", width: 200, height: 200, transform: `scale(${flask}) rotate(${(1 - flask) * -30}deg)` }}>
          <FlaskConical size={200} color={W} strokeWidth={1.6} style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }} />
          {bubbles}
        </div>
        <div>
          <T size={44} weight={600}>o‘zim sinab</T>
          <T size={96}>ko‘rsataman</T>
          <div style={{ display: "flex", gap: 14, marginTop: 14, opacity: p(f, 20, 32) }}>
            {["A", "B"].map((x) => (
              <div key={x} style={{ width: 80, height: 80, borderRadius: 20, background: x === "A" ? W : "transparent", border: `4px solid ${W}`, color: x === "A" ? INK : W, fontFamily: INTER, fontWeight: 800, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>{x}</div>
            ))}
          </div>
        </div>
      </div>
    </Zone>
  );
};

/* 3 — A vs B labels over the laptop shot */
const Split: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const a = p(f, at(28.4, 27.52) - 6, at(28.4, 27.52) + 6);
  const b = p(f, at(30.05, 27.52) - 6, at(30.05, 27.52) + 6);
  const Pill: React.FC<{ k: number; tag: string; t: string; dark?: boolean; dir: number }> = ({ k, tag, t, dark, dir }) => (
    <div style={{ opacity: k, transform: `translateX(${(1 - k) * 200 * dir}px)`, display: "flex", alignItems: "center", gap: 20, padding: "18px 30px 18px 18px", borderRadius: 999, background: dark ? INK : W, border: `3px solid ${W}`, boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
      <div style={{ width: 76, height: 76, borderRadius: 38, background: dark ? W : INK, color: dark ? INK : W, fontFamily: INTER, fontWeight: 800, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>{tag}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color: dark ? W : INK }}>{t}</div>
    </div>
  );
  return (
    <Zone dur={dur} top={1150} enter={false}>
      <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "center" }}>
        <Pill k={a} tag="A" t="interes belgilangan" dir={-1} />
        <Pill k={b} tag="B" t="interessiz" dark dir={1} />
      </div>
    </Zone>
  );
};

/* 4 — results: 43 × $0.54 vs 23 × $0.44 */
const Results: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const aN = Math.round(interpolate(f, [at(33.4, 31.44) - 4, at(33.4, 31.44) + 18], [0, 43], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const aP = p(f, at(37.48, 31.44) - 4, at(37.48, 31.44) + 8);
  const bN = Math.round(interpolate(f, [at(38.34, 31.44) - 4, at(38.34, 31.44) + 18], [0, 23], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const bP = p(f, at(41.57, 31.44) - 4, at(41.57, 31.44) + 8);
  const bOn = p(f, at(38.34, 31.44) - 8, at(38.34, 31.44));
  const Col: React.FC<{ tag: string; n: number; max: number; price: string; pk: number; dark?: boolean; on: number }> = ({ tag, n, max, price, pk, dark, on }) => (
    <div style={{ width: 420, borderRadius: 34, background: dark ? "rgba(11,12,15,0.92)" : "rgba(255,255,255,0.95)", border: `3px solid ${W}`, padding: "26px 30px 30px", fontFamily: INTER, color: dark ? W : INK, opacity: 0.25 + 0.75 * on, boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 56, height: 56, borderRadius: 28, background: dark ? W : INK, color: dark ? INK : W, fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>{tag}</div>
        <div style={{ fontSize: 28, fontWeight: 700, opacity: 0.7 }}>{dark ? "interessiz" : "interes bilan"}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 16, marginTop: 16 }}>
        <div style={{ fontSize: 130, fontWeight: 800, letterSpacing: -5, lineHeight: 0.9 }}>{n}</div>
        <div style={{ fontSize: 28, fontWeight: 600, opacity: 0.7, marginBottom: 10 }}>ta yozishma</div>
      </div>
      <div style={{ height: 16, borderRadius: 8, background: dark ? "rgba(255,255,255,0.18)" : "#E3E5E9", marginTop: 16, overflow: "hidden" }}>
        <div style={{ width: `${(n / max) * 100}%`, height: "100%", background: dark ? W : INK, borderRadius: 8 }} />
      </div>
      <div style={{ marginTop: 18, fontSize: 52, fontWeight: 800, opacity: pk, transform: `translateY(${(1 - pk) * 16}px)` }}>
        {price} <span style={{ fontSize: 26, fontWeight: 600, opacity: 0.7 }}>/ yozishma</span>
      </div>
    </div>
  );
  return (
    <Zone dur={dur} top={1110}>
      <div style={{ display: "flex", gap: 24 }}>
        <Col tag="A" n={aN} max={43} price="$0.54" pk={aP} on={1} />
        <Col tag="B" n={bN} max={43} price="$0.44" pk={bP} dark on={bOn} />
      </div>
      <T size={32} weight={600} style={{ marginTop: 18, opacity: bP }}>Ads Manager · kosmetologiya</T>
    </Zone>
  );
};

/* 5 — the "ishlamaydi" myths get crossed out, then a stamp */
const LIST: [string, number][] = [
  ["interes ishlamaydi", 52.3],
  ["interes ishlaydi", 53.8],
  ["SMS ishlamaydi", 54.86],
  ["zvonok ishlamaydi", 57.6],
];
const Myths: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const start = OV.myths[0];
  const stamp = useSp(at(60.8, start), 9, 240);
  return (
    <Zone dur={dur} top={1240}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
        {LIST.map(([t, sec], i) => {
          const k = p(f, at(sec, start), at(sec, start) + 8);
          const cross = p(f, at(sec, start) + 10, at(sec, start) + 18);
          return (
            <div key={i} style={{ position: "relative", opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
              <T size={58} style={{ opacity: 1 - cross * 0.45 }}>«{t}»</T>
              <div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 8, background: W, boxShadow: shadow, transformOrigin: "0 50%", transform: `scaleX(${cross}) rotate(${i % 2 ? 2 : -2}deg)` }} />
            </div>
          );
        })}
        <div style={{ position: "absolute", top: 80, transform: `rotate(-10deg) scale(${2.2 - 1.2 * stamp})`, opacity: f >= at(60.8, start) ? Math.min(1, stamp * 2) : 0, padding: "14px 34px", border: `8px solid ${W}`, borderRadius: 20, background: INK, fontFamily: INTER, fontWeight: 800, fontSize: 86, letterSpacing: 6, color: W }}>ISHONMANG</div>
      </div>
    </Zone>
  );
};

/* 6 — share */
const Share: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const k = p(f, 4, dur - 6, Easing.inOut(Easing.sin));
  return (
    <Zone dur={dur}>
      <T size={54} style={{ textAlign: "center" }}>Targetolog do‘stlaringizga</T>
      <T size={54} weight={300} style={{ textAlign: "center", marginTop: 4 }}>yuboring</T>
      <div style={{ position: "relative", width: 900, height: 150, marginTop: 10 }}>
        <svg width={900} height={150} style={{ position: "absolute" }}>
          <path d="M20 120 C 250 20, 500 140, 880 30" stroke={W} strokeWidth={4} strokeDasharray="12 12" fill="none" opacity={0.8} />
        </svg>
        <div style={{ position: "absolute", left: 20 + k * 820, top: 120 - k * 90 - 40 }}>
          <Send size={80} color={W} style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }} />
        </div>
      </div>
    </Zone>
  );
};

const OVERLAYS: [keyof typeof OV, React.FC<{ dur: number }>][] = [
  ["title", Title],
  ["myth", Myth],
  ["test", Test],
  ["split", Split],
  ["results", Results],
  ["myths", Myths],
  ["share", Share],
];

/* captions — below the chin; current word in a white box; hidden under overlays */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (Object.values(OV).some(([a, b]) => f >= s(a) && f < s(b))) return null;
  const page = PAGES.find((q) => f >= q.from && f < q.to);
  if (!page) return null;
  const cur = page.words.reduce((acc, w, i) => (f >= w.from ? i : acc), -1);
  const onLaptop = f >= s(LAPTOP[0]) && f < s(LAPTOP[1]);
  return (
    <AbsoluteFill style={{ top: onLaptop ? 1400 : 1290, height: "auto", alignItems: "center" }}>
      <div style={{ width: 980, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 12px" }}>
        {page.words.map((w, i) => {
          const sp = spring({ frame: f - w.from, fps, config: { damping: 14, stiffness: 260, mass: 0.5 } });
          const vis = f >= w.from;
          const on = i === cur;
          return (
            <span key={i} style={{ display: "inline-block", padding: "6px 16px", borderRadius: 12, background: on ? W : "transparent", color: on ? INK : W, fontFamily: INTER, fontWeight: w.key ? 800 : 700, fontSize: 62, letterSpacing: -1.5, opacity: vis ? 1 : 0, transform: `scale(${vis ? 0.85 + 0.15 * sp : 0.85})`, textShadow: on ? "none" : shadow }}>
              {w.text.replace(/[.,:]$/, "")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const i = CUTS.reduce((acc, c, k) => (f >= c ? k : acc), 0);
  const a = CUTS[i];
  const b = CUTS[i + 1] ?? DURATION;
  const laptop = f >= s(LAPTOP[0]) && f < s(LAPTOP[1]);
  const base = laptop ? 1.0 : [1.0, 1.08, 1.03, 1.11][i % 4];
  const sc = interpolate(f, [a, b], [base, base + 0.03], clamp);
  return <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px` }}>{children}</AbsoluteFill>;
};

export const Mif: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Cut (pauses removed)" src={staticFile("mif/cut.mp4")} muted />
    </Camera>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.4) 76%, rgba(0,0,0,0.2) 100%)" }} />
    {OVERLAYS.map(([k, El]) => {
      const [a, b] = OV[k];
      return (
        <Sequence key={k} name={`Overlay: ${k}`} from={s(a)} durationInFrames={s(b) - s(a)}>
          <El dur={s(b) - s(a)} />
        </Sequence>
      );
    })}
    <Captions />
    <Audio name="Voice (original, untouched)" src={staticFile("mif/voice.wav")} />
  </AbsoluteFill>
);
