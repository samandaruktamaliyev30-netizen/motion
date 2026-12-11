import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet } from "../kiut2/alphabet";
import { CARDS, CLIPS, CTA, DURATION as MAIN_DURATION, PHRASES, Tone } from "../v24/data";
import FACES from "../v25/faces.json";

// v28 — third cut of "Bakalashkani qayta ishlatsa bo'ladimi?" (same footage as v24/v25), new style from scratch.
// • Hook (B&W): "Buni hech ishlatmang!" + "Demak, bu xavfli." — then a white flash into the cola opening in colour.
// • Camera: slow push-in on every clip (no jumpy punch-ins), anchored on the face.
// • Codes: a white "spec card" under the chin — the recycling triangle draws itself, the number pops,
//   name + abbreviation slide in, and a safety meter (xavfli → xavfsiz) swings its marker to the verdict.
// • Captions: big 2–3-word chunks, white Inter 800, popping in, fixed under the chin; hidden under cards.
// • Ending: a "SAQLAB QO'YING" cheat-sheet of all 8 symbols (saves = reach) + subscribe button.
// Music: LoVibe (the track of the cut that did well), kept well under the voice.
const F = (p: string) => staticFile(`v28/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const MUTED = "#7d8ea8";
const CARD_TOP = 1095; // chin ≤ ~1040
const CAP_TOP = 1110;
const TONE: Record<Tone, string> = { ok: "#2fa36b", bad: "#d9534f", warn: "#e0a43a", cold: "#3d8fd6" };
const SAFETY: Record<string, number> = { "1": 0.42, "2": 0.82, "3": 0.08, "4": 0.6, "5": 0.95, "6": 0.04, "7": 0.3, food: 1 };

const HOOK = 66; // hook.mp4: 65.72–66.72 s + 46.12–47.32 s, B&W
export const PLASTIK28_DURATION = HOOK + MAIN_DURATION;
const M = (f: number) => f + HOOK; // main-timeline frame → output frame

// ── recycling triangle (navy) ─────────────────────────────────────────────────
const Triangle: React.FC<{ code: string; t: number; col: string }> = ({ code, t, col }) => {
  const draw = interpolate(t, [2, 22], [0, 1], { ...clamp, easing: EASE });
  const spin = interpolate(t, [2, 26], [-90, 0], { ...clamp, easing: EASE });
  const num = spring({ frame: t - 14, fps: FPS, config: { damping: 9, stiffness: 170 } });
  const P = [[100, 18], [184, 162], [16, 162]];
  const arrow = (a: number[], b: number[], i: number) => {
    const g = 0.16;
    const s = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g];
    const e = [a[0] + (b[0] - a[0]) * (1 - g), a[1] + (b[1] - a[1]) * (1 - g)];
    const ang = Math.atan2(e[1] - s[1], e[0] - s[0]);
    const h = 18;
    const k = interpolate(draw, [i / 3, (i + 1) / 3], [0, 1], clamp);
    return (
      <g key={i} opacity={k > 0 ? 1 : 0}>
        <line x1={s[0]} y1={s[1]} x2={s[0] + (e[0] - s[0]) * k} y2={s[1] + (e[1] - s[1]) * k} stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
        {k > 0.95 && (
          <path
            d={`M${e[0]} ${e[1]} L${e[0] - h * Math.cos(ang - 0.5)} ${e[1] - h * Math.sin(ang - 0.5)} M${e[0]} ${e[1]} L${e[0] - h * Math.cos(ang + 0.5)} ${e[1] - h * Math.sin(ang + 0.5)}`}
            stroke={NAVY} strokeWidth={11} strokeLinecap="round" fill="none"
          />
        )}
      </g>
    );
  };
  return (
    <svg width={200} height={180} viewBox="0 0 200 180" style={{ overflow: "visible" }}>
      <g transform={`rotate(${spin} 100 110)`}>{[0, 1, 2].map((i) => arrow(P[i], P[(i + 1) % 3], i))}</g>
      <g transform={`translate(100 118) scale(${num})`}>
        <circle r={36} fill={col} opacity={0.16} />
        <text textAnchor="middle" dominantBaseline="central" fontFamily={BEBAS} fontSize={76} fill={NAVY} y={3}>
          {code}
        </text>
      </g>
    </svg>
  );
};

const Food: React.FC<{ t: number }> = ({ t }) => {
  const k1 = interpolate(t, [2, 20], [0, 1], { ...clamp, easing: EASE });
  const k2 = interpolate(t, [8, 26], [0, 1], { ...clamp, easing: EASE });
  const st = { stroke: NAVY, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none", pathLength: 1, strokeDasharray: 1 };
  return (
    <svg width={200} height={180} viewBox="-20 -10 200 180" style={{ overflow: "visible" }}>
      <path {...st} strokeDashoffset={1 - k1} d="M30 14 L82 14 C84 46 76 66 56 70 C36 66 28 46 30 14 Z M56 70 L56 124 M36 126 L76 126" />
      <path {...st} strokeDashoffset={1 - k2} d="M106 14 L106 46 M120 14 L120 46 M134 14 L134 46 M106 46 Q106 62 120 64 Q134 62 134 46 M120 64 L120 126" />
    </svg>
  );
};

// ── safety meter ──────────────────────────────────────────────────────────────
const Meter: React.FC<{ v: number; t: number; col: string }> = ({ v, t, col }) => {
  const appear = interpolate(t, [10, 20], [0, 1], { ...clamp, easing: EASE });
  // marker sweeps across, overshoots a little, settles on the value
  const s = spring({ frame: t - 18, fps: FPS, config: { damping: 8, stiffness: 70 } });
  const x = s * v;
  const W = 600;
  return (
    <div style={{ marginTop: 22, opacity: appear }}>
      <div style={{ position: "relative", width: W, height: 18, borderRadius: 9, background: "linear-gradient(90deg,#e46a62 0%,#e8b04e 50%,#4fb985 100%)", opacity: 0.9 }}>
        <div
          style={{
            position: "absolute", top: -11, left: Math.max(0, Math.min(1, x)) * W - 20, width: 40, height: 40, borderRadius: 20,
            background: "white", border: `6px solid ${col}`, boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
          }}
        />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", width: W, marginTop: 12, fontFamily: INTER, fontWeight: 700, fontSize: 24, color: MUTED }}>
        <span>{N("XAVFLI")}</span>
        <span>{N("XAVFSIZ")}</span>
      </div>
    </div>
  );
};

const SpecCard: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const [code, a, b, short, full, verdict, tone] = CARDS[i];
  const A = M(a), B = M(b);
  if (f < A || f > B) return null;
  const t = f - A;
  const col = TONE[tone];
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  const txt = (d: number) => interpolate(t, [d, d + 10], [0, 1], { ...clamp, easing: EASE });
  const stamp = spring({ frame: t - 30, fps: FPS, config: { damping: 10, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute", left: 40, right: 40, top: CARD_TOP, background: "white", borderRadius: 44, padding: "30px 34px 28px",
        boxShadow: "0 26px 70px rgba(8,20,40,0.38)", display: "flex", gap: 28, alignItems: "center",
        transformOrigin: "50% 0%", opacity: 1 - out,
        transform: `translateY(${(1 - inP) * 160 + out * 30}px) scale(${(0.9 + 0.1 * inP) * 0.8})`,
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 30, bottom: 30, width: 10, borderRadius: 5, background: col, transform: `scaleY(${txt(4)})` }} />
      <div style={{ flexShrink: 0 }}>{code === "food" ? <Food t={t} /> : <Triangle code={code} t={t} col={col} />}</div>
      <div style={{ flex: 1, fontFamily: INTER, color: NAVY }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, opacity: txt(8), transform: `translateX(${(1 - txt(8)) * 40}px)` }}>
          {short ? (
            <span style={{ fontFamily: BEBAS, fontSize: 96, lineHeight: 0.9, letterSpacing: 2 }}>{short}</span>
          ) : (
            <span style={{ fontFamily: BEBAS, fontSize: 70, lineHeight: 0.95 }}>{N("OVQAT UCHUN")}</span>
          )}
          <span style={{ fontSize: 30, fontWeight: 700, color: MUTED }}>{code === "food" ? "" : `#${code}`}</span>
        </div>
        <div style={{ fontSize: 32, fontWeight: 600, marginTop: 4, opacity: txt(12), transform: `translateX(${(1 - txt(12)) * 40}px)` }}>{N(full)}</div>
        <Meter v={SAFETY[code]} t={t} col={col} />
      </div>
      <div
        style={{
          position: "absolute", right: 30, top: -30, background: col, color: "white", fontFamily: INTER, fontWeight: 800, fontSize: 34,
          padding: "12px 26px", borderRadius: 30, boxShadow: "0 10px 24px rgba(0,0,0,0.22)",
          transform: `scale(${stamp}) rotate(${(1 - stamp) * 12 - 3}deg)`, opacity: stamp > 0.01 ? 1 : 0,
        }}
      >
        {N(verdict)}
      </div>
    </div>
  );
};

