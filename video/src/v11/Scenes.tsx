import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  AMBER, BRASS, card, cl, Draw, EO, FOREST, FOREST2, HAND, IBell, IBolt, ICheck, IClock, ICoin, IDrop, IFan, IHouse,
  ILayers, INK, IPlan, IShield, IWarn, k, MONT, MUTED, N, PAPER, PAPER2, Pill, Rise, SAND, SceneWrap, spr,
} from "./kit";

type SP = { dur: number };
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({ position: "absolute", left: x, top: y, ...extra });

// ───────────────────────── 1. HOOK: money & time leaking out of a build ─────────────────────────
export const Hook: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [0, 22], [0.25, 1], { ...cl, easing: EO });
  const coins = Array.from({ length: 9 }, (_, i) => i);
  return (
    <SceneWrap f={f} dur={dur} noIn>
      <div style={abs(0, 10, { width: 1080, textAlign: "center" })}>
        <Pill text="QURILISHDA" bg={INK} />
      </div>
      <svg viewBox="0 0 600 500" width={600} height={500} style={abs(240, 90)}>
        <Draw p={draw} d="M40 470 H560" w={6} />
        <Draw p={draw} d="M110 470 V240 H490 V470" w={6} />
        <Draw p={draw} d="M78 262 L300 78 L522 262" w={6} />
        <Draw p={draw} d="M405 150 V100 H450 V190" w={6} />
        <Draw p={k(f, 10, 28)} d="M255 470 V355 H345 V470" w={5} color={FOREST} />
        <Draw p={k(f, 12, 30)} d="M150 300 h75 v62 h-75 z" w={5} color={FOREST} />
        <Draw p={k(f, 14, 32)} d="M375 300 h75 v62 h-75 z" w={5} color={FOREST} />
      </svg>
      {/* coins dripping out under the house */}
      {coins.map((i) => {
        const t0 = 22 + i * 6;
        const p = interpolate(f, [t0, t0 + 26], [0, 1], cl);
        if (p <= 0) return null;
        const x = 330 + ((i * 97) % 420);
        return (
          <div key={i} style={abs(x, 560 + p * 330, { opacity: p < 0.8 ? 1 : (1 - p) * 5, transform: `rotate(${p * 260}deg) scale(${0.8 + (i % 3) * 0.12})` })}>
            <ICoin size={64} color={BRASS} w={2.2} />
          </div>
        );
      })}
      {/* two tags */}
      {[
        { t: 26, x: 70, label: "Ortiqcha xarajat", icon: <ICoin size={58} color={BRASS} w={2.4} /> },
        { t: 46, x: 560, label: "Vaqt yo‘qotish", icon: <IClock size={58} color={FOREST} w={2.4} a={f * 0.5} /> },
      ].map(({ t, x, label, icon }) => {
        const s = spr(f, t);
        return (
          <div key={label} style={abs(x, 640, { ...card, padding: "26px 30px", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${(1 - s) * 80}px) scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.5) })}>
            {icon}
            <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{N(label)}</span>
          </div>
        );
      })}
    </SceneWrap>
  );
};

