import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { AlignLeft, Bell, Check, DollarSign, Eye, Hand, Heart, Infinity as InfinityIcon, Mic, Play, Type, UserRound, VolumeX } from "lucide-react";
import { INTER } from "../v4/ui";
import { BEBAS } from "../med/ui";
import { PAGES } from "./captions";
import { sw as s } from "./timeline";
import ENV from "./env.json";

// "4 xil hook" — full motion edit. The speaker sits in a round frame at the top; everything
// below is motion graphics, one beat per spoken sentence. Voice untouched (+3 dB gain only).
export const DURATION = 1538; // 51.27 s (user's own cut)
const W = "#FFFFFF";
const INK = "#070B1A";
const BLUE = "#2D7BFF";
const SKY = "#7FB2FF";
const DIM = "rgba(255,255,255,0.55)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const env = (f: number) => (ENV as number[])[Math.max(0, Math.min((ENV as number[]).length - 1, f))] ?? 0;
const CIRCLE = { cx: 540, cy: 420, r: 300 };
const FACE = { cx: 567, cy: 951, k: 0.72 };

const useSp = (d = 0, damping = 14, stiffness = 170) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - d, fps, config: { damping, stiffness, mass: 0.6 } });
};
const T: React.FC<{ size: number; color?: string; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ size, color = W, weight = 800, style, children }) => (
  <div style={{ fontFamily: INTER, fontSize: size, fontWeight: weight, color, letterSpacing: -size * 0.035, lineHeight: 1.05, ...style }}>{children}</div>
);
const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))", border: "1.5px solid rgba(255,255,255,0.18)", borderRadius: 34, boxShadow: "0 24px 60px rgba(0,0,0,0.4)", fontFamily: INTER, color: W, ...style }}>{children}</div>
);
const Tile: React.FC<{ Icon: typeof Mic; size?: number; on?: boolean }> = ({ Icon, size = 150, on = true }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: on ? `linear-gradient(160deg, #6AA2FF, ${BLUE})` : "rgba(255,255,255,0.08)", boxShadow: on ? `0 18px 40px rgba(45,123,255,0.45), inset 0 3px 0 rgba(255,255,255,0.35)` : "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Icon size={size * 0.5} color={on ? W : DIM} strokeWidth={2.1} />
  </div>
);
const at = (sec: number, start: number) => s(sec) - s(start);

