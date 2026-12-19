import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { EASE, SLATE, NAVY, Grid, FlyTile, Pill, Title } from "../v50/Kanal50";

/**
 * v51 — "Sertifikat bir marta / DTM feyk xabarlar" (selfie walk, 53.7 s, no cuts).
 * Same blue reference format as v50: navy grid stage, the speaker morphs into a card,
 * 3D number tiles, slate pills. Voice is left completely untouched.
 */
const P = (p: string) => staticFile(`v51/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const SERT51_DURATION = 1612;
const at = (t: number) => Math.round(t * FPS);
const CAP_TOP = 1440; // chin mostly ≤ 1310 (selfie, big face)

// face centre samples [t, cx, cy] (yunet, every 0.5 s)
const FACE: [number, number, number][] = [[0.0,396,690],[0.5,517,766],[1.0,478,768],[1.5,457,745],[2.0,508,734],[2.5,655,610],[3.0,411,743],[3.5,395,723],[4.0,519,757],[4.5,679,802],[5.0,523,812],[5.5,385,754],[6.0,388,724],[6.5,471,739],[7.0,531,751],[7.5,334,748],[8.0,352,707],[8.5,495,726],[9.0,512,742],[9.5,493,768],[10.0,476,737],[10.5,467,740],[11.0,470,795],[11.5,472,860],[12.0,476,852],[12.5,474,906],[13.0,480,880],[13.5,476,843],[14.0,454,787],[14.5,431,785],[15.0,454,786],[15.5,483,782],[16.0,513,770],[16.5,513,762],[17.0,527,749],[17.5,530,751],[18.0,526,752],[18.5,508,757],[19.0,488,767],[19.5,478,770],[20.0,475,772],[20.5,483,772],[21.0,487,778],[21.5,487,784],[22.0,493,786],[22.5,507,780],[23.0,505,782],[23.5,505,781],[24.0,509,790],[24.5,520,804],[25.0,519,818],[25.5,506,812],[26.0,496,800],[26.5,483,786],[27.0,474,782],[27.5,475,781],[28.0,476,777],[28.5,480,777],[29.0,478,782],[29.5,480,786],[30.0,489,780],[30.5,498,770],[31.0,497,764],[31.5,500,763],[32.0,495,764],[32.5,491,767],[33.0,490,769],[33.5,493,772],[34.0,498,775],[34.5,500,786],[35.0,497,807],[35.5,493,812],[36.0,488,800],[36.5,483,790],[37.0,480,784],[37.5,484,780],[38.0,486,780],[38.5,481,786],[39.0,482,808],[39.5,486,800],[40.0,492,790],[40.5,499,784],[41.0,505,780],[41.5,505,775],[42.0,508,776],[42.5,505,775],[43.0,502,779],[43.5,498,781],[44.0,497,784],[44.5,499,786],[45.0,501,786],[45.5,503,785],[46.0,503,786],[46.5,503,788],[47.0,505,787],[47.5,508,788],[48.0,510,785],[48.5,510,782],[49.0,509,782],[49.5,508,784],[50.0,507,786],[50.5,504,787],[51.0,503,786],[51.5,500,786],[52.0,499,787],[52.5,497,786],[53.0,496,785],[53.5,495,786]];
// heavily smoothed face centre (±1.5 s) so the card does not shake
const faceAt = (t: number): [number, number] => {
  let sx = 0, sy = 0, w = 0;
  for (const [ft, x, y] of FACE) {
    const d = Math.abs(ft - t);
    if (d > 1.5) continue;
    const k = 1.6 - d;
    sx += x * k; sy += y * k; w += k;
  }
  return w ? [sx / w, sy / w] : [500, 770];
};

// ── layouts ───────────────────────────────────────────────────────────────────
type L = { x: number; y: number; w: number; h: number; s: number; dy: number; c: number };
const FULL: L = { x: 0, y: 0, w: 1080, h: 1920, s: 1, dy: 0, c: 0 };
const BIG: L = { x: 200, y: 300, w: 680, h: 780, s: 0.66, dy: 120, c: 1 };
const NUM: L = { x: 270, y: 260, w: 540, h: 620, s: 0.56, dy: 130, c: 1 };
const SIDE: L = { x: 380, y: 300, w: 620, h: 780, s: 0.64, dy: 120, c: 1 };
const LOGO: L = { x: 290, y: 200, w: 500, h: 560, s: 0.52, dy: 120, c: 1 };
type Kind = "full" | "big" | "num" | "side" | "logo";
const LAY: Record<Kind, L> = { full: FULL, big: BIG, num: NUM, side: SIDE, logo: LOGO };
const SCENES: [number, Kind][] = [
  [0, "full"],
  [1.25, "big"],
  [3.55, "full"],
  [11.66, "num"],
  [14.92, "full"],
  [18.78, "side"],
  [25.3, "num"],
  [29.28, "full"],
  [33.74, "logo"],
  [38.45, "full"],
  [40.78, "logo"],
  [44.6, "full"],
  [48.73, "side"],
];
const SC = SCENES.map(([t, k]) => ({ f: at(t), k }));
const TR = 10;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const layoutAt = (f: number): L => {
  let i = 0;
  for (let j = 0; j < SC.length; j++) if (f >= SC[j].f) i = j;
  const cur = LAY[SC[i].k];
  if (i === 0) return cur;
  const prev = LAY[SC[i - 1].k];
  const k = interpolate(f, [SC[i].f, SC[i].f + TR], [0, 1], { ...clamp, easing: EASE });
  const o = {} as L;
  (Object.keys(cur) as (keyof L)[]).forEach((key) => (o[key] = lerp(prev[key], cur[key], k)));
  return o;
};
const win = (t: number) => {
  const i = SCENES.findIndex(([s]) => s === t);
  return [at(t), i + 1 < SCENES.length ? at(SCENES[i + 1][0]) : SERT51_DURATION] as const;
};
const fadeOut = (f: number, B: number) => interpolate(f, [B - 6, B], [1, 0], clamp);

const Speaker: React.FC = () => {
  const f = useCurrentFrame();
  const l = layoutAt(f);
  const [cx, cy] = faceAt(f / FPS);
  const fx = lerp(540, cx, l.c);
  const fy = lerp(960, cy + l.dy, l.c);
  const tx = l.w / 2 - fx * l.s;
  const ty = l.h / 2 - fy * l.s;
  const bw = 8 * l.c;
  return (
    <div style={{ position: "absolute", left: l.x - bw, top: l.y - bw, width: l.w, height: l.h, borderRadius: 54 * l.c, overflow: "hidden", border: `${bw}px solid ${SLATE}`, boxShadow: l.c > 0.01 ? `0 30px 80px rgba(0,0,0,${0.55 * l.c})` : "none", background: "black" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${l.s})` }}>
        <AbsoluteFill>
          <Video src={P("plate.mp4")} muted />
        </AbsoluteFill>
      </div>
    </div>
  );
};