// ───────────────────────── 2. "3 muhim tavsiya" ─────────────────────────
export const Three: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = spr(f, 0, 11);
  const items = [
    { n: "01", t: "Loyiha", i: <IPlan size={54} color={FOREST} /> },
    { n: "02", t: "Arxitektura", i: <IHouse size={54} color={FOREST} /> },
    { n: "03", t: "Moslash", i: <ILayers size={54} color={FOREST} /> },
  ];
  return (
    <SceneWrap f={f} dur={dur}>
      <div style={abs(0, 0, { width: 1080, display: "flex", justifyContent: "center", alignItems: "center", gap: 36 })}>
        <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 470, lineHeight: 0.85, color: FOREST, transform: `translateY(${(1 - s) * 200}px) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 2) }}>3</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <Rise f={f} text="MUHIM" size={110} delay={4} />
          <Rise f={f} text="TAVSIYA" size={110} delay={8} color={BRASS} />
        </div>
      </div>
      <div style={abs(0, 560, { width: 1080, display: "flex", justifyContent: "center", gap: 26 })}>
        {items.map((it, i) => {
          const p = spr(f, 12 + i * 5);
          return (
            <div key={it.n} style={{ ...card, width: 300, height: 300, padding: 30, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateY(${(1 - p) * 160}px) rotate(${(1 - p) * (i - 1) * 14}deg)`, opacity: Math.min(1, p * 2) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 64, color: INK }}>{it.n}</span>
                {it.i}
              </div>
              <span style={{ fontFamily: MONT, fontWeight: 700, fontSize: 36, color: INK }}>{N(it.t)}</span>
            </div>
          );
        })}
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── 3. ENG MUHIMI: start from the right design ─────────────────────────
const PLAN = [
  "M40 40 H660 V460 H40 Z",
  "M300 40 V230",
  "M300 310 V460",
  "M300 230 H470",
  "M550 230 H660",
  "M40 280 H170",
  "M250 280 H300",
  "M170 280 A80 80 0 0 1 250 280",
  "M470 230 A80 80 0 0 0 550 230",
];
export const Asos: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const stamp = spr(f, 64, 10);
  return (
    <SceneWrap f={f} dur={dur}>
      <div style={abs(0, 0, { width: 1080, textAlign: "center" })}>
        <Pill text="★  ENG MUHIMI" bg={BRASS} color="white" size={30} />
      </div>
      <div style={abs(130, 100, { ...card, width: 820, height: 640, overflow: "hidden", transform: `rotate(${interpolate(f, [0, dur], [-1.5, 0.5])}deg)` })}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${PAPER2} 1.5px, transparent 1.5px), linear-gradient(90deg, ${PAPER2} 1.5px, transparent 1.5px)`, backgroundSize: "40px 40px", opacity: 0.8 }} />
        <svg viewBox="0 0 700 500" width={740} height={530} style={abs(40, 55)}>
          {PLAN.map((d, i) => (
            <Draw key={i} d={d} p={k(f, 6 + i * 5, 26 + i * 5)} w={i === 0 ? 9 : 6} color={i > 6 ? FOREST2 : INK} />
          ))}
          <Draw d="M40 18 H660 M40 10 V26 M660 10 V26" p={k(f, 40, 56)} w={2.5} color={MUTED} />
        </svg>
        <div style={abs(300, 18, { fontFamily: HAND, fontSize: 44, color: MUTED, opacity: k(f, 50, 60) })}>12.4 m</div>
        <div style={abs(110, 210, { fontFamily: HAND, fontSize: 46, color: FOREST, opacity: k(f, 44, 54) })}>{N("mehmonxona")}</div>
        <div style={abs(470, 140, { fontFamily: HAND, fontSize: 46, color: FOREST, opacity: k(f, 48, 58) })}>{N("oshxona")}</div>
        <div style={abs(470, 420, { fontFamily: HAND, fontSize: 46, color: FOREST, opacity: k(f, 52, 62) })}>{N("yotoqxona")}</div>
      </div>
      {/* stamp */}
      <div style={abs(560, 600, { width: 360, height: 360, borderRadius: "50%", border: `8px solid ${FOREST}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(243,238,229,0.88)", transform: `rotate(-14deg) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`, opacity: Math.min(1, stamp * 3) })}>
        <div style={{ position: "absolute", inset: 14, borderRadius: "50%", border: `3px dashed ${FOREST}` }} />
        <ICheck size={96} color={FOREST} w={3} />
        <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 46, color: FOREST, letterSpacing: 2 }}>{N("TO‘G‘RI")}</span>
        <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 46, color: FOREST, letterSpacing: 2 }}>LOYIHA</span>
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── editorial "tip" card header (01 / 02) ─────────────────────────
const TipCard: React.FC<{ f: number; n: string; title: string; sub: string; y?: number }> = ({ f, n, title, sub, y = 0 }) => {
  const s = spr(f, 0, 14);
  const line = k(f, 8, 30);
  return (
    <div style={abs(60, y, { ...card, width: 960, height: 300, boxSizing: "border-box", padding: "26px 40px", transform: `translateY(${(1 - s) * 120}px)`, opacity: Math.min(1, s * 2) })}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Inter", fontWeight: 600, fontSize: 22, letterSpacing: 3, color: MUTED }}>
        <span>{N("A.D.C · TAVSIYA")}</span>
        <span>{n} / 03</span>
      </div>
      <div style={{ height: 2, background: SAND, margin: "14px 0 18px", transformOrigin: "left", transform: `scaleX(${line})` }} />
      <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
        <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 170, lineHeight: 0.8, color: INK, transform: `translateX(${(1 - k(f, 2, 18)) * -60}px)` }}>{n}</span>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
          <Rise f={f} text={title} size={58} delay={6} />
          <span style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 32, color: FOREST, opacity: k(f, 16, 26) }}>{N(sub)}</span>
        </div>
      </div>
    </div>
  );
};

