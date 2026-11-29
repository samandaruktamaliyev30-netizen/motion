import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CUT, DURATION, M, NEW_AT, OLD_AT, PHRASES, SCALE_AT } from "./data";
import { Balance, Cta, Hook, NewFormat, OldFormat, Stamp, Vignette } from "./Motion";

// "Sertifikat formati o‘zgaradimi?" — the voice is untouched (no cleaning, no level change); only the
// greeting at the start is cut.
// and the face is untouched (no zoom, no grade; HDR→SDR conversion only). Motion cards below the chin.
const F = (p: string) => staticFile(`v14/${p}`);
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;
const CAP_TOP = 1110; // chin ≈ 950, max 1037
const HIDE: [number, number][] = Object.values(M).map((r) => [r.from, r.to] as [number, number]);
const CLICK = 40;

const SFX: [number, string, number][] = [
  [M.hook.from, "rm-whoosh.wav", 0.35],
  [M.hook.from + 24, "pop.wav", 0.3],
  [M.stamp.from + 6, "bass.wav", 0.4],
  [M.old.from, "rm-whoosh.wav", 0.3],
  ...OLD_AT.slice(1).map((x) => [M.old.from + x, "tick.wav", 0.4] as [number, string, number]),
  [M.neu.from, "rm-whoosh.wav", 0.3],
  ...NEW_AT.slice(1).map((x) => [M.neu.from + x + 4, "pop.wav", 0.35] as [number, string, number]),
  [M.scale.from, "rm-switch.wav", 0.3],
  [M.cta.from + CLICK, "rm-mouse-click.wav", 0.5],
];

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

export const Format: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Video name="Main" src={F("main.mp4")} muted trimBefore={CUT} />
    <Vignette />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />
    <S name="HOOK: format o‘zgaradimi?" r={M.hook}><Hook dur={d(M.hook)} /></S>
    <S name="Tasdiqlanmagan" r={M.stamp}><Stamp dur={d(M.stamp)} /></S>
    <S name="Avvalgi format 35·5·3" r={M.old}><OldFormat dur={d(M.old)} at={OLD_AT} /></S>
    <S name="Yangi format 35·10·2" r={M.neu}><NewFormat dur={d(M.neu)} at={NEW_AT} /></S>
    <S name="Foydali / zararli" r={M.scale}><Balance dur={d(M.scale)} at={SCALE_AT} /></S>
    <S name="CTA" r={M.cta}><Cta dur={d(M.cta)} clickAt={CLICK} /></S>

    <Audio name="Voice (original, untouched)" src={F("voice.wav")} trimBefore={CUT} />
    <Audio name="Music: LoVibe (quiet)" src={F("music.wav")} />
    {SFX.map(([fr, file, v], i) => (
      <Sequence key={i} from={fr} durationInFrames={50} name={`sfx ${file}`}>
        <Audio src={staticFile(`sfx/${file}`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const FORMAT_DURATION = DURATION;
