import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { EASE } from "../v50/Kanal50";

/**
 * v52 — kadrlar/17 ("Kimyoni nechanchi sinfdan?") re-edited: the user's opening question is cut,
 * the edit starts on the teacher's "Yettinchi sinfda…". Only the reference's blue palette is reused;
 * the idea is a game "level map": levels 7→11 unlock as he names them, a mission card ticks the
 * quests he lists and fills an XP bar, then a final reward row, the reja-dastur sheet and a «reja» comment.
 */
const F = (p: string) => staticFile(`v42/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// palette (from the reference)
const PANEL = "rgba(13,21,48,0.93)";
const LINE = "rgba(150,160,205,0.45)";
const ACC = "#6f8cff";
const ACC2 = "#3f5bd8";
const SOFT = "#dfe4ff";
const MUTE = "rgba(200,208,240,0.55)";
const TOP = 1240; // chin ≤ ~1175
const CAP_TOP = 1260;

// ── cuts (start after the user's question) ────────────────────────────────────
const START = 2.9;
const END_SRC = 104.36;
const SIL: [number, number][] = [
  [9.336, 9.778], [20.909, 21.53], [22.064, 22.613], [27.496, 27.941], [35.352, 35.832], [36.564, 37.022],
  [43.218, 43.766], [48.257, 48.671], [56.29, 56.702], [57.688, 58.109], [64.4, 64.813], [66.355, 66.8], [70.373, 70.777], [74.089, 74.505],
];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = START;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.12]);
    a = e - 0.12;
  }
  k.push([a, END_SRC]);
  return k;
})();
const CLIPS = (() => {
  let out = 0;
  return KEEP.map(([a, b]) => {
    const len = Math.round((b - a) * FPS);
    const c = { a, b, out, len };
    out += len;
    return c;
  });
})();
export const DARAJA52_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return DARAJA52_DURATION;
};

// ── levels ────────────────────────────────────────────────────────────────────
type Q = [number, string, boolean?];
type Lv = { g: number; a: number; b: number; name: string; qs: Q[] };
const LV: Lv[] = [
  { g: 7, a: START, b: 21.1, name: "Poydevor", qs: [[4.04, "Mendeleyev davriy sistemasi"], [6.74, "Kimyoviy formulalar"], [10.66, "Mol, massa va hajmiy ulush"], [15.98, "Massaning saqlanish qonuni"], [17.02, "Tarkibning doimiylik qonuni"], [18.44, "Avogadro qonuni"]] },
  { g: 8, a: 21.1, b: 35.5, name: "Tizimli ishlash", qs: [[23.2, "Tizimli ishlash"], [28.38, "Ustoz bilan yoki mustaqil"], [30.36, "Har kuni 50–60 ta masala"], [34.12, "Har bir qonuniyat bo'yicha"]] },
  { g: 9, a: 35.5, b: 48.3, name: "Anorganika", qs: [[40.12, "Umumiy kimyo: masala va mashqlar"], [43.86, "Anorganik kimyoni to'liq tugatish"], [46.92, "Organikaga tayyorgarlik"]] },
  { g: 10, a: 48.3, b: 64.4, name: "Organika", qs: [[50.08, "Organik kimyo darsligi"], [52.82, "Asosiy tushunchalar"], [54.4, "Moddalarning sinflanishi"], [56.04, "Masala va mashqlar"], [59.62, "Eng yuqori darajadagi masalalar"]] },
  { g: 11, a: 64.4, b: 84.2, name: "Mustaqil daraja", qs: [[67.26, "Boshlamaganmisiz? Kechikyapsiz!", true], [73.12, "Mustaqil ishlash"], [77.38, "Anorganika · organika · umumiy"], [81.86, "Masalalarni qisqa vaqtda yechish"]] },
];
const lvIndex = (f: number) => {
  let i = -1;
  LV.forEach((l, j) => {
    if (f >= at(l.a)) i = j;
  });
  return i;
};

// ── icons ─────────────────────────────────────────────────────────────────────
const Lock: React.FC<{ s: number; c?: string }> = ({ s, c = MUTE }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <rect x={5} y={11} width={14} height={10} rx={2.5} />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
const Check: React.FC<{ s: number; c?: string }> = ({ s, c = "white" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Star: React.FC<{ s: number; c?: string }> = ({ s, c = SOFT }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9L12 2.8Z" fill={c} />
  </svg>
);

// ── level map row ─────────────────────────────────────────────────────────────
const LevelRow: React.FC<{ f: number; intro: number }> = ({ f, intro }) => {
  const cur = lvIndex(f);
  const X = (i: number) => 115 + i * 198;
  return (
    <div style={{ position: "relative", height: 150 }}>
      {/* path */}
      {LV.slice(0, -1).map((_, i) => {
        const done = i < cur;
        const fill = i === cur - 1 ? interpolate(f - at(LV[cur].a), [0, 12], [0, 1], { ...clamp, easing: EASE }) : done ? 1 : 0;
        const show = interpolate(intro, [i * 3 + 4, i * 3 + 12], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: X(i) + 50, top: 58, width: 98, height: 8, borderRadius: 4, background: "rgba(150,160,205,0.25)", opacity: show, overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: `linear-gradient(90deg, ${ACC2}, ${ACC})` }} />
          </div>
        );
      })}
      {LV.map((l, i) => {
        const pop = spring({ frame: intro - i * 3, fps: FPS, config: { damping: 12, stiffness: 190 } });
        const isCur = i === cur;
        const done = i < cur;
        const u = isCur ? f - at(l.a) : 99;
        const unlock = isCur ? interpolate(u, [0, 10], [0, 1], { ...clamp, easing: EASE }) : done ? 1 : 0;
        const bump = isCur ? 1 + 0.18 * Math.sin(Math.min(1, u / 12) * Math.PI) : 1;
        const lockOut = isCur ? interpolate(u, [0, 12], [0, 1], clamp) : done ? 1 : 0;
        return (
          <div key={l.g} style={{ position: "absolute", left: X(i) - 50, top: 12, width: 100, height: 100, transform: `scale(${Math.max(0, pop) * bump * (isCur ? 1.12 : 1)})` }}>
            {isCur ? <div style={{ position: "absolute", inset: -10, borderRadius: 60, border: `3px solid ${ACC}`, opacity: 0.55 + 0.25 * Math.sin(f / 6) }} /> : null}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 50,
                background: unlock > 0 ? `linear-gradient(160deg, ${ACC} 0%, ${ACC2} 100%)` : "rgba(30,40,80,0.95)",
                opacity: 1,
                border: `3px solid ${unlock > 0 ? "rgba(220,228,255,0.7)" : LINE}`,
                boxShadow: unlock > 0 ? "0 10px 26px rgba(63,91,216,0.55)" : "0 8px 18px rgba(0,0,0,0.45)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: INTER,
                fontWeight: 800,
                fontSize: 46,
                color: unlock > 0 ? "white" : MUTE,
              }}
            >
              {l.g}
            </div>
            {/* lock flies off */}
            {lockOut < 1 ? (
              <div style={{ position: "absolute", right: -8, top: -10, opacity: 1 - lockOut, transform: `translate(${lockOut * 40}px, ${-lockOut * 60}px) rotate(${lockOut * 50}deg)` }}>
                <div style={{ width: 42, height: 42, borderRadius: 21, background: "#1b2550", border: `2px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Lock s={24} />
                </div>
              </div>
            ) : null}
            {done ? (
              <div style={{ position: "absolute", right: -6, top: -8, width: 40, height: 40, borderRadius: 20, background: "#25306a", border: `2px solid ${SOFT}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Check s={24} />
              </div>
            ) : null}
            <div style={{ position: "absolute", top: 108, left: -30, right: -30, textAlign: "center", fontFamily: INTER, fontWeight: 600, fontSize: 22, letterSpacing: 2, color: unlock > 0 ? SOFT : MUTE }}>{N("SINF")}</div>
          </div>
        );
      })}
    </div>
  );
};

// ── mission card ──────────────────────────────────────────────────────────────
const Mission: React.FC<{ f: number; l: Lv }> = ({ f, l }) => {
  const A = at(l.a);
  const t = f - A;
  const k = spring({ frame: t - 4, fps: FPS, config: { damping: 16, stiffness: 150 } });
  const shown = l.qs.filter(([s]) => f >= at(s));
  const ticked = l.qs.filter(([s]) => f >= at(s) + 10).length;
  const xp = ticked / l.qs.length;
  const rows = shown.slice(-4);
  return (
    <div style={{ marginTop: 18, opacity: Math.min(1, k * 1.6), transform: `translateY(${(1 - k) * 60}px)` }}>
      <div style={{ background: PANEL, border: `2px solid ${LINE}`, borderRadius: 30, padding: "22px 28px 24px", boxShadow: "0 20px 50px rgba(0,0,0,0.45)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "white", letterSpacing: 0.5 }}>
            {N(`${l.g}-SINF`)} <span style={{ color: ACC, fontWeight: 700 }}>·</span> <span style={{ color: SOFT, fontWeight: 600 }}>{N(l.name)}</span>
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 24, color: SOFT, padding: "6px 14px", borderRadius: 12, background: "rgba(111,140,255,0.18)", border: `1.5px solid ${LINE}` }}>
            {ticked}/{l.qs.length}
          </div>
        </div>
        {/* XP bar */}
        <div style={{ marginTop: 14, height: 12, borderRadius: 6, background: "rgba(150,160,205,0.2)", overflow: "hidden" }}>
          <div style={{ width: `${interpolate(xp, [0, 1], [0, 100])}%`, height: "100%", borderRadius: 6, background: `linear-gradient(90deg, ${ACC2}, ${ACC}, ${SOFT})`, transition: "none" }} />
        </div>
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8, minHeight: 4 * 54 }}>
          {rows.map(([s, txt, warn]) => {
            const rt = f - at(s);
            const rk = interpolate(rt, [0, 9], [0, 1], { ...clamp, easing: EASE });
            const ck = rt >= 10 ? spring({ frame: rt - 10, fps: FPS, config: { damping: 10, stiffness: 240 } }) : 0;
            return (
              <div key={txt} style={{ display: "flex", alignItems: "center", gap: 16, height: 46, opacity: rk, transform: `translateX(${(1 - rk) * -40}px)` }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0, border: `2.5px solid ${ck > 0 ? SOFT : LINE}`, background: ck > 0 ? `linear-gradient(160deg, ${ACC}, ${ACC2})` : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {warn ? (
                    <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, color: "white", transform: `scale(${Math.max(0.6, ck)})` }}>!</span>
                  ) : (
                    <span style={{ display: "flex", transform: `scale(${ck})` }}><Check s={28} /></span>
                  )}
                </div>
                <div style={{ fontFamily: INTER, fontWeight: warn ? 700 : 500, fontSize: 34, color: warn ? "white" : SOFT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{N(txt)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const LevelsHUD = () => {
  const f = useCurrentFrame();
  const B = at(84.2);
  if (f >= B) return null;
  const i = lvIndex(f);
  if (i < 0) return null;
  const out = interpolate(f, [B - 8, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: TOP - 20, left: 40, right: 40, opacity: out }}>
      <LevelRow f={f} intro={f} />
      <Mission f={f} l={LV[i]} />
    </div>
  );
};

// ── final rewards ─────────────────────────────────────────────────────────────
const REW: [number, string, string][] = [
  [84.98, "Milliy", "sertifikat"],
  [86.38, "DTM", "imtihonlari"],
  [88.72, "OTMda", "o'qishni davom ettirish"],
];
const Rewards = () => {
  const f = useCurrentFrame();
  const A = at(84.2), B = at(92.0);
  if (f < A || f >= B) return null;
  const out = interpolate(f, [B - 8, B], [1, 0], clamp);
  const hk = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", top: TOP, left: 50, right: 50, opacity: out }}>
      <div style={{ display: "flex", justifyContent: "center", opacity: hk, transform: `translateY(${(1 - hk) * 30}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "white", letterSpacing: 2, padding: "10px 26px", borderRadius: 18, background: PANEL, border: `2px solid ${LINE}` }}>
          <Star s={34} c={ACC} /> {N("FINAL: MUKOFOTLAR")} <Star s={34} c={ACC} />
        </div>
      </div>
      <div style={{ marginTop: 30, display: "flex", justifyContent: "space-between", gap: 22 }}>
        {REW.map(([t, a, b], i) => {
          const k = f >= at(t) ? spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 170 } }) : 0;
          return (
            <div key={a} style={{ flex: 1, height: 300, perspective: 900 }}>
              <div style={{ height: "100%", borderRadius: 28, background: k > 0 ? `linear-gradient(165deg, #2a3a86 0%, ${PANEL} 70%)` : PANEL, border: `2px solid ${k > 0 ? "rgba(220,228,255,0.6)" : LINE}`, boxShadow: "0 18px 44px rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `rotateY(${(1 - Math.min(1, k)) * 90}deg)`, opacity: k > 0 ? 1 : 0.0 }}>
                <div style={{ width: 92, height: 92, borderRadius: 46, background: `linear-gradient(160deg, ${ACC}, ${ACC2})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(63,91,216,0.5)" }}>
                  {i === 0 ? <Star s={54} c="white" /> : i === 1 ? <Check s={54} /> : (
                    <svg width={54} height={54} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 9l10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" /></svg>
                  )}
                </div>
                <div style={{ textAlign: "center", fontFamily: INTER, lineHeight: 1.1 }}>
                  <div style={{ fontWeight: 800, fontSize: 38, color: "white" }}>{N(a)}</div>
                  <div style={{ fontWeight: 500, fontSize: 23, color: SOFT, marginTop: 6, padding: "0 12px" }}>{N(b)}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── reja-dastur sheet ─────────────────────────────────────────────────────────
const PLAN: [number, string][] = [
  [92.08, "Har bir sinf kesimida"],
  [93.5, "Qaysi mavzular"],
  [95.28, "Qachon va qanday o'zlashtiriladi"],
];
const Plan = () => {
  const f = useCurrentFrame();
  const A = at(92.0), B = at(99.3);
  if (f < A || f >= B) return null;
  const out = interpolate(f, [B - 8, B], [1, 0], clamp);
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 140 } });
  const stamp = f >= at(98.72) ? spring({ frame: f - at(98.72), fps: FPS, config: { damping: 9, stiffness: 200 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP, left: 110, right: 110, opacity: out * Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 80}px) rotate(${(1 - k) * -4}deg)` }}>
      <div style={{ position: "relative", background: PANEL, border: `2px solid ${LINE}`, borderRadius: 28, padding: "26px 32px 30px", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={SOFT} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "white" }}>{N("REJA-DASTUR")}</div>
          <div style={{ marginLeft: "auto", fontFamily: INTER, fontWeight: 600, fontSize: 24, color: SOFT }}>7 → 11</div>
        </div>
        <div style={{ height: 2, background: LINE, margin: "18px 0 16px" }} />
        {PLAN.map(([t, s]) => {
          const rk = interpolate(f - at(t), [0, 10], [0, 1], { ...clamp, easing: EASE });
          return (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 16, height: 56, opacity: rk, transform: `translateX(${(1 - rk) * -30}px)` }}>
              <div style={{ width: 14, height: 14, borderRadius: 7, background: ACC }} />
              <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 36, color: SOFT }}>{N(s)}</div>
            </div>
          );
        })}
        {stamp > 0 ? (
          <div style={{ position: "absolute", right: 24, bottom: -26, transform: `rotate(-8deg) scale(${1.6 - 0.6 * stamp})`, opacity: Math.min(1, stamp * 1.5) }}>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 2, color: "white", padding: "8px 18px", borderRadius: 12, background: `linear-gradient(90deg, ${ACC2}, ${ACC})`, border: "2px solid rgba(220,228,255,0.7)" }}>{N("TAYYOR")}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ── ending: «reja» comment + subscribe icon (last 5 s) ────────────────────────
const Comment = () => {
  const f = useCurrentFrame();
  const A = DARAJA52_DURATION - 5 * FPS;
  if (f < A) return null;
  const t = f - A;
  const k = spring({ frame: t, fps: FPS, config: { damping: 15, stiffness: 160 } });
  const typeA = at(102.66) - A;
  const word = "reja";
  const n = Math.max(0, Math.min(word.length, Math.floor((t - typeA) / 3)));
  const sent = t >= typeA + 18;
  const caret = Math.floor(t / 8) % 2 === 0 && !sent;
  const bub = sent ? spring({ frame: t - typeA - 18, fps: FPS, config: { damping: 12, stiffness: 180 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP, left: 90, right: 90, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 60}px)` }}>
      <div style={{ height: 90, position: "relative" }}>
        {sent ? (
          <div style={{ position: "absolute", right: 0, bottom: 10, transformOrigin: "100% 100%", transform: `scale(${0.5 + 0.5 * bub})`, opacity: Math.min(1, bub * 2), fontFamily: INTER, fontWeight: 700, fontSize: 40, color: "white", padding: "10px 30px", borderRadius: 30, borderBottomRightRadius: 10, background: `linear-gradient(180deg, ${ACC}, ${ACC2})` }}>
            reja
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", borderRadius: 40, background: PANEL, border: `2px solid ${LINE}` }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, overflow: "hidden", flexShrink: 0, border: `2px solid ${SOFT}` }}>
          <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
        </div>
        <div style={{ flex: 1, fontFamily: INTER, fontSize: 34, color: n > 0 ? "white" : MUTE, fontWeight: n > 0 ? 700 : 500 }}>
          {n > 0 ? word.slice(0, n) : N("Izoh qoldiring…")}
          <span style={{ display: "inline-block", width: 3, height: 36, marginLeft: 4, verticalAlign: "middle", background: ACC, opacity: caret ? 1 : 0 }} />
        </div>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: n > 0 ? `linear-gradient(160deg, ${ACC}, ${ACC2})` : "rgba(150,160,205,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
        </div>
      </div>
    </div>
  );
};
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = DARAJA52_DURATION - 5 * FPS + 6;
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const PX = [-110, 0, 140], TAP = [14, 24, 36];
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
    <div style={{ position: "absolute", top: TOP + 250, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), fontFamily: INTER }}>
      <div style={{ position: "relative", background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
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

// ── captions (small house style) — only where no panel is on screen ──────────
const CH: [number, number, string][] = [];
const PHRASES = CH.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));

// ── footage ───────────────────────────────────────────────────────────────────
const Clip: React.FC<{ i: number; len: number; a: number }> = ({ i, len, a }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], i % 2 ? [1.05, 1.02] : [1.02, 1.05], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 620px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};

export const Daraja52: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {CLIPS.map((c, i) => (
      <Sequence key={i} from={c.out} durationInFrames={c.len}>
        <Clip i={i} len={c.len} a={c.a} />
      </Sequence>
    ))}
    <LevelsHUD />
    <Rewards />
    <Plan />
    <Comment />
    <SubIcon />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