const Center: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 24 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "center", gap }}>{children}</div>
);

// ── 1. hook: SERTIFIKAT · 1 marta ─────────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  const [A, B] = win(1.25);
  if (f < A || f >= B) return null;
  const T = (s: number) => f - at(s);
  const L = BIG;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(f, B) }}>
      <Center top={L.y + L.h + 60}>
        <Title t={T(1.3)} text="SERTIFIKAT" size={104} />
      </Center>
      <Center top={L.y + L.h + 200} gap={22}>
        <div style={{ width: 120, height: 120, position: "relative" }}>
          <FlyTile n={1} s={120} t={T(1.28)} x={0} y={0} from={[-300, 200]} />
        </div>
        <div style={{ width: 300 }}>
          <Title t={T(1.6)} text="MARTA" size={96} />
        </div>
      </Center>
      <Center top={L.y + L.h + 360}>
        <Pill t={T(2.46)} size={40}>{N("Endi oxir zamonmi?")}</Pill>
      </Center>
    </AbsoluteFill>
  );
};

// ── 2. "qo'rqinchli joyi yo'q" ────────────────────────────────────────────────
const Calm = () => {
  const f = useCurrentFrame();
  const [A, B] = win(11.66);
  if (f < A || f >= B) return null;
  const T = (s: number) => f - at(s);
  const L = NUM;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(f, B) }}>
      <Center top={L.y + L.h + 60}>
        <Title t={T(11.7)} text="QO'RQMANG" size={120} />
      </Center>
      <Center top={L.y + L.h + 220}>
        <Pill t={T(12.14)} size={44} strong>{N("Sertifikat — bir marta olinadi")}</Pill>
      </Center>
      <Center top={L.y + L.h + 330}>
        <Pill t={T(13.8)} size={44}>{N("Hech qanday qo'rqinchli joyi yo'q")}</Pill>
      </Center>
    </AbsoluteFill>
  );
};