// ── captions: 2–3-word chunks ─────────────────────────────────────────────────
type Chunk = { from: number; to: number; text: string };
const CHUNKS: Chunk[] = PHRASES.flatMap((p) => {
  const w = N(p.text).split(" ");
  const n = Math.max(1, Math.round(w.length / 3));
  const per = Math.ceil(w.length / n);
  const out: Chunk[] = [];
  const total = p.text.length;
  let acc = 0;
  for (let k = 0; k < w.length; k += per) {
    const part = w.slice(k, k + per).join(" ");
    const from = p.from + ((p.to - p.from) * acc) / total;
    acc += part.length + 1;
    const to = p.from + ((p.to - p.from) * Math.min(acc, total)) / total;
    out.push({ from: M(Math.round(from)), to: M(Math.round(to)), text: part });
  }
  return out;
});
const HIDE: [number, number][] = [...CARDS.map(([, a, b]) => [M(a), M(b) + 2] as [number, number]), [M(CTA), M(MAIN_DURATION)]];

const Captions = () => {
  const f = useCurrentFrame();
  if (HIDE.some(([a, b]) => f >= a && f < b)) return null;
  const c = CHUNKS.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const t = f - c.from;
  const p = spring({ frame: t, fps: FPS, config: { damping: 12, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          fontFamily: INTER, fontWeight: 800, fontSize: 62, lineHeight: 1.15, color: "white", textAlign: "center", letterSpacing: -0.8,
          transform: `scale(${0.82 + 0.18 * p}) translateY(${(1 - p) * 14}px)`, opacity: Math.min(1, p * 1.5),
          textShadow: "0 3px 6px rgba(0,0,0,0.7), 0 0 28px rgba(0,0,0,0.45)",
        }}
      >
        {c.text}
      </div>
    </div>
  );
};

