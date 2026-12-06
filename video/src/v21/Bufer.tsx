import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CLIPS, DURATION, FREEZE, M, MAIN, PHRASES } from "./data";

// v21 "Bufer va pH" skit. No intro text. Comedy beats: slow push-in on the teacher while the student
// repeats the question, a buzzer plus a crash zoom on the "neytral desak bo‘ladimi?" question, a flash
// at each take change (2019 → 2021 → 2026 boards), a blinking green box on CH3COOH while it is asked about, then the teacher walks
// off → freeze frame → "Directed by Robert B. Weide" credits clip (user's file).
// Voice levelled to a normal level (dynaudnorm + gain + limiter). Cheerful music, low.
const F = (p: string) => staticFile(`v21/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CAP_TOP = 1130; // chin ≤ 1009 at zoom 1 (≈ 960 median), zooms anchor on the face
const FACE = "900px 640px";
const GREEN = "#22e05a";

const zoomAt = (f: number) => {
  // slow push while the student asks again
  const push = interpolate(f, [M.push1.from, M.push1.to], [0, 0.16], clamp) * (f < M.push1.to ? 1 : 0);
  const back = f >= M.push1.to && f < M.push1.to + 8 ? interpolate(f, [M.push1.to, M.push1.to + 8], [0.16, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  // crash zoom on his face after the "neutral?" question, holds while he gives up
  const crash = f >= M.face.from && f < M.face.to ? interpolate(f, [M.face.from, M.face.from + 5], [0, 0.3], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 0;
  return 1 + push + back + crash;
};

const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shake = f >= M.face.from && f < M.face.from + 10 ? Math.sin(f * 7) * 10 * (1 - (f - M.face.from) / 10) : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px) scale(${zoomAt(f)})`, transformOrigin: FACE }}>
      {children}
    </AbsoluteFill>
  );
};

// blinking green box on "(CH3COOH)" (camera is on a tripod: fixed position in the plate)
const Mark: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - M.mark.from;
  const draw = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const blink = 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(t * 0.55));
  const per = 2 * (186 + 78);
  const bob = Math.sin(t * 0.35) * 8;
  return (
    <AbsoluteFill>
      <svg style={{ position: "absolute", left: 186, top: 894, overflow: "visible", filter: `drop-shadow(0 0 10px ${GREEN})` }} width={186} height={78}>
        <rect x={2} y={2} width={182} height={74} rx={16} fill="rgba(34,224,90,0.12)" stroke={GREEN} strokeWidth={5} strokeDasharray={per} strokeDashoffset={(1 - draw) * per} opacity={draw < 1 ? 1 : blink} />
      </svg>
      {/* small arrow pointing at it */}
      <svg style={{ position: "absolute", left: 380 + bob, top: 960 + bob * 0.6, overflow: "visible", opacity: draw }} width={90} height={90} viewBox="0 0 90 90">
        <path d="M80 80 L22 22" stroke={GREEN} strokeWidth={9} strokeLinecap="round" />
        <path d="M14 14 L48 18 L18 48 Z" fill={GREEN} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.max(...[M.cut1, M.cut2, M.take2].map((c) => interpolate(f, [c.from - 2, c.from, c.to], [0, 0.85, 0], clamp)));
  return <AbsoluteFill style={{ backgroundColor: "white", opacity: o, pointerEvents: "none" }} />;
};

// frozen last frame, slowly pushing in and desaturating, while the credits music starts
const FreezeShot: React.FC = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, FREEZE], [1, 1.12], clamp);
  const fade = interpolate(f, [FREEZE - 5, FREEZE], [1, 0], clamp);
  const last = CLIPS[CLIPS.length - 1];
  return (
    <AbsoluteFill style={{ opacity: fade, filter: `saturate(${1 - 0.5 * (f / FREEZE)}) contrast(1.05)` }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: FACE }}>
        <Freeze frame={0}>
          <Video src={F("plate.mp4")} muted trimBefore={last[1] - 1} />
        </Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SFX: [number, string, number][] = [
  [M.push1.to, "rm-whip.wav", 0.3],
  [M.dumb.to - 2, "buzz.wav", 0.35],
  [M.face.from, "bass.wav", 0.4],
  [M.cut1.from - 3, "rm-whoosh.wav", 0.3],
  [M.cut2.from - 3, "rm-whoosh.wav", 0.3],
  [M.take2.from - 3, "rm-whoosh.wav", 0.4],
  [M.mark.from, "pop.wav", 0.3],
];

export const Bufer: React.FC = () => {
  const f = useCurrentFrame();
  const musicVol = interpolate(f, [0, 10, MAIN - 12, MAIN], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Sequence name="Main" durationInFrames={MAIN}>
        <Camera>
          {CLIPS.map(([a, b, o], i) => (
            <Video key={i} name={`Clip ${i + 1}`} src={F("plate.mp4")} muted trimBefore={a} from={o} durationInFrames={b - a} />
          ))}
          {f >= M.mark.from && <Mark />}
        </Camera>
        <Flash />
        <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={52} />
      </Sequence>

      <Sequence name="Freeze" from={MAIN} durationInFrames={FREEZE}>
        <FreezeShot />
      </Sequence>
      <Sequence name="Credits meme" from={MAIN + FREEZE} durationInFrames={DURATION - MAIN - FREEZE}>
        <AbsoluteFill style={{ backgroundColor: "black", justifyContent: "center" }}>
          <div style={{ position: "absolute", left: -324, top: 474, width: 1728, height: 972 }}>
            <Video src={F("meme.mp4")} muted trimBefore={FREEZE} style={{ width: 1728, height: 972 }} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: Freedom (instrumental, low)" src={F("music.wav")} volume={musicVol} />
      <Sequence name="Credits music" from={MAIN}>
        <Audio src={F("meme.wav")} />
      </Sequence>
      {SFX.map(([fr, file, v], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} name={`sfx ${file}`}>
          <Audio src={staticFile(`sfx/${file}`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const BUFER_DURATION = DURATION;
