import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { MONT } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { LOW } from "./timeline";

/* "Tizimsiz boshqarilgan biznes" — palette: deep ink, clean white, signal red (chaos) → green (order). */
const INK = "#0F1622";
const INK2 = "#1B2433";
const WHITE = "#FFFFFF";
const PAPER = "#F5F6F8";
const RED = "#E63946";
const GREEN = "#22B573";
const STEEL = "#8A94A6";
const LINE = "#E3E6EB";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 4px rgba(0,0,0,0.6), 0 6px 22px rgba(0,0,0,0.45)";
const sp = (f: number, fps: number, d = 0, cfg = { damping: 14, stiffness: 190 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));
const mont = (size: number, weight = 900, color = INK): React.CSSProperties => ({ fontFamily: MONT, fontSize: size, fontWeight: weight, color, letterSpacing: -1, whiteSpace: "nowrap", lineHeight: 1 });
const inter = (size: number, weight = 700, color = INK): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color, whiteSpace: "nowrap" });

/** Enters by unfolding from a thin line (scaleY), leaves by sliding down + blur. */
const Unfold: React.FC<{ dur: number; children: React.ReactNode; top?: number }> = ({ dur, children, top = LOW }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = sp(f, fps, 0, { damping: 17, stiffness: 200 });
  const out = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, inn * 2) * (1 - out), transform: `translateY(${out * 70}px) scaleY(${0.2 + 0.8 * inn}) scaleX(${0.85 + 0.15 * inn})`, transformOrigin: "50% 0%", filter: `blur(${out * 8}px)` }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, borderRadius: 28, background: WHITE, boxShadow: "0 26px 60px rgba(0,0,0,0.4)", padding: "28px 34px", borderTop: `8px solid ${INK}`, ...style }}>{children}</div>
);
const Avatar: React.FC<{ size: number; color: string; label?: string; labelColor?: string }> = ({ size, color, label, labelColor = INK }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <svg width={size} height={size} viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="12" fill={color} />
      <circle cx="12" cy="9.3" r="3.8" fill="white" />
      <path d="M4.8 20.2c1.2-3.6 4-5.4 7.2-5.4s6 1.8 7.2 5.4" fill="white" />
    </svg>
    {label && <span style={inter(size * 0.3, 800, labelColor)}>{N(label)}</span>}
  </div>
);