// hook captions (what he says, white) — no titles
const HookCaption = () => {
  const f = useCurrentFrame();
  if (f >= HOOK) return null;
  const first = f < 30;
  const t = first ? f : f - 30;
  const p = spring({ frame: t, fps: FPS, config: { damping: 11, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 60, right: 60, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block", fontFamily: INTER, fontWeight: 800, fontSize: 70, color: "white", letterSpacing: -1,
          transform: `scale(${0.8 + 0.2 * p})`, textShadow: "0 3px 8px rgba(0,0,0,0.8)",
        }}
      >
        {first ? N("Buni hech ishlatmang!") : N("Demak, bu xavfli.")}
      </span>
    </div>
  );
};

// ── ending: cheat-sheet + subscribe ───────────────────────────────────────────
const CheatSheet = () => {
  const f = useCurrentFrame();
  const A = M(CTA);
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const sub = spring({ frame: t - 70, fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <div
      style={{
        position: "absolute", left: 40, right: 40, top: CARD_TOP - 20, background: "white", borderRadius: 44, padding: "26px 30px 30px",
        boxShadow: "0 26px 70px rgba(8,20,40,0.38)", transformOrigin: "50% 0%", transform: `translateY(${(1 - inP) * 160}px) scale(${(0.9 + 0.1 * inP) * 0.8})`,
        fontFamily: INTER, color: NAVY,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: BEBAS, fontSize: 64, letterSpacing: 1 }}>{N("SAQLAB QO'YING")} 📌</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: MUTED }}>{N("bakalashka tagidagi belgilar")}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginTop: 16 }}>
        {CARDS.map(([code, , , short, , verdict, tone], i) => {
          const k = spring({ frame: t - 6 - i * 3, fps: FPS, config: { damping: 12, stiffness: 200 } });
          return (
            <div key={code} style={{ background: "#f4f7fb", borderRadius: 22, padding: "12px 8px 14px", textAlign: "center", transform: `scale(${k})`, borderBottom: `6px solid ${TONE[tone]}` }}>
              <div style={{ fontFamily: BEBAS, fontSize: 52, lineHeight: 1 }}>{code === "food" ? "🍷🍴" : code}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: MUTED }}>{short || N("ovqat")}</div>
              <div style={{ fontSize: 21, fontWeight: 700, color: TONE[tone], marginTop: 4, lineHeight: 1.1 }}>{N(verdict)}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
        <div
          style={{
            fontWeight: 800, fontSize: 34, padding: "14px 40px", borderRadius: 40, background: sub > 0.5 ? "#eef2f7" : NAVY, color: sub > 0.5 ? NAVY : "white",
            transform: `scale(${1 + Math.sin(Math.min(sub, 1) * Math.PI) * 0.08})`,
          }}
        >
          {sub > 0.5 ? N("✓ Obuna bo'ldingiz") : N("Obuna bo'ling")}
        </div>
      </div>
    </div>
  );
};

