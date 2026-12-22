import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER, Phrase, StyleCaptions } from "../shared/StyleCaptions";
import { BEBAS, MONT } from "../med/ui";
// Graphics keep the standard Latin spelling (o‘, g‘, sh, ch); only the captions use the new alphabet (StyleCaptions).
const N = (s: string) => s;
import { at, BROLL, CLIPS, DURATION, END, r, TOTAL } from "./timeline";

/* "Boboqulov variativ maktabi" — education palette: deep navy, school-bus yellow, sky blue, notebook paper.
   Camera: one fixed framing, hard cuts only (no zoom, no blur — the face always stays sharp).
   All graphics sit under the chin; captions are the single white house style. */
const RAW = staticFile("v21/raw.mp4");
const VOICE = staticFile("v21/voice.wav");
const NAVY = "#14213D";
const YELLOW = "#FFC233";
const BLUE = "#2F80ED";
const RED = "#E85D5D";
const GREEN = "#22B07D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const sp = (f: number, fps: number, d = 0, cfg = { damping: 15, stiffness: 190 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));
const CAP_TOP = 1240;
const SHADOW = "0 22px 48px rgba(20,33,61,0.35)";

/* ---------- icons ---------- */
const Cap: React.FC<{ s: number; c?: string; c2?: string }> = ({ s, c = NAVY, c2 = YELLOW }) => (
  <svg width={s} height={s} viewBox="0 0 64 64">
    <path d="M32 10 2 24l30 14 30-14z" fill={c} />
    <path d="M14 30v12c0 5 8 10 18 10s18-5 18-10V30L32 38z" fill={c} opacity={0.9} />
    <path d="M58 25v16" stroke={c2} strokeWidth={3.5} strokeLinecap="round" />
    <circle cx={58} cy={43} r={4} fill={c2} />
  </svg>
);
const Ico: React.FC<{ name: string; s: number; c: string }> = ({ name, s, c }) => {
  const p = { fill: "none", stroke: c, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24">
      {name === "target" && (<><circle cx={12} cy={12} r={9} {...p} /><circle cx={12} cy={12} r={5} {...p} /><circle cx={12} cy={12} r={1.5} fill={c} /></>)}
      {name === "compass" && (<><circle cx={12} cy={12} r={9} {...p} /><path d="m15.5 8.5-2 5-5 2 2-5z" {...p} fill={c} /></>)}
      {name === "chat" && (<><path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" {...p} /><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2.5L16 18h-3" {...p} /></>)}
      {name === "pin" && (<><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" {...p} /><circle cx={12} cy={9.5} r={2.5} {...p} /></>)}
      {name === "check" && <path d="m5 12.5 4.5 4.5L19 7.5" {...p} strokeWidth={3.2} />}
      {name === "x" && <path d="M6 6l12 12M18 6 6 18" {...p} strokeWidth={3.2} />}
      {name === "star" && <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" {...p} fill={c} />}
    </svg>
  );
};

/* ---------- speaker + B-roll (hard cuts) ---------- */
const SpeakerClips: React.FC = () => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={RAW} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>
    ))}
  </>
);
const BR = BROLL.map((b) => ({ ...b, ...r(b.from, b.to) }));
const Broll: React.FC = () => (
  <>
    {BR.map((b, i) => (
      <Sequence key={i} name={`B-roll ${b.file}`} from={b.from} durationInFrames={b.to - b.from} layout="none">
        <AbsoluteFill>
          <Video src={staticFile(`v21/${b.file}.mp4`)} muted trimBefore={Math.round(b.trim * 30)} objectFit="cover" style={{ width: 1080, height: 1920 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,33,61,0.25) 0%, transparent 20%, transparent 55%, rgba(20,33,61,0.45) 100%)" }} />
        </AbsoluteFill>
      </Sequence>
    ))}
  </>
);

/* shared exit fade for overlays */
const useOut = (dur: number, n = 7) => interpolate(useCurrentFrame(), [dur - n, dur], [1, 0], clamp);
const Shade: React.FC<{ k?: number }> = ({ k = 1 }) => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 48%, rgba(20,33,61,0.35) 64%, rgba(20,33,61,0.6))", opacity: k }} />
);

