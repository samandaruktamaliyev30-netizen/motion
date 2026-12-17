import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER, StyleCaptions } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Glyph, AppIcon, Touch, pressK } from "../v45/Sovun45";
import { Plane, Heart, Hand } from "../v40/Kanal40";

/**
 * v48 — "Salyut" (28.mp4). Opening: teacher sprinkles salt on the flame — a few faint sparks (no sound).
 * Firework B-roll (3 clips) on the matching words; night-sky glass cards for the salt → colour table
 * and the shell layering. Ending: subscribe ("obuna bo'ling") then share ("tanishlaringizga jo'nating").
 */
const F = (p: string) => staticFile(`v48/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const CARD_TOP = 800; // chin ≤ ~740
const CAP_TOP = 1060;
const END = 35.0;
export const SALYUT48_DURATION = Math.round(END * FPS);
const at = (t: number) => Math.round(t * FPS);

// ── opening: faint sparks over the flame while salt is sprinkled ─────────────
const SALT_END = 29; // frames: cut to talking shot
const Sparks = () => {
  const f = useCurrentFrame();
  if (f >= SALT_END) return null;
  const fx = 590 + f * 0.3, fy = 1228;
  const sparks = Array.from({ length: 40 }, (_, i) => i);
  const glow = 0.26 + 0.18 * Math.abs(Math.sin(f * 1.7)) * interpolate(f, [4, 10, 24, 28], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", left: fx - 46, top: fy - 70, width: 92, height: 110, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 60%, rgba(255,190,110,0.9), rgba(255,140,60,0.35) 45%, rgba(255,120,40,0) 70%)", opacity: glow }} />
      {sparks.map((i) => {
        const t0 = 5 + random(`t${i}`) * 19, life = 7 + random(`l${i}`) * 8, tt = f - t0;
        if (tt < 0 || tt > life) return null;
        const p = tt / life;
        const ang = (-90 + (random(`a${i}`) - 0.5) * 120) * (Math.PI / 180);
        const sp = 60 + random(`s${i}`) * 120;
        const x = fx + Math.cos(ang) * sp * p, y = fy - 20 + Math.sin(ang) * sp * p + 60 * p * p;
        const s = 4 + random(`z${i}`) * 4;
        const o = (1 - p) * 0.9;
        return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: s, background: "#fff4e0", boxShadow: `0 0 ${s * 2}px ${s}px rgba(255,170,80,${0.55 * o})`, opacity: o }} />;
      })}
    </AbsoluteFill>
  );
};

// ── firework B-roll (full frame, muted) ───────────────────────────────────────
const BROLL: { a: number; b: number; src: string; from: number; y: number }[] = [
  { a: 5.75, b: 8.1, src: "fw3.mp4", from: 2.0, y: -120 },
  { a: 10.2, b: 12.35, src: "fw2.mp4", from: 1.0, y: -280 },
  { a: 22.02, b: 24.85, src: "fw1.mp4", from: 3.8, y: -440 },
];
const Broll = () => (
  <>
    {BROLL.map((r, i) => (
      <Sequence key={i} from={at(r.a)} durationInFrames={at(r.b) - at(r.a)}>
        <BrollClip src={r.src} from={r.from} y={r.y} len={at(r.b) - at(r.a)} />
      </Sequence>
    ))}
  </>
);
const SPLIT = 880; // speaker stays on top, fireworks fill the bottom part
const BrollClip: React.FC<{ src: string; from: number; y: number; len: number }> = ({ src, from, y, len }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], [1.0, 1.08], clamp);
  const k = interpolate(f, [0, 7], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [len - 6, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const top = SPLIT + (1 - k) * 160 + out * 160;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, bottom: 0, overflow: "hidden", background: "black", opacity: Math.min(k * 1.5, 1) * (1 - out), boxShadow: "0 -10px 40px rgba(0,0,0,0.5)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 1920, transform: `scale(${z})` }}>
        <Video src={F(src)} muted trimBefore={Math.round(from * FPS)} style={{ width: 1080, height: 1920 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 4, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.8), rgba(255,255,255,0))" }} />
    </div>
  );
};

// ── night-glass card wrapper ──────────────────────────────────────────────────
const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 160 } });
  const out = interpolate(f, [B - 7, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { f, A, B, show: f >= A && f < B, k, out, t: f - A };
};
const night = (r = 46): React.CSSProperties => ({
  background: "linear-gradient(165deg, rgba(20,24,48,0.78), rgba(8,10,24,0.72))",
  backdropFilter: "blur(28px) saturate(160%)",
  WebkitBackdropFilter: "blur(28px) saturate(160%)",
  border: "1.5px solid rgba(255,255,255,0.22)",
  borderRadius: r,
  boxShadow: "0 26px 70px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.25)",
});
const Burst: React.FC<{ c: string; s: number; p: number; rays?: number }> = ({ c, s, p, rays = 16 }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: -s / 2, marginTop: -s / 2, overflow: "visible" }}>
    {Array.from({ length: rays }, (_, i) => {
      const a = (i / rays) * Math.PI * 2;
      const r1 = 14 + p * 16, r2 = 18 + p * 32;
      return (
        <g key={i} opacity={Math.max(0, 1 - p * 0.9)}>
          <line x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} stroke={c} strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={Math.cos(a) * (r2 + 3)} cy={Math.sin(a) * (r2 + 3)} r={2.2} fill="white" />
        </g>
      );
    })}
  </svg>
);

// ── salt → colour table ───────────────────────────────────────────────────────
const SALTS: { t: number; sym: string; num: number; name: string; col: string; c: string }[] = [
  { t: 12.9, sym: "Na", num: 11, name: "Natriy", col: "sariq", c: "#ffb31f" },
  { t: 14.64, sym: "Ba", num: 56, name: "Bariy", col: "yashil", c: "#38d97a" },
  { t: 16.78, sym: "Sr", num: 38, name: "Stronsiy", col: "qizil", c: "#ff3b4a" },
  { t: 18.28, sym: "Cu", num: 29, name: "Mis", col: "ko'k", c: "#3b8cff" },
  { t: 19.7, sym: "K", num: 19, name: "Kaliy", col: "binafsha", c: "#b46cff" },
];
const Tile: React.FC<{ s: (typeof SALTS)[number]; f: number }> = ({ s, f }) => {
  const t = f - at(s.t);
  const k = spring({ frame: t, fps: FPS, config: { damping: 12, stiffness: 190 } });
  const burst = interpolate(t, [2, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tw = 0.75 + 0.25 * Math.sin(f / 5 + s.num);
  return (
    <div style={{ position: "relative", width: 280, height: 300, transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>
      <div style={{ position: "absolute", left: 40, top: 10, width: 200, height: 200 }}>
        {t >= 2 ? <Burst c={s.c} s={210} p={burst} /> : null}
        <div style={{ position: "absolute", left: 30, top: 30, width: 140, height: 140, borderRadius: 30, background: "rgba(255,255,255,0.08)", border: `3px solid ${s.c}`, boxShadow: `0 0 ${30 * tw}px ${s.c}, inset 0 0 22px ${s.c}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", top: 8, left: 12, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>{s.num}</div>
          <div style={{ fontWeight: 800, fontSize: 68, color: "white", lineHeight: 1 }}>{s.sym}</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 212, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.75)" }}>{N(s.name)}</div>
        <div style={{ fontWeight: 800, fontSize: 38, color: s.c }}>{N(s.col)}</div>
      </div>
    </div>
  );
};
const SaltTable = () => {
  const { f, show, k, out } = useWin(12.42, 22.02);
  if (!show) return null;
  return (
    <div style={{ position: "absolute", top: CARD_TOP, left: 50, right: 50, fontFamily: INTER, opacity: Math.min(1, k * 1.6) * (1 - out), transform: `translateY(${(1 - k) * 160 + out * 40}px)` }}>
      <div style={{ ...night(), padding: "26px 20px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 16px 6px" }}>
          <AppIcon s={54} g={["#ff8a5c", "#e0344a"]}><Glyph k="spark" s={32} /></AppIcon>
          <div style={{ fontWeight: 800, fontSize: 38, color: "white" }}>{N("Qaysi tuz — qanday rang?")}</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 6 }}>
          {SALTS.map((s) => (
            <Tile key={s.sym} s={s} f={f} />
          ))}
        </div>
      </div>
    </div>
  );
};