/* ---------- background ---------- */
const Bg: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 20%, #13224F 0%, ${INK} 60%)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -200, right: -200, top: 1050, height: 1200, transform: "perspective(700px) rotateX(64deg)", transformOrigin: "50% 0%", backgroundImage: "linear-gradient(rgba(127,178,255,0.16) 2px, transparent 2px), linear-gradient(90deg, rgba(127,178,255,0.16) 2px, transparent 2px)", backgroundSize: "110px 110px", backgroundPosition: `0 ${(f * 1.5) % 110}px`, maskImage: "linear-gradient(180deg, transparent, black 30%, black 70%, transparent)" }} />
      {new Array(26).fill(0).map((_, i) => {
        const x = (i * 157.3) % 1080;
        const y = ((((i * 331) % 1920) - f * (0.4 + (i % 4) * 0.15)) % 1920 + 1920) % 1920;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4 + (i % 3) * 2, height: 4 + (i % 3) * 2, borderRadius: "50%", background: SKY, opacity: 0.18 }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- speaker in a round frame ---------- */
const Speaker: React.FC = () => {
  const f = useCurrentFrame();
  const e = env(f);
  const intro = p(f, 0, 14);
  const { cx, cy, r } = CIRCLE;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: cx - r - 40, top: cy - r - 40, width: (r + 40) * 2, height: (r + 40) * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(45,123,255,${0.35 + e * 0.35}) 0%, transparent 65%)`, transform: `scale(${1 + e * 0.06})` }} />
      <svg width={1080} height={900} style={{ position: "absolute", left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r + 22} stroke={SKY} strokeWidth={3} strokeDasharray="6 16" fill="none" transform={`rotate(${f * 0.6} ${cx} ${cy})`} opacity={0.7} />
      </svg>
      <div style={{ position: "absolute", left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: "50%", overflow: "hidden", border: `8px solid ${W}`, boxShadow: `0 0 ${30 + e * 50}px rgba(127,178,255,0.6)`, transform: `scale(${(0.6 + 0.4 * intro) * (1 + e * 0.015)})` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${r - FACE.cx * FACE.k}px, ${r - FACE.cy * FACE.k}px) scale(${FACE.k})` }}>
          <Video name="Speaker (cut)" src={staticFile("m3/cut.mp4")} muted style={{ width: 1080, height: 1920 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- captions under the circle ---------- */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const page = PAGES.find((q) => f >= q.from && f < q.to);
  if (!page) return null;
  const cur = page.words.reduce((acc, w, i) => (f >= w.from ? i : acc), -1);
  return (
    <AbsoluteFill style={{ top: 770, height: 120, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 10px", maxWidth: 980 }}>
        {page.words.map((w, i) => {
          const sp = spring({ frame: f - w.from, fps, config: { damping: 14, stiffness: 260, mass: 0.5 } });
          const vis = f >= w.from;
          const on = i === cur;
          return (
            <span key={i} style={{ display: "inline-block", padding: "4px 14px", borderRadius: 12, background: on ? W : "transparent", color: on ? INK : w.key ? SKY : W, fontFamily: INTER, fontWeight: 800, fontSize: 56, letterSpacing: -1.5, opacity: vis ? 1 : 0, transform: `scale(${vis ? 0.85 + 0.15 * sp : 0.85})` }}>
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- scene shell (lower zone) ---------- */
const Zone: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const inn = useSp(0, 16, 160);
  const out = p(f, dur - 6, dur);
  return (
    <AbsoluteFill style={{ top: 920, height: 900, alignItems: "center", justifyContent: "center", opacity: Math.min(inn, 1 - out), transform: `translateY(${(1 - inn) * 80 - out * 40}px) scale(${(0.92 + 0.08 * inn) * 1.15})` }}>
      {children}
    </AbsoluteFill>
  );
};
const HookBadge: React.FC<{ n: string; title: string; Icon: typeof Mic }> = ({ n, title, Icon }) => {
  const a = useSp(0, 12, 200);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 26, transform: `translateX(${(1 - a) * -200}px)`, opacity: a }}>
      <Tile Icon={Icon} size={150} />
      <div>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, letterSpacing: 6, color: SKY }}>HOOK {n}</div>
        <div style={{ fontFamily: BEBAS, fontSize: 130, color: W, lineHeight: 0.95 }}>{title}</div>
      </div>
    </div>
  );
};

/* 1 — Meta: talk alone ≠ result */
const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const inf = p(f, 0, 30);
  const neq = useSp(at(3.76, 0), 10, 220);
  return (
    <Zone dur={dur}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: inf }}>
          <InfinityIcon size={120} color={BLUE} strokeWidth={2.4} style={{ filter: `drop-shadow(0 0 20px ${BLUE})` }} />
          <div style={{ fontFamily: BEBAS, fontSize: 120, color: W }}>META REKLAMA</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: p(f, at(2.6, 0), at(2.9, 0)) }}>
          <Glass style={{ padding: "22px 34px", borderRadius: "40px 40px 40px 10px" }}>
            <T size={56}>faqat gap</T>
          </Glass>
          <div style={{ fontFamily: BEBAS, fontSize: 160, color: W, transform: `scale(${neq})`, opacity: f >= at(3.76, 0) ? 1 : 0 }}>≠</div>
          <div style={{ fontFamily: BEBAS, fontSize: 110, color: SKY, opacity: neq }}>NATIJA</div>
        </div>
      </div>
    </Zone>
  );
};