/* ===== TITLE (3 s) — new style: ink glass panel whose red frame is DRAWN around it, a "TIZIM YO‘Q" tab
   sits on the border; words drop in with tightening letter-spacing; exits by collapsing to a line. ===== */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const panel = sp(f, fps, 0, { damping: 18, stiffness: 180 });
  const draw = interpolate(f, [4, 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const tab = sp(f, fps, 20, { damping: 11, stiffness: 240 });
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const W = 920;
  const H = 470;
  const words: [string, number, string, number][] = [
    ["TIZIMSIZ", 6, RED, 132],
    ["BOSHQARILGAN", 12, WHITE, 96],
    ["BIZNES", 18, WHITE, 150],
  ];
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 42%, rgba(5,8,12,0.55) 60%, rgba(5,8,12,0.7))", opacity: Math.min(panel, 1 - out) }} />
      <div style={{ position: "absolute", top: LOW - 90, left: (1080 - W) / 2, width: W, height: H, transform: `scaleY(${1 - out * 0.98}) scale(${0.92 + panel * 0.08})`, opacity: Math.min(1, panel * 2) * (1 - out * 0.5) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(160deg, rgba(27,36,51,0.92), rgba(10,14,22,0.94))", backdropFilter: "blur(14px)", boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect x={10} y={10} width={W - 20} height={H - 20} rx={24} fill="none" stroke={RED} strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
          <rect x={24} y={24} width={W - 48} height={H - 48} rx={16} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={2} opacity={draw} />
        </svg>
        <div style={{ position: "absolute", left: 60, top: -26, transform: `scale(${tab})`, transformOrigin: "0% 50%", display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 12, background: RED, boxShadow: "0 8px 18px rgba(230,57,70,0.45)" }}>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l10 18H2z" /><path d="M12 10v5" /><path d="M12 18h.01" /></svg>
          <span style={inter(26, 800, WHITE)}>{N("TIZIM YO‘Q")}</span>
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, paddingTop: 10 }}>
          {words.map(([t, d, c, s], i) => {
            const k = sp(f, fps, d, { damping: 13, stiffness: 210 });
            return (
              <div key={i} style={{ ...mont(s, 900, c), letterSpacing: -2 + (1 - k) * 30, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * -50}px)`, textShadow: i === 0 ? "0 0 30px rgba(230,57,70,0.35)" : "none" }}>
                {N(t)}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

/* "oylik aylanmasi 1 milliard so'mdan oshiq" — counter rolls up to 1 000 000 000+. */
export const Money: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [4, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const n = Math.round(v * 1000) * 1000000;
  const s = n.toLocaleString("en-US").replace(/,/g, " ");
  const plus = interpolate(f, [40, 46], [0, 1], clamp);
  return (
    <Unfold dur={dur}>
      <Card w={860} style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 110, height: 110, borderRadius: 24, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={inter(28, 700, STEEL)}>{N("Oylik aylanma")}</span>
          <span style={{ ...mont(64, 900, INK), fontVariantNumeric: "tabular-nums" }}>
            {s}<span style={{ color: GREEN, opacity: plus }}>+</span> <span style={mont(34, 800, STEEL)}>{N("so‘m")}</span>
          </span>
        </div>
      </Card>
    </Unfold>
  );
};

/* "kompaniya egasi menejer, boshqaruvchi bo'lib ishlaydi" — one person wearing every hat. */
export const Roles: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tags = ["Ega", "Menejer", "Boshqaruvchi"];
  const pos = [[-300, -40], [0, -120], [300, -40]];
  return (
    <Unfold dur={dur} top={LOW - 20}>
      <Card w={900} style={{ position: "relative", height: 360, padding: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", ...inter(26, 700, STEEL) }}>{N("Bitta odam — hamma lavozimda")}</div>
        <div style={{ position: "absolute", left: 450, top: 225, transform: "translate(-50%,-50%)" }}><Avatar size={130} color={INK} /></div>
        <svg width={900} height={360} style={{ position: "absolute", inset: 0 }}>
          {pos.map(([x, y], i) => {
            const k = interpolate(f, [at[i] + 2, at[i] + 10], [0, 1], { ...clamp, easing: EASE });
            return <line key={i} x1={450} y1={200} x2={450 + x * k} y2={225 + y * k} stroke={RED} strokeWidth={4} strokeDasharray="8 8" opacity={k} />;
          })}
        </svg>
        {tags.map((t, i) => {
          const k = sp(f, fps, at[i], { damping: 10, stiffness: 240 });
          const [x, y] = pos[i];
          return (
            <div key={i} style={{ position: "absolute", left: 450 + x, top: 225 + y, transform: `translate(-50%,-50%) scale(${k}) rotate(${(i - 1) * 4}deg)`, padding: "12px 26px", borderRadius: 999, background: i === 0 ? INK : RED, boxShadow: "0 10px 20px rgba(0,0,0,0.2)" }}>
              <span style={inter(36, 800, WHITE)}>{N(t)}</span>
            </div>
          );
        })}
      </Card>
    </Unfold>
  );
};

/* "hatto qarindoshlari ham xodimlarga vazifa va buyruq berardi" — four bosses fire orders at one employee. */
export const Relatives: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bosses = ["Ega", "Aka", "Uka", "Jiyan"];
  const orders = ["Buni qil!", "Tezroq!", "Menga hisobot!", "To‘xta!"];
  const xs = [140, 340, 560, 760];
  const hit = (i: number) => 30 + i * 18;
  const hits = [0, 1, 2, 3].filter((i) => f >= hit(i) + 12).length;
  const shake = hits > 0 ? Math.sin(f * 1.7) * Math.min(6, hits * 1.6) * (f < hit(3) + 40 ? 1 : 0.3) : 0;
  return (
    <Unfold dur={dur} top={LOW - 40}>
      <Card w={900} style={{ position: "relative", height: 470, padding: 0 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", ...inter(26, 700, STEEL) }}>{N("Qarindoshlar ham buyruq beradi")}</div>
        {bosses.map((b, i) => {
          const k = sp(f, fps, 4 + i * 5, { damping: 11, stiffness: 230 });
          return (
            <div key={i} style={{ position: "absolute", left: xs[i], top: 70, transform: `translateX(-50%) scale(${k})` }}>
              <Avatar size={84} color={i === 0 ? INK : INK2} label={b} />
            </div>
          );
        })}
        {[0, 1, 2, 3].map((i) => {
          const t = interpolate(f, [hit(i), hit(i) + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
          const x = xs[i] + (450 - xs[i]) * t;
          const y = 200 + 120 * t;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${f < hit(i) ? 0 : 1 - t * 0.5})`, opacity: t >= 1 ? 0 : 1, padding: "8px 18px", borderRadius: 14, background: RED }}>
              <span style={inter(26, 800, WHITE)}>{N(orders[i])}</span>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 450, top: 330, transform: `translateX(calc(-50% + ${shake}px))` }}>
          <Avatar size={96} color={hits >= 4 ? RED : STEEL} label="Xodim" labelColor={hits >= 4 ? RED : INK} />
        </div>
        <div style={{ position: "absolute", left: 520, top: 320, opacity: hits / 4, ...mont(50, 900, RED) }}>?!</div>
      </Card>
    </Unfold>
  );
};

