import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS, CAVEAT } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";

// Part 2 — same look as part 1 (v14): frosted glass, white type, gold accent; green = good, red = bad.
// Chin ≈ 975 px (p95 1055), so every card starts at ≥ 1170.
const GOLD = "#FFD166";
const GREEN = "#3EE6A8";
const RED = "#FF5A6A";
export const LOW = 1170;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHADOW = "0 3px 8px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.45)";
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(12,16,26,0.72), rgba(12,16,26,0.5))",
  backdropFilter: "blur(18px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
};

const useIO = (dur: number, inF = 8, outF = 6) => {
  const f = useCurrentFrame();
  return Math.min(
    interpolate(f, [0, inF], [0, 1], { ...clamp, easing: EASE }),
    interpolate(f, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }),
  );
};
const Low: React.FC<{ dur: number; top?: number; children: React.ReactNode }> = ({ dur, top = LOW, children }) => {
  const p = useIO(dur);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      {children}
    </div>
  );
};
const useSp = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (d: number, damping = 13) => spring({ frame: f - d, fps, config: { damping } });
};
const Mark: React.FC<{ ok: boolean; size?: number; s?: number }> = ({ ok, size = 54, s = 1 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: ok ? GREEN : RED, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <path d={ok ? "M5 12.5l4.5 4.5L19 7.5" : "M6 6l12 12M18 6L6 18"} fill="none" stroke="#0B1410" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

/* ---------- HOOK ---------- */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const sp = useSp();
  const p = useIO(dur, 4, 6);
  const a = sp(0, 11);
  return (
    <Low dur={dur} top={LOW - 20}>
      <div style={{ ...glass, borderRadius: 34, padding: "22px 40px 26px", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.85 + a * 0.15})`, opacity: p }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: "#111", background: GOLD, borderRadius: 999, padding: "6px 20px", transform: `scale(${sp(2, 9)})` }}>{N("2-QISM")}</div>
        <div style={{ fontFamily: BEBAS, fontSize: 110, lineHeight: 1, color: GREEN, marginTop: 8, opacity: sp(6), transform: `translateX(${(1 - sp(6)) * -60}px)` }}>{N("KIMGA FOYDA,")}</div>
        <div style={{ fontFamily: BEBAS, fontSize: 110, lineHeight: 1, color: RED, opacity: sp(14), transform: `translateX(${(1 - sp(14)) * 60}px)` }}>{N("KIMGA ZARAR?")}</div>
      </div>
    </Low>
  );
};

/* ---------- 4 variants → 25% ---------- */
export const Percent: React.FC<{ dur: number; lit: number }> = ({ dur, lit }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  // before `lit`: a "random guess" highlight runs over A–D; after: B stays lit
  const run = f < lit ? Math.floor(f / 5) % 4 : 1;
  const pct = Math.round(interpolate(f, [6, 30], [0, 25], clamp));
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {["A", "B", "C", "D"].map((l, i) => {
            const on = i === run;
            const ok = f >= lit && on;
            return (
              <div key={l} style={{ ...glass, width: 120, height: 120, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 80, color: ok ? "#0B1410" : "white", background: ok ? GREEN : on ? "rgba(255,209,102,0.35)" : glass.background, borderColor: on ? GOLD : "rgba(255,255,255,0.18)", transform: `scale(${sp(i * 3) * (on ? 1.06 : 1)})` }}>
                {l}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontFamily: BEBAS, fontSize: 200, lineHeight: 0.9, color: GOLD, textShadow: SHADOW }}>{pct}%</div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 38, color: "white", textShadow: SHADOW, maxWidth: 380, lineHeight: 1.2 }}>{N("taxmin qilsang ham to‘g‘ri chiqish ehtimoli")}</div>
        </div>
      </div>
    </Low>
  );
};

/* ---------- guessing doesn't work any more ---------- */
export const Guess: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const roll = interpolate(f, [0, 22], [0, 540], { ...clamp, easing: Easing.out(Easing.cubic) });
  const x = sp(26, 9);
  const dot = (cx: number, cy: number) => <circle cx={cx} cy={cy} r={7} fill="#111" />;
  return (
    <Low dur={dur}>
      <div style={{ ...glass, borderRadius: 32, padding: "24px 40px", display: "flex", alignItems: "center", gap: 34 }}>
        <div style={{ position: "relative" }}>
          <svg width={150} height={150} viewBox="0 0 100 100" style={{ transform: `rotate(${roll}deg)` }}>
            <rect x={8} y={8} width={84} height={84} rx={18} fill="white" />
            {dot(30, 30)}{dot(70, 30)}{dot(50, 50)}{dot(30, 70)}{dot(70, 70)}
          </svg>
          <div style={{ position: "absolute", right: -16, bottom: -16 }}><Mark ok={false} size={70} s={x} /></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 96, lineHeight: 1, color: "white" }}>{N("OMAD / TAXMIN")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, color: RED, opacity: x }}>{N("endi deyarli ishlamaydi")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- 10 open-answer problems ---------- */
export const Ten: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const n = Math.round(interpolate(f, [4, 22], [5, 10], clamp));
  const strike = interpolate(f, [26, 36], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ ...glass, borderRadius: 30, width: 280, padding: "14px 0 20px", display: "flex", flexDirection: "column", alignItems: "center", borderColor: GOLD, transform: `scale(${sp(0, 10)})` }}>
          <span style={{ fontFamily: BEBAS, fontSize: 190, lineHeight: 1, color: GREEN }}>{n}</span>
          <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "white" }}>{N("javobsiz masala")}</span>
        </div>
        <div style={{ position: "relative", display: "flex", gap: 10, opacity: sp(12) }}>
          {["A", "B", "C", "D"].map((l) => (
            <div key={l} style={{ ...glass, width: 74, height: 74, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 50, color: "rgba(255,255,255,0.7)" }}>{l}</div>
          ))}
          <div style={{ position: "absolute", left: -10, right: -10, top: 33, height: 8, borderRadius: 4, background: RED, transformOrigin: "left", transform: `scaleX(${strike}) rotate(-8deg)` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 96, textAlign: "center", fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "white", opacity: strike, textShadow: SHADOW }}>{N("variant yo‘q")}</div>
        </div>
      </div>
    </Low>
  );
};

/* ---------- Rasch model measures the gap between two strong students ---------- */
export const Rasch: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const g1 = interpolate(f, [8, 40], [0, 0.78], { ...clamp, easing: EASE });
  const g2 = interpolate(f, [14, 46], [0, 0.9], { ...clamp, easing: EASE });
  const ruler = interpolate(f, [50, 66], [0, 1], { ...clamp, easing: EASE });
  const W = 560;
  const bar = (label: string, g: number, c: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <span style={{ width: 200, fontFamily: INTER, fontWeight: 600, fontSize: 32, color: "white" }}>{N(label)}</span>
      <div style={{ width: W, height: 34, borderRadius: 17, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${g * 100}%`, height: "100%", borderRadius: 17, background: c }} />
      </div>
    </div>
  );
  return (
    <Low dur={dur} top={LOW - 20}>
      <div style={{ ...glass, borderRadius: 32, padding: "22px 34px 28px", display: "flex", flexDirection: "column", gap: 16, transform: `scale(${0.9 + sp(0) * 0.1})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontFamily: BEBAS, fontSize: 64, color: GOLD, letterSpacing: 2 }}>{N("RASH MODELI")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>{N("farqni aniq o‘lchaydi")}</span>
        </div>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 16 }}>
          {bar("Kuchli o‘quvchi", g1, "rgba(255,255,255,0.85)")}
          {bar("Kuchliroq o‘quvchi", g2, GREEN)}
          {/* bracket between the two bar ends */}
          <div style={{ position: "absolute", left: 218 + W * 0.78, width: W * 0.12 * ruler, top: -6, bottom: -6, borderTop: `4px solid ${GOLD}`, borderBottom: `4px solid ${GOLD}`, borderLeft: `4px solid ${GOLD}`, borderRight: `4px solid ${GOLD}`, borderRadius: 8, opacity: ruler, boxShadow: `0 0 16px ${GOLD}` }} />
        </div>
      </div>
    </Low>
  );
};

/* ---------- 0 or a solved answer ---------- */
export const Zero: React.FC<{ dur: number }> = ({ dur }) => {
  const sp = useSp();
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ ...glass, borderRadius: 28, padding: "18px 40px", display: "flex", alignItems: "center", gap: 18, transform: `scale(${sp(0, 10)})`, borderColor: RED }}>
          <span style={{ fontFamily: BEBAS, fontSize: 130, lineHeight: 1, color: RED }}>0</span>
          <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 36, color: "white" }}>{N("ball")}</span>
        </div>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color: "white", opacity: sp(8), textShadow: SHADOW }}>{N("yoki")}</span>
        <div style={{ ...glass, borderRadius: 28, padding: "24px 34px", display: "flex", alignItems: "center", gap: 18, transform: `scale(${sp(56, 10)})`, borderColor: GREEN }}>
          <Mark ok size={74} />
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "white" }}>{N("ishlab chiqdi")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- memorising ✗ → calculation skills ✓ ---------- */
export const Skill: React.FC<{ dur: number; b: number }> = ({ dur, b }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const strike = interpolate(f, [10, 20], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
        <div style={{ ...glass, borderRadius: 24, padding: "16px 32px", display: "flex", alignItems: "center", gap: 18, transform: `scale(${sp(0)})`, opacity: f > b + 20 ? 0.55 : 1 }}>
          <Mark ok={false} s={sp(10, 9)} />
          <span style={{ position: "relative", fontFamily: INTER, fontWeight: 800, fontSize: 52, color: "white" }}>
            {N("Yodlash")}
            <span style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 6, background: RED, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${strike})` }} />
          </span>
        </div>
        <div style={{ ...glass, borderRadius: 24, padding: "16px 32px", display: "flex", alignItems: "center", gap: 18, transform: `scale(${sp(b)}) translateY(${(1 - sp(b)) * 30}px)`, borderColor: GREEN }}>
          <Mark ok s={sp(b + 8, 9)} />
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 52, color: "white" }}>{N("Hisob-kitob ko‘nikmasi")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- arithmetic mistakes are expensive ---------- */
export const Arith: React.FC<{ dur: number; hit: number }> = ({ dur, hit }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const shake = f >= 14 && f < 24 ? Math.sin(f * 3) * (24 - f) : 0;
  const score = Math.round(interpolate(f, [hit, hit + 24], [72, 58], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const drop = interpolate(f, [hit, hit + 24], [0, 1], clamp);
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ ...glass, borderRadius: 28, padding: "18px 34px", transform: `scale(${sp(0)}) translateX(${shake}px)`, borderColor: f > 14 ? RED : "rgba(255,255,255,0.18)" }}>
          <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 110, color: "white" }}>7 × 8 = <span style={{ color: RED }}>54</span></span>
        </div>
        <div style={{ ...glass, borderRadius: 28, padding: "14px 30px", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${sp(hit - 8)})` }}>
          <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>{N("ball")}</span>
          <span style={{ fontFamily: BEBAS, fontSize: 110, lineHeight: 1, color: drop > 0.2 ? RED : "white" }}>{score}</span>
          <svg width={50} height={40} viewBox="0 0 24 20" style={{ opacity: drop, transform: `translateY(${drop * 8}px)` }}>
            <path d="M12 2v14M5 10l7 7 7-7" fill="none" stroke={RED} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </Low>
  );
};

/* ---------- don't throw away old variants ---------- */
export const Keep: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const stamp = interpolate(f, [24, 30, 33], [2, 0.95, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <Low dur={dur}>
      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 0, height: 260 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 230, height: 230, marginLeft: i ? -120 : 0, background: "#FBF7EE", borderRadius: 16, transform: `rotate(${(i - 1) * 9}deg) translateY(${(1 - sp(i * 4)) * 200}px)`, boxShadow: "0 16px 40px rgba(0,0,0,0.45)", padding: 22, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: "#9A8F7A" }}>{N(`VARIANT ${i + 1}`)}</span>
            {[70, 90, 60, 80].map((w, k) => (
              <div key={k} style={{ width: `${w}%`, height: 10, borderRadius: 5, background: "#D6CFBF" }} />
            ))}
          </div>
        ))}
        <div style={{ position: "absolute", left: "50%", top: 60, transform: `translateX(-50%) rotate(-8deg) scale(${f >= 24 ? stamp : 0})`, border: `7px solid ${GREEN}`, borderRadius: 18, padding: "6px 26px", background: "rgba(6,30,20,0.6)", backdropFilter: "blur(6px)", whiteSpace: "nowrap" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 84, color: GREEN, letterSpacing: 3 }}>{N("TASHLAMANG!")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- solve with the answers covered ---------- */
export const HideAns: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const cover = interpolate(f, [16, 32], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 28, transform: `scale(${0.9 + sp(0) * 0.1})`, opacity: sp(0) }}>
        <div style={{ position: "relative", background: "#FBF7EE", borderRadius: 18, padding: "18px 26px", width: 380, boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, color: "#9A8F7A", marginBottom: 8 }}>{N("JAVOBLAR")}</div>
          {["1 — B", "2 — D", "3 — A", "4 — C"].map((t) => (
            <div key={t} style={{ fontFamily: INTER, fontWeight: 700, fontSize: 36, color: "#1B1B1B", lineHeight: 1.35 }}>{t}</div>
          ))}
          <div style={{ position: "absolute", left: 14, right: 14, top: 58, bottom: 14, borderRadius: 12, background: "#22262F", transformOrigin: "top", transform: `scaleY(${cover})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={70} height={70} viewBox="0 0 24 24" style={{ opacity: cover }}>
              <path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-0.4 1-1.3 2.4-2.6 3.7M6.3 6.4C4.3 7.8 2.7 9.9 2 12c1 2.5 5 7 10 7 1.6 0 3.1-0.4 4.4-1.1" fill="none" stroke="white" strokeWidth={2} strokeLinecap="round" />
            </svg>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 400 }}>
          <span style={{ fontFamily: BEBAS, fontSize: 84, lineHeight: 1, color: "white", textShadow: SHADOW }}>{N("JAVOBINI YOPIB")}</span>
          <span style={{ fontFamily: BEBAS, fontSize: 84, lineHeight: 1, color: GOLD, textShadow: SHADOW }}>{N("QAYTA ISHLANG")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- A+ / A gain value ---------- */
export const APlus: React.FC<{ dur: number; up: number }> = ({ dur, up }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const rise = interpolate(f, [up, up + 24], [0, 1], { ...clamp, easing: EASE });
  const glow = 0.4 + Math.sin(f / 5) * 0.2;
  const badge = (t: string, d: number) => (
    <div style={{ width: 210, height: 210, borderRadius: 105, background: `radial-gradient(circle at 35% 30%, #FFE8A3, ${GOLD} 55%, #C8901E)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp(d, 10)}) translateY(${-rise * 30}px)`, boxShadow: `0 0 ${50 * glow * (0.5 + rise)}px ${GOLD}, 0 16px 34px rgba(0,0,0,0.4)`, border: "6px solid #FFF3CF" }}>
      <span style={{ fontFamily: BEBAS, fontSize: 130, color: "#2A1C04", lineHeight: 1 }}>{t}</span>
    </div>
  );
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        {badge("A+", 0)}
        {badge("A", 6)}
        <div style={{ ...glass, borderRadius: 26, padding: "16px 26px", display: "flex", flexDirection: "column", alignItems: "center", opacity: rise, transform: `translateX(${(1 - rise) * 40}px)` }}>
          <svg width={60} height={60} viewBox="0 0 24 24">
            <path d="M12 20V5M5 12l7-7 7 7" fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "white" }}>{N("qadri")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: GREEN }}>{N("oshadi")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- fewer top certificates ---------- */
export const Fewer: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const k = interpolate(f, [24, 60], [1, 0.4], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const bars: [string, number, boolean][] = [["C", 0.55, false], ["B", 0.75, false], ["B+", 0.6, false], ["A", 0.7, true], ["A+", 0.5, true]];
  return (
    <Low dur={dur}>
      <div style={{ ...glass, borderRadius: 30, padding: "22px 36px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${0.9 + sp(0) * 0.1})` }}>
        <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "white" }}>{N("Yuqori sertifikatlar soni")}</span>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 22, height: 230 }}>
          {bars.map(([l, h, top], i) => {
            const hh = h * (top ? k : 1) * sp(i * 3);
            return (
              <div key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ width: 92, height: 190 * hh, borderRadius: 14, background: top ? (k < 0.9 ? RED : GOLD) : "rgba(255,255,255,0.55)" }} />
                <span style={{ fontFamily: BEBAS, fontSize: 44, color: top ? GOLD : "white" }}>{l}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Low>
  );
};

/* ---------- CTA: send to friends ---------- */
export const Cta: React.FC<{ dur: number; clickAt: number }> = ({ dur, clickAt }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const inn = sp(2);
  const clicked = f >= clickAt;
  const press = interpolate(f, [clickAt - 2, clickAt + 1, clickAt + 7], [1, 0.9, 1], clamp);
  const cur = interpolate(f, [14, clickAt - 2], [220, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fly = interpolate(f, [clickAt, clickAt + 22], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: LOW + 20, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 24, opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 50}px)` }}>
      <div style={{ ...glass, borderRadius: 999, padding: "14px 32px" }}>
        <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, color: "white" }}>{N("Yuqori ball orzu qilgan do‘stlaringizga")}</span>
      </div>
      <div style={{ position: "relative" }}>
        <div style={{ transform: `scale(${press})`, background: clicked ? "rgba(20,24,34,0.55)" : "white", border: "2px solid white", backdropFilter: "blur(12px)", color: clicked ? "white" : "#111", borderRadius: 999, padding: "24px 56px", fontFamily: INTER, fontWeight: 800, fontSize: 50, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 14px 36px rgba(0,0,0,0.4)" }}>
          <svg width={46} height={46} viewBox="0 0 24 24" style={{ transform: `translate(${fly * 300}px, ${-fly * 220}px) rotate(${fly * 20}deg)`, opacity: 1 - fly * 0.9 }}>
            <path d="M3 11l18-8-6 18-3-7z" fill="none" stroke={clicked ? "white" : "#111"} strokeWidth={2.2} strokeLinejoin="round" />
          </svg>
          {clicked ? N("✓ Jo‘natildi") : N("Jo‘nating")}
        </div>
        <svg width={72} height={72} viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: 40 + cur, marginTop: 8, opacity: f < clickAt + 18 ? 1 : 0, transform: `scale(${press})` }}>
          <path d="M4 2l16 9-7 1.5L9.5 20z" fill="white" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.3) 66%, rgba(0,0,0,0.18) 100%)" }} />
);