/* 2 — four hooks */
const FOUR: [typeof Mic, string][] = [
  [Mic, "Audio"],
  [Eye, "Vizual"],
  [Type, "Banner"],
  [AlignLeft, "Matn"],
];
const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Zone dur={dur}>
      <div style={{ fontFamily: BEBAS, fontSize: 150, color: W, marginBottom: 30 }}>
        <span style={{ color: SKY }}>4</span> XIL HOOK
      </div>
      <div style={{ display: "flex", gap: 26 }}>
        {FOUR.map(([I, l], i) => {
          const k = spring({ frame: f - i * 4, fps, config: { damping: 11, stiffness: 220 } });
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `translateY(${(1 - k) * 120}px) rotate(${(1 - k) * 20}deg)`, opacity: Math.min(1, k * 2) }}>
              <Tile Icon={I} size={190} />
              <T size={36} weight={700}>{l}</T>
            </div>
          );
        })}
      </div>
    </Zone>
  );
};

/* 3 — audio hook + first-seconds timeline */
const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 5.82;
  const tl = p(f, at(7.1, t0), at(7.6, t0));
  const mk = p(f, at(8.7, t0), at(9.3, t0));
  return (
    <Zone dur={dur}>
      <HookBadge n="01" title="AUDIO HOOK" Icon={Mic} />
      <div style={{ display: "flex", alignItems: "center", gap: 8, height: 160, marginTop: 30 }}>
        {new Array(28).fill(0).map((_, i) => {
          const e = env(s(t0) + f - Math.abs(i - 14));
          return <div key={i} style={{ width: 16, height: 20 + e * 140 * (0.6 + 0.4 * Math.sin(i * 1.7 + f * 0.3) ** 2), borderRadius: 8, background: i % 5 === 0 ? SKY : W, opacity: 0.85 }} />;
        })}
      </div>
      <div style={{ width: 900, marginTop: 30, opacity: tl }}>
        <div style={{ position: "relative", height: 20, borderRadius: 10, background: "rgba(255,255,255,0.15)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${22 * mk}%`, borderRadius: 10, background: BLUE, boxShadow: `0 0 20px ${BLUE}` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
          <T size={34} weight={700} color={SKY}>0:00–0:03 · birinchi gap</T>
          <T size={34} weight={600} color={DIM}>video</T>
        </div>
      </div>
    </Zone>
  );
};

/* 4 — example audio hook as a typed quote */
const S4: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const txt = "Reklamaga pul sarflayapsiz, lekin mijoz kelmayaptimi?";
  const n = Math.floor(p(f, 4, dur - 14, (x) => x) * txt.length);
  const coin = useSp(at(10.84, 9.78), 10, 220);
  return (
    <Zone dur={dur}>
      <T size={34} weight={700} color={SKY} style={{ letterSpacing: 6, marginBottom: 20 }}>MASALAN</T>
      <Glass style={{ width: 800, padding: "36px 40px", borderRadius: "48px 48px 48px 12px", position: "relative" }}>
        <div style={{ position: "absolute", top: -70, left: 20, fontFamily: BEBAS, fontSize: 200, color: BLUE, lineHeight: 1 }}>“</div>
        <T size={60} style={{ lineHeight: 1.2 }}>
          {txt.slice(0, n)}
          <span style={{ opacity: f % 16 < 8 ? 1 : 0, color: SKY }}>|</span>
        </T>
      </Glass>
      <div style={{ display: "flex", gap: 40, marginTop: 40 }}>
        <div style={{ transform: `scale(${coin}) rotate(${(1 - coin) * 90}deg)` }}>
          <Tile Icon={DollarSign} size={130} />
        </div>
        <div style={{ position: "relative", opacity: p(f, at(11.72, 9.78), at(11.72, 9.78) + 8) }}>
          <Tile Icon={UserRound} size={130} on={false} />
          <div style={{ position: "absolute", right: -16, top: -16, width: 60, height: 60, borderRadius: 30, background: W, color: INK, fontFamily: BEBAS, fontSize: 56, display: "flex", alignItems: "center", justifyContent: "center" }}>?</div>
        </div>
      </div>
    </Zone>
  );
};