/* Over B-roll: "beshta odam undan besh xil ish talab qiladi" — five demand bubbles pop around one person. */
export const Five: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const b: [string, number, number, number][] = [
    ["Hisobot!", 120, 1080, -6],
    ["Mijozga qo‘ng‘iroq!", 560, 1010, 5],
    ["Tezroq!", 160, 1300, 4],
    ["Buni o‘chir!", 640, 1260, -5],
    ["Avval meniki!", 360, 1480, 3],
  ];
  const head = sp(f, fps, 2);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.55) 75%)" }} />
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${head})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px", borderRadius: 18, background: WHITE, boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
          <span style={mont(52, 900, RED)}>5</span>
          <span style={inter(34, 800, INK)}>{N("odam → 5 xil ish")}</span>
        </div>
      </div>
      {b.map(([t, x, y, rot], i) => {
        const k = sp(f, fps, 10 + i * 12, { damping: 9, stiffness: 260 });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${k}) rotate(${rot}deg)`, transformOrigin: "0% 100%", padding: "14px 26px", borderRadius: "26px 26px 26px 6px", background: i % 2 ? RED : WHITE, boxShadow: "0 12px 26px rgba(0,0,0,0.45)" }}>
            <span style={inter(38, 800, i % 2 ? WHITE : INK)}>{N(t)}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* "uchta narsani tartibga solish kerak" → a 3-rule checklist that fills on "Birinchisi / Ikkinchisi / Uchinchisi". */
export const Rules: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows: [string, string][] = [
    ["Har bir xodimga — faqat 1 rahbar", "topshiriq beradi"],
    ["Har bir xodimning vazifasi", "yozib qo‘yiladi"],
    ["Kim qaysi ish uchun javobgar —", "aniq bo‘ladi"],
  ];
  const head = sp(f, fps, 2);
  const active = at.filter((a) => f >= a).length - 1;
  const icon = (i: number, c: string) =>
    i === 0 ? (
      <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2.5" /><path d="M12 8v6" /><circle cx="12" cy="18" r="2.5" /></svg>
    ) : i === 1 ? (
      <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M6 2h9l4 4v16H6z" /><path d="M9 11h7M9 15h7M9 19h4" /></svg>
    ) : (
      <svg width={46} height={46} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" fill={c} /></svg>
    );
  return (
    <Unfold dur={dur} top={LOW - 50}>
      <Card w={920} style={{ padding: "26px 30px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 16, opacity: head }}>
          <span style={mont(78, 900, RED)}>3</span>
          <span style={mont(44, 900, INK)}>{N("narsani tartibga soling")}</span>
        </div>
        {rows.map(([a, b], i) => {
          const k = interpolate(f, [at[i], at[i] + 10], [0, 1], { ...clamp, easing: EASE });
          const done = i < active;
          const on = i === active;
          const check = interpolate(f, [(at[i + 1] ?? 1e9), (at[i + 1] ?? 1e9) + 8], [0, 1], clamp);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 18px", marginTop: 10, borderRadius: 18, background: on ? PAPER : "transparent", border: `2px solid ${on ? RED : LINE}`, transform: `scale(${on ? 1 + 0.02 * k : 1})` }}>
              <div style={{ width: 70, height: 70, flexShrink: 0, borderRadius: 35, background: done ? GREEN : k > 0 ? RED : LINE, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {done ? (
                  <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} /></svg>
                ) : (
                  <span style={mont(40, 900, k > 0 ? WHITE : STEEL)}>{i + 1}</span>
                )}
              </div>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4, opacity: 0.25 + 0.75 * k, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>
                <span style={inter(36, 800, INK)}>{N(a)}</span>
                <span style={inter(30, 700, on ? RED : STEEL)}>{N(b)}</span>
              </div>
              <div style={{ opacity: k }}>{icon(i, on ? RED : done ? GREEN : STEEL)}</div>
            </div>
          );
        })}
      </Card>
    </Unfold>
  );
};

/* Full-screen ink slate: "BOSHLIQLAR SONI" gets struck out → "TARTIB MUHIM". Wipes in diagonally. */
export const Order: React.FC<{ dur: number; tartibAt: number }> = ({ dur, tartibAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wipe = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.2, 1) });
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const a = sp(f, fps, 6);
  const strike = interpolate(f, [tartibAt - 14, tartibAt - 4], [0, 1], { ...clamp, easing: EASE });
  const b = sp(f, fps, tartibAt, { damping: 10, stiffness: 220 });
  const bosses = [0, 1, 2, 3, 4];
  const p = wipe * 160;
  return (
    <AbsoluteFill style={{ clipPath: `polygon(0 0, ${p}% 0, ${p - 60}% 100%, 0 100%)`, opacity: 1 - out, background: INK }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.08), transparent 65%)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
        <div style={{ display: "flex", gap: 14, opacity: a * (1 - strike * 0.6) }}>
          {bosses.map((i) => <div key={i} style={{ transform: `scale(${sp(f, fps, 6 + i * 3)})` }}><Avatar size={90} color={INK2} /></div>)}
        </div>
        <div style={{ position: "relative", ...mont(96, 900, WHITE), opacity: a * (1 - strike * 0.55) }}>
          {N("BOSHLIQLAR SONI")}
          <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 12, borderRadius: 6, background: RED, transform: `scaleX(${strike})`, transformOrigin: "0% 50%" }} />
        </div>
        <span style={{ ...inter(44, 700, STEEL), opacity: a }}>{N("emas,")}</span>
        <div style={{ transform: `scale(${f < tartibAt ? 0 : 1.6 - 0.6 * b})`, opacity: Math.min(1, b * 2), display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <span style={mont(170, 900, GREEN)}>{N("TARTIB")}</span>
          <span style={{ ...mont(80, 900, WHITE), letterSpacing: 12 }}>{N("MUHIM")}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* CTA — "obuna bo'lishni unutmang": red subscribe button gets tapped → turns into "Obuna bo'ldingiz ✓". */
export const Cta: React.FC<{ dur: number; tapAt: number }> = ({ dur, tapAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const press = interpolate(f, [tapAt - 3, tapAt, tapAt + 6], [1, 0.9, 1], clamp);
  const done = f >= tapAt;
  const cur = interpolate(f, [tapAt - 22, tapAt - 2], [0, 1], { ...clamp, easing: EASE });
  const bell = sp(f, fps, tapAt + 6, { damping: 7, stiffness: 200 });
  return (
    <Unfold dur={dur + 10} top={LOW + 20}>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "24px 46px", borderRadius: 999, background: done ? INK2 : RED, boxShadow: done ? "0 14px 30px rgba(0,0,0,0.4)" : "0 14px 34px rgba(230,57,70,0.5)", transform: `scale(${press})` }}>
          {done && <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
          <span style={mont(50, 900, WHITE)}>{N(done ? "Obuna bo‘ldingiz" : "OBUNA BO‘LING")}</span>
        </div>
        <div style={{ width: 100, height: 100, borderRadius: 50, background: WHITE, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(f * 0.9) * 18 * (1 - bell) * (done ? 1 : 0)}deg) scale(${done ? 0.9 + bell * 0.1 : 0.9})`, boxShadow: "0 10px 24px rgba(0,0,0,0.35)" }}>
          <svg width={52} height={52} viewBox="0 0 24 24" fill={done ? RED : "none"} stroke={done ? RED : INK} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        </div>
        <svg width={90} height={90} viewBox="0 0 24 24" style={{ position: "absolute", left: 300 - 260 * cur + 80, top: 70 - 40 * (1 - cur), opacity: f < tapAt + 10 ? cur : interpolate(f, [tapAt + 10, tapAt + 18], [1, 0], clamp) }}>
          <path d="M9 3v11.5l-2.4-2.2a1.6 1.6 0 0 0-2.3 2.2l4.6 5.2c.9 1 2.2 1.6 3.6 1.6H16a4 4 0 0 0 4-4v-5a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0v-1a1.5 1.5 0 0 0-3 0V3a1.5 1.5 0 0 0-3 0z" fill="white" stroke={INK} strokeWidth={1.2} />
        </svg>
      </div>
      <div style={{ position: "absolute", top: -70, ...inter(38, 800, WHITE), textShadow: SH }}>{N("Video foydali bo‘lsa —")}</div>
    </Unfold>
  );
};