/* ---------- 3 s title — the reference hook-plate format (as in the previous video), varied:
   two stacked plates with white borders — navy "SIZ KUTGAN" slides in from the left, a yellow "YANGILIK"
   plate from the right, slight opposite tilts, a cap badge pops on the corner. ---------- */
const PlateTitle: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur, 7);
  const k1 = sp(f, fps, 0, { damping: 14, stiffness: 210 });
  const k2 = sp(f, fps, 6, { damping: 13, stiffness: 210 });
  const badge = sp(f, fps, 14, { damping: 10, stiffness: 240 });
  const plate: React.CSSProperties = { border: "6px solid white", borderRadius: 24, boxShadow: SHADOW, fontFamily: BEBAS, lineHeight: 0.95, whiteSpace: "nowrap", letterSpacing: 2 };
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade k={0.7} />
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ ...plate, background: NAVY, color: "white", fontSize: 150, padding: "22px 44px 12px", transform: `translateX(${(1 - k1) * -700}px) rotate(-3deg)`, marginRight: 90 }}>
          {N("SIZ KUTGAN")}
        </div>
        <div style={{ position: "relative", marginTop: -14, marginLeft: 120, transform: `translateX(${(1 - k2) * 700}px) rotate(2deg)` }}>
          <div style={{ ...plate, background: YELLOW, color: NAVY, fontSize: 176, padding: "24px 48px 12px" }}>{N("YANGILIK")}</div>
          <div style={{ position: "absolute", right: -44, top: -52, width: 112, height: 112, borderRadius: 56, background: "white", boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${badge}) rotate(${(1 - badge) * -50 + 10}deg)` }}>
            <Cap s={72} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- experience counters: 15+ yil / o'nlab loyiha / yuzlab jamoa ---------- */
const Stats: React.FC<{ dur: number; at: number[] }> = ({ dur, at: ts }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const items = [
    { n: 15, plus: "+", lab: "yil tajriba" },
    { n: 10, plus: "+", lab: "loyihalar" },
    { n: 100, plus: "+", lab: "jamoalar" },
  ];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", top: 1190, left: 50, right: 50, display: "flex", gap: 22 }}>
        {items.map((it, i) => {
          const k = sp(f, fps, ts[i]);
          const cnt = Math.round(interpolate(f, [ts[i], ts[i] + 20], [0, it.n], { ...clamp, easing: EASE }));
          const active = f >= ts[i] && (i === 2 || f < ts[i + 1]);
          return (
            <div key={i} style={{ flex: 1, borderRadius: 26, padding: "26px 10px 24px", textAlign: "center", background: active ? YELLOW : "white", boxShadow: SHADOW, opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 60}px) scale(${active ? 1.04 : 1})` }}>
              <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 92, color: NAVY, lineHeight: 1, letterSpacing: -3 }}>
                {cnt}
                <span style={{ fontSize: it.plus === "+" ? 70 : 44, color: active ? NAVY : BLUE }}>{it.plus}</span>
              </div>
              <div style={{ height: 4, width: 60, borderRadius: 2, background: active ? NAVY : YELLOW, margin: "14px auto 12px" }} />
              <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 34, color: NAVY }}>{N(it.lab)}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- brand lockup: cap emblem + BOBOQULOV / VARIATIV MAKTABI, light sweep, drawn underline ---------- */
