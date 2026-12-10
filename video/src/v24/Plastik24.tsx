import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet } from "../kiut2/alphabet";
import { CleanCaptions } from "../v23/SkyCaptions";
import { CARDS, CLIPS, CTA, DURATION, PHRASES, TAIL, Tone } from "./data";

// v24 "Plastik idishlardagi 1–7 belgilar". The teacher's board is hard to read in the shot, so each code
// is shown again below the chin on a frosted-glass card (glassmorphism) as he talks about it.
// Captions (clean white, same as v23) are hidden while a card is up. Every cut gets a soft dissolve.
// Music: LoVibe, kept well under the voice.
const F = (p: string) => staticFile(`v24/${p}`);
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const CAP_TOP = 1185; // chin ≤ ~1130 in the plate
const TONE: Record<Tone, string> = { ok: "#7cf0ae", bad: "#ff9a9a", warn: "#ffd98a", cold: "#a9dcff" };
const TONE_ICON: Record<Tone, string> = { ok: "✓", bad: "✕", warn: "!", cold: "❄" };

const Dissolve: React.FC<{ srcFrame: number; dur: number }> = ({ srcFrame, dur }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, dur], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${interpolate(f, [0, dur], [1, 1.012], clamp)})` }}>
      <Freeze frame={0}>
        <Video src={F("plate.mp4")} muted trimBefore={srcFrame} />
      </Freeze>
    </AbsoluteFill>
  );
};

// mild grade (contrast 1.05, saturation 1.04, no warm tint so the face stays natural) is baked into plate.mp4 with ffmpeg eq
const Plate: React.FC = () => (
  <AbsoluteFill>
    {CLIPS.map(([a, b, o], i) => (
      <Video key={i} name={`Clip ${i + 1}`} src={F("plate.mp4")} muted trimBefore={a} from={o} durationInFrames={b - a} />
    ))}
    {CLIPS.slice(1).map(([, , o], i) => (
      <Sequence key={`d${i}`} name={`Dissolve ${i + 1}`} from={o} durationInFrames={9}>
        <Dissolve srcFrame={CLIPS[i][1] - 1} dur={9} />
      </Sequence>
    ))}
    <Sequence name="Hold last frame" from={DURATION - TAIL}>
      <Freeze frame={0}>
        <Video src={F("plate.mp4")} muted trimBefore={CLIPS[CLIPS.length - 1][1] - 1} />
      </Freeze>
    </Sequence>
  </AbsoluteFill>
);

// frosted glass panel
const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; sweep?: number }> = ({ children, style, sweep = -50 }) => (
  <div
    style={{
      position: "relative",
      borderRadius: 34,
      overflow: "hidden",
      background: "linear-gradient(135deg, rgba(255,255,255,0.24), rgba(255,255,255,0.06) 50%, rgba(18,26,40,0.34))",
      backdropFilter: "blur(22px) saturate(1.5)",
      border: "1.5px solid rgba(255,255,255,0.55)",
      boxShadow: "0 24px 60px rgba(0,0,0,0.35), inset 0 1.5px 0 rgba(255,255,255,0.65), inset 0 -1px 0 rgba(255,255,255,0.15)",
      ...style,
    }}
  >
    <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "26%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)", transform: "skewX(-20deg)", pointerEvents: "none" }} />
    {children}
  </div>
);

// recycling triangle (three chasing arrows) with the code number inside
export const Recycle: React.FC<{ code: string; f: number }> = ({ code, f }) => {
  const draw = interpolate(f, [4, 22], [0, 1], { ...clamp, easing: EASE });
  const num = spring({ frame: f - 14, fps: 30, config: { damping: 10, stiffness: 150 } });
  const P = [
    [80, 14],
    [146, 128],
    [14, 128],
  ];
  const seg = (a: number[], b: number[]) => {
    // arrow along the edge, leaving a gap near each corner
    const g = 0.17;
    const s = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g];
    const e = [a[0] + (b[0] - a[0]) * (1 - g), a[1] + (b[1] - a[1]) * (1 - g)];
    const ang = Math.atan2(e[1] - s[1], e[0] - s[0]);
    const h = 16;
    const head = `M${e[0] - h * Math.cos(ang - 0.55)} ${e[1] - h * Math.sin(ang - 0.55)} L${e[0]} ${e[1]} L${e[0] - h * Math.cos(ang + 0.55)} ${e[1] - h * Math.sin(ang + 0.55)}`;
    return { line: `M${s[0]} ${s[1]} L${e[0]} ${e[1]}`, head };
  };
  const edges = [seg(P[0], P[1]), seg(P[1], P[2]), seg(P[2], P[0])];
  return (
    <svg width={160} height={150} viewBox="0 0 160 150" style={{ overflow: "visible", filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))" }}>
      {edges.map((e, i) => {
        const k = interpolate(draw, [i / 3, (i + 1) / 3], [0, 1], clamp);
        return (
          <g key={i}>
            <path d={e.line} stroke="white" strokeWidth={8} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
            <path d={e.head} stroke="white" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={k >= 1 ? 1 : 0} />
          </g>
        );
      })}
      <text x={80} y={108} textAnchor="middle" fontFamily={BEBAS} fontSize={64} fill="white" style={{ transform: `scale(${num})`, transformOrigin: "80px 88px", transformBox: "view-box" }}>
        {code}
      </text>
    </svg>
  );
};

// wine glass + fork ("food safe") icon — as on the label
export const FoodIcon: React.FC<{ f: number }> = ({ f }) => {
  const k1 = interpolate(f, [4, 22], [0, 1], { ...clamp, easing: EASE });
  const k2 = interpolate(f, [10, 28], [0, 1], { ...clamp, easing: EASE });
  const st = { stroke: "white", strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none", pathLength: 1, strokeDasharray: 1 };
  return (
    <svg width={160} height={150} viewBox="0 0 160 150" style={{ overflow: "visible", filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))" }}>
      {/* wine glass */}
      <path {...st} strokeDashoffset={1 - k1} d="M30 14 L82 14 C84 46 76 66 56 70 C36 66 28 46 30 14 Z M56 70 L56 124 M36 126 L76 126" />
      {/* fork */}
      <path {...st} strokeDashoffset={1 - k2} d="M106 14 L106 46 M120 14 L120 46 M134 14 L134 46 M106 46 Q106 62 120 64 Q134 62 134 46 M120 64 L120 126" />
    </svg>
  );
};

const Card: React.FC<{ code: string; len: number; short: string; name: string; verdict: string; tone: Tone }> = ({ code, len, short, name, verdict, tone }) => {
  const f = useCurrentFrame();
  const inK = spring({ frame: f, fps: 30, config: { damping: 15, stiffness: 150 } });
  const outK = interpolate(f, [len - 8, len], [1, 0], clamp);
  const t1 = interpolate(f, [8, 20], [0, 1], { ...clamp, easing: EASE });
  const t2 = interpolate(f, [14, 26], [0, 1], { ...clamp, easing: EASE });
  const chip = spring({ frame: f - 24, fps: 30, config: { damping: 12, stiffness: 170 } });
  const sweep = interpolate(f, [10, 40], [-40, 140], clamp);
  const c = TONE[tone];
  const food = code === "food";
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 15, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: outK }}>
      <Glass
        sweep={sweep}
        style={{
          width: 930,
          padding: "26px 34px 28px 22px",
          display: "flex",
          alignItems: "center",
          gap: 26,
          transform: `translateY(${(1 - inK) * 70 + (1 - outK) * 18}px) scale(${0.92 + 0.08 * inK})`,
          filter: `blur(${(1 - Math.min(1, inK)) * 6}px)`,
        }}
      >
        <div style={{ width: 180, display: "flex", justifyContent: "center", flexShrink: 0 }}>{food ? <FoodIcon f={f} /> : <Recycle code={code} f={f} />}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {!food && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, opacity: t1, transform: `translateX(${(1 - t1) * 30}px)` }}>
              <div style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 0.95, color: "white", letterSpacing: 2, textShadow: "0 3px 12px rgba(0,0,0,0.35)" }}>{short}</div>
              <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.75)", letterSpacing: 2 }}>{code === "7" ? "7 · BOSHQA" : `${code}-BELGI`}</div>
            </div>
          )}
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: food ? 44 : 34, lineHeight: 1.2, color: "white", marginTop: 4, opacity: t2, transform: `translateX(${(1 - t2) * 30}px)`, textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>
            {N(name)}
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              marginTop: 16,
              padding: "9px 22px 9px 10px",
              borderRadius: 40,
              background: "rgba(255,255,255,0.16)",
              border: `1.5px solid ${c}`,
              boxShadow: `0 0 18px ${c}55`,
              transform: `scale(${chip})`,
              transformOrigin: "left center",
            }}
          >
            <div style={{ width: 40, height: 40, borderRadius: 20, background: c, color: "#13202f", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 800, fontSize: 24 }}>{TONE_ICON[tone]}</div>
            <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "white", textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}>{N(verdict)}</div>
          </div>
        </div>
      </Glass>
    </div>
  );
};

// share + subscribe at the end
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const inK = spring({ frame: f, fps: 30, config: { damping: 15, stiffness: 150 } });
  const click = 64;
  const done = f >= click;
  const press = f >= click - 3 && f < click + 3 ? 0.94 : 1;
  const cur = interpolate(f, [36, click - 2], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 15, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Glass
        sweep={interpolate(f, [8, 38], [-40, 140], clamp)}
        style={{ width: 900, padding: "28px 34px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: 20, transform: `translateY(${(1 - inK) * 70}px) scale(${0.92 + 0.08 * inK})` }}
      >
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 42, color: "white", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>{N("Foydali bo‘lsa, yaqinlaringizga jo‘nating")}</div>
        <div style={{ position: "relative" }}>
          <div
            style={{
              fontFamily: INTER,
              fontWeight: 700,
              fontSize: 36,
              padding: "14px 42px",
              borderRadius: 40,
              transform: `scale(${press})`,
              color: done ? "white" : "#13202f",
              background: done ? "rgba(255,255,255,0.16)" : "white",
              border: "2px solid white",
            }}
          >
            {done ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
          </div>
          <svg width={54} height={54} viewBox="0 0 24 24" style={{ position: "absolute", left: 210 + (1 - cur) * 260, top: 40 + (1 - cur) * 90, opacity: cur * interpolate(f, [click + 14, click + 22], [1, 0], clamp) }}>
            <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14 21 L11 14 L17 14 Z" fill="white" stroke="#13202f" strokeWidth={1.2} />
          </svg>
        </div>
      </Glass>
    </div>
  );
};

export const Plastik24: React.FC = () => {
  const f = useCurrentFrame();
  const hide: [number, number][] = [...CARDS.map(([, a, b]) => [a, b] as [number, number]), [CTA, DURATION]];
  const musicVol = 0.55 * interpolate(f, [0, 12, DURATION - 30, DURATION], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <Plate />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 54%, rgba(0,0,0,0.22) 66%, rgba(0,0,0,0.1) 85%)" }} />
      <CleanCaptions phrases={PHRASES} top={CAP_TOP} size={46} hide={hide} />
      {CARDS.map(([code, a, b, s, n, v, t]) => (
        <Sequence key={code} name={`Card ${code}`} from={a} durationInFrames={b - a}>
          <Card code={code} len={b - a} short={s} name={n} verdict={v} tone={t} />
        </Sequence>
      ))}
      <Sequence name="CTA" from={CTA}>
        <Cta />
      </Sequence>

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: LoVibe (low)" src={F("music.wav")} volume={musicVol} />
      {CARDS.map(([code, a]) => (
        <Sequence key={`s${code}`} name={`sfx ${code}`} from={a} durationInFrames={40}>
          <Audio src={staticFile("sfx/rm-whoosh.wav")} volume={0.12} />
        </Sequence>
      ))}
      <Sequence name="sfx click" from={CTA + 62} durationInFrames={30}>
        <Audio src={staticFile("sfx/rm-mouse-click.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const PLASTIK24_DURATION = DURATION;
