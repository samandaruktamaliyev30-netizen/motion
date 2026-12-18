import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, CLIPS, DURATION, FACE, LOW, M, RULE_TIMES, SHOTS, SLATES, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Cta, Five, Money, Order, Relatives, Roles, Rules, Title } from "./Motion";

const RAW = staticFile("v17/raw.mp4");
const RAW_CLOSE = staticFile("v17/raw_close.mp4");
const VOICE = staticFile("v17/voice.wav");
const GRADE = "contrast(1.04) saturate(1.02)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SpeakerClips: React.FC<{ src: string }> = ({ src }) => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={src} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>
    ))}
  </>
);

const COVER = [...BROLL.map((b) => b.r), ...Object.values(SLATES)];
const Camera: React.FC = () => {
  const f = useCurrentFrame();
  for (const s of COVER) if (f >= s.from + 1 && f < s.to - 1 && !(s === SLATES.rule && f < s.from + 12)) return null;
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const [a, , s] = SHOTS[idx < 0 ? SHOTS.length - 1 : idx];
  const k = a > 0 ? interpolate(f - a, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + k * 0.05})`, transformOrigin: `540px ${FACE.cy}px`, filter: `${GRADE} blur(${k * 5}px)` }}>
      <SpeakerClips src={s > 1.05 ? RAW_CLOSE : RAW} />
    </AbsoluteFill>
  );
};

/* B-roll: hard cut in with the same 6-frame settle as speaker cuts, very slow push-in. */
const BRoll: React.FC<{ src: string; dur: number; trim: number }> = ({ src, dur, trim }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const push = interpolate(f, [0, dur], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${(1 + k * 0.05) * push})`, filter: `blur(${k * 5}px) contrast(1.03)` }}>
      <Video src={staticFile(src)} muted trimBefore={Math.round(trim * 30)} objectFit="cover" style={{ width: 1080, height: 1920 }} />
    </AbsoluteFill>
  );
};

const S: React.FC<{ name: string; r: { from: number; to: number }; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={r.to - r.from}>{children}</Sequence>
);
const d = (r: { from: number; to: number }) => r.to - r.from;
const rel = (sec: number, r: { from: number }) => at(sec) - r.from;
const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const HIDE: [number, number][] = [[TITLE.from, TITLE.to], ...[...Object.values(SLATES), ...Object.values(M)].map((r) => [r.from, r.to] as [number, number])];
const ROLE_AT = [7.17, 7.6, 8.64].map((s) => rel(s, M.roles));
const RULES_AT = RULE_TIMES.map((t) => t - M.rules.from);
const CUTS = [...SHOTS.slice(1).map(([a]) => a), ...BROLL.map((b) => b.r.from), ...BROLL.map((b) => b.r.to)];

export const Tizimsiz: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    {BROLL.map((b, i) => (
      <S key={i} name={`B-roll ${b.src}`} r={b.r}><BRoll src={b.src} dur={d(b.r)} trim={b.trim} /></S>
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.28) 60%, rgba(0,0,0,0.28) 80%, transparent 92%)" }} />

    <MarkerCaptions phrases={PHRASES} top={LOW + 20} hide={HIDE} />

    <S name="Sarlavha: TIZIMSIZ BOSHQARILGAN BIZNES" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="1 milliard aylanma" r={M.money}><Money dur={d(M.money)} /></S>
    <S name="Ega = menejer = boshqaruvchi" r={M.roles}><Roles dur={d(M.roles)} at={ROLE_AT} /></S>
    <S name="Qarindoshlar buyruq beradi" r={M.relatives}><Relatives dur={d(M.relatives)} /></S>
    <S name="5 odam → 5 xil ish (B-roll ustida)" r={M.five}><Five dur={d(M.five)} /></S>
    <S name="3 qoida" r={M.rules}><Rules dur={d(M.rules)} at={RULES_AT} /></S>
    <S name="Slate: boshliqlar soni emas, tartib muhim" r={SLATES.rule}><Order dur={d(SLATES.rule)} tartibAt={rel(60.1, SLATES.rule)} /></S>
    <S name="CTA obuna" r={M.cta}><Cta dur={d(M.cta)} tapAt={rel(63.2, M.cta)} /></S>

    {CUTS.map((a, i) => <Sfx key={`cut${i}`} name="rm-whoosh" f={a - 3} v={0.15} />)}
    <Sfx name="rm-whip" f={2} v={0.25} />
    <Sfx name="bass" f={18} v={0.3} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={`m${i}`} name="tick" f={M.money.from + 4 + i * 6} v={0.12} />)}
    <Sfx name="rm-ding" f={M.money.from + 40} v={0.2} />
    {ROLE_AT.map((x, i) => <Sfx key={`r${i}`} name="pop" f={M.roles.from + x} v={0.25} />)}
    {[0, 1, 2, 3].map((i) => <Sfx key={`o${i}`} name="sms" f={M.relatives.from + 30 + i * 18} v={0.14} />)}
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`f${i}`} name="pop" f={M.five.from + 10 + i * 12} v={0.22} />)}
    <Sfx name="rm-whoosh" f={M.rules.from - 2} v={0.22} />
    {RULES_AT.map((x, i) => <Sfx key={`q${i}`} name="rm-switch" f={M.rules.from + x} v={0.3} />)}
    {RULES_AT.slice(1).map((x, i) => <Sfx key={`c${i}`} name="ding" f={M.rules.from + x + 2} v={0.18} />)}
    <Sfx name="rm-whip" f={SLATES.rule.from - 2} v={0.3} />
    <Sfx name="rm-shutter-modern" f={at(60.1) - 12} v={0.3} />
    <Sfx name="bass" f={at(60.1)} v={0.4} />
    <Sfx name="rm-mouse-click" f={at(63.2)} v={0.45} />
    <Sfx name="ding" f={at(63.2) + 6} v={0.22} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: Laurent Zen - Intro (The XX), past" src={staticFile("v17/music.wav")} volume={(fr) => 0.45 * Math.min(1, (DURATION - fr) / 45)} />
  </AbsoluteFill>
);

export const TIZIMSIZ_DURATION = DURATION;