/* 5 — visual hook: film strip, first seconds */
const S5: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 12.82;
  const strip = p(f, at(14.16, t0), at(14.5, t0));
  const hi = p(f, at(14.94, t0), at(15.3, t0));
  const motion = p(f, at(15.98, t0), at(16.3, t0));
  return (
    <Zone dur={dur}>
      <HookBadge n="02" title="VIZUAL HOOK" Icon={Eye} />
      <div style={{ display: "flex", gap: 14, marginTop: 40, opacity: strip, transform: `translateX(${(1 - strip) * 300 - f * 1.2}px)` }}>
        {new Array(7).fill(0).map((_, i) => (
          <div key={i} style={{ width: 150, height: 210, borderRadius: 18, border: `4px solid ${i < 2 ? W : "rgba(255,255,255,0.25)"}`, background: i < 2 ? `rgba(45,123,255,${0.25 + 0.5 * hi})` : "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", transform: i < 2 ? `scale(${1 + 0.08 * hi})` : "none" }}>
            {i === 0 ? <Play size={60} color={W} fill={W} /> : <T size={36} weight={700} color={i < 2 ? W : DIM}>{i}s</T>}
            {i < 2 && motion > 0 && <div style={{ position: "absolute", width: 60 * motion, height: 6, background: W, borderRadius: 3, transform: `translate(${Math.sin(f * 0.5) * 20}px, 70px)` }} />}
          </div>
        ))}
      </div>
    </Zone>
  );
};

/* 6 — muted but still curious */
const S6: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const mute = useSp(4, 10, 220);
  const eye = p(f, at(19.38, 17.12), at(19.38, 17.12) + 8);
  return (
    <Zone dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <div style={{ position: "relative", width: 300, height: 540, borderRadius: 46, background: "#0E1428", border: "4px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, ${BLUE}, #0A1A40)`, opacity: 0.7 }} />
          <Play size={90} color={W} fill={W} style={{ position: "relative" }} />
          <div style={{ position: "absolute", top: 24, right: 24, width: 74, height: 74, borderRadius: 37, background: W, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mute})` }}>
            <VolumeX size={42} color={INK} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <T size={64}>ovozsiz</T>
          <T size={64} color={SKY}>ham</T>
          <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: eye, transform: `scale(${0.8 + 0.2 * eye})` }}>
            <Eye size={70} color={W} />
            <T size={64}>qiziq</T>
          </div>
        </div>
      </div>
    </Zone>
  );
};

/* 7+8 — banner hook on a phone */
const Phone: React.FC<{ children?: React.ReactNode; w?: number; h?: number }> = ({ children, w = 420, h = 760 }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 54, padding: 14, background: "#0E1428", border: "3px solid rgba(255,255,255,0.3)", boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 42, overflow: "hidden", background: `linear-gradient(170deg, #31456F, #111A33)` }}>{children}</div>
  </div>
);
const S7: React.FC<{ dur: number }> = ({ dur }) => {
  const t0 = 20.22;
  const ban = useSp(at(21.54, t0) - 4, 12, 200);
  return (
    <Zone dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ transform: "scale(0.86)" }}>
          <HookBadge n="03" title="BANNER" Icon={Type} />
        </div>
        <Phone w={300} h={540}>
          <UserRound size={180} color="rgba(255,255,255,0.35)" style={{ position: "absolute", left: 50, top: 150 }} />
          <div style={{ position: "absolute", left: 18, right: 18, top: 70, padding: "16px 14px", borderRadius: 14, background: W, transform: `translateY(${(1 - ban) * -140}px)`, opacity: ban }}>
            <div style={{ height: 14, borderRadius: 7, background: INK, width: "90%" }} />
            <div style={{ height: 14, borderRadius: 7, background: INK, width: "60%", marginTop: 10 }} />
          </div>
          <T size={26} weight={700} style={{ position: "absolute", bottom: 26, left: 0, right: 0, textAlign: "center", opacity: ban }} color={SKY}>video ustidagi yozuv</T>
        </Phone>
      </div>
    </Zone>
  );
};
const S8: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const txt = "Biznesingizga sifatli mijoz topishning 3 ta siri";
  const n = Math.floor(p(f, 2, at(24.9, 22.48), (x) => x) * txt.length);
  const three = useSp(at(24.62, 22.48), 9, 240);
  return (
    <Zone dur={dur}>
      <Phone w={560} h={820}>
        <UserRound size={300} color="rgba(255,255,255,0.25)" style={{ position: "absolute", left: 116, top: 300 }} />
        <div style={{ position: "absolute", left: 26, right: 26, top: 90, padding: "24px 26px", borderRadius: 20, background: W }}>
          <T size={46} color={INK} style={{ lineHeight: 1.15 }}>
            {txt.slice(0, n)}
            <span style={{ opacity: f % 16 < 8 ? 1 : 0, color: BLUE }}>|</span>
          </T>
        </div>
        <div style={{ position: "absolute", right: 36, top: 330, width: 150, height: 150, borderRadius: 75, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 120, color: W, transform: `scale(${three}) rotate(${(1 - three) * -60}deg)`, boxShadow: `0 0 40px ${BLUE}` }}>3</div>
      </Phone>
    </Zone>
  );
};