const Brand: React.FC<{ dur: number; tagAt?: number }> = ({ dur, tagAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const em = sp(f, fps, 0, { damping: 11, stiffness: 220 });
  const name = interpolate(f, [5, 17], [0, 1], { ...clamp, easing: EASE });
  const sub = sp(f, fps, 12);
  const line = interpolate(f, [14, 28], [0, 1], { ...clamp, easing: EASE });
  const sweep = interpolate(f, [16, 40], [-30, 130], clamp);
  const tag = tagAt === undefined ? 0 : sp(f, fps, tagAt);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", left: 60, right: 60, top: 1150, borderRadius: 34, background: NAVY, boxShadow: SHADOW, padding: "40px 40px 38px", overflow: "hidden", transform: `scale(${0.9 + 0.1 * em})`, opacity: Math.min(1, em * 2) }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px)", backgroundSize: "28px 28px" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)", transform: "skewX(-20deg)" }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ width: 170, height: 170, borderRadius: 40, background: YELLOW, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `rotate(${(1 - em) * -25}deg)` }}>
            <Cap s={124} />
          </div>
          <div>
            <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 84, color: "white", lineHeight: 1, letterSpacing: -1, clipPath: `inset(0 ${(1 - name) * 100}% 0 0)` }}>{N("BOBOQULOV")}</div>
            <div style={{ height: 6, borderRadius: 3, background: YELLOW, width: `${line * 100}%`, margin: "14px 0 12px" }} />
            <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 36, color: YELLOW, letterSpacing: 5 + (1 - sub) * 10, opacity: sub }}>{N("VARIATIV MAKTABI")}</div>
          </div>
        </div>
        {tagAt !== undefined && (
          <div style={{ position: "relative", marginTop: 28, paddingTop: 22, borderTop: "2px solid rgba(255,255,255,0.14)", display: "flex", alignItems: "center", gap: 16, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)` }}>
            <Ico name="star" s={40} c={YELLOW} />
            <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 44, color: "white" }}>{N("Katta maqsadlar sari yangi qadam")}</span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "Nega sifatli ta'lim qimmat? / Nega hamyonbop = sifatsiz?" → "Javobimiz bor" ---------- */
const Questions: React.FC<{ dur: number; q2: number; ans: number }> = ({ dur, q2, ans }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const rows = [
    { a: "Sifatli ta’lim", b: "qimmat", t: 0 },
    { a: "Hamyonbop ta’lim", b: "sifatsiz", t: q2 },
  ];
  const A = sp(f, fps, ans, { damping: 12, stiffness: 210 });
  const strike = (t: number) => interpolate(f, [ans + 4 + t, ans + 12 + t], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", top: 1140, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 18 }}>
        {rows.map((rw, i) => {
          const k = sp(f, fps, rw.t);
          const s = strike(i * 4);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 26px", borderRadius: 24, background: "white", boxShadow: SHADOW, opacity: Math.min(1, k * 1.6) * (1 - 0.35 * s), transform: `translateX(${(1 - k) * (i ? 80 : -80)}px)` }}>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: s > 0.5 ? RED : BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: 40, color: "white", flexShrink: 0 }}>
                {s > 0.5 ? <Ico name="x" s={34} c="white" /> : "?"}
              </div>
              <div style={{ position: "relative", fontFamily: MONT, fontWeight: 800, fontSize: 46, color: NAVY }}>
                {N(rw.a)} <span style={{ color: BLUE }}>=</span> <span style={{ color: RED }}>{N(rw.b)}</span>?
                <div style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 5, borderRadius: 3, background: RED, transform: `scaleX(${s})`, transformOrigin: "0 50%" }} />
              </div>
            </div>
          );
        })}
        <div style={{ alignSelf: "center", marginTop: 8, display: "flex", alignItems: "center", gap: 16, padding: "18px 40px", borderRadius: 999, background: YELLOW, boxShadow: SHADOW, opacity: Math.min(1, A * 1.6), transform: `scale(${0.6 + 0.4 * A})` }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: NAVY, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico name="check" s={34} c={YELLOW} /></div>
          <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 52, color: NAVY }}>{N("Bizda javob bor")}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- on the classroom B-roll: Sifatli / Zamonaviy / Tizimli + HAMYONBOP NARX ---------- */
const Values: React.FC<{ dur: number; ts: number[] }> = ({ dur, ts }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const big = sp(f, fps, ts[3], { damping: 12, stiffness: 210 });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ display: "flex", gap: 16 }}>
          {["Sifatli", "Zamonaviy", "Tizimli"].map((t, i) => {
            const k = sp(f, fps, ts[i]);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 24px 14px 14px", borderRadius: 999, background: "white", boxShadow: SHADOW, opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 40}px)` }}>
                <div style={{ width: 46, height: 46, borderRadius: 23, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico name="check" s={28} c="white" /></div>
                <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: NAVY }}>{N(t)}</span>
              </div>
            );
          })}
        </div>
        <div style={{ padding: "20px 48px", borderRadius: 26, background: YELLOW, boxShadow: SHADOW, transform: `rotate(-2deg) scale(${0.5 + 0.5 * big})`, opacity: Math.min(1, big * 1.6) }}>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 28, color: NAVY, letterSpacing: 4, textAlign: "center", opacity: 0.75 }}>{N("VA BULARNING BARCHASI")}</div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 76, color: NAVY, lineHeight: 1.05, textAlign: "center" }}>{N("HAMYONBOP NARXDA")}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- two pillars: Kuchli boshqaruv + Aniq maqsadlar → "loyiha" ---------- */
