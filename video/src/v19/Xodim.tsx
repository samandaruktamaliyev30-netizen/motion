import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { at, CLIPS, DURATION, FACE, r, SHOTS, SLATE, TOTAL } from "./timeline";

/* Reference format (standing-expert reel): tiny white word captions on the chest, white rounded tags and
   bullet lists beside the speaker, and white "timeline" slates where the live speaker shrinks into a card
   on a navy line with numbered tips, the camera pans along it, then the card grows back to full screen. */
const RAW = staticFile("v19/raw.mp4");
const VOICE = staticFile("v19/voice.wav");
const NAVY = "#1E2A4A";
const BG = "#F3F4F7";
const MUTED = "#8C93A3";
const GREEN = "#1FA971";
const RED = "#E5484D";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const SH = "0 2px 6px rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.35)";
const sp = (f: number, fps: number, d = 0, cfg = { damping: 15, stiffness: 200 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));
const ui = (size: number, weight = 600, color = NAVY): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color, lineHeight: 1.18 });

/* ---------- camera: no wide/close jumps — a slow continuous push-in / pull-out that alternates per take ---------- */
const zoomAt = (f: number) => {
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const i = idx < 0 ? SHOTS.length - 1 : idx;
  const [a, b] = SHOTS[i];
  const z0 = i % 2 === 0 ? 1.0 : 1.07;
  const z1 = i % 2 === 0 ? 1.07 : 1.0;
  return z0 + (z1 - z0) * interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
};
const softCut = (f: number) => {
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  if (idx <= 0) return 0;
  return interpolate(f - SHOTS[idx][0], [0, 5], [4, 0], clamp);
};

const SpeakerClips: React.FC<{ src: string }> = ({ src }) => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={src} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>
    ))}
  </>
);

/* ---------- white timeline slate ---------- */
const GAP = 760; // distance between tip cards on the line
const THUMB = { w: 640, h: 500, x: 220, y: 380 };
const LINE_Y = 1040;
const TIPS = [
  { title: "Vazifa va javobgarlikni aniq belgilang", btn: "Aniq vazifa" },
  { title: "Mehnat va natijaga yarasha maosh + bonus", btn: "Adolatli maosh" },
  { title: "Fikrini eshiting, hurmat bilan munosabat", btn: "Hurmat" },
];

const slateState = (f: number) => {
  const { r: rr, tips } = SLATE;
  if (f < rr.from || f >= rr.to) return null;
  const t = f - rr.from;
  const d = rr.to - rr.from;
  const amt = Math.min(interpolate(t, [0, 14], [0, 1], { ...clamp, easing: IO }), interpolate(t, [d - 14, d], [1, 0], { ...clamp, easing: IO }));
  const pan = interpolate(f, [tips[1] - 8, tips[1] + 14], [0, 1], { ...clamp, easing: IO }) + interpolate(f, [tips[2] - 8, tips[2] + 14], [0, 1], { ...clamp, easing: IO });
  return { t, d, amt, pan };
};

