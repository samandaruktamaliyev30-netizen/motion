import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { APLUS_UP, ARITH_HIT, DURATION, M, PCT_LIT, PHRASES, SKILL_B } from "./data";
import { APlus, Arith, Cta, Fewer, Guess, HideAns, Hook, Keep, Percent, Rasch, Skill, Ten, Vignette, Zero } from "./Motion";

// "Sertifikat formati — 2-qism": same treatment as part 1 — the voice is untouched (no cuts, no cleaning,
// no level change), the face is untouched (no zoom, no grade). Motion cards below the chin.
const F = (p: string) => staticFile(`v15/${p}`);
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;
const CAP_TOP = 1120; // chin ≈ 975, p95 1055
const HIDE: [number, number][] = Object.values(M).map((r) => [r.from, r.to] as [number, number]);
const CLICK = 46;

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const SFX: [number, string, number][] = [
  ...Object.entries(M)
    .filter(([k]) => k !== "cta")
    .map(([, r]) => [r.from, "rm-whoosh.wav", 0.28] as [number, string, number]),
  [M.pct.from + PCT_LIT, "pop.wav", 0.35],
  [M.guess.from + 26, "buzz.wav", 0.2],
  [M.zero.from + 56, "pop.wav", 0.35],
  [M.skill.from + SKILL_B, "pop.wav", 0.35],
  [M.arith.from + 14, "buzz.wav", 0.2],
  [M.keep.from + 26, "bass.wav", 0.35],
  [M.aplus.from + APLUS_UP, "rm-ding.wav", 0.25],
  [M.cta.from + CLICK, "rm-mouse-click.wav", 0.5],
];

export const Format2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Video name="Main (uncut)" src={F("main.mp4")} muted />
    <Vignette />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />

    <S name="HOOK: 2-qism" r={M.hook}><Hook dur={d(M.hook)} /></S>
    <S name="25% (4 variant)" r={M.pct}><Percent dur={d(M.pct)} lit={PCT_LIT} /></S>
    <S name="Taxmin ishlamaydi" r={M.guess}><Guess dur={d(M.guess)} /></S>
    <S name="10 javobsiz masala" r={M.ten}><Ten dur={d(M.ten)} /></S>
    <S name="Rash modeli" r={M.rasch}><Rasch dur={d(M.rasch)} /></S>
    <S name="0 yoki yechim" r={M.zero}><Zero dur={d(M.zero)} /></S>
    <S name="Yodlash → ko‘nikma" r={M.skill}><Skill dur={d(M.skill)} b={SKILL_B} /></S>
    <S name="Arifmetik xato" r={M.arith}><Arith dur={d(M.arith)} hit={ARITH_HIT} /></S>
    <S name="Variantlarni tashlamang" r={M.keep}><Keep dur={d(M.keep)} /></S>
    <S name="Javobini yopib ishlang" r={M.hideAns}><HideAns dur={d(M.hideAns)} /></S>
    <S name="A+/A qadri oshadi" r={M.aplus}><APlus dur={d(M.aplus)} up={APLUS_UP} /></S>
    <S name="Yuqori sertifikatlar kamayadi" r={M.fewer}><Fewer dur={d(M.fewer)} /></S>
    <S name="CTA: jo‘nating" r={M.cta}><Cta dur={d(M.cta)} clickAt={CLICK} /></S>

    <Audio name="Voice (original, untouched)" src={F("voice.wav")} />
    <Audio name="Music: LoVibe (quiet)" src={F("music.wav")} />
    {SFX.map(([fr, file, v], i) => (
      <Sequence key={i} from={fr} durationInFrames={50} name={`sfx ${file}`}>
        <Audio src={staticFile(`sfx/${file}`)} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const FORMAT2_DURATION = DURATION;