// ── shell: salts placed in layers, burst one after another ───────────────────
const LAYERS = [
  { r: 120, c: "#ff3b4a" },
  { r: 82, c: "#38d97a" },
  { r: 44, c: "#3b8cff" },
];
const Shell = () => {
  const { show, k, out, t } = useWin(24.9, 27.62);
  if (!show) return null;
  const cx = 470, cy = 230;
  return (
    <div style={{ position: "absolute", top: CARD_TOP, left: 70, right: 70, fontFamily: INTER, opacity: Math.min(1, k * 1.6) * (1 - out), transform: `translateY(${(1 - k) * 160 + out * 40}px)` }}>
      <div style={{ ...night(), padding: "26px 30px 26px" }}>
        <div style={{ fontWeight: 800, fontSize: 38, color: "white", textAlign: "center" }}>{N("Salyut ichida tuzlar")}</div>
        <div style={{ fontWeight: 600, fontSize: 32, color: "rgba(255,255,255,0.75)", textAlign: "center" }}>{N("ketma-ket joylashtiriladi")}</div>
        <svg width={880} height={470} viewBox="0 0 940 470" style={{ display: "block", margin: "6px auto 0" }}>
          {/* shell */}
          <circle cx={cx} cy={cy} r={140} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.6)" strokeWidth={4} opacity={interpolate(t, [10, 16], [1, 0.15], clamp)} />
          {LAYERS.map((L, i) => {
            const go = 12 + i * 14; // outer layer bursts first
            const p = interpolate(t, [go, go + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const n = 22 - i * 4;
            return (
              <g key={i}>
                {Array.from({ length: n }, (_, j) => {
                  const a = (j / n) * Math.PI * 2 + i * 0.3;
                  const rr = L.r * 0.82 + p * (150 + i * 30);
                  return <circle key={j} cx={cx + Math.cos(a) * rr} cy={cy + Math.sin(a) * rr * 0.92} r={9 - i * 1.5} fill={L.c} opacity={p > 0.95 ? 0.6 : 1} />;
                })}
                {t >= go ? (
                  <text x={cx + (i - 1) * 300} y={455} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={34} fill={L.c} opacity={p}>
                    {i + 1}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

// ── ending: subscribe ("obuna bo'ling") then share ("tanishlaringizga jo'nating") ──
const SUB_A = 32.1, SHARE_A = 33.15;
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(SUB_A), B = at(SHARE_A);
  if (f < A || f >= B) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const out = interpolate(f, [B - 5, B], [0, 1], clamp);
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [6, 13, 21];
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
    <div style={{ position: "absolute", top: CARD_TOP + 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6) * (1 - out), transformOrigin: "50% 100%", fontFamily: INTER }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={56} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={60} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "14px 26px", borderRadius: 14, minWidth: 250, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};
// share — messenger "forward" sheet (light, list style; different from earlier edits)
const CHATS: [string, [string, string], string, string][] = [
  ["A", ["#7ed0ff", "#2a9df4"], "Akmal", "onlayn"],
  ["D", ["#ffa8c0", "#ff5a87"], "Dilnoza", "yaqinda"],
  ["S", ["#8ce9c4", "#25b58a"], "Sardor", "onlayn"],
  ["O", ["#ffc58a", "#f0883a"], "Oilam", "guruh"],
];
const BLUE = "#2a9df4";
const Share = () => {
  const f = useCurrentFrame();
  const A = at(SHARE_A);
  if (f < A) return null;
  const t = f - A;
  const inK = spring({ frame: t, fps: FPS, config: { damping: 16, stiffness: 160 } });
  const ticks = [9, 15, 21, 27];
  const send = 33;
  const sent = t >= send + 3;
  const plane = interpolate(t, [send + 2, send + 16], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const toast = spring({ frame: t - (send + 10), fps: FPS, config: { damping: 13, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", top: CARD_TOP + 10, left: 90, right: 90, fontFamily: INTER, opacity: Math.min(1, inK * 1.5), transform: `translateY(${(1 - inK) * 220}px)` }}>
      <div style={{ background: "rgba(255,255,255,0.94)", borderRadius: 40, padding: "22px 26px 26px", boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
          <div style={{ width: 120, height: 150, borderRadius: 18, overflow: "hidden", position: "relative", background: "#0b0b18", flexShrink: 0 }}>
            <Sequence from={A} layout="none"><Video src={F("fw3.mp4")} muted trimBefore={75} style={{ width: 120, height: 213, marginTop: -20 }} /></Sequence>
            <div style={{ position: "absolute", left: 38, top: 53, width: 44, height: 44, borderRadius: 22, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={20} height={20} viewBox="0 0 24 24"><path d="M7 4v16l13-8Z" fill="white" /></svg>
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 36, color: "#111" }}>{N("Salyut ranglari siri")}</div>
            <div style={{ fontWeight: 500, fontSize: 26, color: "#8a8a8e", marginTop: 4 }}>{N("Video · 0:35")}</div>
          </div>
        </div>
        {CHATS.map(([ini, gr, name, st], i) => {
          const on = t >= ticks[i];
          const ck = on ? spring({ frame: t - ticks[i], fps: FPS, config: { damping: 9, stiffness: 260 } }) : 0;
          const rk = spring({ frame: t - 3 - i * 2, fps: FPS, config: { damping: 14, stiffness: 200 } });
          return (
            <div key={ini} style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, padding: "12px 6px", borderTop: "1px solid rgba(0,0,0,0.07)", opacity: rk, transform: `translateX(${(1 - rk) * 40}px)`, background: on ? "rgba(42,157,244,0.07)" : "transparent", borderRadius: 14 }}>
              <div style={{ width: 76, height: 76, borderRadius: 38, background: `linear-gradient(180deg, ${gr[0]}, ${gr[1]})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 34, color: "white", flexShrink: 0 }}>{ini}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 32, color: "#111" }}>{name}</div>
                <div style={{ fontWeight: 500, fontSize: 24, color: st === "onlayn" ? BLUE : "#8a8a8e" }}>{N(st)}</div>
              </div>
              <div style={{ width: 46, height: 46, borderRadius: 23, border: on ? "none" : "3px solid #c7c7cc", background: on ? BLUE : "transparent", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.6 + 0.4 * ck : 1})` }}>
                {on ? <Glyph k="check" s={30} /> : null}
              </div>
              <Touch t={t - ticks[i] + 2} x={760} y={50} />
            </div>
          );
        })}
        <div style={{ position: "relative", marginTop: 16, height: 84, borderRadius: 24, background: sent ? "#34c759" : BLUE, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, color: "white", fontWeight: 700, fontSize: 34, transform: `scale(${pressK(t - send)})`, overflow: "visible" }}>
          <svg width={40} height={40} viewBox="0 0 24 24" style={{ transform: `translate(${plane * 520}px, ${-plane * 260}px) rotate(${-plane * 20}deg)`, opacity: 1 - plane * 0.8 }}><path d="M3 11.5 21 3l-6.5 18-3.2-7.3Z" fill="white" /></svg>
          {sent ? N("Yuborildi") : N("4 ta chatga yuborish")}
          <Touch t={t - send + 2} x={380} y={42} />
        </div>
      </div>
      {t >= send + 10 ? (
        <div style={{ position: "absolute", left: "50%", top: "100%", marginTop: 22, transform: `translateX(-50%) scale(${toast})`, background: "rgba(30,30,32,0.88)", color: "white", fontWeight: 600, fontSize: 28, padding: "14px 26px", borderRadius: 30, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 10 }}>
          <Glyph k="check" s={28} /> {N("Video do'stlaringizga yuborildi")}
        </div>
      ) : null}
    </div>
  );
};

// ── captions (house style) ────────────────────────────────────────────────────
const CH: [number, number, string][] = [
  [1.0, 2.42, "Xuddi shunday yonish reaksiyalari,"],
  [2.42, 3.92, "rangli yonish reaksiyalari ham"],
  [3.92, 5.75, "natriy xlorid bilan sodir bo'lgandek,"],
  [5.75, 6.92, "salyutlarda ham sodir bo'ladi."],
  [6.94, 8.45, "Salyutlar ichiga maxsus tuzlar"],
  [8.45, 9.36, "joylashtirilgan bo'ladi."],
  [9.36, 10.6, "Ular yonganda"],
  [10.6, 12.38, "turli xil ranglarda ko'rinadi."],
  [22.02, 23.2, "Ularning ketma-ket portlashi"],
  [23.2, 24.88, "va turli ranglarda ko'rinishi"],
  [27.66, 29.5, "Xuddi shunday, kundalik hayotimizda"],
  [29.5, 31.0, "sodir bo'ladigan jarayonlarning"],
  [31.0, 32.1, "asl mohiyatini bilmoqchi bo'lsangiz,"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));
const HIDE: [number, number][] = [[at(12.42), at(22.02)], [at(24.9), at(27.62)], [at(SUB_A), 1e9]];

// ── camera ────────────────────────────────────────────────────────────────────
const Main = () => {
  const f = useCurrentFrame();
  const z = f < SALT_END ? interpolate(f, [0, SALT_END], [1.0, 1.06], clamp) : interpolate(f, [SALT_END, SALYUT48_DURATION], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 620px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Salyut48: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Main />
    <Sparks />
    <Broll />
    <SaltTable />
    <Shell />
    <Subscribe />
    <Share />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />
  </AbsoluteFill>
);
