import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER, Phrase, StyleCaptions } from "../shared/StyleCaptions";
import { BEBAS, MONT } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { at, CLIPS, DURATION, r, STEPS, TOTAL } from "./timeline";

/* "Talabi yo'qolmaydigan 5 ta biznes" — forest-green + lime design.
   Camera: one fixed framing, hard cuts only (no zoom, no blur: the face always stays sharp).
   Each business: a step card under the chin on "N-chisi …", then a hard cut to its B-roll while he explains.
   Step 4 (repair) intercuts phone repair and washing-machine repair. */
const RAW = staticFile("v20/raw.mp4");
const VOICE = staticFile("v20/voice.wav");
const GREEN = "#0E3B2C";
const LIME = "#C6F24E";
const PAPER = "#FBFAF5";
const INK = "#16211C";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const sp = (f: number, fps: number, d = 0, cfg = { damping: 16, stiffness: 190 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));
const CAP_TOP = 1240;

/* ---------- speaker (hard cuts) and B-roll (hard cuts) ---------- */
const SpeakerClips: React.FC = () => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={RAW} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>
    ))}
    <Sequence name="Oxirgi kadr (CTA uchun)" from={DURATION} layout="none">
      <Img src={staticFile("v20/still_end.jpg")} style={{ position: "absolute", width: 1080, height: 1920 }} />
    </Sequence>
  </>
);

const BROLL = STEPS.flatMap((s, si) => s.broll.map((b) => ({ ...b, si, ...r(b.from, b.to) })));
const Broll: React.FC = () => (
  <>
    {BROLL.map((b, i) => (
      <Sequence key={i} name={`B-roll ${b.si + 1}: ${b.file}`} from={b.from} durationInFrames={b.to - b.from} layout="none">
        <AbsoluteFill>
          <Video src={staticFile(`v20/${b.file}.mp4`)} muted trimBefore={Math.round(b.trim * 30)} objectFit="cover" style={{ width: 1080, height: 1920 }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 18%, transparent 55%, rgba(0,0,0,0.35) 100%)" }} />
          <BrollTag i={b.si} first={i === 0 || BROLL[i - 1].si !== b.si} />
        </AbsoluteFill>
      </Sequence>
    ))}
  </>
);

/* little lime tag on the B-roll: "02 · TOZALASH" (only animates on the first shot of each step) */
const BrollTag: React.FC<{ i: number; first: boolean }> = ({ i, first }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = first ? sp(f, fps, 2) : 1;
  return (
    <div style={{ position: "absolute", left: 56, top: 120, display: "flex", alignItems: "center", gap: 14, opacity: k, transform: `translateX(${(1 - k) * -40}px)` }}>
      <div style={{ background: LIME, color: INK, fontFamily: BEBAS, fontSize: 52, lineHeight: 1, padding: "10px 16px 6px", borderRadius: 12 }}>{String(i + 1).padStart(2, "0")}</div>
      <div style={{ background: "rgba(14,59,44,0.82)", color: "white", fontFamily: MONT, fontWeight: 800, fontSize: 34, padding: "12px 22px", borderRadius: 12, letterSpacing: 1 }}>{N(STEPS[i].name.toUpperCase())}</div>
    </div>
  );
};

/* ---------- 3 s title: a business receipt printing out under the chin ---------- */
const Receipt: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const print = interpolate(f, [2, 26], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const H = 640;
  const stamp = sp(f, fps, 30, { damping: 11, stiffness: 220 });
  const line = (k: number) => <div style={{ borderTop: "4px dashed rgba(22,33,28,0.35)", margin: `${k}px 0` }} />;
  const zig = "polygon(0 0,100% 0,100% calc(100% - 18px)," + Array.from({ length: 25 }, (_, i) => `${100 - (i + 0.5) * 4}% ${i % 2 ? "calc(100% - 18px)" : "100%"}`).join(",") + ",0 calc(100% - 18px))";
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* printer slot */}
      <div style={{ position: "absolute", left: 150, width: 780, top: 950, height: 34, borderRadius: 17, background: "linear-gradient(180deg,#0A1F18,#1C4A3A)", boxShadow: "0 10px 24px rgba(0,0,0,0.45)" }} />
      <div style={{ position: "absolute", left: 180, width: 720, top: 967, height: H * print, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 720, height: H, background: PAPER, clipPath: zig, padding: "34px 46px", boxSizing: "border-box", fontFamily: MONT, color: INK, boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }}>
          <div style={{ textAlign: "center", fontWeight: 800, fontSize: 28, letterSpacing: 8 }}>★ {N("BIZNES CHEKI")} ★</div>
          {line(18)}
          <div style={{ textAlign: "center", fontWeight: 800, fontSize: 44, letterSpacing: 1 }}>{N("TALABI YO‘QOLMAYDIGAN")}</div>
          <div style={{ textAlign: "center", fontFamily: BEBAS, fontSize: 132, lineHeight: 1, color: GREEN, marginTop: 8, whiteSpace: "nowrap" }}>
            5 {N("TA BIZNES")}
          </div>
          {line(14)}
          {["Oziq-ovqat", "Tozalash", "Go‘zallik", "Ta’mirlash", "Ko‘chmas mulk"].map((t, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 25, lineHeight: 1.5, opacity: 0.75 }}>
              <span>{`0${i + 1} ${N(t)}`}</span>
              <span>✓</span>
            </div>
          ))}
        </div>
      </div>
      {/* lime stamp */}
      <div style={{ position: "absolute", left: 690, top: 1500, transform: `rotate(-10deg) scale(${2 - stamp})`, opacity: Math.min(1, stamp * 1.5) * Math.min(1, print * 2), border: `6px solid ${GREEN}`, borderRadius: 14, padding: "6px 18px", background: LIME, fontFamily: BEBAS, fontSize: 56, color: GREEN, letterSpacing: 2 }}>
        {N("DOIM TALAB")}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- step card under the chin: big lime number, name, 5-segment progress ---------- */