// ── camera ────────────────────────────────────────────────────────────────────
const Clip: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const [a, b] = CLIPS[i];
  const len = b - a;
  const [cx, chin] = (FACES as number[][])[i] ?? [540, 900];
  const z = interpolate(f, [0, len], i % 2 ? [1.06, 1.02] : [1.0, 1.045], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${cx}px ${chin - 250}px` }}>
      <Video src={F("plate.mp4")} muted trimBefore={a} />
    </AbsoluteFill>
  );
};

export const Plastik28: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [HOOK - 2, HOOK, HOOK + 9], [0, 0.9, 0], clamp);
  const musicVol = (fr: number) => 0.4 * interpolate(fr, [HOOK - 6, HOOK + 6, PLASTIK28_DURATION - 40, PLASTIK28_DURATION], [0.5, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={HOOK}>
        <Video src={F("hook.mp4")} muted />
      </Sequence>
      {CLIPS.map(([a, b, o], i) => (
        <Sequence key={i} from={M(o)} durationInFrames={b - a}>
          <Clip i={i} />
        </Sequence>
      ))}
      <Sequence from={M(CLIPS[CLIPS.length - 1][2] + CLIPS[CLIPS.length - 1][1] - CLIPS[CLIPS.length - 1][0])}>
        <Freeze frame={0}>
          <Video src={F("plate.mp4")} muted trimBefore={CLIPS[CLIPS.length - 1][1] - 2} />
        </Freeze>
      </Sequence>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.4) 100%)" }} />

      {CARDS.map((_, i) => (
        <SpecCard key={i} i={i} />
      ))}
      <CheatSheet />
      <HookCaption />
      <Captions />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />

      <Sequence durationInFrames={30}>
        <Audio src={F("voice.wav")} trimBefore={Math.round(65.72 * FPS)} />
      </Sequence>
      <Sequence from={30} durationInFrames={36}>
        <Audio src={F("voice.wav")} trimBefore={Math.round(46.12 * FPS)} />
      </Sequence>
      {CLIPS.map(([a, b, o], i) => (
        <Sequence key={i} from={M(o)} durationInFrames={b - a}>
          <Audio src={F("voice.wav")} trimBefore={a} />
        </Sequence>
      ))}
      <Audio name="Music: LoVibe (low)" src={F("music.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
