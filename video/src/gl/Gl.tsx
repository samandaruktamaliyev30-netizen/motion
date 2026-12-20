import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Bell, CalendarDays, Check, Filter, Gift, Megaphone, PenLine, Send, Sparkles, Target, UserRound } from "lucide-react";
import { INTER } from "../v4/ui";
import { PAGES } from "./captions";
import { s } from "./timeline";

// "Bayram sovg‘asi" — Apple-style liquid-glass overlays on the user's talk.
// Voice untouched (+5 dB gain only), music bed ~16 dB under the voice.
export const DURATION = 1159; // 38.63 s
const W = "#FFFFFF";
const BLUE = "#0A84FF";
const GOLD = "#FFD60A";
const GREEN = "#30D158";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.2, 0.9, 0.25, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const at = (sec: number, start: number) => s(sec) - s(start);
const useSp = (d = 0, damping = 18, stiffness = 170) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - d, fps, config: { damping, stiffness, mass: 0.7 } });
};

/* ---------- liquid glass primitives ---------- */
const Glass: React.FC<{ children: React.ReactNode; r?: number; style?: React.CSSProperties; tint?: string }> = ({ children, r = 44, style, tint = "rgba(255,255,255,0.16)" }) => (
  <div
    style={{
      position: "relative",
      borderRadius: r,
      background: `linear-gradient(160deg, rgba(255,255,255,0.32) 0%, ${tint} 38%, rgba(255,255,255,0.08) 100%)`,
      backdropFilter: "blur(26px) saturate(1.9) brightness(1.05)",
      WebkitBackdropFilter: "blur(26px) saturate(1.9)",
      border: "1.5px solid rgba(255,255,255,0.55)",
      boxShadow: "0 30px 70px rgba(0,0,0,0.28), inset 0 1.5px 0 rgba(255,255,255,0.85), inset 0 -10px 30px rgba(255,255,255,0.08)",
      overflow: "hidden",
      fontFamily: INTER,
      color: W,
      ...style,
    }}
  >
    {/* specular sweep */}
    <div style={{ position: "absolute", left: "-30%", top: -60, width: "160%", height: 120, background: "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0))", transform: "rotate(-4deg)", pointerEvents: "none" }} />
    <div style={{ position: "relative" }}>{children}</div>
  </div>
);
const Bubble: React.FC<{ children: React.ReactNode; size?: number; bg?: string }> = ({ children, size = 96, bg = BLUE }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: `linear-gradient(160deg, ${bg}, ${bg}CC)`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 24px ${bg}66, inset 0 2px 0 rgba(255,255,255,0.5)`, flex: "none" }}>{children}</div>
);
const Txt: React.FC<{ size: number; weight?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size, weight = 700, color = W, style, children }) => (
  <div style={{ fontFamily: INTER, fontSize: size, fontWeight: weight, color, letterSpacing: -size * 0.03, lineHeight: 1.08, textShadow: "0 2px 12px rgba(0,0,0,0.25)", ...style }}>{children}</div>
);

// Card shell: below the chin, springy rise like iOS sheets; glassy exit.
const Sheet: React.FC<{ dur: number; children: React.ReactNode; top?: number }> = ({ dur, children, top = 1240 }) => {
  const f = useCurrentFrame();
  const inn = useSp(0, 16, 160);
  const out = p(f, dur - 8, dur, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top, opacity: Math.min(1, inn * 1.4) * (1 - out), transform: `translateY(${(1 - inn) * 160 + out * 40}px) scale(${(0.88 + 0.12 * inn) * (1 - out * 0.06)})`, filter: `blur(${out * 10}px)`, transformOrigin: "50% 100%" }}>{children}</div>
    </AbsoluteFill>
  );
};

/* ---------- 1. hook notification ---------- */
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bar = p(f, at(2.37, 0), dur, (x) => x);
  return (
    <Sheet dur={dur}>
      <Glass style={{ width: 900, padding: "28px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <Bubble bg={BLUE}><Bell size={52} color={W} fill={W} /></Bubble>
          <div style={{ flex: 1 }}>
            <Txt size={30} weight={600} color="rgba(255,255,255,0.8)">Biznes egalari uchun · hozir</Txt>
            <Txt size={52} weight={800}>Oxirigacha ko‘ring 👇</Txt>
          </div>
        </div>
        <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.25)", marginTop: 22, overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", background: W, borderRadius: 5 }} />
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 2. gift: 2 business owners, target for free ---------- */
const GiftCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 5.0;
  const lid = p(f, at(7.26, t0) - 4, at(7.26, t0) + 8);
  const two = useSp(at(5.23, t0), 12, 200);
  const free = useSp(at(7.26, t0), 10, 220);
  const conf = f >= at(7.26, t0)
    ? new Array(18).fill(0).map((_, i) => {
        const k = p(f, at(7.26, t0) + (i % 5), at(7.26, t0) + 30 + (i % 5), (x) => x);
        const a = (i / 18) * Math.PI * 2;
        return <div key={i} style={{ position: "absolute", left: 130 + Math.cos(a) * k * 260, top: 120 + Math.sin(a) * k * 200 - k * 60, width: 16, height: 26, borderRadius: 4, background: [GOLD, BLUE, GREEN, W][i % 4], opacity: 1 - k, transform: `rotate(${i * 40 + k * 300}deg)` }} />;
      })
    : null;
  return (
    <Sheet dur={dur} top={1220}>
      <Glass style={{ width: 920, padding: "30px 36px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ position: "relative", width: 260, height: 240, flex: "none" }}>
            {conf}
            <div style={{ position: "absolute", left: 30, top: 50, width: 200, height: 170, borderRadius: 30, background: `linear-gradient(160deg, ${GOLD}, #FF9F0A)`, boxShadow: "0 14px 30px rgba(255,159,10,0.45), inset 0 2px 0 rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Gift size={110} color={W} />
            </div>
            <div style={{ position: "absolute", left: 18, top: 20, width: 224, height: 46, borderRadius: 16, background: `linear-gradient(160deg, #FFE66D, ${GOLD})`, transform: `translateY(${-lid * 70}px) rotate(${-lid * 18}deg)`, transformOrigin: "10% 100%", boxShadow: "0 8px 18px rgba(0,0,0,0.2)" }} />
          </div>
          <div style={{ flex: 1 }}>
            <Txt size={30} weight={700} color={GOLD} style={{ letterSpacing: 3 }}>BAYRAM SOVG‘ASI</Txt>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, opacity: two, transform: `translateY(${(1 - two) * 20}px)` }}>
              {[0, 1].map((i) => (
                <div key={i} style={{ width: 62, height: 62, borderRadius: 31, background: "rgba(255,255,255,0.3)", border: "2px solid rgba(255,255,255,0.7)", display: "flex", alignItems: "center", justifyContent: "center", marginLeft: i ? -18 : 0 }}>
                  <UserRound size={36} color={W} />
                </div>
              ))}
              <Txt size={40} weight={700}>2 ta biznes egasiga</Txt>
            </div>
            <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 24px", borderRadius: 999, background: "rgba(255,255,255,0.92)", color: "#111", transform: `scale(${0.6 + 0.4 * free})`, opacity: free, transformOrigin: "0 50%" }}>
              <Target size={40} color={BLUE} />
              <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44 }}>Target — BEPUL</span>
            </div>
          </div>
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 3. everything free ---------- */
const Free: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 9.6;
  const strike = p(f, at(10.62, t0) - 2, at(10.62, t0) + 8);
  const zero = useSp(at(11.01, t0) - 2, 9, 240);
  return (
    <Sheet dur={dur}>
      <Glass style={{ width: 820, padding: "34px 40px", textAlign: "center" }}>
        <Txt size={34} weight={600} color="rgba(255,255,255,0.85)">Target xizmatlari narxi</Txt>
        <div style={{ position: "relative", display: "inline-block", marginTop: 10 }}>
          <Txt size={96} weight={800} color="rgba(255,255,255,0.75)">$ $ $</Txt>
          <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 10, borderRadius: 5, background: "#FF453A", transformOrigin: "0 50%", transform: `scaleX(${strike}) rotate(-6deg)` }} />
        </div>
        <div style={{ transform: `scale(${zero})`, opacity: zero, marginTop: 6 }}>
          <Txt size={130} weight={800} style={{ letterSpacing: -5 }}>0 so‘m</Txt>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 22px", borderRadius: 999, background: GREEN, marginTop: 8 }}>
            <Check size={34} color={W} strokeWidth={3.5} />
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: W }}>hammasi tekin</span>
          </div>
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 4. what's included ---------- */
const LIST: [typeof Target, string, number, string][] = [
  [Target, "Target sozlash", 11.42, BLUE],
  [PenLine, "Kreativ yozish", 12.63, "#BF5AF2"],
  [Sparkles, "Kuchli offer", 15.07, GOLD],
];
const Included: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 11.42;
  const badge = useSp(at(17.19, t0) - 2, 10, 220);
  return (
    <Sheet dur={dur} top={1200}>
      <Glass style={{ width: 900, padding: "28px 34px" }}>
        {LIST.map(([I, l, t, c], i) => {
          const k = p(f, at(t, t0) - 3, at(t, t0) + 9);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 0", borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.25)" : "none", opacity: 0.25 + 0.75 * k, transform: `translateX(${(1 - k) * 40}px)` }}>
              <Bubble size={78} bg={c}><I size={42} color={W} /></Bubble>
              <Txt size={48} weight={700} style={{ flex: 1 }}>{l}</Txt>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: k > 0.6 ? GREEN : "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.7 + 0.3 * k})` }}>
                {k > 0.6 && <Check size={34} color={W} strokeWidth={3.5} />}
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 26, top: -6, transform: `rotate(6deg) scale(${badge})`, padding: "10px 22px", borderRadius: 999, background: GREEN, boxShadow: "0 10px 24px rgba(48,209,88,0.5)" }}>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, color: W }}>TEKIN</span>
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 5. Direct message ---------- */
const DM: [string, number][] = [
  ["Xizmatim: …", 20.47],
  ["Yo‘nalishim: …", 22.15],
  ["Oylik budjet: …", 24.99],
];
const Direct: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 20.3;
  return (
    <Sheet dur={dur} top={1180}>
      <Glass style={{ width: 900, padding: "22px 28px 30px" }} r={48}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 14, borderBottom: "1px solid rgba(255,255,255,0.3)" }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: "linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)", padding: 3 }}>
            <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <UserRound size={34} color={W} />
            </div>
          </div>
          <div>
            <Txt size={34} weight={800}>Direct</Txt>
            <Txt size={24} weight={500} color="rgba(255,255,255,0.75)">yozib qoldiring</Txt>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14, marginTop: 20, minHeight: 280 }}>
          {DM.map(([t, sec], i) => {
            const st = at(sec, t0) - 3;
            const k = useSp(st, 14, 220);
            if (f < st) return null;
            return (
              <div key={i} style={{ padding: "16px 26px", borderRadius: "30px 30px 8px 30px", background: `linear-gradient(160deg, #3A9BFF, ${BLUE})`, transform: `scale(${0.7 + 0.3 * k}) translateY(${(1 - k) * 20}px)`, transformOrigin: "100% 100%", opacity: Math.min(1, k * 1.5), boxShadow: "0 8px 18px rgba(10,132,255,0.35)" }}>
                <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, color: W }}>{t}</span>
              </div>
            );
          })}
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 6. selection filter ---------- */
const FilterCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 28.3;
  const go = p(f, 4, at(30.1, t0) + 6, (x) => x);
  return (
    <Sheet dur={dur} top={1200}>
      <Glass style={{ width: 880, padding: "28px 34px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Bubble size={78} bg="#BF5AF2"><Filter size={42} color={W} /></Bubble>
          <div>
            <Txt size={44} weight={800}>Saralash</Txt>
            <Txt size={28} weight={500} color="rgba(255,255,255,0.8)">kriteriyalar va filtrlar</Txt>
          </div>
        </div>
        <div style={{ position: "relative", height: 210, marginTop: 14 }}>
          <svg width={812} height={210} style={{ position: "absolute" }}>
            <path d="M40 10 L772 10 L470 140 L470 200 L342 200 L342 140 Z" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
          </svg>
          {new Array(12).fill(0).map((_, i) => {
            const pass = i === 3 || i === 8;
            const st = i * 0.06;
            const k = Math.min(1, Math.max(0, go * 1.3 - st));
            const x0 = 60 + i * 60;
            const x = pass ? x0 + (406 - x0) * k : x0 + (406 - x0) * k * 0.6;
            const y = pass ? 10 + k * 190 : 10 + k * 100;
            return (
              <div key={i} style={{ position: "absolute", left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: 20, background: pass ? GREEN : "rgba(255,255,255,0.8)", opacity: pass ? 1 : 1 - Math.max(0, k - 0.6) * 2.5, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: pass ? "0 0 16px rgba(48,209,88,0.8)" : "none" }}>
                <UserRound size={24} color={pass ? W : "#333"} />
              </div>
            );
          })}
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 7. calendar: start before year end ---------- */
const Calendar: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 32.5;
  const hl = p(f, at(33.41, t0) - 2, at(33.41, t0) + 10);
  const go = useSp(at(34.22, t0), 10, 220);
  return (
    <Sheet dur={dur} top={1200}>
      <Glass style={{ width: 860, padding: "26px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Bubble size={72} bg="#FF453A"><CalendarDays size={40} color={W} /></Bubble>
          <Txt size={44} weight={800} style={{ flex: 1 }}>Dekabr</Txt>
          <div style={{ padding: "10px 22px", borderRadius: 999, background: GREEN, transform: `scale(${go})`, opacity: go }}>
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, color: W }}>Start 🚀</span>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 8, marginTop: 18 }}>
          {new Array(28).fill(0).map((_, i) => {
            const day = i + 4;
            const last = day >= 29;
            return (
              <div key={i} style={{ height: 52, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", background: last ? `rgba(255,69,58,${0.25 + 0.6 * hl})` : "rgba(255,255,255,0.12)", fontFamily: INTER, fontWeight: 700, fontSize: 26, color: W, transform: last ? `scale(${1 + 0.08 * hl})` : "none" }}>
                {day}
              </div>
            );
          })}
        </div>
      </Glass>
    </Sheet>
  );
};

/* ---------- 8. share + subscribe ---------- */
const Outro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t0 = 36.37;
  const tap = at(37.7, t0);
  const pressed = f >= tap + 3;
  const sc = interpolate(f, [tap, tap + 4, tap + 10], [1, 0.92, 1], clamp);
  return (
    <Sheet dur={dur + 20} top={1260}>
      <div style={{ display: "flex", gap: 22 }}>
        <Glass style={{ padding: "26px 40px", display: "flex", alignItems: "center", gap: 16 }} r={999}>
          <Send size={44} color={W} />
          <Txt size={42} weight={800}>Ulashish</Txt>
        </Glass>
        <Glass style={{ padding: "26px 44px", display: "flex", alignItems: "center", gap: 16, transform: `scale(${sc})` }} r={999} tint={pressed ? "rgba(255,255,255,0.16)" : "rgba(10,132,255,0.55)"}>
          {pressed ? <Check size={44} color={W} strokeWidth={3} /> : <Megaphone size={44} color={W} />}
          <Txt size={42} weight={800}>{pressed ? "Obunadasiz" : "Obuna bo‘lish"}</Txt>
        </Glass>
      </div>
    </Sheet>
  );
};

const OV: [number, number, React.FC<{ dur: number }>][] = [
  [0.0, 3.05, Hook],
  [5.0, 8.4, GiftCard],
  [9.6, 11.4, Free],
  [11.42, 17.8, Included],
  [20.3, 26.1, Direct],
  [28.3, 30.78, FilterCard],
  [32.5, 34.77, Calendar],
  [36.37, 38.63, Outro],
];

/* ---------- captions: glass pill, word highlight; hidden while an overlay is up ---------- */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (OV.some(([a, b]) => f >= s(a) && f < s(b))) return null;
  const page = PAGES.find((q) => f >= q.from && f < q.to);
  if (!page) return null;
  const cur = page.words.reduce((acc, w, i) => (f >= w.from ? i : acc), -1);
  const inn = spring({ frame: f - page.from, fps, config: { damping: 16, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ top: 1300, height: "auto", alignItems: "center" }}>
      <div style={{ transform: `scale(${0.9 + 0.1 * inn})`, opacity: inn }}>
        <Glass r={36} style={{ padding: "16px 26px", maxWidth: 960 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 12px" }}>
            {page.words.map((w, i) => {
              const vis = f >= w.from;
              const on = i === cur;
              return (
                <span key={i} style={{ fontFamily: INTER, fontWeight: 800, fontSize: 58, letterSpacing: -1.5, color: on ? W : w.key ? GOLD : "rgba(255,255,255,0.92)", opacity: vis ? 1 : 0.25, textShadow: on ? "0 0 18px rgba(255,255,255,0.6)" : "0 2px 10px rgba(0,0,0,0.3)" }}>
                  {w.text}
                </span>
              );
            })}
          </div>
        </Glass>
      </div>
    </AbsoluteFill>
  );
};

// Hide the jump cut where "va yanvar oyidan" was removed: a small punch-in from that frame on.
const PunchIn: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const z = f >= 1043 ? 1.07 : 1;
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>;
};

export const Gl: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <PunchIn>
      <Video name="Speaker (cut, sharpened)" src={staticFile("gl/cut2.mp4")} muted />
    </PunchIn>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.12) 0%, transparent 30%, transparent 58%, rgba(0,0,0,0.25) 100%)" }} />
    {OV.map(([a, b, El], i) => (
      <Sequence key={i} name={`Glass ${i + 1}`} from={s(a)} durationInFrames={s(b) - s(a)}>
        <El dur={s(b) - s(a)} />
      </Sequence>
    ))}
    <Captions />
    <Audio name="Voice (original, +5 dB only)" src={staticFile("gl/voice2.wav")} />
    <Audio name="Music: Pharrell – Freedom (instrumental), low bed" src={staticFile("gl/music2.wav")} volume={0.8} />
  </AbsoluteFill>
);
