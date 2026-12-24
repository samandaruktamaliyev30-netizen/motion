import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";

/**
 * v65 — kadrlar/58 "Sof modda, oddiy modda, aralashma va murakkab modda". DOSKA format, no watermark.
 * Cards below the chin (chin ≤ 823). Source jump-cut at 129.57 s hidden with a punch-in.
 */
const F = (p: string) => staticFile(`v65/${p}`);
export const DOSKA65_DURATION = 4014;
const CT = 1000;
const CAP_TOP = 930;

const B: React.FC<{ s: string; c?: string }> = ({ s, c = D.blue }) => <span style={{ color: c }}>{s}</span>;
/** formula with subscripts written as "H_2O" style: digits after letters become subscripts */
const Fm: React.FC<{ f: string }> = ({ f }) => (
  <span>
    {f.split(/(\d+)/).map((p, i) => (/^\d+$/.test(p) && i > 0 ? <sub key={i} style={{ fontSize: "0.55em" }}>{p}</sub> : <span key={i}>{p}</span>))}
  </span>
);
const Ex: React.FC<{ t: number; at: number; f: string; note?: string; col?: string }> = ({ t, at, f, note, col = D.blue }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "10px 20px", borderRadius: 16, background: "white", border: `3px solid ${col}`, boxShadow: "0 6px 16px rgba(13,21,48,0.12)", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 60, color: D.ink, lineHeight: 1 }}><Fm f={f} /></div>
      {note && <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 20, color: D.mute }}>{N(note)}</div>}
    </div>
  );
};
const Def: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const k = interpolate(t, [at, at + 14], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 38, color: D.ink, lineHeight: 1.2, clipPath: `inset(-10% ${(1 - k) * 100}% -10% 0)` }}>{children}</div>;
};
const Mix: React.FC<{ t: number; at: number; a: string; b: string; res: string; extra?: string; resAt: number }> = ({ t, at, a, b, res, extra, resAt }) => {
  const p = pop(t, at);
  const q = pop(t, resAt);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, p * 2), transform: `translateX(${(1 - Math.min(p, 1)) * 40}px)` }}>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 58, color: D.ink }}><Fm f={a} /> + <Fm f={b} /></div>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 50, color: D.mute }}>→</div>
      <div style={{ transform: `scale(${q})`, opacity: Math.min(1, q * 2), display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ background: D.navy, color: "white", borderRadius: 14, padding: "6px 18px", fontFamily: INTER, fontWeight: 900, fontSize: 32 }}>{N(res)}</div>
        {extra && <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 24, color: D.mute }}>{N(extra)}</div>}
      </div>
    </div>
  );
};