const StepCard: React.FC<{ i: number; dur: number }> = ({ i, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = sp(f, fps, 0);
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const fill = interpolate(f, [8, 22], [0, 1], { ...clamp, easing: EASE });
  const s = STEPS[i];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.5))" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 1150, clipPath: `inset(0 ${(1 - k) * 100}% 0 0 round 30px)`, borderRadius: 30, background: "rgba(14,59,44,0.9)", border: "2px solid rgba(198,242,78,0.35)", boxShadow: "0 24px 50px rgba(0,0,0,0.4)", padding: "26px 34px 30px", display: "flex", gap: 28, alignItems: "center" }}>
        <div style={{ width: 170, height: 170, borderRadius: 26, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 150, color: GREEN, lineHeight: 1, paddingTop: 12, boxSizing: "border-box", flexShrink: 0 }}>
          {i + 1}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 28, color: LIME, letterSpacing: 4, opacity: interpolate(f, [4, 10], [0, 1], clamp) }}>{N(`${i + 1}-BIZNES  /  5`)}</div>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: s.name.length > 11 ? 62 : 74, color: "white", lineHeight: 1.05, marginTop: 4, transform: `translateY(${(1 - k) * 30}px)` }}>{N(s.name.toUpperCase())}</div>
          <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 32, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>{N(s.sub)}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            {STEPS.map((_, j) => (
              <div key={j} style={{ flex: 1, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
                <div style={{ height: "100%", background: LIME, width: j < i ? "100%" : j === i ? `${fill * 100}%` : "0%" }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 5th business: two lime pills "Ijara daromadi" + "Qiymati oshadi" ---------- */
const Pills: React.FC<{ dur: number; t2: number }> = ({ dur, t2 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const items: [string, string, number][] = [["+", "Ijara daromadi", 0], ["↑", "Mulk qiymati oshadi", t2]];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.4) 72%, rgba(0,0,0,0.5))" }} />
      <div style={{ position: "absolute", top: 1200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        {items.map(([ic, t, d], i) => {
          const k = sp(f, fps, d);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 34px 16px 16px", borderRadius: 999, background: i ? LIME : "white", boxShadow: "0 14px 30px rgba(0,0,0,0.35)", opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px) scale(${0.9 + 0.1 * k})` }}>
              <div style={{ width: 66, height: 66, borderRadius: 33, background: GREEN, color: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 800, fontSize: 40 }}>{ic}</div>
              <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 46, color: INK }}>{N(t)}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- CTA ---------- */
const Cta: React.FC<{ dur: number; tapAt: number }> = ({ dur, tapAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = sp(f, fps, 0);
  const done = f >= tapAt;
  const cur = interpolate(f, [tapAt - 18, tapAt], [0, 1], { ...clamp, easing: EASE });
  const press = f >= tapAt - 2 && f < tapAt + 4 ? 0.92 : 1;
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [dur - 4, dur], [1, 0.98], clamp) }}>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "22px 50px", borderRadius: 999, background: done ? LIME : GREEN, border: `3px solid ${LIME}`, boxShadow: "0 16px 34px rgba(0,0,0,0.4)", opacity: Math.min(1, k * 1.5), transform: `scale(${(0.85 + 0.15 * k) * press})` }}>
          <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 48, color: done ? GREEN : "white" }}>{done ? "✓ " + N("Obuna bo‘ldingiz") : N("+ Obuna bo‘ling")}</span>
        </div>
        <svg width={76} height={76} viewBox="0 0 24 24" style={{ position: "absolute", left: 720 - 120 * cur, top: 160 - 90 * cur, opacity: f < tapAt - 18 || f > tapAt + 14 ? 0 : 1 }}>
          <path d="M9 3v11.5l-2.4-2.2a1.6 1.6 0 0 0-2.3 2.2l4.6 5.2c.9 1 2.2 1.6 3.6 1.6H16a4 4 0 0 0 4-4v-5a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0V3a1.5 1.5 0 0 0-3 0z" fill="white" stroke={GREEN} strokeWidth={1.2} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- captions (house style) ---------- */
const PH: [number, string, number][] = [
  [4.2, "Agar biznes boshlamoqchi bo‘lsangiz,", 6.1], [6.42, "mana shularga e’tibor bering.", 7.97],
  [10.8, "chunki odamlar iqtisodiy vaziyat qanday bo‘lishidan qat’iy nazar", 14.64], [14.98, "ovqatlanishi kerak.", 16.13],
  [18.74, "Uylar, ofislar va binalar doim tozalashga muhtoj.", 23.7],
  [27.36, "Bu xizmatlarga odamlar muntazam murojaat qiladi.", 30.63],
  [33.54, "Telefon, avtomobil va maishiy texnikalar bo‘ladimi,", 36.94], [37.26, "ertami-kechmi barchasi ta’mirlashga muhtoj.", 40.72],
  [43.46, "Odamlarga doim yashash va ishlash uchun joy kerak.", 47.17], [47.17, "Bundan ijara orqali daromad olish", 49.59],
  [53.06, "Video foydali bo‘lgan bo‘lsa,", 54.55],
];
const PHRASES: Phrase[] = PH.flatMap(([s, text, e]) => {
  const w = text.split(" ");
  const n = Math.ceil(w.length / 4);
  const per = Math.ceil(w.length / n);
  const groups = Array.from({ length: n }, (_, i) => w.slice(i * per, (i + 1) * per).join(" "));
  const a = at(s);
  const b = at(e);
  const total = groups.reduce((x, g) => x + g.length + 4, 0);
  let cur = a;
  return groups.map((g) => {
    const len = ((g.length + 4) / total) * (b - a);
    const p = { from: Math.round(cur), to: Math.round(cur + len), text: g };
    cur += len;
    return p;
  });
});

const S: React.FC<{ name: string; r: { from: number; to: number }; children: React.ReactNode }> = ({ name, r: rr, children }) => (
  <Sequence name={name} from={rr.from} durationInFrames={rr.to - rr.from}>{children}</Sequence>
);
const d = (x: { from: number; to: number }) => x.to - x.from;
const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const TITLE = r(0, 3.86);
const BADGES = STEPS.map((s) => r(s.badge[0], s.badge[1]));
const PILLS = r(49.59, 52.84);
const CTA = { from: at(54.55), to: TOTAL };
const TAP = at(55.3) - CTA.from;
const HIDE: [number, number][] = [[TITLE.from, TITLE.to], ...BADGES.map((b) => [b.from, b.to] as [number, number]), [PILLS.from, PILLS.to], [CTA.from, CTA.to]];
const WH = ["rm-whoosh", "whoosh", "rm-whip"];

export const Besh: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <AbsoluteFill style={{ filter: "contrast(1.04) saturate(1.02)" }}>
      <SpeakerClips />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.25) 100%)" }} />
    <Broll />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />

    <S name="Sarlavha: chek — 5 TA BIZNES" r={TITLE}><Receipt dur={d(TITLE)} /></S>
    {BADGES.map((b, i) => (
      <S key={i} name={`Qadam ${i + 1}: ${STEPS[i].name}`} r={b}><StepCard i={i} dur={d(b)} /></S>
    ))}
    <S name="Ijara + qiymat" r={PILLS}><Pills dur={d(PILLS)} t2={at(50.4) - PILLS.from} /></S>
    <S name="CTA obuna" r={CTA}><Cta dur={d(CTA)} tapAt={TAP} /></S>

    <Sfx name="rm-shutter-modern" f={TITLE.from + 2} v={0.18} />
    <Sfx name="pop" f={TITLE.from + 30} v={0.25} />
    {BADGES.map((b, i) => <Sfx key={`bd${i}`} name="pop" f={b.from} v={0.24} />)}
    {BROLL.map((b, i) => <Sfx key={`br${i}`} name={WH[i % 3]} f={b.from - 3} v={0.1} />)}
    {STEPS.map((s, i) => <Sfx key={`bk${i}`} name="whoosh" f={at(s.broll[s.broll.length - 1].to) - 3} v={0.07} />)}
    <Sfx name="ding" f={PILLS.from + 2} v={0.18} />
    <Sfx name="ding" f={at(50.4) + 2} v={0.18} />
    <Sfx name="rm-mouse-click" f={CTA.from + TAP} v={0.45} />
    <Sfx name="ding" f={CTA.from + TAP + 4} v={0.2} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: LoVibe (past)" src={staticFile("v20/music.wav")} volume={(fr) => 0.45 * Math.min(1, (TOTAL - fr) / 40)} />
  </AbsoluteFill>
);

export const BESH_DURATION = TOTAL;
