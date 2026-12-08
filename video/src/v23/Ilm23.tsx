import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { BEBAS } from "../med/ui";
import { Audio, Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { BROLL, CARDS, CLIPS, CTA, DURATION, PHRASES, TAIL } from "./data";
import { CleanCaptions } from "./SkyCaptions";

// v23 "Ilm bilan bilimning farqi". Calm sky-blue motion design to suit the teacher.
// 0–3.4 s: students' classroom shots (no teacher) under a big title, which leaves after 3 s.
// Each difference gets a BILIM | ILM card under the chin (captions hidden while it shows).
// Every cut — ours and the file's own take changes — gets a soft dissolve. Music: Echo Sax End, low.
const F = (p: string) => staticFile(`v23/${p}`);
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const CAP_TOP = 1170; // chin ≤ 1118 in the plate (≈1040 typical)
const ORIGIN = "540px 760px";
const HOOK = BROLL[0][1];
const INK = "#2a3446";
const BLUE = "#2f8fd1"; // chemistry light blue, deep enough to read on white — accent only

const zoom = (f: number) => 1 + 0.04 * (f / DURATION);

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

const Plate: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom(f)})`, transformOrigin: ORIGIN }}>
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
};

// one B-roll shot (students only), cross-fading in/out, slow push
const Shot: React.FC<{ src: number; len: number; fadeIn?: number; fadeOut?: number }> = ({ src, len, fadeIn = 6, fadeOut = 6 }) => {
  const f = useCurrentFrame();
  const o = Math.min(fadeIn ? interpolate(f, [0, fadeIn], [0, 1], clamp) : 1, fadeOut ? interpolate(f, [len - fadeOut, len], [1, 0], clamp) : 1);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${interpolate(f, [0, len], [1.0, 1.06])})` }}>
      <Video src={F("broll.mp4")} muted trimBefore={Math.round(src * 30)} />
    </AbsoluteFill>
  );
};

// ── 0–3.4 s hook: classroom montage + big title ──────────────────────────────
const HOOK_SHOTS: [number, number][] = [
  [21.5, 34], // wide, students from the front
  [15.5, 34], // girls listening
  [18.6, HOOK - 68], // boy in maroon, smiling
];

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const exit = interpolate(f, [HOOK - 10, HOOK], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const pop = spring({ frame: f, fps: 30, config: { damping: 12, stiffness: 170 } });
  let at = 0;
  return (
    <AbsoluteFill>
      {HOOK_SHOTS.map(([src, len], i) => {
        const from = at;
        at += len;
        return (
          <Sequence key={i} from={from} durationInFrames={len + (i < HOOK_SHOTS.length - 1 ? 5 : 0)} name={`Hook shot ${i + 1}`}>
            <Shot src={src} len={len + (i < HOOK_SHOTS.length - 1 ? 5 : 0)} fadeIn={i ? 5 : 0} fadeOut={0} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,0.25) 100%)" }} />
      {/* title card in the user's sample style: white rounded card, tilted, dark condensed caps */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", opacity: 1 - exit }}>
        <div
          style={{
            background: "white",
            borderRadius: 34,
            padding: "30px 56px 22px",
            boxShadow: "0 22px 60px rgba(0,0,0,0.35)",
            transform: `rotate(${-3 + (1 - pop) * -6}deg) scale(${(0.6 + 0.4 * pop) * (1 - exit * 0.15)})`,
            textAlign: "center",
          }}
        >
          {[
            ["ILM BILAN", 92, 4],
            ["BILIMNING FARQI", 150, 9],
          ].map(([txt, size, d], i) => {
            const k = interpolate(f, [(d as number), (d as number) + 9], [0, 1], { ...clamp, easing: EASE });
            return (
              <div key={i} style={{ overflow: "hidden" }}>
                <div
                  style={{
                    fontFamily: BEBAS,
                    fontSize: size as number,
                    lineHeight: 0.95,
                    letterSpacing: 1.5,
                    color: INK,
                    WebkitTextStroke: `${i ? 2.5 : 1.8}px ${INK}`,
                    transform: `translateY(${(1 - k) * 100}%)`,
                  }}
                >
                  {txt as string}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── BILIM | ILM comparison card ───────────────────────────────────────────────
const Card: React.FC<{ n: number; len: number; bilim: string; ilm: string }> = ({ n, len, bilim, ilm }) => {
  const f = useCurrentFrame();
  const inK = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EASE });
  const outK = interpolate(f, [len - 8, len], [1, 0], clamp);
  const l = interpolate(f, [5, 17], [0, 1], { ...clamp, easing: EASE });
  const r = interpolate(f, [12, 24], [0, 1], { ...clamp, easing: EASE });
  const div = interpolate(f, [6, 20], [0, 1], { ...clamp, easing: EASE });
  const ilmText = N(ilm).split(/(USTOZ)/);
  const label = (txt: string, c: string) => (
    <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 5, color: c, marginBottom: 10 }}>{txt}</div>
  );
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: inK * outK }}>
      <div
        style={{
          position: "relative",
          width: 930,
          borderRadius: 30,
          padding: "22px 34px 30px",
          transform: `translateY(${(1 - inK) * 30 + (1 - outK) * 16}px) scale(${0.96 + 0.04 * inK})`,
          background: "white",
          backdropFilter: "blur(18px) saturate(1.2)",
          boxShadow: "0 18px 50px rgba(0,0,0,0.30)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
          <div
            style={{
              fontFamily: INTER,
              fontWeight: 700,
              fontSize: 24,
              letterSpacing: 4,
              color: BLUE,
              padding: "6px 18px",
              borderRadius: 20,
              border: `2px solid ${BLUE}`,
            }}
          >
            {n}-FARQ
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "stretch" }}>
          <div style={{ flex: 1, textAlign: "center", opacity: l, transform: `translateX(${(1 - l) * -40}px)` }}>
            {label("BILIM", "#7d8899")}
            <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, lineHeight: 1.15, color: INK }}>{N(bilim)}</div>
          </div>
          <div style={{ width: 2, margin: "4px 26px", background: `linear-gradient(180deg, rgba(47,143,209,0), ${BLUE}, rgba(47,143,209,0))`, transform: `scaleY(${div})` }} />
          <div style={{ flex: 1, textAlign: "center", opacity: r, transform: `translateX(${(1 - r) * 40}px)` }}>
            {label("ILM", BLUE)}
            <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, lineHeight: 1.15, color: INK }}>
              {ilmText.map((s, i) =>
                s === "USTOZ" ? (
                  <span key={i} style={{ color: BLUE, fontWeight: 800 }}>
                    {s}
                  </span>
                ) : (
                  <span key={i}>{s}</span>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── CTA: question + comment + subscribe ───────────────────────────────────────
const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EASE });
  const typed = N("Mening ustozim — ...");
  const chars = Math.floor(interpolate(f, [18, 58], [0, typed.length], clamp));
  const click = 78;
  const done = f >= click;
  const press = f >= click - 3 && f < click + 3 ? 0.94 : 1;
  const cursorK = interpolate(f, [56, click - 2], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k }}>
      <div
        style={{
          position: "relative",
          width: 930,
          borderRadius: 30,
          padding: "26px 34px 30px",
          transform: `translateY(${(1 - k) * 30}px)`,
          background: "white",
          backdropFilter: "blur(18px) saturate(1.2)",
          boxShadow: "0 18px 50px rgba(0,0,0,0.30)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 46, color: INK, textAlign: "center" }}>
          {N("Sizning")} <span style={{ color: BLUE }}>{N("ustozingiz")}</span> {N("kim bo‘lgan?")}
        </div>
        <div
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "16px 22px",
            borderRadius: 18,
            background: "#f1f4f8",
            border: "1px solid #dfe5ee",
            fontFamily: INTER,
            fontWeight: 500,
            fontSize: 34,
            color: INK,
          }}
        >
          💬 {typed.slice(0, chars)}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: BLUE }}>|</span>
        </div>
        <div style={{ position: "relative" }}>
          <div
            style={{
              fontFamily: INTER,
              fontWeight: 700,
              fontSize: 36,
              padding: "14px 40px",
              borderRadius: 40,
              transform: `scale(${press})`,
              color: done ? BLUE : "white",
              background: done ? "rgba(47,143,209,0.10)" : BLUE,
              border: `2px solid ${BLUE}`,
            }}
          >
            {done ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
          </div>
          <svg
            width={54}
            height={54}
            viewBox="0 0 24 24"
            style={{ position: "absolute", left: 200 + (1 - cursorK) * 260, top: 40 + (1 - cursorK) * 90, opacity: cursorK * interpolate(f, [click + 14, click + 22], [1, 0], clamp) }}
          >
            <path d="M4 2 L4 19 L8.5 15 L11.5 22 L14 21 L11 14 L17 14 Z" fill="white" stroke="#0a1828" strokeWidth={1.2} />
          </svg>
        </div>
      </div>
    </div>
  );
};