// ── 3. ball: yaxlit ✕ → foizli ✓ ──────────────────────────────────────────────
const Mark: React.FC<{ ok: boolean; t: number }> = ({ ok, t }) => {
  if (t < 0) return null;
  const k = spring({ frame: t, fps: FPS, config: { damping: 10, stiffness: 220 } });
  return (
    <div style={{ width: 62, height: 62, borderRadius: 31, background: ok ? "linear-gradient(180deg,#6f8cff,#3f5bd8)" : "rgba(255,255,255,0.14)", border: "2px solid rgba(190,200,240,0.5)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {ok ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M6 6l12 12M18 6L6 18" />}
      </svg>
    </div>
  );
};
const Score = () => {
  const f = useCurrentFrame();
  const [A, B] = win(18.78);
  if (f < A || f >= B) return null;
  const T = (s: number) => f - at(s);
  const L = SIDE;
  const rows: [number, string, boolean | null][] = [
    [18.82, "Yaxlit ball emas", false],
    [19.74, "Foizli ball bilan", true],
    [22.74, "189 ballda «osilib» qolish yo'q", null],
  ];
  return (
    <AbsoluteFill style={{ opacity: fadeOut(f, B) }}>
      <div style={{ position: "absolute", left: L.x - 60, top: L.y - 50 }}>
        <div style={{ opacity: interpolate(f - A, [0, 8], [0, 1], clamp), transform: `rotate(-6deg) scale(${interpolate(f - A, [0, 10], [0.6, 1], { ...clamp, easing: EASE })})` }}>
          <div style={{ padding: "14px 26px", borderRadius: 22, background: "linear-gradient(150deg,#6f7bab,#2b3364)", border: "2px solid rgba(190,200,240,0.4)", fontFamily: INTER, fontWeight: 800, fontStyle: "italic", fontSize: 54, color: "white", boxShadow: "0 12px 28px rgba(0,0,0,0.5)" }}>%</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: L.y + L.h - 220, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
        {rows.map(([t, s, ok], i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 16, marginLeft: i === 1 ? 50 : 0 }}>
            {ok !== null ? <Mark ok={ok} t={T(t) - 6} /> : null}
            <Pill t={T(t)} size={46} strong={ok === true}>{N(s)}</Pill>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ── 4. 2-yangilik: DTM imtihonlari ────────────────────────────────────────────
const News = () => {
  const f = useCurrentFrame();
  const [A, B] = win(25.3);
  if (f < A || f >= B) return null;
  const T = (s: number) => f - at(s);
  const L = NUM;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(f, B) }}>
      <Center top={L.y + L.h + 60} gap={28}>
        <div style={{ width: 140, height: 140, position: "relative" }}>
          <FlyTile n={2} s={140} t={T(25.44)} x={0} y={0} from={[-320, 240]} />
        </div>
        <div style={{ width: 600 }}>
          <Title t={T(25.6)} text="YANGILIK" size={118} />
        </div>
      </Center>
      <Center top={L.y + L.h + 240}>
        <Pill t={T(27.7)} size={46} strong>{N("DTM imtihonlari tugatiladi")}</Pill>
      </Center>
    </AbsoluteFill>
  );
};

// ── 5. agency logo ────────────────────────────────────────────────────────────
const LogoCard: React.FC<{ t: number }> = ({ t }) => {
  const k = spring({ frame: t, fps: FPS, config: { damping: 15, stiffness: 130 } });
  const sheen = interpolate(t, [8, 30], [-30, 130], clamp);
  return (
    <div style={{ opacity: Math.min(1, k * 1.6), transform: `perspective(1200px) translateY(${(1 - k) * 140}px) rotateX(${(1 - k) * 35}deg) scale(${0.85 + 0.15 * k})` }}>
      <div style={{ position: "relative", width: 760, height: 376, borderRadius: 36, background: "white", overflow: "hidden", border: `6px solid ${SLATE}`, boxShadow: "0 26px 70px rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Img src={P("bba.png")} style={{ width: 700, height: "auto" }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sheen}%`, width: "22%", background: "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)", transform: "skewX(-18deg)" }} />
      </div>
    </div>
  );
};
const Strike: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const k = interpolate(t, [0, 9], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      {children}
      {t >= 0 ? <div style={{ position: "absolute", left: -10, top: "50%", height: 7, borderRadius: 4, width: `calc(${k * 100}% + 20px)`, background: "#dfe4ff", boxShadow: "0 2px 8px rgba(0,0,0,0.4)", transform: "rotate(-3deg)" }} /> : null}
    </div>
  );
};
const Agency1 = () => {
  const f = useCurrentFrame();
  const [A, B] = win(33.74);
  if (f < A || f >= B) return null;
  const T = (s: number) => f - at(s);
  const L = LOGO;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(f, B) }}>
      <Center top={L.y + L.h + 50}>
        <LogoCard t={T(33.82)} />
      </Center>
      <Center top={L.y + L.h + 480}>
        <Strike t={T(36.16)}>
          <Pill t={T(35.48)} size={46}>{N("«Tugatilarkan»?")}</Pill>
        </Strike>
      </Center>
      <Center top={L.y + L.h + 590}>
        <Pill t={T(36.4)} size={46} strong>{N("Yo'q, unaqa emas!")}</Pill>
      </Center>
    </AbsoluteFill>
  );
};
const Agency2 = () => {
  const f = useCurrentFrame();
  const [A, B] = win(40.78);
  if (f < A || f >= B) return null;
  const T = (s: number) => f - at(s);
  const L = LOGO;
  return (
    <AbsoluteFill style={{ opacity: fadeOut(f, B) }}>
      <Center top={L.y + L.h + 50}>
        <LogoCard t={T(40.82)} />
      </Center>
      <Center top={L.y + L.h + 480}>
        <Pill t={T(41.4)} size={44}>{N("Maktabdagi yakuniy imtihonlarni")}</Pill>
      </Center>
      <Center top={L.y + L.h + 590}>
        <Pill t={T(42.9)} size={46} strong>{N("endi agentlik o'tkazadi")}</Pill>
      </Center>
    </AbsoluteFill>
  );
};