// ── 1. sof modda ──────────────────────────────────────────────────────────────
const Sof = () => {
  const A = sec(5.92);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(27.1)} top={CT} h={620} tab="1 · Sof modda">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, right: 60, top: 50 }}>
            <Def t={t} at={r(7.3)}>{N("Faqat ")}<B s={N("bitta komponentdan")} />{N(" iborat modda")}</Def>
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 170, display: "flex", flexWrap: "wrap", gap: 16 }}>
            <Ex t={t} at={r(10.6)} f="O2" />
            <Ex t={t} at={r(11.3)} f="N2" />
            <Ex t={t} at={r(12.7)} f="H2O" note="distillangan suv" />
            <Ex t={t} at={r(21.5)} f="NaCl" />
            <Ex t={t} at={r(22.4)} f="CH3COOH" note="100% sirka kislota" />
          </div>
          <div style={{ position: "absolute", left: 90, right: 60, top: 430, display: "flex", flexDirection: "column", gap: 10 }}>
            <Note t={t} at={r(13.8)} size={28} color={D.mute}>{N("Suv — murakkab modda, lekin sof bo'lishi mumkin")}</Note>
            <Chip t={t} at={r(25.2)} dark size={28}>{N("Tarkibida boshqa modda aralashmagan")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 2. oddiy modda ───────────────────────────────────────────────────────────
const Oddiy = () => {
  const A = sec(27.22);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(42.9)} top={CT} h={560} tab="2 · Oddiy modda">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, right: 60, top: 50 }}>
            <Def t={t} at={r(29.5)}>{N("Faqat ")}<B s={N("bitta kimyoviy element")} />{N(" atomlaridan iborat")}</Def>
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 190, display: "flex", gap: 18 }}>
            <Ex t={t} at={r(32.9)} f="O2" note="kislorod" col={D.ok} />
            <Ex t={t} at={r(33.4)} f="N2" note="azot" col={D.ok} />
            <Ex t={t} at={r(33.8)} f="Fe" note="temir" col={D.ok} />
            <Ex t={t} at={r(35.0)} f="Au" note="oltin" col={D.ok} />
          </div>
          <div style={{ position: "absolute", left: 90, top: 400 }}>
            <Chip t={t} at={r(41.4)} dark size={30}>{N("Oddiy modda ham sof bo'lishi mumkin")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 3. aralashma ─────────────────────────────────────────────────────────────
const Aralashma = () => {
  const A = sec(42.9);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(75.9)} top={CT} h={660} tab="3 · Aralashma">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, right: 60, top: 50 }}>
            <Def t={t} at={r(45.2)}>{N("Bir nechta moddaning ")}<B s={N("aralashmasi")} /></Def>
          </div>
          <div style={{ position: "absolute", left: 80, right: 40, top: 150, display: "flex", flexDirection: "column", gap: 22 }}>
            <Mix t={t} at={r(47.2)} a="O2" b="N2" res="havo" extra="≈ 1 : 4" resAt={r(51.2)} />
            <Mix t={t} at={r(55.3)} a="Au" b="Cu" res="tilla" resAt={r(57.1)} />
            <Mix t={t} at={r(65.1)} a="CH3COOH" b="H2O" res="sirka (uksus)" resAt={r(66.0)} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 40, top: 520, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <Chip t={t} at={r(72.9)} size={28}>✓ {N("fizik usulda ajraladi")}</Chip>
            <Chip t={t} at={r(74.2)} size={28}>{N("kimyoviy usul shart emas")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 4. murakkab modda ────────────────────────────────────────────────────────
const Murakkab = () => {
  const A = sec(76.0);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(93.4)} top={CT} h={600} tab="4 · Murakkab modda">
      {(t) => {
        const no = pop(t, r(85.3));
        return (
          <>
            <div style={{ position: "absolute", left: 90, right: 60, top: 50 }}>
              <Def t={t} at={r(79.9)}><B s={N("Turli elementlar")} />{N(" atomlaridan iborat")}</Def>
            </div>
            <div style={{ position: "absolute", left: 90, top: 160, display: "flex", alignItems: "center", gap: 24 }}>
              <Ex t={t} at={r(78.9)} f="NaCl" col={D.no} />
              <Ink t={t} at={r(80.5)} size={50} dur={14}>= Na + Cl</Ink>
            </div>
            <div style={{ position: "absolute", left: 90, right: 50, top: 320, display: "flex", flexDirection: "column", gap: 14 }}>
              <Chip t={t} at={r(83.4)} dark size={30}>✓ {N("faqat kimyoviy usulda ajraladi")}</Chip>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, transform: `scale(${no})`, transformOrigin: "left center", opacity: Math.min(1, no * 2) }}>
                <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 30, color: D.no }}>✕ {N("fizik usulda — ajralmaydi")}</div>
              </div>
              <Note t={t} at={r(89.2)} size={28} color={D.mute}>{N("Ajratish uchun kimyoviy reaksiya kerak")}</Note>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 5. trap: 100% acetic acid ────────────────────────────────────────────────
