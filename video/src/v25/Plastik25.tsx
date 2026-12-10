import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet } from "../kiut2/alphabet";
import { CARDS, CLIPS, CTA, DURATION, PHRASES, TAIL, Tone } from "../v24/data";
import { FoodIcon, Recycle } from "../v24/Plastik24";
import FACES from "./faces.json";

// v25 — same footage as v24 ("Plastik idish belgilari"), new style (user: other style, other music, better edit).
// • Camera: every pause-cut is a punch-in jump cut on the face; the file's own take changes get a fast zoom-blur whip.
// • Hook: white sticker title over the cola shot (no captions under it).
// • Each code: a white sticker card with a coloured badge, and a verdict "stamp" that slams in with a small shake.
// • A 1–7 tracker at the very bottom fills up as he goes through the codes.
// • Captions: word-chunk style, big and bold, white (no colour), fixed below the chin, hidden under graphics.
// Music: Metro Boomin "Superhero" instrumental, kept well under the voice.
const F = (p: string) => staticFile(`v24/${p}`);
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const CAP_TOP = 1190; // chin ≤ ~1130
const INK = "#18243a";
const TONE: Record<Tone, string> = { ok: "#21a35b", bad: "#e04848", warn: "#e3a01a", cold: "#2f86d6" };
const HOOK_END = 88; // speech starts at 3.0 s
const isWhip = (i: number) => i > 0 && CLIPS[i][0] === CLIPS[i - 1][1]; // contiguous source = the file's own take change
const STAMPS = CARDS.map(([, a]) => a + 20);

const shakeAt = (f: number) => {
  for (const s of STAMPS) {
    const t = f - s;
    if (t >= 0 && t < 8) return Math.sin(t * 9) * 7 * (1 - t / 8);
  }
  return 0;
};