export const Ilm23: React.FC = () => {
  const f = useCurrentFrame();
  const hide: [number, number][] = [[0, HOOK], ...CARDS.map(([, a, b]) => [a, b] as [number, number]), [CTA, DURATION]];
  const musicVol = 0.8 * interpolate(f, [0, 12, DURATION - 30, DURATION], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a1828" }}>
      <Plate />

      {BROLL.slice(1).map(([a, b, src], i) => (
        <Sequence key={i} name={`B-roll ${i + 1}`} from={a} durationInFrames={b - a}>
          <Shot src={src as number} len={b - a} fadeIn={i === 2 ? 4 : 7} fadeOut={i === 1 ? 4 : 7} />
        </Sequence>
      ))}

      <Sequence name="Hook" durationInFrames={HOOK + 9}>
        <AbsoluteFill style={{ opacity: interpolate(f, [HOOK, HOOK + 9], [1, 0], clamp) }}>
          <Hook />
        </AbsoluteFill>
      </Sequence>

      {/* soft vignette at the bottom so the cards and captions read well */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.28) 66%, rgba(0,0,0,0.12) 85%)", pointerEvents: "none" }} />

      <CleanCaptions phrases={PHRASES} top={CAP_TOP} size={46} hide={hide} />

      {CARDS.map(([n, a, b, bl, il]) => (
        <Sequence key={n} name={`Card ${n}`} from={a} durationInFrames={b - a}>
          <Card n={n} len={b - a} bilim={bl} ilm={il} />
        </Sequence>
      ))}
      <Sequence name="CTA" from={CTA}>
        <Cta />
      </Sequence>

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: Echo Sax End (low)" src={F("music.wav")} volume={musicVol} />
      <Sequence name="sfx title" from={3} durationInFrames={60}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} />
      </Sequence>
      {CARDS.map(([n, a]) => (
        <Sequence key={`s${n}`} name={`sfx card ${n}`} from={a} durationInFrames={40}>
          <Audio src={staticFile("sfx/rm-whoosh.wav")} volume={0.12} />
        </Sequence>
      ))}
      <Sequence name="sfx click" from={CTA + 76} durationInFrames={30}>
        <Audio src={staticFile("sfx/rm-mouse-click.wav")} volume={0.35} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const ILM23_DURATION = DURATION;
