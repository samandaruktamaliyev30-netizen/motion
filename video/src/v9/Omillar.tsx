import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, BROLL_END, CLIPS, DURATION, FACE, LOW, M, MUSIC_TRIM, SHOTS, TITLE, CLOSE_TX, CLOSE_W } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Benefit, Cta, Factor, Title, TwoFaces } from "./Motion";

const RAW = staticFile("v9/raw.mp4");
const RAW_CLOSE = staticFile("v9/raw_close.mp4");
const VOICE = staticFile("v9/voice.wav");
const GRADE = "contrast(1.06) saturate(1.04) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.96) brightness(0.95)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;


/* Speaker camera — reference style: hard cuts; every jump cut is hidden by switching framing (wide ↔ close-up).
   Wide shots: the normal frame with a gentle push. Close-ups: a separate sharp 4K-cut source, completely still
   (no tracking, no zoom) so nothing shimmers or shakes. */
const SpeakerClips: React.FC<{ src: string; width: number }> = ({ src, width }) => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={src} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width, height: 1920 }} />
      </Sequence>
    ))}
  </>
);
const Camera: React.FC = () => {
  const f = useCurrentFrame();
  // fully hidden under the B-roll block → skip decoding the speaker there (big render-time saving)
  if (f >= BROLL[0].r.from && f < BROLL_END) return null;
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const i = idx < 0 ? SHOTS.length - 1 : idx;
  const [a, b, s0, s1] = SHOTS[i];
  if (s0 > 1.1) {
    return (
      <AbsoluteFill style={{ filter: GRADE, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: CLOSE_TX[i], top: 0, width: CLOSE_W, height: 1920 }}>
          <SpeakerClips src={RAW_CLOSE} width={CLOSE_W} />
        </div>
      </AbsoluteFill>
    );
  }
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `540px ${FACE.cy}px`, filter: GRADE }}>
      <SpeakerClips src={RAW} width={1080} />
    </AbsoluteFill>
  );
};

/* B-roll clip — reference style: plain hard cut in and out, slow push inside the shot. */
const BRollClip: React.FC<{ src: string; dur: number; pos?: string; bw?: boolean }> = ({ src, dur, pos = "50% 50%", bw }) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [1.0, 1.06]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, filter: bw ? "grayscale(1) contrast(1.25) brightness(0.92)" : BGRADE }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


const S: React.FC<{ name: string; r: { from: number; to: number }; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={r.to - r.from}>
    {children}
  </Sequence>
);
const d = (r: { from: number; to: number }) => r.to - r.from;
const rel = (sec: number, r: { from: number }) => at(sec) - r.from;

const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const HIDE: [number, number][] = [[TITLE.from, TITLE.to], ...Object.values(M).map((r) => [r.from, r.to] as [number, number])];

export const Omillar: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />

    {BROLL.map((b, i) => (
      <S key={b.name} name={b.name} r={b.r}>
        <BRollClip src={b.src} dur={d(b.r)} bw={b.bw} />
      </S>
    ))}

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.38) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 25%, transparent 50%, rgba(0,0,0,0.32) 64%, rgba(0,0,0,0.2) 100%)" }} />

    <MarkerCaptions phrases={PHRASES} top={LOW + 10} hide={HIDE} />

    <S name="Sarlavha: KIM BILAN BIZNES QURIB BÖLMAYDI" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="1 · Xatosini tan olmaydi" r={M.f1}><Factor dur={d(M.f1)} n={1} label="Xatosini tan olmaydi" /></S>
    <S name="2 · Mavqega qarab baholaydi" r={M.f2}><Factor dur={d(M.f2)} n={2} label="Odamni mavqeiga qarab baholaydi" /></S>
    <S name="Insonni emas — manfaatni" r={M.benefit}><Benefit dur={d(M.benefit)} second={rel(29.72, M.benefit)} /></S>
    <S name="3 · O'rganishni istamaydi" r={M.f3}><Factor dur={d(M.f3)} n={3} label="O‘rganishni istamaydi" /></S>
    <S name="4 · So'zida turmaydi" r={M.f4}><Factor dur={d(M.f4)} n={4} label="So‘zida turmaydi" /></S>
    <S name="5 · O'zini turlicha tutadi" r={M.f5}>
      <Factor dur={d(M.f5)} n={5} label="O‘zini turlicha tutadi">
        <TwoFaces a={rel(57.82, M.f5)} b={rel(58.56, M.f5)} />
      </Factor>
    </S>
    <S name="CTA: izohlarda yozing" r={M.cta}><Cta dur={d(M.cta)} /></S>

    {/* sound design */}
    <Sfx name="bass" f={2} v={0.4} />
    <Sfx name="rm-whoosh" f={TITLE.to - 10} v={0.55} />
    {[M.f1, M.f2, M.f3, M.f4, M.f5].map((r, i) => (
      <React.Fragment key={i}>
        <Sfx name="pop" f={r.from} v={0.45} />
        <Sfx name="tick" f={r.from + 8} v={0.3} />
      </React.Fragment>
    ))}
    <Sfx name="rm-switch" f={M.benefit.from + 14} v={0.35} />
    <Sfx name="rm-mouse-click" f={M.cta.from + 50} v={0.45} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} />
      </Sequence>
    ))}
    <Audio name="Music: my head is empty - slowed + reverb (Kimyo papkasidan)" src={staticFile("v9/music.wav")} trimBefore={MUSIC_TRIM} volume={0.9} />
  </AbsoluteFill>
);

export const OMILLAR_DURATION = DURATION;
