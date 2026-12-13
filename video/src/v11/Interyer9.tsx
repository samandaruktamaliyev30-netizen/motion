import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { CAP_TOP, CIRCLE, DURATION, MUSIC_VOL, SC, SFX, STEP } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Asos, Backdrop, Cta, Eff, Hook, Less, Save, Three, Tip1, Tip2 } from "./Scenes";
import { BRASS, cl, FOREST, ICheck, INK, k, MONT, MUTED, N, PAPER, PAPER2, spr } from "./kit";

const F = (p: string) => staticFile(`v11/${p}`);
const GRADE = "contrast(1.05) saturate(0.97) brightness(1.03)";
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

/** Speaker in a round frame at the top-left edge, brass ring = video progress. */
const SpeakerCircle: React.FC = () => {
  const f = useCurrentFrame();
  const s = spr(f, 0, 14);
  const { cx, cy, r } = CIRCLE;
  const prog = f / DURATION;
  const R2 = r + 16;
  const C = 2 * Math.PI * R2;
  return (
    <div style={{ position: "absolute", left: cx - r - 30, top: cy - r - 30, width: 2 * r + 60, height: 2 * r + 60, transform: `scale(${0.94 + 0.06 * s})` }}>
      <svg width={2 * r + 60} height={2 * r + 60} style={{ position: "absolute", inset: 0 }}>
        <circle cx={r + 30} cy={r + 30} r={R2} stroke={PAPER2} strokeWidth={7} fill="none" />
        <circle cx={r + 30} cy={r + 30} r={R2} stroke={BRASS} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={`${C * prog} ${C}`} transform={`rotate(-90 ${r + 30} ${r + 30})`} />
      </svg>
      <div style={{ position: "absolute", left: 30, top: 30, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", boxShadow: "0 24px 50px rgba(60,45,20,0.28)", background: "#ccc" }}>
        <Video src={F("face.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover", filter: GRADE, transform: "scale(1.04)" }} />
      </div>
      {/* live dot */}
      <div style={{ position: "absolute", left: 2 * r - 6, top: 2 * r - 6, width: 40, height: 40, borderRadius: "50%", background: FOREST, border: `5px solid ${PAPER}`, opacity: 0.6 + 0.4 * Math.sin(f / 6) }} />
    </div>
  );
};

/** Header beside the round frame: brand line, title, three step pills. */
const Header: React.FC = () => {
  const f = useCurrentFrame();
  const st = STEP(f);
  const steps = ["Loyiha", "Arxitektura", "Moslash"];
  return (
    <div style={{ position: "absolute", left: 440, top: 150, width: 610 }}>
      <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 24, letterSpacing: 4, color: MUTED, opacity: 0.4 + 0.6 * k(f, 0, 10) }}>{N("A.D.C · QURILISH")}</div>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 54, lineHeight: 1.05, color: INK, marginTop: 8, transform: `translateX(${(1 - k(f, 0, 14)) * 30}px)` }}>
        {N("3 ta muhim")}
        <br />
        <span style={{ color: FOREST }}>tavsiya</span>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
        {steps.map((t, i) => {
          const active = st === i;
          const done = st > i;
          const p = 0.3 + 0.7 * k(f, 4 + i * 3, 14 + i * 3);
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 18px", borderRadius: 999, background: active ? FOREST : done ? "rgba(35,87,74,0.12)" : "rgba(26,29,33,0.06)", color: active ? "white" : done ? FOREST : MUTED, fontFamily: "Inter", fontWeight: 700, fontSize: 22, opacity: p, transform: `translateY(${(1 - p) * 20}px) scale(${active ? 1.06 : 1})` }}>
              {done ? <ICheck size={22} color={FOREST} w={3.4} /> : <span>{i + 1}</span>}
              <span>{N(t)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

export const Interyer9: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <Backdrop />

      <S name="1 Hook: xarajat va vaqt" r={SC.hook}><Hook dur={d(SC.hook)} /></S>
      <S name="2 Uchta muhim tavsiya" r={SC.three}><Three dur={d(SC.three)} /></S>
      <S name="3 Eng muhimi: to‘g‘ri loyiha" r={SC.asos}><Asos dur={d(SC.asos)} /></S>
      <S name="4 01 Arxitektura loyihasi" r={SC.tip1}><Tip1 dur={d(SC.tip1)} /></S>
      <S name="5 Xarajatlarning oldini oladi" r={SC.save}><Save dur={d(SC.save)} /></S>
      <S name="6 02 Moslashtirish" r={SC.tip2}><Tip2 dur={d(SC.tip2)} /></S>
      <S name="7 Muammolar kamayadi" r={SC.less}><Less dur={d(SC.less)} /></S>
      <S name="8 Samarali jarayon" r={SC.eff}><Eff dur={d(SC.eff)} /></S>
      <S name="9 CTA obuna" r={SC.cta}><Cta dur={d(SC.cta)} /></S>

      <Header />
      <SpeakerCircle />
      <StyleCaptions phrases={PHRASES} top={CAP_TOP} scale={0.8} />

      <AbsoluteFill style={{ backgroundColor: PAPER, opacity: interpolate(useCurrentFrame(), [DURATION - 10, DURATION], [0, 1], cl), pointerEvents: "none" }} />

      <Audio name="Voice (tekislangan)" src={F("voice.wav")} />
      {SFX.map(([at, file, vol], i) => (
        <Sequence key={i} name={`sfx ${file}`} from={at} durationInFrames={60}>
          <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
        </Sequence>
      ))}
      <Audio name="Music: Gabrielis – Princeps Caeli" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
    </AbsoluteFill>
  );
};

export const INTERYER9_DURATION = DURATION;