/* 9 — the scroll stops */
const S9: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const stop = at(26.48, 25.08);
  const v = f < stop ? f * 38 : stop * 38 + (1 - Math.exp(-(f - stop) / 4)) * 60;
  const hand = useSp(stop - 2, 10, 220);
  return (
    <Zone dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
        <Phone w={400} h={720}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-v % 2000}px)` }}>
            {new Array(14).fill(0).map((_, i) => {
              const target = i === Math.floor((stop * 38) / 260) + 1;
              return (
                <div key={i} style={{ height: 240, margin: "10px 16px", borderRadius: 22, background: target && f >= stop ? `linear-gradient(160deg, #6AA2FF, ${BLUE})` : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", filter: f < stop ? "blur(3px)" : "none" }}>
                  {target && f >= stop ? <Play size={70} color={W} fill={W} /> : null}
                </div>
              );
            })}
          </div>
        </Phone>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ transform: `scale(${hand}) rotate(${(1 - hand) * -30}deg)` }}>
            <Hand size={160} color={W} strokeWidth={1.8} />
          </div>
          <div style={{ fontFamily: BEBAS, fontSize: 120, color: W, opacity: hand }}>TO‘XTAYDI</div>
        </div>
      </div>
    </Zone>
  );
};

/* 10+11 — primary text on an ad post */
const AdPost: React.FC<{ hi: number; chips?: [number, number] }> = ({ hi, chips }) => (
  <Glass style={{ width: 860, padding: 26, borderRadius: 30 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 66, height: 66, borderRadius: 33, background: `linear-gradient(160deg, #6AA2FF, ${BLUE})` }} />
      <div>
        <T size={30}>Sizning sahifangiz</T>
        <T size={22} weight={500} color={DIM}>Reklama · Sponsored</T>
      </div>
    </div>
    <div style={{ position: "relative", marginTop: 18, padding: 18, borderRadius: 18, border: `3px solid rgba(127,178,255,${hi})`, background: `rgba(45,123,255,${0.18 * hi})` }}>
      {[0.95, 0.85, 0.6].map((w, i) => (
        <div key={i} style={{ height: 16, width: `${w * 100}%`, borderRadius: 8, background: "rgba(255,255,255,0.75)", marginTop: i ? 12 : 0 }} />
      ))}
      {chips && (
        <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
          {(["Muammo", "Taklif"] as const).map((t, i) => (
            <div key={t} style={{ padding: "10px 22px", borderRadius: 999, background: i ? W : BLUE, color: i ? INK : W, fontFamily: INTER, fontWeight: 800, fontSize: 32, transform: `translateY(${(1 - chips[i]) * -120}px)`, opacity: chips[i] }}>{t}</div>
          ))}
        </div>
      )}
      <div style={{ position: "absolute", right: -14, top: -22, padding: "6px 14px", borderRadius: 10, background: W, color: INK, fontFamily: INTER, fontWeight: 800, fontSize: 22, opacity: hi }}>PRIMARY TEXT</div>
    </div>
    <div style={{ marginTop: 16, height: 280, borderRadius: 18, background: "linear-gradient(170deg, #31456F, #111A33)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Play size={80} color={W} fill={W} />
    </div>
  </Glass>
);
const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hi = p(f, at(31.01, 27.3) - 6, at(31.01, 27.3) + 6);
  return (
    <Zone dur={dur}>
      <div style={{ transform: "scale(0.8)", marginBottom: -20 }}>
        <HookBadge n="04" title="PRIMARY TEXT" Icon={AlignLeft} />
      </div>
      <div style={{ transform: "scale(0.82)" }}>
        <AdPost hi={hi} />
      </div>
    </Zone>
  );
};
const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const a = useSp(at(33.2, 31.8) - 4, 11, 200);
  const b = useSp(at(34.03, 31.8) - 4, 11, 200);
  return (
    <Zone dur={dur}>
      <AdPost hi={1} chips={[a, b]} />
    </Zone>
  );
};