// ── 6. ending: feyk xabarlar + subscribe icon (last 5 s) ──────────────────────
const Fake = () => {
  const f = useCurrentFrame();
  const [A] = win(48.73);
  if (f < A) return null;
  const T = (s: number) => f - at(s);
  const L = SIDE;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: L.x - 70, top: L.y - 56 }}>
        <div style={{ transform: `rotate(-7deg) scale(${spring({ frame: f - A, fps: FPS, config: { damping: 11, stiffness: 170 } })})`, padding: "12px 26px", borderRadius: 20, background: "linear-gradient(150deg,#6f7bab,#2b3364)", border: "2px solid rgba(190,200,240,0.45)", fontFamily: INTER, fontWeight: 800, fontSize: 50, color: "white", letterSpacing: 2, boxShadow: "0 12px 28px rgba(0,0,0,0.5)" }}>FEYK</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: L.y + L.h - 160, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 }}>
        <Pill t={T(49.48)} size={44}>{N("Instagramdagi xabarlarga")}</Pill>
        <div style={{ marginLeft: 50 }}>
          <Pill t={T(51.02)} size={46} strong>{N("qattiq e'tibor bermang")}</Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = SERT51_DURATION - 5 * FPS;
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const PX = [-110, 0, 140], TAP = [12, 22, 34];
  const cx = interpolate(t, [1, TAP[0], TAP[0] + 2, TAP[1], TAP[1] + 2, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [1, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: 1320, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: INTER }}>
      <div style={{ width: 150, height: 150, borderRadius: 75, border: "5px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={P("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -12, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={52} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={56} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 30, color: "white", padding: "13px 24px", borderRadius: 14, minWidth: 240, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (house style, smaller; full-screen parts only) ───────────────────
const CH: [number, number, string][] = [
  [0.0, 1.25, "Voy, sertifikat bir marta olinarkan,"],
  [3.6, 5.5, "Unaqa emas, sertifikat bir marta olinadi,"],
  [5.5, 6.32, "nima farqi bor?"],
  [6.34, 8.0, "Bilimi bor odam ertaga"],
  [8.0, 9.72, "DTM imtihonida ham kurashib,"],
  [9.74, 11.66, "yuqori ko'rsatkich bilan o'tib oladi."],
  [14.96, 17.28, "Endi qaytanga sog'lom raqobatga kirishasiz,"],
  [17.3, 18.76, "ya'ni yuz ballik bilan yurmaysiz."],
  [29.32, 30.94, "Lekin buni noto'g'ri tushunishdi,"],
  [30.94, 32.7, "Instagramda noto'g'ri xabarlar yuribdi:"],
  [32.72, 33.74, "endi DTM yopilarkan,"],
  [38.45, 40.2, "maktabdagi yakuniy imtihonlarni"],
  [40.2, 40.78, "endi bundan keyin"],
  [44.64, 46.0, "Bo'ldi, bu degani"],
  [46.0, 47.56, "katta tashkilotni yo'q qilyapti degani emas."],
  [47.58, 48.72, "Unaqa feyk gaplarga,"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));

export const Sert51: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Grid />
    <Speaker />
    <Hook />
    <Calm />
    <Score />
    <News />
    <Agency1 />
    <Agency2 />
    <Fake />
    <SubIcon />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={40} hide={[[at(48.73), 1e9]]} />
  </AbsoluteFill>
);
