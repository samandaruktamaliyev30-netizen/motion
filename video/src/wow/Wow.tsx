import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { AlignLeft, Eye, Heart, Instagram, MessageCircle, Mic, Send, Type, Zap } from "lucide-react";
import { INTER } from "../v4/ui";
import { BEBAS } from "../med/ui";

// "1,5 SONIYA" — 15 s brand teaser for Nano Marketing. Pure motion, cut to Metro Boomin – Superhero
// (from 39.72 s): stutter at 2.75 s, dead stop at 5.3 s (FREEZE), silence 9.0 s, DROP at 9.5 s.
export const FPS = 30;
export const DURATION = 450;
const s = (sec: number) => Math.round(sec * FPS);
const BEATS = [0.38, 0.89, 1.38, 1.87, 2.38, 2.89, 3.38, 3.86, 4.35, 4.84, 5.35, 5.84, 6.35, 6.88, 7.37, 7.9, 8.41, 8.95, 9.5, 10.02, 10.57, 11.04, 11.53, 12.11, 12.64, 13.15, 13.66, 14.15, 14.71];
const FREEZE = s(5.3);
const ASSEMBLE = s(6.35);
const BLACK = s(9.0);
const DROP = s(9.5);
const LOGO = s(12.11);

const K = { ink: "#050505", lime: "#C8FF3D", white: "#FFFFFF", pink: "#FF2E88", cyan: "#2EE6FF", grey: "#1A1A1A" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const beat = (f: number, from = 0, to = 99) => {
  let k = 0;
  for (const b of BEATS) {
    const B = s(b);
    if (b < from || b > to) continue;
    if (f >= B && f < B + 8) k = Math.max(k, Math.exp(-(f - B) / 3));
  }
  return k;
};
const Big: React.FC<{ size: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size, color = K.white, style, children }) => (
  <div style={{ fontFamily: BEBAS, fontSize: size, lineHeight: 0.88, color, letterSpacing: 2, ...style }}>{children}</div>
);
// RGB-split text for glitch moments.
const Glitch: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div style={{ position: "relative" }}>
    {k > 0.02 && (
      <>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${-14 * k}px, ${4 * k}px)`, mixBlendMode: "screen", opacity: 0.9, filter: "drop-shadow(0 0 0 #FF2E88)", color: K.pink }}>{children}</div>
        <div style={{ position: "absolute", inset: 0, transform: `translate(${14 * k}px, ${-4 * k}px)`, mixBlendMode: "screen", opacity: 0.9, color: K.cyan }}>{children}</div>
      </>
    )}
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);

/* ---------------- feed post ---------------- */
const PALETTE = ["#2A2A2A", "#3A2A55", "#1F3D3A", "#4A2A1E", "#22304D", "#3D3D1A", "#2E1F2F"];
const Post: React.FC<{ i: number; hero?: boolean; heroK?: number }> = ({ i, hero, heroK = 0 }) => (
  <div style={{ height: 520, margin: "0 0 18px", borderRadius: 26, background: hero ? K.grey : PALETTE[i % PALETTE.length], overflow: "hidden", position: "relative", border: hero ? `4px solid rgba(200,255,61,${heroK})` : "none" }}>
    <div style={{ position: "absolute", left: 20, top: 18, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 46, height: 46, borderRadius: 23, background: hero ? K.lime : "rgba(255,255,255,0.35)" }} />
      <div style={{ width: 140, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.4)" }} />
    </div>
    {!hero && <div style={{ position: "absolute", left: 30 + ((i * 53) % 120), top: 120 + ((i * 37) % 90), width: 200 + ((i * 29) % 120), height: 200, borderRadius: i % 2 ? "50%" : 30, background: "rgba(255,255,255,0.12)" }} />}
    <div style={{ position: "absolute", left: 20, bottom: 20, display: "flex", gap: 22 }}>
      <Heart size={34} color="rgba(255,255,255,0.6)" />
      <MessageCircle size={34} color="rgba(255,255,255,0.6)" />
      <Send size={34} color="rgba(255,255,255,0.6)" />
    </div>
  </div>
);

/* ---------------- phone with the scrolling feed (0 – 9.0 s) ---------------- */
const PHONE = { w: 640, h: 1240, x: 220, y: 380 };
const scrollAt = (f: number) => {
  // accelerating scroll; small stutter at 2.75 s; hard stop at FREEZE
  const t = Math.min(f, FREEZE) / FPS;
  return 120 * t * t + 300 * t;
};
const Feed: React.FC = () => {
  const f = useCurrentFrame();
  const y = scrollAt(f);
  const speed = f < FREEZE ? (scrollAt(f + 1) - scrollAt(f)) : 0;
  const stutter = f >= s(2.75) && f < s(3.2) ? Math.sin(f * 2.5) * 10 : 0;
  // which post is centred at the freeze → the hero
  const postH = 538;
  const heroIndex = Math.round((scrollAt(FREEZE) + PHONE.h / 2 - 260) / postH);
  const heroK = p(f, FREEZE, FREEZE + 6);
  // dive into the hero post after the freeze
  const dive = p(f, ASSEMBLE - 4, ASSEMBLE + 10);
  const intro = spring({ frame: f - s(1.3), fps: FPS, config: { damping: 14, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          left: PHONE.x,
          top: PHONE.y,
          width: PHONE.w,
          height: PHONE.h,
          transform: `translateY(${(1 - intro) * 1400 + stutter}px) perspective(1600px) rotateX(${(1 - intro) * 25}deg) scale(${1 + dive * 2.6})`,
          transformOrigin: "50% 45%",
          opacity: 1 - p(f, ASSEMBLE + 4, ASSEMBLE + 12),
        }}
      >
        <div style={{ position: "absolute", inset: 0, borderRadius: 70, background: "#111", border: "6px solid #2B2B2B", boxShadow: `0 40px 120px rgba(0,0,0,0.8), 0 0 ${80 * heroK}px rgba(200,255,61,${0.5 * heroK})` }} />
        <div style={{ position: "absolute", left: 18, top: 18, right: 18, bottom: 18, borderRadius: 54, overflow: "hidden", background: "#0B0B0B" }}>
          <div style={{ padding: 18, transform: `translateY(${-y}px)`, filter: `blur(${Math.min(10, speed * 0.25)}px)` }}>
            {new Array(40).fill(0).map((_, i) => (
              <Post key={i} i={i} hero={i === heroIndex} heroK={heroK} />
            ))}
          </div>
          {/* speed lines */}
          {f < FREEZE &&
            new Array(10).fill(0).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: 40 + i * 54, top: ((i * 173 + f * speed * 1.5) % 1400) - 200, width: 4, height: 120 + speed * 4, borderRadius: 2, background: "rgba(255,255,255,0.25)", opacity: Math.min(1, speed / 30) }} />
            ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------- opening: 1.5s timer ---------------- */
const Timer: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  const val = Math.max(0, 1.5 - f / FPS).toFixed(1);
  const up = p(f, s(1.35), s(1.6));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - up, transform: `scale(${1 + up * 0.6})`, filter: `blur(${up * 12}px)` }}>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 46, color: "rgba(255,255,255,0.7)", letterSpacing: 8, opacity: a }}>SIZDA BOR-YO‘G‘I</div>
      <Glitch k={beat(f, 0, 1.5)}>
        <Big size={420} color={K.lime} style={{ transform: `scale(${0.6 + 0.4 * a})` }}>
          {val}s
        </Big>
      </Glitch>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 52, color: K.white, opacity: p(f, 10, 20) }}>odam scroll qilguncha</div>
    </AbsoluteFill>
  );
};

/* ---------------- freeze: TO'XTADI ---------------- */
const Freeze: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f - FREEZE;
  const a = spring({ frame: t, fps, config: { damping: 9, stiffness: 260 } });
  const flash = interpolate(t, [0, 5], [0.9, 0], clamp);
  const g = interpolate(t, [0, 10], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: K.white, opacity: flash }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `rotate(-6deg) scale(${2.4 - 1.4 * a})`, opacity: Math.min(1, a * 2) }}>
          <Glitch k={g}>
            <div style={{ background: K.lime, padding: "10px 40px 0", boxShadow: "16px 16px 0 #000" }}>
              <Big size={230} color={K.ink}>TO‘XTADI</Big>
            </div>
          </Glitch>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- assemble the ad (6.35 – 9.0 s) ---------------- */
const PARTS: [typeof Mic, string, number][] = [
  [Mic, "HOOK", 6.35],
  [Eye, "VIZUAL", 6.88],
  [Type, "BANNER", 7.37],
  [AlignLeft, "MATN", 7.9],
];
const Assemble: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const build = p(f, s(8.41), BLACK, (x) => x * x);
  const shake = build * 14;
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 3.1) * shake}px, ${Math.cos(f * 2.3) * shake}px) scale(${1 + build * 0.25})` }}>
      {/* the ad card being built */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 760, height: 1120, borderRadius: 50, background: K.grey, border: `5px solid ${K.lime}`, overflow: "hidden", boxShadow: `0 0 120px rgba(200,255,61,0.35)` }}>
          {PARTS.map(([Icon, label, t], i) => {
            const k = spring({ frame: f - s(t), fps, config: { damping: 11, stiffness: 230 } });
            const on = f >= s(t);
            const layouts: React.CSSProperties[] = [
              { left: 40, top: 40, right: 40, height: 150 },
              { left: 40, top: 220, right: 40, height: 480 },
              { left: 40, top: 730, right: 40, height: 140 },
              { left: 40, top: 900, right: 40, height: 180 },
            ];
            return (
              <div key={i} style={{ position: "absolute", ...layouts[i], borderRadius: 28, background: i === 1 ? "linear-gradient(160deg,#2B2B2B,#141414)" : i === 2 ? K.lime : "rgba(255,255,255,0.08)", opacity: on ? Math.min(1, k * 2) : 0, transform: `translateX(${(1 - k) * (i % 2 ? 700 : -700)}px) rotate(${(1 - k) * (i % 2 ? 12 : -12)}deg)`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
                <Icon size={i === 1 ? 140 : 70} color={i === 2 ? K.ink : K.lime} strokeWidth={2} />
                <Big size={i === 1 ? 120 : 90} color={i === 2 ? K.ink : K.white}>{label}</Big>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* big beat word on the left edge */}
      {PARTS.map(([, label, t], i) => {
        const on = f >= s(t) && f < s(PARTS[i + 1]?.[2] ?? 9.0);
        if (!on) return null;
        return (
          <AbsoluteFill key={i} style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
            <Big size={520} color="rgba(200,255,61,0.06)" style={{ transform: `scale(${1.2 - beat(f, t - 0.01, t + 0.01) * 0.2})` }}>{label}</Big>
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: K.white, opacity: beat(f, 6.3, 8.0) * 0.35 }} />
    </AbsoluteFill>
  );
};

/* ---------------- drop: results explode (9.5 – 12.1 s) ---------------- */
const Drop: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f - DROP;
  const flash = interpolate(t, [0, 6], [1, 0], clamp);
  const views = Math.round(interpolate(t, [0, 40], [0, 1_200_000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const graph = p(t, 6, 40);
  const b = beat(f, 9.9, 12.0);
  const bgLime = [10.02, 11.04].some((x) => f >= s(x) && f < s(x) + 3);
  const a = spring({ frame: t, fps, config: { damping: 10, stiffness: 220 } });
  const hearts = new Array(26).fill(0).map((_, i) => {
    const st = (i % 9) * 3;
    const k = p(t, st, st + 34, (x) => x);
    if (t < st) return null;
    const ang = (i / 26) * Math.PI * 2;
    return <Heart key={i} size={50 + (i % 4) * 18} color={i % 3 ? K.pink : K.lime} fill={i % 3 ? K.pink : K.lime} style={{ position: "absolute", left: 540 + Math.cos(ang) * (80 + k * 620) - 40, top: 900 + Math.sin(ang) * (80 + k * 760) - 40 - k * 200, opacity: 1 - k, transform: `rotate(${ang * 50}deg) scale(${0.6 + k})` }} />;
  });
  const fmt = views >= 1_000_000 ? `${(views / 1_000_000).toFixed(1)}M` : views >= 1000 ? `${Math.round(views / 1000)}K` : `${views}`;
  return (
    <AbsoluteFill style={{ background: bgLime ? K.lime : K.ink }}>
      {hearts}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${1 + b * 0.06})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: a }}>
          <Eye size={90} color={bgLime ? K.ink : K.lime} />
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 52, letterSpacing: 6, color: bgLime ? K.ink : K.white }}>KO‘RISHLAR</div>
        </div>
        <Glitch k={b * 0.8}>
          <Big size={330} color={bgLime ? K.ink : K.white} style={{ transform: `scale(${0.5 + 0.5 * a})` }}>{fmt}</Big>
        </Glitch>
        <svg width={900} height={360} viewBox="0 0 900 360" style={{ marginTop: 10 }}>
          <path d="M20 330 C 200 320, 260 260, 380 250 S 600 160, 680 110 S 820 30, 880 20" stroke={bgLime ? K.ink : K.lime} strokeWidth={16} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - graph} />
          {graph > 0.95 && <circle cx={880} cy={20} r={22} fill={bgLime ? K.ink : K.lime} />}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: K.white, opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ---------------- logo slam (12.1 – 15 s) ---------------- */
const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f - LOGO;
  const a = spring({ frame: t, fps, config: { damping: 9, stiffness: 240 } });
  const tag = spring({ frame: f - s(12.64), fps, config: { damping: 13, stiffness: 200 } });
  const h = spring({ frame: f - s(13.15), fps, config: { damping: 13, stiffness: 200 } });
  const g = interpolate(t, [0, 8], [1, 0], clamp) + beat(f, 13.6, 14.8) * 0.6;
  const ring = p(t, 0, 20);
  const fadeOut = p(f, s(14.6), s(15.0));
  return (
    <AbsoluteFill style={{ background: K.ink, alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", width: 700, height: 700, borderRadius: "50%", border: `6px solid ${K.lime}`, transform: `scale(${0.2 + ring * 2.4})`, opacity: 1 - ring }} />
      <div style={{ display: "flex", alignItems: "center", gap: 34, transform: `scale(${2.2 - 1.2 * a})`, opacity: Math.min(1, a * 2) }}>
        <div style={{ width: 200, height: 200, borderRadius: 52, background: K.lime, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 80px rgba(200,255,61,0.5)" }}>
          <Zap size={120} color={K.ink} fill={K.ink} />
        </div>
        <Glitch k={g}>
          <div>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 160, letterSpacing: -8, color: K.white, lineHeight: 0.9 }}>nano</div>
            <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 48, letterSpacing: 18, color: K.lime }}>MARKETING</div>
          </div>
        </Glitch>
      </div>
      <div style={{ marginTop: 70, opacity: tag, transform: `translateY(${(1 - tag) * 40}px)`, background: K.white, padding: "14px 34px 4px" }}>
        <Big size={96} color={K.ink}>SCROLL’NI TO‘XTATAMIZ.</Big>
      </div>
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 14, opacity: h, transform: `translateY(${(1 - h) * 30}px)` }}>
        <Instagram size={50} color={K.white} />
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 52, color: K.white }}>@nano_marketinguz</div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </AbsoluteFill>
  );
};