/* 12 — most people use only one */
const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const dim = p(f, at(35.9, 35.4), at(35.9, 35.4) + 10);
  return (
    <Zone dur={dur}>
      <T size={60} style={{ marginBottom: 30 }}>Ko‘pchilik:</T>
      <div style={{ display: "flex", gap: 26 }}>
        {FOUR.map(([I, l], i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: i === 0 ? 1 : 1 - dim * 0.75, transform: i === 0 ? `scale(${1 + dim * 0.1})` : "none" }}>
            <Tile Icon={I} size={180} on={i === 0 || dim < 0.5} />
            <T size={34} weight={700}>{l}</T>
          </div>
        ))}
      </div>
      <div style={{ fontFamily: BEBAS, fontSize: 110, color: SKY, marginTop: 30, opacity: dim }}>FAQAT 1 TA</div>
    </Zone>
  );
};

/* 13 — all four together → attention up */
const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 37.42;
  const merge = p(f, at(38.61, t0), at(38.61, t0) + 16);
  const gauge = p(f, at(40.71, t0) - 6, at(40.71, t0) + 24);
  const ang = -90 + gauge * 170;
  return (
    <Zone dur={dur}>
      <div style={{ position: "relative", width: 900, height: 360 }}>
        {FOUR.map(([I], i) => {
          const x0 = 60 + i * 210;
          const x = x0 + (330 - x0) * merge;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 60 + merge * 30, transform: `scale(${1 - merge * 0.35}) rotate(${merge * (i - 1.5) * 20}deg)`, opacity: 1 - merge * 0.3 }}>
              <Tile Icon={I} size={170} />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 300, top: 50, width: 300, height: 300, borderRadius: 150, border: `6px solid ${W}`, opacity: merge, transform: `scale(${0.6 + 0.4 * merge})`, boxShadow: `0 0 50px ${BLUE}` }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: gauge > 0 ? 1 : 0 }}>
        <svg width={260} height={150} viewBox="0 0 260 150">
          <path d="M20 140 A110 110 0 0 1 240 140" stroke="rgba(255,255,255,0.15)" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M20 140 A110 110 0 0 1 240 140" stroke={BLUE} strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - gauge * 0.95} />
          <line x1={130} y1={140} x2={130 + Math.sin((ang * Math.PI) / 180) * 90} y2={140 - Math.cos((ang * Math.PI) / 180) * 90} stroke={W} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <div>
          <T size={40} weight={600} color={DIM}>e’tibor</T>
          <div style={{ fontFamily: BEBAS, fontSize: 120, color: W, lineHeight: 0.9 }}>{Math.round(gauge * 4)}X ↑</div>
        </div>
      </div>
    </Zone>
  );
};