/* The numbered cards under the still speaker card: they slide like a carousel (active one big, neighbours tilt away). */
const Track: React.FC<{ pan: number; t: number; amt: number }> = ({ pan, t, amt }) => {
  const enter = interpolate(t, [10, 26], [0, 1], { ...clamp, easing: EASE });
  const active = Math.round(pan);
  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, amt), perspective: 1400 }}>
      <div style={{ position: "absolute", left: -2000, width: 6000, top: LINE_Y - 3, height: 6, background: NAVY, transform: `translateX(${-pan * GAP * 0.3}px)` }} />
      {TIPS.map((tip, i) => {
        const dx = i - pan;
        const x = THUMB.x + dx * GAP;
        const near = Math.max(0, 1 - Math.abs(dx));
        return (
          <div key={i} style={{ position: "absolute", left: x, top: LINE_Y - 34, width: THUMB.w, transform: `rotateY(${-dx * 10}deg) scale(${0.86 + 0.14 * near})`, transformOrigin: "50% 0%", opacity: 0.4 + 0.6 * near }}>
            <div style={{ position: "absolute", left: -24, top: 0, width: 68, height: 68, borderRadius: 34, background: i <= active ? NAVY : "#C9CEDA", border: "6px solid white", boxShadow: "0 6px 14px rgba(30,42,74,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={ui(32, 800, "white")}>{i + 1}</span>
            </div>
            <div style={{ position: "absolute", left: 0, top: 92, width: THUMB.w, padding: "26px 30px 22px", borderRadius: 22, background: NAVY, boxShadow: "0 20px 44px rgba(30,42,74,0.28)" }}>
              <div style={{ ...ui(46, 700, "white"), marginBottom: 18 }}>{N(tip.title)}</div>
              <div style={{ height: 10, width: "70%", borderRadius: 5, background: "rgba(255,255,255,0.16)", marginBottom: 10 }} />
              <div style={{ height: 10, width: "45%", borderRadius: 5, background: "rgba(255,255,255,0.16)", marginBottom: 22 }} />
              <div style={{ borderRadius: 14, background: "white", padding: "12px 0", textAlign: "center" }}>
                <span style={ui(30, 700, NAVY)}>✓ {N(tip.btn)}</span>
              </div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: THUMB.x + 6, top: THUMB.y + THUMB.h + 24, ...ui(32, 600, MUTED) }}>{N(`– ${active + 1}-qadam`)}</div>
    </AbsoluteFill>
  );
};

/* Camera = full-screen speaker, or (inside the slate) the still card at the top. */
const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const st = slateState(f);
  const amt = st?.amt ?? 0;
  const lerp = (x: number, y: number) => x + (y - x) * amt;
  const box = { x: lerp(0, THUMB.x), y: lerp(0, THUMB.y), w: lerp(1080, THUMB.w), h: lerp(1920, THUMB.h) };
  const sc = box.w / 1080;
  const ty = lerp(0, THUMB.h / 2 - FACE.cy * (THUMB.w / 1080) - 40);
  const z = zoomAt(f);
  const tail = f >= DURATION;
  return (
    <AbsoluteFill>
      {st && (
        <AbsoluteFill style={{ background: BG, opacity: Math.min(1, amt * 3) }}>
          <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(30,42,74,0.07) 1.5px, transparent 1.5px)", backgroundSize: "36px 36px" }} />
          <Track pan={st.pan} t={st.t} amt={amt} />
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden", borderRadius: 28 * amt, border: amt > 0.02 ? `${10 * amt}px solid white` : "none", boxShadow: amt > 0.02 ? "0 22px 50px rgba(30,42,74,0.25)" : "none" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translateY(${ty}px) scale(${sc})` }}>
          <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `540px ${FACE.cy}px`, filter: `contrast(1.04) saturate(1.02) blur(${st ? 0 : softCut(f)}px)` }}>
            {tail ? <Img src={staticFile("v19/still_end.jpg")} style={{ width: 1080, height: 1920 }} /> : <SpeakerClips src={RAW} />}
          </AbsoluteFill>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => {
  const st = slateState(useCurrentFrame());
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.28) 100%)", opacity: 1 - (st?.amt ?? 0) }} />;
};