// ───────────────────────── 4. 01 — architecture project ─────────────────────────
const FACADE = [
  "M60 470 H660",
  "M110 470 V190 H410 V470",
  "M410 470 V290 H610 V470",
  "M90 190 H430",
  "M390 290 H630",
  "M150 250 h90 v80 h-90 z",
  "M280 250 h90 v80 h-90 z",
  "M150 370 h90 v100",
  "M280 370 h90 v60 h-90 z",
  "M450 340 h120 v70 h-120 z",
];
export const Tip1: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const checks = ["Rejalar", "Fasadlar", "Kesimlar"];
  return (
    <SceneWrap f={f} dur={dur}>
      <TipCard f={f} n="01" title="Arxitektura loyihasi" sub={"qurilishdan oldin — puxta"} />
      <div style={abs(60, 340, { ...card, width: 960, height: 560, overflow: "hidden" })}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(${PAPER2} 1.5px, transparent 1.5px), linear-gradient(90deg, ${PAPER2} 1.5px, transparent 1.5px)`, backgroundSize: "36px 36px", opacity: 0.7 }} />
        <svg viewBox="0 0 700 500" width={600} height={430} style={abs(10, 70)}>
          {FACADE.map((d, i) => (
            <Draw key={i} d={d} p={k(f, 18 + i * 4, 40 + i * 4)} w={i < 5 ? 6 : 4.5} color={i < 5 ? INK : FOREST2} />
          ))}
        </svg>
        <div style={abs(630, 80, { display: "flex", flexDirection: "column", gap: 26 })}>
          {checks.map((c, i) => {
            const t = 74 + i * 12;
            const p = spr(f, t, 12);
            return (
              <div key={c} style={{ display: "flex", alignItems: "center", gap: 16, opacity: k(f, t - 20, t - 8) }}>
                <div style={{ width: 58, height: 58, borderRadius: 16, border: `3px solid ${FOREST}`, background: p > 0.05 ? FOREST : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ transform: `scale(${p})` }}><ICheck size={44} color="white" w={3} /></div>
                </div>
                <span style={{ fontFamily: MONT, fontWeight: 700, fontSize: 40, color: INK }}>{N(c)}</span>
              </div>
            );
          })}
        </div>
        <div style={abs(640, 420, { fontFamily: HAND, fontSize: 52, color: BRASS, opacity: k(f, 104, 116), transform: "rotate(-5deg)" })}>{N("hammasi oldindan")}</div>
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── 5. prevents changes & extra costs ─────────────────────────
export const Save: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const segs = [
    { t: "Asosiy smeta", c: SAND, h: 200 },
    { t: "O‘zgartirishlar", c: AMBER, h: 150 },
    { t: "Qayta ishlash", c: "#E7B566", h: 130 },
    { t: "Ortiqcha xarajat", c: "#C48A2C", h: 150 },
  ];
  const shield = spr(f, 62, 10);
  const base = 900;
  return (
    <SceneWrap f={f} dur={dur}>
      <div style={abs(0, 0, { width: 1080 })}>
        <Rise f={f} text="Loyihasiz va loyiha bilan" size={58} delay={2} />
      </div>
      <div style={abs(0, base + 20, { width: 1080, height: 4, background: INK, opacity: 0.85, transformOrigin: "center", transform: `scaleX(${k(f, 0, 18)})` })} />
      {/* left: without project — stacked growing */}
      <div style={abs(170, 0, { width: 300, height: base + 20 })}>
        {(() => {
          let y = base + 20;
          return segs.map((s, i) => {
            const p = k(f, 8 + i * 12, 22 + i * 12);
            const h = s.h * p;
            y -= h;
            return (
              <div key={s.t} style={abs(0, y, { width: 300, height: h, background: s.c, borderRadius: i === segs.length - 1 ? "18px 18px 0 0" : 0, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" })}>
                <span style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 28, color: i === 0 ? INK : "white", opacity: p > 0.8 ? 1 : 0, whiteSpace: "nowrap" }}>{i === 0 ? N(s.t) : `+ ${N(s.t)}`}</span>
              </div>
            );
          });
        })()}
        <div style={abs(0, base + 44, { width: 300, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 38, color: MUTED })}>LOYIHASIZ</div>
      </div>
      {/* right: with project — just the base */}
      <div style={abs(610, base + 20 - 200 * k(f, 20, 36), { width: 300, height: 200 * k(f, 20, 36), background: FOREST, borderRadius: "18px 18px 0 0", display: "flex", alignItems: "center", justifyContent: "center" })}>
        <span style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 28, color: "white", opacity: k(f, 32, 40) }}>{N("Asosiy smeta")}</span>
      </div>
      <div style={abs(610, base + 44, { width: 300, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 38, color: FOREST })}>LOYIHA BILAN</div>
      {/* shield */}
      <div style={abs(610, 330, { width: 300, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${shield})`, opacity: Math.min(1, shield * 2) })}>
        <div style={{ width: 210, height: 210, borderRadius: "50%", background: "white", boxShadow: "0 20px 40px rgba(35,87,74,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <IShield size={130} color={FOREST} w={2.2} />
        </div>
        <span style={{ marginTop: 16, fontFamily: HAND, fontWeight: 700, fontSize: 56, color: FOREST }}>{N("oldini oladi")}</span>
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── 6. 02 — align architecture + interior/engineering ─────────────────────────
const Sheet: React.FC<{ y: number; bg: string; children: React.ReactNode; op?: number }> = ({ y, bg, children, op = 1 }) => (
  <div style={{ position: "absolute", left: 250, top: 330, width: 580, height: 580, transform: `translateY(${y}px) rotateX(58deg) rotateZ(-40deg)`, transformStyle: "preserve-3d", opacity: op }}>
    <div style={{ position: "absolute", inset: 0, background: bg, borderRadius: 26, boxShadow: "0 40px 60px rgba(40,30,10,0.18)", border: "2px solid rgba(26,29,33,0.12)", overflow: "hidden" }}>{children}</div>
  </div>
);
export const Tip2: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const join = k(f, 60, 108);
  const lock = spr(f, 111, 10);
  const gap = interpolate(join, [0, 1], [230, 0]);
  const lbl = (t: number) => k(f, t, t + 12);
  return (
    <SceneWrap f={f} dur={dur}>
      <TipCard f={f} n="02" title="Oldindan moslashtiring" sub="arxitektura + interyer + muhandislik" />
      <div style={{ position: "absolute", inset: 0, perspective: 2200 }}>
        {/* bottom: engineering / interior */}
        <Sheet y={gap + 150} bg="#DCE8E2">
          <svg viewBox="0 0 580 580" width={580} height={580}>
            <path d="M60 120 H520 M60 300 H520 M200 60 V520 M400 60 V520" stroke={FOREST2} strokeWidth={6} strokeDasharray="18 14" fill="none" />
          </svg>
          {[[150, 90], [370, 270], [150, 440]].map(([x, y], i) => (
            <div key={i} style={abs(x, y, { width: 70, height: 70, borderRadius: 18, background: "white", display: "flex", alignItems: "center", justifyContent: "center" })}>
              {i === 0 ? <IBolt size={46} color={AMBER} /> : i === 1 ? <IDrop size={46} color={FOREST} /> : <IFan size={46} color={INK} />}
            </div>
          ))}
        </Sheet>
        {/* top: architecture */}
        <Sheet y={-gap + 150} bg="rgba(255,253,248,0.93)">
          <svg viewBox="0 0 580 580" width={580} height={580}>
            <path d="M40 40 H540 V540 H40 Z M290 40 V260 M290 340 V540 M290 260 H420 M500 260 H540 M40 300 H150 M230 300 H290" stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
          </svg>
        </Sheet>
      </div>
      {/* labels */}
      <div style={abs(40, 330, { opacity: lbl(14) * (1 - join), fontFamily: MONT, fontWeight: 800, fontSize: 36, color: INK })}>ARXITEKTURA</div>
      <div style={abs(620, 820 + gap * 0.3, { opacity: lbl(26) * (1 - join), textAlign: "right", width: 420, fontFamily: MONT, fontWeight: 800, fontSize: 34, color: FOREST, lineHeight: 1.15 })}>
        {N("INTERYER +")}
        <br />
        {N("MUHANDISLIK")}
      </div>
      {[
        { t: 30, x: 40, y: 820, i: <IBolt size={40} color={AMBER} />, s: "elektr" },
        { t: 36, x: 40, y: 890, i: <IDrop size={40} color={FOREST} />, s: "santexnika" },
        { t: 42, x: 40, y: 960, i: <IFan size={40} color={INK} />, s: "ventilyatsiya" },
      ].map((c) => (
        <div key={c.s} style={abs(c.x, c.y, { display: "flex", alignItems: "center", gap: 12, opacity: lbl(c.t) * (1 - join * 0.6), transform: `translateX(${(1 - lbl(c.t)) * -40}px)` })}>
          {c.i}
          <span style={{ fontFamily: HAND, fontWeight: 700, fontSize: 46, color: INK }}>{N(c.s)}</span>
        </div>
      ))}
      {/* lock badge */}
      <div style={abs(390, 560, { transform: `scale(${lock})`, opacity: Math.min(1, lock * 2), display: "flex", alignItems: "center", gap: 14, padding: "20px 34px", borderRadius: 999, background: FOREST, boxShadow: "0 20px 40px rgba(35,87,74,0.35)" })}>
        <ICheck size={56} color="white" w={3.2} />
        <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 48, color: "white", letterSpacing: 2 }}>MOS</span>
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── 7. unexpected problems go down ─────────────────────────
export const Less: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const pts = [
    [80, 120],
    [260, 230],
    [440, 330],
    [620, 470],
    [800, 560],
    [940, 600],
  ];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  const line = k(f, 6, 60);
  return (
    <SceneWrap f={f} dur={dur}>
      <div style={abs(0, 0, { width: 1080 })}>
        <Rise f={f} text="Kutilmagan muammolar" size={66} delay={2} />
      </div>
      <div style={abs(40, 140, { ...card, width: 1000, height: 760, overflow: "hidden" })}>
        <svg viewBox="0 0 1000 760" width={1000} height={760} style={abs(0, 40)}>
          {[150, 300, 450, 600].map((y) => (
            <line key={y} x1={50} x2={970} y1={y} y2={y} stroke={PAPER2} strokeWidth={2} />
          ))}
          <Draw d={d} p={line} w={10} color={FOREST} />
        </svg>
        {pts.slice(0, 5).map(([x, y], i) => {
          const t = 6 + i * 11;
          const inn = spr(f, t, 11);
          const gone = k(f, t + 14, t + 24);
          return (
            <div key={i} style={abs(x - 45, y - 60, { transform: `scale(${inn * (1 - gone)}) rotate(${gone * 30}deg)`, opacity: 1 - gone })}>
              <IWarn size={90} color={AMBER} w={2.4} />
            </div>
          );
        })}
        <div style={abs(590, 640, { display: "flex", alignItems: "center", gap: 12, opacity: k(f, 56, 66), transform: `translateY(${(1 - k(f, 56, 66)) * 30}px)` })}>
          <svg width={60} height={60} viewBox="0 0 24 24" fill="none" stroke={FOREST} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v16M6 14l6 6 6-6" /></svg>
          <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 52, color: FOREST }}>KAMAYADI</span>
        </div>
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── 8. all 3 tips → efficient process ─────────────────────────
export const Eff: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const rows = ["To‘g‘ri loyihalash", "Arxitektura loyihasi", "Moslashtirilgan yechimlar"];
  const g = k(f, 50, 112);
  const ang = interpolate(g, [0, 1], [-82, 70]);
  const done = spr(f, 108, 10);
  return (
    <SceneWrap f={f} dur={dur}>
      <div style={abs(90, 0, { ...card, width: 900, padding: "30px 40px", boxSizing: "border-box" })}>
        {rows.map((r, i) => {
          const t = 19 + i * 12;
          const p = spr(f, t, 12);
          return (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 24, padding: "16px 0", borderBottom: i < 2 ? `2px solid ${PAPER2}` : "none", opacity: k(f, i * 4, i * 4 + 12) }}>
              <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 44, color: MUTED, width: 70 }}>0{i + 1}</span>
              <span style={{ flex: 1, fontFamily: MONT, fontWeight: 700, fontSize: 42, color: INK }}>{N(r)}</span>
              <div style={{ width: 62, height: 62, borderRadius: "50%", background: p > 0.05 ? FOREST : "transparent", border: `3px solid ${FOREST}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ transform: `scale(${p})` }}><ICheck size={44} color="white" w={3.2} /></div>
              </div>
            </div>
          );
        })}
      </div>
      {/* gauge */}
      <div style={abs(190, 470, { width: 700, height: 420, opacity: k(f, 40, 54), transform: `translateY(${(1 - k(f, 40, 54)) * 60}px)` })}>
        <svg viewBox="0 0 700 400" width={700} height={400}>
          <path d="M70 360 A280 280 0 0 1 630 360" stroke={PAPER2} strokeWidth={46} fill="none" strokeLinecap="round" />
          <Draw d="M70 360 A280 280 0 0 1 630 360" p={g * 0.92} w={46} color={FOREST2} />
          {Array.from({ length: 11 }, (_, i) => {
            const a = Math.PI * (1 - i / 10);
            return <line key={i} x1={350 + 222 * Math.cos(a)} y1={360 - 222 * Math.sin(a)} x2={350 + 200 * Math.cos(a)} y2={360 - 200 * Math.sin(a)} stroke={MUTED} strokeWidth={4} strokeLinecap="round" />;
          })}
          <g transform={`rotate(${ang} 350 360)`}>
            <path d="M342 360 L350 140 L358 360 Z" fill={INK} />
          </g>
          <circle cx={350} cy={360} r={26} fill={INK} />
          <circle cx={350} cy={360} r={10} fill={BRASS} />
        </svg>
      </div>
      <div style={abs(0, 905, { width: 1080, display: "flex", justifyContent: "center" })}>
        <div style={{ transform: `scale(${done})`, opacity: Math.min(1, done * 2), padding: "18px 44px", borderRadius: 999, background: FOREST, fontFamily: MONT, fontWeight: 900, fontSize: 56, color: "white", letterSpacing: 3, boxShadow: "0 20px 40px rgba(35,87,74,0.3)" }}>SAMARALI</div>
      </div>
    </SceneWrap>
  );
};

// ───────────────────────── A.D.C — gold letters in a frosted glass frame (as in edit 8) ─────────────────────────
const GOLD = "#E9C27A";
const GOLD2 = "#C9963A";
const GOLD_TEXT: React.CSSProperties = {
  background: `linear-gradient(180deg, #FFF1C9 0%, ${GOLD} 45%, ${GOLD2} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
export const AdcGlass: React.FC<{ f: number }> = ({ f }) => {
  const frame = spr(f, 0, 14);
  const letters = ["A", ".", "D", ".", "C"];
  const shine = interpolate(f, [20, 44], [-30, 130], cl);
  const sub = k(f, 22, 32);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 38, padding: "22px 70px 12px", background: "linear-gradient(135deg, rgba(26,38,36,0.86), rgba(35,87,74,0.72))", backdropFilter: "blur(18px) saturate(1.4)", border: "1.5px solid rgba(255,255,255,0.35)", boxShadow: "0 30px 60px rgba(35,60,50,0.35), inset 0 1px 0 rgba(255,255,255,0.35)", transform: `scale(${0.85 + 0.15 * frame})`, clipPath: `inset(0 ${(1 - frame) * 50}% 0 ${(1 - frame) * 50}% round 38px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,0.22), transparent 45%)" }} />
        {[
          { left: 14, top: 14, b: "borderLeft", c: "borderTop" },
          { right: 14, top: 14, b: "borderRight", c: "borderTop" },
          { left: 14, bottom: 14, b: "borderLeft", c: "borderBottom" },
          { right: 14, bottom: 14, b: "borderRight", c: "borderBottom" },
        ].map(({ b, c, ...pos }, i) => (
          <div key={i} style={{ position: "absolute", width: 28, height: 28, ...pos, [b]: `3px solid ${GOLD}`, [c]: `3px solid ${GOLD}` }} />
        ))}
        <div style={{ display: "flex", alignItems: "baseline", position: "relative" }}>
          {letters.map((ch, i) => {
            const s = spr(f, 6 + i * 3, 10);
            const dot = ch === ".";
            return (
              <span key={i} style={{ fontFamily: "Bebas Neue", fontSize: dot ? 170 : 210, lineHeight: 1, letterSpacing: 6, ...GOLD_TEXT, display: "inline-block", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 60}px) scale(${dot ? s : 1})`, filter: `blur(${(1 - Math.min(1, s)) * 8}px) drop-shadow(0 4px 12px rgba(0,0,0,0.35))` }}>
                {ch}
              </span>
            );
          })}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-20deg)", mixBlendMode: "overlay" }} />
        </div>
      </div>
      <div style={{ marginTop: 14, fontFamily: "Inter", fontWeight: 700, fontSize: 36, letterSpacing: 14, color: GOLD2, opacity: sub, transform: `translateY(${(1 - sub) * 14}px)` }}>{N("JAMOASI")}</div>
    </div>
  );
};