// ── camera ─────────────────────────────────────────────────────────────────────
const Clip: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const [a, b] = CLIPS[i];
  const len = b - a;
  const [fx, fy] = FACES[i] as number[];
  const base = i % 2 === 0 ? interpolate(f, [0, len], [1.0, 1.035]) : interpolate(f, [0, len], [1.09, 1.11]);
  const w = isWhip(i) ? interpolate(f, [0, 7], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${base + 0.18 * w})`, transformOrigin: `${fx}px ${fy}px`, filter: w > 0.01 ? `blur(${w * 14}px)` : undefined }}>
      <Video src={F("plate.mp4")} muted trimBefore={a} />
    </AbsoluteFill>
  );
};

const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const sh = shakeAt(f);
  const last = CLIPS[CLIPS.length - 1];
  return (
    <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
      {CLIPS.map(([a, b, o], i) => (
        <Sequence key={i} name={`Clip ${i + 1}`} from={o} durationInFrames={b - a}>
          <Clip i={i} />
        </Sequence>
      ))}
      <Sequence name="Hold last frame" from={DURATION - TAIL}>
        <AbsoluteFill style={{ transform: `scale(${(CLIPS.length - 1) % 2 === 0 ? 1.035 : 1.11})`, transformOrigin: `${FACES[CLIPS.length - 1][0]}px ${FACES[CLIPS.length - 1][1]}px` }}>
          <Freeze frame={0}>
            <Video src={F("plate.mp4")} muted trimBefore={last[1] - 1} />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

// ── white sticker card ─────────────────────────────────────────────────────────
const Sticker: React.FC<{ children: React.ReactNode; rot: number; style?: React.CSSProperties }> = ({ children, rot, style }) => (
  <div style={{ background: "white", borderRadius: 30, boxShadow: "0 22px 60px rgba(0,0,0,0.35)", transform: `rotate(${rot}deg)`, ...style }}>{children}</div>
);

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f, fps: 30, config: { damping: 11, stiffness: 170 } });
  const out = interpolate(f, [HOOK_END - 8, HOOK_END], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const lines: [string, number, number][] = [
    [N("BAKALASHKANI QAYTA"), 84, 5],
    [N("ISHLATSA BO‘LADIMI?"), 120, 10],
  ];
  return (
    <div style={{ position: "absolute", top: 1390, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - out }}>
      <Sticker rot={-3 + (1 - pop) * -8} style={{ padding: "26px 48px 18px", textAlign: "center", transform: `rotate(${-3 + (1 - pop) * -8}deg) scale(${(0.5 + 0.5 * pop) * (1 - out * 0.2)})` }}>
        {lines.map(([t, s, d], i) => {
          const k = interpolate(f, [d, d + 9], [0, 1], { ...clamp, easing: EASE });
          return (
            <div key={i} style={{ overflow: "hidden" }}>
              <div style={{ fontFamily: BEBAS, fontSize: s, lineHeight: 0.98, letterSpacing: 1.5, color: INK, WebkitTextStroke: `${i ? 2.4 : 1.6}px ${INK}`, transform: `translateY(${(1 - k) * 100}%)` }}>{t}</div>
            </div>
          );
        })}
      </Sticker>
    </div>
  );
};

const CodeCard: React.FC<{ n: number; code: string; len: number; short: string; name: string; verdict: string; tone: Tone }> = ({ n, code, len, short, name, verdict, tone }) => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f, fps: 30, config: { damping: 13, stiffness: 160 } });
  const out = interpolate(f, [len - 7, len], [0, 1], clamp);
  const t1 = interpolate(f, [6, 16], [0, 1], { ...clamp, easing: EASE });
  const stamp = interpolate(f, [20, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const c = TONE[tone];
  const food = code === "food";
  const rot = n % 2 ? -2 : 2;
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - out }}>
      <Sticker
        rot={rot}
        style={{
          width: 900,
          padding: 22,
          display: "flex",
          alignItems: "center",
          gap: 26,
          transform: `translateY(${(1 - pop) * 120 + out * 30}px) rotate(${rot * pop}deg) scale(${0.8 + 0.2 * pop})`,
        }}
      >
        <div style={{ width: 190, height: 190, borderRadius: 24, background: c, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `inset 0 -6px 0 rgba(0,0,0,0.12)` }}>
          {food ? <FoodIcon f={f} /> : <Recycle code={code} f={f} />}
        </div>
        <div style={{ flex: 1, position: "relative", minHeight: 190, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {!food && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 14, opacity: t1, transform: `translateX(${(1 - t1) * 30}px)` }}>
              <div style={{ fontFamily: BEBAS, fontSize: 108, lineHeight: 0.92, color: INK, WebkitTextStroke: `2px ${INK}` }}>{short}</div>
              <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 26, letterSpacing: 2, color: "#7a8597" }}>{code === "7" ? "7 · BOSHQA" : `${code}-BELGI`}</div>
            </div>
          )}
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: food ? 42 : 32, lineHeight: 1.15, color: food ? INK : "#4a5568", opacity: t1, marginTop: 2 }}>{N(name)}</div>
          {/* verdict stamp */}
          <div
            style={{
              alignSelf: "flex-start",
              marginTop: 14,
              padding: "4px 18px 0",
              border: `5px solid ${c}`,
              borderRadius: 12,
              fontFamily: BEBAS,
              fontSize: 54,
              lineHeight: 1.05,
              letterSpacing: 2,
              color: c,
              transform: `rotate(-5deg) scale(${2.2 - 1.2 * stamp})`,
              opacity: stamp,
              transformOrigin: "left center",
            }}
          >
            {N(verdict).toUpperCase()}
          </div>
        </div>
      </Sticker>
    </div>
  );
};

// 1–7 + food tracker that fills as he goes
const Tracker: React.FC = () => {
  const f = useCurrentFrame();
  const show = interpolate(f, [CARDS[0][1] - 10, CARDS[0][1], CTA - 10, CTA], [0, 1, 1, 0], clamp);
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1780, display: "flex", justifyContent: "center", gap: 12, opacity: show, transform: `translateY(${(1 - show) * 40}px)` }}>
      {CARDS.map(([code, a, , , , , tone]) => {
        const k = spring({ frame: f - a - 20, fps: 30, config: { damping: 12, stiffness: 180 } });
        const on = f >= a + 20;
        const active = f >= a && f < a + 140;
        return (
          <div
            key={code}
            style={{
              width: 92,
              height: 64,
              borderRadius: 18,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: BEBAS,
              fontSize: 42,
              paddingTop: 4,
              color: on ? "white" : "rgba(255,255,255,0.85)",
              background: on ? TONE[tone] : "rgba(20,28,40,0.45)",
              border: `2px solid ${on ? "white" : "rgba(255,255,255,0.5)"}`,
              boxShadow: active ? "0 0 0 4px rgba(255,255,255,0.9), 0 8px 24px rgba(0,0,0,0.35)" : "0 6px 18px rgba(0,0,0,0.3)",
              transform: `scale(${on ? 0.85 + 0.15 * k : 1}) translateY(${active ? -6 : 0}px)`,
              backdropFilter: "blur(10px)",
            }}
          >
            {code === "food" ? "🍷" : code}
          </div>
        );
      })}
    </div>
  );
};

// big word-chunk captions (white, no colour)
type Chunk = { from: number; to: number; text: string };
const CHUNKS: Chunk[] = PHRASES.flatMap((p) => {
  const words = N(p.text).split(" ");
  const groups: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    const len = [...cur, w].join(" ").length;
    if (cur.length && (cur.length >= 3 || len > 18)) {
      groups.push(cur);
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length) groups.push(cur);
  const total = groups.reduce((s, g) => s + g.join(" ").length + 1, 0);
  let acc = 0;
  return groups.map((g) => {
    const from = p.from + Math.round(((p.to - p.from) * acc) / total);
    acc += g.join(" ").length + 1;
    return { from, to: p.from + Math.round(((p.to - p.from) * acc) / total), text: g.join(" ") };
  });
});

const ChunkCaptions: React.FC<{ hide: [number, number][] }> = ({ hide }) => {
  const f = useCurrentFrame();
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const c = CHUNKS.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const t = f - c.from;
  const k = spring({ frame: t, fps: 30, config: { damping: 14, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 60, right: 60, textAlign: "center" }}>
      <span
        style={{
          display: "inline-block",
          fontFamily: INTER,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.12,
          letterSpacing: -1,
          color: "white",
          transform: `scale(${0.82 + 0.18 * k}) translateY(${(1 - k) * 14}px)`,
          opacity: Math.min(1, k * 1.6),
          textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 0 26px rgba(0,0,0,0.6)",
          WebkitTextStroke: "1.5px rgba(0,0,0,0.35)",
        }}
      >
        {c.text}
      </span>
    </div>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const pop = spring({ frame: f, fps: 30, config: { damping: 13, stiffness: 160 } });
  const click = 62;
  const done = f >= click;
  const press = f >= click - 3 && f < click + 3 ? 0.93 : 1;
  const cur = interpolate(f, [34, click - 2], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 10, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Sticker rot={-2} style={{ padding: "26px 40px 30px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `translateY(${(1 - pop) * 120}px) rotate(${-2 * pop}deg) scale(${0.8 + 0.2 * pop})` }}>
        <div style={{ fontFamily: BEBAS, fontSize: 70, lineHeight: 1, color: INK, WebkitTextStroke: `1.5px ${INK}`, textAlign: "center" }}>{N("FOYDALI BO‘LSA — YAQINLARINGIZGA JO‘NATING")}</div>
        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, padding: "14px 44px", borderRadius: 40, transform: `scale(${press})`, color: done ? INK : "white", background: done ? "#eef1f5" : INK, border: `2px solid ${INK}` }}>
            {done ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
          </div>
          <svg width={54} height={54} viewBox="0 0 24 24" style={{ position: "absolute", left: 220 + (1 - cur) * 260, top: 40 + (1 - cur) * 90, opacity: cur * interpolate(f, [click + 14, click + 22], [1, 0], clamp) }}>
            <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14 21 L11 14 L17 14 Z" fill="white" stroke={INK} strokeWidth={1.2} />
          </svg>
        </div>
      </Sticker>
    </div>
  );
};

export const Plastik25: React.FC = () => {
  const f = useCurrentFrame();
  const hide: [number, number][] = [[0, HOOK_END], ...CARDS.map(([, a, b]) => [a, b] as [number, number]), [CTA, DURATION]];
  const musicVol = 0.5 * interpolate(f, [0, 8, DURATION - 30, DURATION], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      <Camera />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.25) 68%, rgba(0,0,0,0.35) 100%)" }} />
      <ChunkCaptions hide={hide} />
      <Tracker />
      <Sequence name="Hook" durationInFrames={HOOK_END}>
        <Hook />
      </Sequence>
      {CARDS.map(([code, a, b, s, n, v, t], i) => (
        <Sequence key={code} name={`Card ${code}`} from={a} durationInFrames={b - a}>
          <CodeCard n={i} code={code} len={b - a} short={s} name={n} verdict={v} tone={t} />
        </Sequence>
      ))}
      <Sequence name="CTA" from={CTA}>
        <Cta />
      </Sequence>

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: Superhero (instrumental, low)" src={F("music2.wav")} volume={musicVol} />
      <Sequence name="sfx hook" from={2} durationInFrames={40}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.25} />
      </Sequence>
      {CLIPS.map(([, , o], i) =>
        isWhip(i) ? (
          <Sequence key={`w${i}`} name={`sfx whip ${i}`} from={Math.max(0, o - 4)} durationInFrames={30}>
            <Audio src={staticFile("sfx/rm-whip.wav")} volume={0.18} />
          </Sequence>
        ) : null,
      )}
      {CARDS.map(([code, a]) => (
        <React.Fragment key={`s${code}`}>
          <Sequence name={`sfx pop ${code}`} from={a} durationInFrames={30}>
            <Audio src={staticFile("sfx/pop.wav")} volume={0.18} />
          </Sequence>
          <Sequence name={`sfx stamp ${code}`} from={a + 20} durationInFrames={40}>
            <Audio src={staticFile("sfx/bass.wav")} volume={0.22} />
          </Sequence>
        </React.Fragment>
      ))}
      <Sequence name="sfx click" from={CTA + 60} durationInFrames={30}>
        <Audio src={staticFile("sfx/rm-mouse-click.wav")} volume={0.3} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const PLASTIK25_DURATION = DURATION;