/* ---------- small chest captions (1–3 words at a time) ---------- */
const PH: [number, string, number][] = [
  [0.4, "Xodimlaringiz ishdan tez-tez ketib qolayotgan bo‘lsa,", 3.76], [4.06, "aybni doim ulardan qidirmang.", 6.0],
  [6.32, "Balki siz biznes egasi sifatida xatoga yo‘l qo‘yayotgandirsiz!", 10.66],
  [11.06, "Ko‘plab bizneslarda rahbarlar xodimlardan yuqori natija kutadi,", 15.4], [15.5, "lekin ularga aniq vazifa bermaydi.", 17.66],
  [17.88, "Bir kuni bir ishni topshiradi, ertasi kuni boshqa ishni talab qiladi.", 21.74],
  [22.08, "Ba’zida esa xodimning qilgan mehnati umuman qadrlanmaydi.", 26.07],
  [26.07, "Bunday muhitda", 27.28], [27.54, "hatto yaxshi xodim ham uzoq ishlashni xohlamaydi.", 30.66],
  [31.02, "Agar xodimlaringizni saqlab qolmoqchi bo‘lsangiz,", 33.84], [34.08, "hozir aytadigan uchta narsani qiling.", 37.12],
  [41.3, "aniq belgilang.", 42.16], [46.57, "bonus bering.", 47.44],
  [53.26, "Esingizda bo‘lsin,", 54.44], [54.72, "xodimlar faqat maosh uchun emas,", 56.86],
  [57.12, "o‘zini qadrlaydigan va rivojlana oladigan muhit uchun ham ishlaydi!", 61.77],
  [61.77, "Video foydali bo‘lgan bo‘lsa, obuna bo‘lishni unutmang.", 64.55],
];
const CHUNKS: { from: number; to: number; text: string }[] = PH.flatMap(([s, text, e]) => {
  const w = N(text).split(" ");
  const groups: string[] = [];
  for (let i = 0; i < w.length; ) {
    const n = w[i].length > 9 || i + 1 >= w.length ? 1 : 2;
    groups.push(w.slice(i, i + n).join(" "));
    i += n;
  }
  const a = at(s);
  const b = at(e);
  const total = groups.reduce((x, g) => x + g.length + 3, 0);
  let cur = a;
  return groups.map((g) => {
    const len = ((g.length + 3) / total) * (b - a);
    const c = { from: Math.round(cur), to: Math.round(cur + len), text: g };
    cur += len;
    return c;
  });
});
const ChestCaption: React.FC = () => {
  const f = useCurrentFrame();
  if (slateState(f)) return null;
  const c = CHUNKS.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const k = interpolate(f - c.from, [0, 3], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 1120, left: 60, right: 60, textAlign: "center", ...ui(46, 700, "white"), textShadow: SH, opacity: k, transform: `translateY(${(1 - k) * 6}px)` }}>{c.text}</div>
  );
};

/* ---------- white tags beside the speaker ---------- */
const Tag: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; k: number }> = ({ children, style, k }) => (
  <div style={{ padding: "16px 28px", borderRadius: 18, background: "white", boxShadow: "0 10px 26px rgba(0,0,0,0.3)", opacity: Math.min(1, k * 1.6), transform: `scale(${0.85 + 0.15 * k})`, filter: `blur(${(1 - Math.min(1, k)) * 6}px)`, ...style }}>{children}</div>
);
const Fade: React.FC<{ dur: number; children: (k: number, f: number) => React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return <AbsoluteFill style={{ opacity: out }}>{children(1, f)}</AbsoluteFill>;
};

/* Hook (title, 3 s) — new style: a white question tag with two answer pills, the cursor taps "Ha". */
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(f, [dur - 7, dur], [1, 0], clamp);
  const q = sp(f, fps, 0);
  const a1 = sp(f, fps, 10);
  const a2 = sp(f, fps, 14);
  const tap = 52;
  const cur = interpolate(f, [24, tap], [0, 1], { ...clamp, easing: EASE });
  const pressed = f >= tap;
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.4) 62%, rgba(0,0,0,0.5))" }} />
      <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <Tag k={q} style={{ padding: "26px 40px", borderRadius: 24 }}>
          <div style={{ ...ui(28, 700, MUTED), letterSpacing: 3, textAlign: "center", marginBottom: 6 }}>{N("SAVOL")}</div>
          <div style={{ ...ui(74, 900, NAVY), textAlign: "center", letterSpacing: -2, lineHeight: 1.02 }}>{N("XODIMLARINGIZ")}<br />{N("ISHDAN KETYAPTIMI?")}</div>
        </Tag>
        <div style={{ display: "flex", gap: 22 }}>
          <Tag k={a1} style={{ padding: "16px 54px", background: pressed ? NAVY : "white", transform: `scale(${(0.85 + 0.15 * a1) * (f >= tap - 2 && f < tap + 4 ? 0.92 : 1)})` }}>
            <span style={ui(44, 800, pressed ? "white" : NAVY)}>{N("Ha")}</span>
          </Tag>
          <Tag k={a2} style={{ padding: "16px 54px" }}>
            <span style={ui(44, 800, NAVY)}>{N("Yo‘q")}</span>
          </Tag>
        </div>
      </div>
      <svg width={80} height={80} viewBox="0 0 24 24" style={{ position: "absolute", left: 640 - 220 * cur, top: 1560 - 140 * cur, opacity: f < 20 ? 0 : 1 }}>
        <path d="M9 3v11.5l-2.4-2.2a1.6 1.6 0 0 0-2.3 2.2l4.6 5.2c.9 1 2.2 1.6 3.6 1.6H16a4 4 0 0 0 4-4v-5a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0V3a1.5 1.5 0 0 0-3 0z" fill="white" stroke={NAVY} strokeWidth={1.2} />
      </svg>
    </AbsoluteFill>
  );
};