// ───────────────────────── 9. CTA: follow ─────────────────────────
export const Cta: React.FC<SP> = ({ dur }) => {
  const f = useCurrentFrame();
  const click = 54;
  const pressed = f >= click;
  const press = interpolate(f, [click - 3, click, click + 6], [1, 0.92, 1], cl);
  const cur = k(f, 18, click - 2);
  const ring = f > click + 4 ? Math.sin((f - click) * 0.9) * Math.max(0, 1 - (f - click) / 30) * 22 : 0;
    return (
    <SceneWrap f={f} dur={dur + 20}>
      <div style={abs(0, 20, { width: 1080, display: "flex", flexDirection: "column", alignItems: "center" })}>
        <AdcGlass f={f} />
        <div style={{ marginTop: 30 }}>
          <Rise f={f} text="Foydali bo‘lsa —" size={70} delay={8} />
        </div>
      </div>
      <div style={abs(0, 620, { width: 1080, display: "flex", justifyContent: "center" })}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "34px 64px", borderRadius: 999, background: pressed ? FOREST : INK, transform: `scale(${press * spr(f, 14, 12)})`, boxShadow: "0 24px 50px rgba(26,29,33,0.3)" }}>
          <div style={{ transform: `rotate(${ring}deg)`, transformOrigin: "50% 10%" }}>
            <IBell size={64} color={pressed ? "#E9C27A" : "white"} w={2.4} />
          </div>
          <span style={{ fontFamily: MONT, fontWeight: 900, fontSize: 60, color: "white" }}>{pressed ? N("Obuna bo‘ldingiz") : N("Obuna bo‘lish")}</span>
        </div>
      </div>
      {/* cursor */}
      <svg width={90} height={90} viewBox="0 0 24 24" style={abs(interpolate(cur, [0, 1], [980, 640]), interpolate(cur, [0, 1], [1100, 700]), { opacity: k(f, 16, 22) * (1 - k(f, click + 20, click + 30)), transform: `scale(${pressed && f < click + 6 ? 0.85 : 1})` })}>
        <path d="M5 3l13 8-6 1.5 3.5 6.5-2.5 1.3-3.5-6.6L5 18z" fill="white" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </SceneWrap>
  );
};

export const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const drift = f * 0.25;
  return (
    <div style={{ position: "absolute", inset: 0, background: PAPER, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -200, backgroundImage: `linear-gradient(rgba(26,29,33,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(26,29,33,0.045) 2px, transparent 2px)`, backgroundSize: "60px 60px", transform: `translate(${drift % 60}px, ${drift % 60}px)` }} />
      <div style={{ position: "absolute", inset: -200, backgroundImage: `linear-gradient(rgba(26,29,33,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(26,29,33,0.06) 2px, transparent 2px)`, backgroundSize: "300px 300px", transform: `translate(${drift % 300}px, ${drift % 300}px)` }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(255,253,248,0.7) 0%, transparent 60%), radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(120,100,70,0.16) 100%)" }} />
    </div>
  );
};

export { EO };