/* 14 — checklist for the next creative */
const S14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 42.22;
  return (
    <Zone dur={dur}>
      <T size={52} color={SKY} style={{ marginBottom: 20 }}>Keyingi kreativingizda:</T>
      <Glass style={{ width: 860, padding: "30px 40px" }}>
        {FOUR.map(([I, l], i) => {
          const st = at(43.2 + i * 0.6, t0);
          const k = p(f, st, st + 8);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.12)" : "none" }}>
              <I size={50} color={W} />
              <T size={50} style={{ flex: 1 }}>{l} hook</T>
              <div style={{ width: 60, height: 60, borderRadius: 30, background: k > 0.5 ? BLUE : "transparent", border: `4px solid ${k > 0.5 ? BLUE : "rgba(255,255,255,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.8 + 0.2 * k})` }}>
                {k > 0.5 ? <Check size={38} color={W} strokeWidth={3.5} /> : null}
              </div>
            </div>
          );
        })}
      </Glass>
    </Zone>
  );
};

/* 15 — subscribe */
const S15: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const tap = at(47.46, 45.92);
  const pressed = f >= tap + 3;
  const sc = interpolate(f, [tap, tap + 4, tap + 10], [1, 0.9, 1], clamp);
  const bell = pressed ? Math.sin((f - tap) * 0.9) * 18 * Math.exp(-(f - tap) / 12) : 0;
  const heart = p(f, at(46.32, 45.92), at(46.32, 45.92) + 10);
  return (
    <Zone dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 36, opacity: heart }}>
        <Heart size={60} color={W} fill={W} />
        <T size={56}>foydali bo‘lsa</T>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ padding: "30px 70px", borderRadius: 999, background: pressed ? "rgba(255,255,255,0.15)" : `linear-gradient(135deg, #6AA2FF, ${BLUE})`, transform: `scale(${sc})`, boxShadow: pressed ? "none" : `0 0 60px ${BLUE}`, fontFamily: INTER, fontWeight: 800, fontSize: 56, color: W }}>
          {pressed ? "✓ Obuna bo‘ldingiz" : "Obuna bo‘lish"}
        </div>
        <div style={{ transform: `rotate(${bell}deg)`, opacity: pressed ? 1 : 0.4 }}>
          <Bell size={90} color={W} fill={pressed ? W : "transparent"} />
        </div>
      </div>
    </Zone>
  );
};

const SCENES: [number, number, React.FC<{ dur: number }>][] = [
  [0, 4.28, S1],
  [4.28, 5.8, S2],
  [5.8, 9.76, S3],
  [9.76, 12.8, S4],
  [12.8, 17.1, S5],
  [17.1, 20.2, S6],
  [20.2, 22.46, S7],
  [22.46, 25.06, S8],
  [25.06, 27.28, S9],
  [27.28, 31.78, S10],
  [31.78, 35.38, S11],
  [35.38, 37.4, S12],
  [37.4, 42.2, S13],
  [42.2, 45.9, S14],
  [45.9, 48.4, S15],
];

export const M3: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Bg />
    {SCENES.map(([a, b, El], i) => (
      <Sequence key={i} name={`Scene ${i + 1}`} from={s(a)} durationInFrames={s(b) - s(a)}>
        <El dur={s(b) - s(a)} />
      </Sequence>
    ))}
    <Speaker />
    <Captions />
    <Audio name="Voice (original, +3 dB only)" src={staticFile("m3/voice.wav")} />
    <Audio name="Music: LoVibe (low bed)" src={staticFile("m3/music.wav")} />
  </AbsoluteFill>
);