const Tuzoq = () => {
  const A = sec(93.46);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(103.9)} top={CT} h={540} tab="Diqqat">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, top: 50, display: "flex", alignItems: "center", gap: 20 }}>
            <Ex t={t} at={r(94.5)} f="CH3COOH" note="100% sirka kislota" col={D.no} />
            <div>
              <Note t={t} at={r(95.6)} size={34}>→ {N("murakkab modda")}</Note>
              <Note t={t} at={r(97.3)} size={30} color={D.no}>✕ {N("aralashma emas")}</Note>
            </div>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 280, display: "flex", gap: 16 }}>
            {[
              [r(99.1), "Aralashma", "fizik usulda ajraladi", D.ok],
              [r(102.0), "Murakkab modda", "fizik usulda ajralmaydi", D.no],
            ].map(([at, h, d, c], i) => {
              const p = pop(t, at as number);
              return (
                <div key={i} style={{ flex: 1, borderRadius: 18, border: `3px solid ${c}`, background: "white", padding: "16px 20px", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
                  <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 32, color: D.ink }}>{N(h as string)}</div>
                  <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 26, color: c as string, marginTop: 6 }}>{N(d as string)}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 6. summary ───────────────────────────────────────────────────────────────
const Xulosa = () => {
  const A = sec(104.04);
  const r = (x: number) => sec(x) - A;
  const rows: [number, string, string, string][] = [
    [r(108.2), "Sof modda", "komponentlarga ajralmaydi; oddiy yoki murakkab bo'lishi mumkin", D.blue],
    [r(116.0), "Oddiy modda", "faqat bitta element atomlaridan", D.ok],
    [r(118.9), "Aralashma", "fizik usulda ajraladi, yangi modda hosil bo'lmaydi", "#7c3aed"],
    [r(125.6), "Murakkab modda", "kimyoviy reaksiyada hosil bo'ladi, fizik usulda ajralmaydi", D.no],
  ];
  return (
    <Paper a={A} b={sec(129.4)} top={CT} h={720} tab="Farqini eslab qoling">
      {(t) => {
        let cur = -1;
        rows.forEach(([at], i) => {
          if (t >= at) cur = i;
        });
        return (
          <>
            <div style={{ position: "absolute", left: 80, right: 50, top: 46 }}>
              <Note t={t} at={r(104.3)} size={30} color={D.mute}>{N("Ko'pchilik o'quvchilar bularni farqlamaydi:")}</Note>
            </div>
            <div style={{ position: "absolute", left: 50, right: 50, top: 110, display: "flex", flexDirection: "column", gap: 12 }}>
              {rows.map(([at, h, d, c], i) => {
                const p = pop(t, at);
                const act = i === cur;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", borderRadius: 16, background: act ? "#eef4ff" : "white", border: `2px solid ${act ? c : "rgba(13,21,48,0.12)"}`, transform: `translateX(${(1 - Math.min(p, 1)) * 60}px)`, opacity: p > 0 ? Math.min(1, p * 2) : 0.15 }}>
                    <div style={{ flex: "none", width: 250, borderRadius: 10, padding: "8px 0", textAlign: "center", background: c, color: "white", fontFamily: INTER, fontWeight: 900, fontSize: 24 }}>{N(h)}</div>
                    <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 26, color: D.ink, lineHeight: 1.2 }}>{N(d)}</div>
                  </div>
                );
              })}
            </div>
          </>
        );
      }}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [129.4, 132.0, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [132.02, 133.8, "va izohda keyingi mavzuni yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [5.92, 27.22, 42.9, 76.0, 93.46, 104.04].map(sec);

const PUNCH: [number, number][] = [[0, 1.0], [129.57, 1.1]];
const Plate = () => {
  const f = useCurrentFrame();
  let z = interpolate(f, [0, DOSKA65_DURATION], [1.0, 1.035], clamp);
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1;
    if (i && f >= sec(t0)) z *= interpolate(f, [sec(t0), sec(t0) + 3], [prev, v], clamp);
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 560px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska65: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Sof modda va aralashma" steps={STEPS} end={DOSKA65_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Sof modda yoki aralashma?" sub="— ko'pchilik buni farqlamaydi" end={sec(5.8)} top={CT} />
    <Sof />
    <Oddiy />
    <Aralashma />
    <Murakkab />
    <Tuzoq />
    <Xulosa />
    <DoskaSub dur={DOSKA65_DURATION} top={1350} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