const Pillars: React.FC<{ dur: number; t2: number }> = ({ dur, t2 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const items = [
    { ic: "compass", t: "Kuchli", b: "boshqaruv", d: 0 },
    { ic: "target", t: "Aniq", b: "maqsadlar", d: t2 },
  ];
  const plus = sp(f, fps, t2 + 4);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", top: 1180, left: 60, right: 60, display: "flex", alignItems: "center", gap: 18 }}>
        {items.map((it, i) => {
          const k = sp(f, fps, it.d);
          return (
            <React.Fragment key={i}>
              {i === 1 && (
                <div style={{ width: 64, height: 64, borderRadius: 32, background: YELLOW, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: 48, color: NAVY, flexShrink: 0, transform: `scale(${plus})`, boxShadow: SHADOW }}>+</div>
              )}
              <div style={{ flex: 1, borderRadius: 28, background: i ? BLUE : NAVY, boxShadow: SHADOW, padding: "28px 26px", opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 60}px) rotate(${(1 - k) * (i ? 6 : -6)}deg)` }}>
                <div style={{ width: 80, height: 80, borderRadius: 22, background: "rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                  <Ico name={it.ic} s={54} c={YELLOW} />
                </div>
                <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,0.8)" }}>{N(it.t)}</div>
                <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 50, color: "white", lineHeight: 1.05 }}>{N(it.b)}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- invitation: TASHRIF BUYURING ---------- */
const Visit: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur, 6);
  const k = sp(f, fps, 0, { damping: 12, stiffness: 210 });
  const pin = sp(f, fps, 6, { damping: 9, stiffness: 260 });
  const pulse = 1 + 0.04 * Math.sin(f / 4) * Math.min(1, f / 12);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", top: 1200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "22px 50px 22px 24px", borderRadius: 999, background: YELLOW, boxShadow: SHADOW, transform: `scale(${(0.6 + 0.4 * k) * pulse})`, opacity: Math.min(1, k * 1.6) }}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - pin) * -40}px)` }}><Ico name="pin" s={46} c={YELLOW} /></div>
          <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 62, color: NAVY }}>{N("TASHRIF BUYURING")}</span>
        </div>
        <div style={{ display: "flex", gap: 14, opacity: interpolate(f, [8, 16], [0, 1], clamp) }}>
          {["Ko‘ring", "So‘rang", "Tanishing"].map((t) => (
            <div key={t} style={{ padding: "10px 22px", borderRadius: 999, background: "rgba(255,255,255,0.95)", fontFamily: INTER, fontWeight: 700, fontSize: 32, color: NAVY }}>✓ {N(t)}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "Har bir ota-ona bilan shaxsan o'zim" — chat card ---------- */
const Personal: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const k = sp(f, fps, 0);
  const b1 = sp(f, fps, 5);
  const b2 = sp(f, fps, 11);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", top: 1170, left: 70, right: 70, borderRadius: 30, background: "white", boxShadow: SHADOW, padding: "28px 30px", display: "flex", alignItems: "center", gap: 26, opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 50}px)` }}>
        <div style={{ width: 120, height: 120, borderRadius: 30, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><Ico name="chat" s={74} c="white" /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 32, color: "#6B7591" }}>{N("Har bir ota-ona bilan")}</div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 60, color: NAVY, lineHeight: 1.05 }}>{N("SHAXSAN SUHBAT")}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <div style={{ height: 14, width: 180, borderRadius: 7, background: "#E6ECF8", transform: `scaleX(${b1})`, transformOrigin: "0 50%" }} />
            <div style={{ height: 14, width: 110, borderRadius: 7, background: YELLOW, transform: `scaleX(${b2})`, transformOrigin: "0 50%" }} />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "tasodifga emas — to'g'ri tanlovga" ---------- */
const Choice: React.FC<{ dur: number; t2: number }> = ({ dur, t2 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = useOut(dur);
  const k1 = sp(f, fps, 0);
  const s1 = interpolate(f, [6, 14], [0, 1], clamp);
  const k2 = sp(f, fps, t2, { damping: 12, stiffness: 210 });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Shade />
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <div style={{ ...{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "white", letterSpacing: 4 }, opacity: k1 }}>{N("FARZANDINGIZ KELAJAGI")}</div>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14, padding: "16px 34px 16px 16px", borderRadius: 999, background: "white", boxShadow: SHADOW, opacity: Math.min(1, k1 * 1.6) * (1 - 0.4 * s1), transform: `scale(${0.8 + 0.2 * k1})` }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico name="x" s={32} c="white" /></div>
          <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 48, color: "#8792AA" }}>{N("Tasodif")}</span>
          <div style={{ position: "absolute", left: 84, right: 24, top: "50%", height: 5, borderRadius: 3, background: RED, transform: `scaleX(${s1})`, transformOrigin: "0 50%" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 44px 20px 20px", borderRadius: 999, background: YELLOW, boxShadow: SHADOW, opacity: Math.min(1, k2 * 1.6), transform: `scale(${0.6 + 0.4 * k2})` }}>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: NAVY, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico name="check" s={42} c={YELLOW} /></div>
          <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 64, color: NAVY }}>{N("To‘g‘ri tanlov")}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- end card (after the last word): the founder's quote, fully animated ---------- */
const QUOTE = [
  { t: "Men bugun shunchaki maktab ochayotganim yo‘q.", hl: [] as string[] },
  { t: "Men ota-onalar yillar davomida izlagan ta’lim modelini yaratishga kirishdim!", hl: ["ta’lim", "modelini"] },
];
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: IO });
  const drift = f * 0.6;
  let wi = 0;
  const sign = sp(f, fps, 118);
  return (
    <AbsoluteFill style={{ background: NAVY, clipPath: `circle(${bg * 130}% at 50% 70%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "72px 72px", backgroundPosition: `0 ${drift}px` }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, rgba(47,128,237,0.45), transparent 60%)" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 400 }}>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 240, color: YELLOW, lineHeight: 0.7, opacity: interpolate(f, [6, 16], [0, 1], clamp), transform: `translateY(${interpolate(f, [6, 18], [30, 0], { ...clamp, easing: EASE })}px)` }}>“</div>
        {QUOTE.map((q, qi) => (
          <div key={qi} style={{ display: "flex", flexWrap: "wrap", gap: "0 18px", marginTop: qi ? 46 : 10 }}>
            {N(q.t).split(" ").map((w, i) => {
              const d = 14 + wi++ * 4 + (qi ? 10 : 0);
              const k = interpolate(f, [d, d + 10], [0, 1], { ...clamp, easing: EASE });
              const isHl = q.hl.some((h) => N(h) === w.replace(/[!.,]/g, ""));
              return (
                <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: 8 }}>
                  <span style={{ display: "inline-block", fontFamily: MONT, fontWeight: qi ? 900 : 700, fontSize: qi ? 76 : 60, lineHeight: 1.15, color: isHl ? NAVY : qi ? "white" : "rgba(255,255,255,0.78)", background: isHl ? YELLOW : "transparent", borderRadius: 10, padding: isHl ? "0 10px" : 0, transform: `translateY(${(1 - k) * 90}px)`, opacity: k }}>{w}</span>
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, bottom: 240, display: "flex", alignItems: "center", gap: 24, opacity: sign, transform: `translateY(${(1 - sign) * 30}px)` }}>
        <div style={{ width: 110, height: 110, borderRadius: 28, background: YELLOW, display: "flex", alignItems: "center", justifyContent: "center" }}><Cap s={78} /></div>
        <div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 54, color: "white", lineHeight: 1 }}>{N("BOBOQULOV")}</div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 28, color: YELLOW, letterSpacing: 5, marginTop: 8 }}>{N("VARIATIV MAKTABI")}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- captions (house style, one colour) ---------- */
const PH: [number, string, number][] = [
  [3.0, "e’lon qilish vaqti keldi.", 4.53],
  [9.25, "va bizneslarni rivojlantirish", 11.3], [11.34, "hamda tizimlashtirish ortidan,", 13.2], [13.25, "men bugun yangi bosqichni", 14.55], [14.58, "boshlayapman.", 15.38],
  [17.82, "Men ta’lim sohasidagi", 19.03], [19.05, "eng katta muammolardan biriga", 20.6], [20.62, "yechim taklif qilmoqchiman.", 22.42],
  [37.04, "Bu shunchaki yangi maktab emas.", 38.98], [39.07, "Bu ta’limga yangicha yondashuv.", 41.44],
  [46.44, "Hurmatli ota-onalar,", 48.05], [48.1, "meni tinglash uchun emas,", 49.52], [49.56, "o‘z ko‘zingiz bilan ko‘rish,", 51.82],
  [51.87, "savollaringizga javob olish", 53.72], [53.76, "va maktabimiz bilan tanishish uchun", 55.68],
  [57.9, "Har bir ota-ona bilan", 59.05], [61.13, "Farzandingiz kelajagi", 62.4],
];
const PHRASES: Phrase[] = PH.map(([a, text, b]) => ({ from: at(a), to: at(b), text }));

const S: React.FC<{ name: string; r: { from: number; to: number }; children: React.ReactNode }> = ({ name, r: rr, children }) => (
  <Sequence name={name} from={rr.from} durationInFrames={rr.to - rr.from}>{children}</Sequence>
);
const d = (x: { from: number; to: number }) => x.to - x.from;
const rel = (sec: number, x: { from: number }) => at(sec) - x.from;
const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const A = {
  title: r(0, 3.0),
  stats: r(4.6, 9.2),
  brand: r(15.62, 17.5),
  qs: r(23.02, 31.06),
  values: r(31.33, 36.78),
  pillars: r(41.68, 46.3),
  visit: r(55.7, 57.9),
  personal: r(59.05, 61.13),
  choice: r(62.4, 65.13),
  brand2: r(65.13, 69.38),
  end: { from: DURATION, to: TOTAL },
};
const HIDE: [number, number][] = Object.values(A).map((x) => [x.from, x.to]);
const CUTS = BR.flatMap((b) => [b.from, b.to]);
// speaker-to-speaker cuts left by removed pauses (not hidden by B-roll): soft light flash + swoosh so the jump reads as a transition
const JUMPS = CLIPS.slice(1).map((c) => c.out).filter((c) => !BR.some((b) => c > b.from && c < b.to) && !BR.some((b) => Math.abs(c - b.from) < 2 || Math.abs(c - b.to) < 2));
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  const j = JUMPS.find((c) => f >= c - 2 && f < c + 5);
  if (j === undefined) return null;
  const k = interpolate(f - j, [-2, 0, 5], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 85% 15%, rgba(255,240,210,0.9), rgba(255,255,255,0.35) 45%, transparent 75%)", opacity: 0.55 * k, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "white", opacity: 0.12 * k }} />
    </AbsoluteFill>
  );
};
const WH = ["rm-whoosh", "whoosh", "rm-whip"];

export const Maktab: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <AbsoluteFill style={{ filter: "contrast(1.03) saturate(1.03)" }}>
      <SpeakerClips />
    </AbsoluteFill>
    <Broll />
    <CutFlash />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />

    <S name="Sarlavha: SIZ KUTGAN YANGILIK" r={A.title}><PlateTitle dur={d(A.title)} /></S>
    <S name="Tajriba: 15+ / o'nlab / yuzlab" r={A.stats}><Stats dur={d(A.stats)} at={[rel(4.69, A.stats), rel(6.64, A.stats), rel(8.08, A.stats)]} /></S>
    <S name="Brend: Boboqulov variativ maktabi" r={A.brand}><Brand dur={d(A.brand)} /></S>
    <S name="Savollar → javob bor" r={A.qs}><Questions dur={d(A.qs)} q2={rel(26.1, A.qs)} ans={rel(29.62, A.qs)} /></S>
    <S name="Sifatli / Zamonaviy / Tizimli / Hamyonbop" r={A.values}><Values dur={d(A.values)} ts={[rel(31.57, A.values), rel(32.29, A.values), rel(33.17, A.values), rel(34.53, A.values)]} /></S>
    <S name="Kuchli boshqaruv + aniq maqsadlar" r={A.pillars}><Pillars dur={d(A.pillars)} t2={rel(43.13, A.pillars)} /></S>
    <S name="Tashrif buyuring" r={A.visit}><Visit dur={d(A.visit)} /></S>
    <S name="Shaxsan suhbat" r={A.personal}><Personal dur={d(A.personal)} /></S>
    <S name="Tasodif emas — to'g'ri tanlov" r={A.choice}><Choice dur={d(A.choice)} t2={rel(63.34, A.choice)} /></S>
    <S name="Brend + shior" r={A.brand2}><Brand dur={d(A.brand2) + 8} tagAt={rel(67.16, A.brand2)} /></S>
    <S name="Yakuniy ekran: iqtibos" r={A.end}><EndCard /></S>

    {/* sound design */}
    <Sfx name="rm-whoosh" f={A.title.from} v={0.25} />
    <Sfx name="rm-whip" f={A.title.from + 6} v={0.2} />
    <Sfx name="pop" f={A.title.from + 14} v={0.22} />
    {[4.69, 6.64, 8.08].map((s, i) => <Sfx key={`st${i}`} name="tick" f={at(s)} v={0.25} />)}
    <Sfx name="riser" f={A.brand.from - 20} v={0.12} />
    <Sfx name="ding" f={A.brand.from + 4} v={0.22} />
    <Sfx name="pop" f={A.qs.from} v={0.22} />
    <Sfx name="pop" f={at(26.1)} v={0.22} />
    <Sfx name="buzz" f={at(29.62) + 4} v={0.07} />
    <Sfx name="rm-ding" f={at(29.62) + 2} v={0.25} />
    {[31.57, 32.29, 33.17].map((s, i) => <Sfx key={`v${i}`} name="pop" f={at(s)} v={0.2} />)}
    <Sfx name="ding" f={at(34.53)} v={0.2} />
    <Sfx name="pop" f={A.pillars.from} v={0.2} />
    <Sfx name="pop" f={at(43.13)} v={0.2} />
    <Sfx name="rm-mouse-click" f={A.visit.from + 6} v={0.35} />
    <Sfx name="sms" f={A.personal.from + 4} v={0.18} />
    <Sfx name="buzz" f={A.choice.from + 8} v={0.07} />
    <Sfx name="ding" f={at(63.34)} v={0.22} />
    <Sfx name="riser" f={A.brand2.from - 20} v={0.12} />
    <Sfx name="ding" f={A.brand2.from + 4} v={0.2} />
    <Sfx name="rm-whoosh" f={A.end.from - 4} v={0.3} />
    {CUTS.map((c, i) => <Sfx key={`c${i}`} name={WH[i % 3]} f={c - 3} v={0.12} />)}
    {JUMPS.map((c, i) => <Sfx key={`j${i}`} name={i % 2 ? "whoosh" : "rm-whoosh"} f={c - 4} v={0.16} />)}

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    {/* music sits under the voice, then lifts for the end card */}
    <Audio name="Music: Gabrielis - Princeps Caeli (from 3:05, beat-aligned to the cuts)" src={staticFile("v21/music.wav")} volume={(fr) => (fr < DURATION ? 0.42 : interpolate(fr, [DURATION, DURATION + 15, TOTAL - 25, TOTAL], [0.42, 0.85, 0.85, 0], clamp))} />
  </AbsoluteFill>
);

export const MAKTAB_DURATION = TOTAL;
export { END };