/* Bullet list beside the speaker (reference "– Hislatlarim / – Qobiliyatlarim"), lines appear on their words. */
const Bullets: React.FC<{ dur: number; head: string; items: [string, number][] }> = ({ dur, head, items }) => (
  <Fade dur={dur}>
    {(_, f) => (
      <div style={{ position: "absolute", left: 70, top: 1230, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ ...ui(40, 700, "white"), textShadow: SH, opacity: interpolate(f, [0, 6], [0, 1], clamp) }}>{N(head)}</div>
        {items.map(([t, d], i) => {
          const k = interpolate(f, [d, d + 6], [0, 1], { ...clamp, easing: EASE });
          return <div key={i} style={{ ...ui(40, 600, "white"), textShadow: SH, opacity: k, transform: `translateX(${(1 - k) * -20}px)`, filter: `blur(${(1 - k) * 5}px)` }}>{N(`– ${t}`)}</div>;
        })}
      </div>
    )}
  </Fade>
);

/* "faqat maosh uchun emas …" — three answer pills: Maosh (crossed), Qadrlanish ✓, Rivojlanish ✓. */
const Pills: React.FC<{ dur: number; at: number[] }> = ({ dur, at: ts }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: [string, boolean][] = [["Faqat maosh", false], ["Qadrlanish", true], ["Rivojlanish", true]];
  return (
    <Fade dur={dur}>
      {() => (
        <div style={{ position: "absolute", top: 1230, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
          {items.map(([t, ok], i) => {
            const k = sp(f, fps, ts[i]);
            const strike = interpolate(f, [ts[i] + 8, ts[i] + 16], [0, 1], clamp);
            return (
              <Tag key={i} k={k} style={{ padding: "14px 26px", position: "relative" }}>
                <span style={ui(36, 800, ok ? NAVY : MUTED)}>{ok ? "✓ " : "✗ "}{N(t)}</span>
                {!ok && <div style={{ position: "absolute", left: 18, right: 18, top: "50%", height: 4, background: RED, transform: `scaleX(${strike})`, transformOrigin: "0 50%" }} />}
                {ok && <div style={{ position: "absolute", inset: 0, borderRadius: 18, border: `4px solid ${GREEN}`, opacity: interpolate(f, [ts[i] + 4, ts[i] + 10], [0, 1], clamp) }} />}
              </Tag>
            );
          })}
        </div>
      )}
    </Fade>
  );
};

/* simple white label tag near the chest */
const Label: React.FC<{ dur: number; text: string; sub?: string; color?: string }> = ({ dur, text, sub, color = NAVY }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = sp(f, fps, 0);
  return (
    <Fade dur={dur}>
      {() => (
        <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Tag k={k}>
            {sub && <div style={{ ...ui(24, 700, MUTED), letterSpacing: 2, marginBottom: 4 }}>{N(sub)}</div>}
            <div style={ui(42, 800, color)}>{N(text)}</div>
          </Tag>
        </div>
      )}
    </Fade>
  );
};

const Cta: React.FC<{ dur: number; tapAt: number }> = ({ dur, tapAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = sp(f, fps, 0);
  const done = f >= tapAt;
  const cur = interpolate(f, [tapAt - 20, tapAt], [0, 1], { ...clamp, easing: EASE });
  return (
    <Fade dur={dur + 8}>
      {() => (
        <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Tag k={k} style={{ background: done ? NAVY : "white", padding: "20px 46px", borderRadius: 999, transform: `scale(${(0.85 + 0.15 * k) * (f >= tapAt - 2 && f < tapAt + 4 ? 0.92 : 1)})` }}>
            <span style={ui(46, 800, done ? "white" : NAVY)}>{done ? "✓ " + N("Obuna bo‘ldingiz") : N("+ Obuna bo‘ling")}</span>
          </Tag>
          <svg width={76} height={76} viewBox="0 0 24 24" style={{ position: "absolute", left: 700 - 120 * cur, top: 150 - 90 * cur, opacity: f < tapAt - 20 || f > tapAt + 14 ? 0 : 1 }}>
            <path d="M9 3v11.5l-2.4-2.2a1.6 1.6 0 0 0-2.3 2.2l4.6 5.2c.9 1 2.2 1.6 3.6 1.6H16a4 4 0 0 0 4-4v-5a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0V3a1.5 1.5 0 0 0-3 0z" fill="white" stroke={NAVY} strokeWidth={1.2} />
          </svg>
        </div>
      )}
    </Fade>
  );
};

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

const HOOK = r(0.4, 3.76);
const A = {
  boss: r(11.06, 26.07),
  good: r(27.54, 30.66),
  keep: r(31.02, 37.12),
  pills: r(54.72, 61.77),
  cta: { from: at(61.77), to: TOTAL },
};
const CUTS = SHOTS.slice(1).map(([a]) => a).filter((a) => !(a > SLATE.r.from - 5 && a < SLATE.r.to + 5));
const WH = ["rm-whoosh", "whoosh", "rm-whip"];

export const Xodim: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    <Vignette />
    <ChestCaption />

    <S name="Hook: XODIMLARINGIZ ISHDAN KETYAPTIMI? (Ha / Yo'q)" r={HOOK}><Hook dur={d(HOOK)} /></S>
    <S name="Ro'yxat: rahbar kutadi / lekin" r={A.boss}>
      <Bullets dur={d(A.boss)} head="Rahbar:" items={[["yuqori natija kutadi", rel(13.88, A.boss)], ["aniq vazifa bermaydi", rel(15.64, A.boss)], ["bugun bir ish, ertaga boshqa", rel(19.66, A.boss)], ["mehnatni qadrlamaydi", rel(23.47, A.boss)]]} />
    </S>
    <S name="Yaxshi xodim ham ketadi" r={A.good}><Label dur={d(A.good)} sub="NATIJA" text="Yaxshi xodim ham ketadi" color={RED} /></S>
    <S name="Saqlab qolish: 3 narsa" r={A.keep}><Label dur={d(A.keep)} sub="XODIMNI SAQLAB QOLISH" text="3 ta narsa  ①  ②  ③" /></S>
    <S name="Maosh emas / qadrlanish / rivojlanish" r={A.pills}><Pills dur={d(A.pills)} at={[rel(55.2, A.pills), rel(57.5, A.pills), rel(59.4, A.pills)]} /></S>
    <S name="CTA obuna" r={A.cta}><Cta dur={d(A.cta)} tapAt={rel(63.2, A.cta)} /></S>

    {CUTS.map((c, i) => <Sfx key={`cut${i}`} name={WH[i % 3]} f={c - 3} v={0.08} />)}
    <Sfx name="rm-whoosh" f={SLATE.r.from - 2} v={0.3} />
    {SLATE.tips.map((x, i) => <Sfx key={`sp${i}`} name={i ? "rm-whoosh" : "pop"} f={x + (i ? -6 : 12)} v={0.25} />)}
    <Sfx name="rm-whip" f={SLATE.r.to - 12} v={0.22} />
    <Sfx name="pop" f={HOOK.from} v={0.25} />
    <Sfx name="rm-mouse-click" f={HOOK.from + 52} v={0.45} />
    {[13.88, 15.64, 19.66, 23.47].map((s, i) => <Sfx key={`b${i}`} name="tick" f={at(s)} v={0.2} />)}
    <Sfx name="pop" f={A.good.from} v={0.22} />
    <Sfx name="pop" f={A.keep.from} v={0.22} />
    {[55.2, 57.5, 59.4].map((s, i) => <Sfx key={`p${i}`} name={i ? "ding" : "buzz"} f={at(s) + 6} v={i ? 0.2 : 0.1} />)}
    <Sfx name="rm-mouse-click" f={at(63.2)} v={0.45} />
    <Sfx name="ding" f={at(63.2) + 4} v={0.22} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: YOM - Garden of Eden (past)" src={staticFile("v19/music.wav")} volume={(fr) => 0.45 * Math.min(1, (TOTAL - fr) / 40)} />
  </AbsoluteFill>
);

export const XODIM_DURATION = TOTAL;