/* ---------------- global layers ---------------- */
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.16 }}>
      <svg width="1080" height="1920">
        <filter id="wg">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 10} />
        </filter>
        <rect width="1080" height="1920" filter="url(#wg)" />
      </svg>
    </AbsoluteFill>
  );
};
const Caption: React.FC = () => {
  const f = useCurrentFrame();
  // short top line during the scroll
  const show = f >= s(1.6) && f < FREEZE;
  const k = p(f, s(1.6), s(2.0));
  if (!show) return null;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 150, textAlign: "center", opacity: k }}>
        <Big size={110}>ODAMLAR KO‘RADI…</Big>
        <Big size={110} color={K.lime} style={{ opacity: p(f, s(3.3), s(3.6)) }}>VA O‘TIB KETADI</Big>
      </div>
    </AbsoluteFill>
  );
};

// Shows children only inside [from, to) — absolute frames, so beat maths stay in one time base.
const Gate: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

export const Wow: React.FC = () => (
  <AbsoluteFill style={{ background: K.ink }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 2px, transparent 2.5px)", backgroundSize: "48px 48px" }} />
    <Gate from={0} to={s(1.6)}>
      <Timer />
    </Gate>
    <Gate from={0} to={ASSEMBLE + 14}>
      <Feed />
    </Gate>
    <Caption />
    <Gate from={FREEZE} to={ASSEMBLE + 2}>
      <Freeze />
    </Gate>
    <Gate from={ASSEMBLE} to={BLACK}>
      <Assemble />
    </Gate>
    <Gate from={BLACK} to={DROP}>
      <AbsoluteFill style={{ background: "#000" }} />
    </Gate>
    <Gate from={DROP} to={LOGO}>
      <Drop />
    </Gate>
    <Gate from={LOGO} to={DURATION}>
      <Logo />
    </Gate>
    <Grain />
    <Sequence name="Music" from={0} durationInFrames={DURATION}>
      <Audio name="Music: Metro Boomin – Superhero (from 39.72 s)" src={staticFile("wow/music.wav")} />
    </Sequence>
  </AbsoluteFill>
);
