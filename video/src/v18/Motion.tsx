import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { AdcGlass } from "../v11/Scenes";
import { at, FULL, M, VO } from "./timeline";
import { AMBER, card, Caret, Check, cl, Cursor, DeepBg, EO, GREEN, Grow, Icon, INK, k, LightBg, Low, MUTED, Pill, sp, T, typed, VIOLET, VIOLET2 } from "./kit";

/* Same light app-UI family as v17, with new scenes: price slider, studio feed, notification, layer switches,
   error pop-ups, price-vs-content comparison, 400+ counter. */
const rel = (sec: number, base: { from: number }) => at(sec) - base.from;
const F = (p: string) => staticFile(`v18/${p}`);

const Clip: React.FC<{ src: string; dur: number; zoom?: [number, number]; rate?: number }> = ({ src, dur, zoom = [1.04, 1.12], rate = 1 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], zoom, cl);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      <OffthreadVideo src={F(src)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
const Warn: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Icon size={size} c={AMBER} w={2.4}><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.5" /></Icon>
);
const Switch: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ width: 92, height: 52, borderRadius: 26, background: on > 0.5 ? GREEN : "#DCD9E8", position: "relative", transition: "none" }}>
    <div style={{ position: "absolute", top: 4, left: 4 + 40 * on, width: 44, height: 44, borderRadius: 22, background: "white", boxShadow: "0 3px 8px rgba(0,0,0,0.2)" }} />
  </div>
);

/* ───────── 0. Hook (below the chin): price slider slides to "cheap" ───────── */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 14);
  const knob = interpolate(f, [14, 52], [0.85, 0.08], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const q = sp(f, 50, 11, 200);
  const out = 1 - k(f, 70, 76);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...card, width: 860, padding: "28px 38px 30px", transform: `translateY(${(1 - s) * 90}px) scale(${0.92 + 0.08 * s})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 58, height: 58, borderRadius: 18, background: "#F1EDFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon size={34}><path d="M3 12l9-9 9 9-9 9z" /><circle cx="12" cy="12" r="2.5" /></Icon>
          </div>
          <T s={36} w={700}>{N("Interyer dizayn narxi")}</T>
        </div>
        <div style={{ position: "relative", marginTop: 34, height: 14, borderRadius: 7, background: `linear-gradient(90deg, #E6E2F5, ${VIOLET2}, ${VIOLET})` }}>
          <div style={{ position: "absolute", top: -17, left: `calc(${knob * 100}% - 24px)`, width: 48, height: 48, borderRadius: 24, background: "white", border: `4px solid ${VIOLET}`, boxShadow: "0 6px 16px rgba(108,77,246,0.35)" }} />
        </div>
        <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between" }}>
          <T s={28} w={700} c={knob < 0.3 ? VIOLET : MUTED}>{N("Arzon")}</T>
          <T s={28} w={600} c={MUTED}>{N("Qimmat")}</T>
        </div>
        <Grow p={q} h={76}>
          <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, opacity: q }}>
            <Pill style={{ background: "#F3F0FF", boxShadow: "none" }}><T s={34} w={700} c={VIOLET}>{N("Arzonroqqa qildirish?")}</T></Pill>
          </div>
        </Grow>
      </div>
    </Low>
  );
};

/* ───────── 1. Studio feed (full): lots of "cheap" offers scroll by ───────── */
export const Studio: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.studio;
  const head = sp(f, 0, 14);
  const big = sp(f, rel(7.45, R), 13);
  const scroll = interpolate(f, [0, R.to - R.from], [0, -520], { easing: Easing.inOut(Easing.sin) });
  const tags = [
    ["Arzon narx", "−30%"],
    ["Tez tayyor", "−40%"],
    ["Chegirma", "−50%"],
    ["Arzon narx", "−35%"],
    ["Aksiya", "−45%"],
    ["Tez tayyor", "−25%"],
  ];
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 380, left: 70, right: 70, height: 1100, overflow: "hidden", maskImage: "linear-gradient(180deg, transparent, black 12%, black 85%, transparent)", WebkitMaskImage: "linear-gradient(180deg, transparent, black 12%, black 85%, transparent)" }}>
        <div style={{ transform: `translateY(${120 + scroll}px)` }}>
          {tags.map(([t, d], i) => {
            const p = sp(f, 2 + i * 4, 15);
            return (
              <div key={i} style={{ ...card, marginBottom: 26, padding: "24px 28px", display: "flex", alignItems: "center", gap: 22, opacity: p, transform: `translateX(${(1 - p) * (i % 2 ? 80 : -80)}px)` }}>
                <div style={{ width: 96, height: 96, borderRadius: 22, background: `linear-gradient(135deg, ${["#EDE7FF", "#FCE7F3", "#E0F2FE"][i % 3]}, white)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={48} c={VIOLET2}><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 15l5-5 4 4 3-3 6 6" /></Icon>
                </div>
                <div style={{ flex: 1 }}>
                  <T s={36} w={800}>{N("Dizayn studiyasi")}</T>
                  <div style={{ marginTop: 10, height: 14, width: 260 - (i % 3) * 40, borderRadius: 7, background: "#ECEAF4" }} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                  <Pill style={{ background: "#FFF4E0", boxShadow: "none", padding: "6px 16px" }}><T s={26} w={800} c={AMBER}>{d}</T></Pill>
                  <T s={24} w={600} c={MUTED}>{N(t)}</T>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", top: 210, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: head, transform: `translateY(${(1 - head) * -30}px)` }}>
        <Pill><Icon size={28}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></Icon><T s={30} w={600} c={MUTED}>{N("Interyer dizayn studiyalari")}</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 1500, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: big, transform: `scale(${0.85 + 0.15 * big})` }}>
        <div style={{ padding: "22px 44px", borderRadius: 34, background: `linear-gradient(135deg, ${VIOLET}, #9B7BFF)`, boxShadow: "0 24px 60px rgba(108,77,246,0.45)" }}>
          <T s={60} w={800} c="white">{N("Arzon takliflar ko‘p")}</T>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 2. "Bir narsani unutmang" (full, deep): notification ───────── */
export const Unut: React.FC = () => {
  const f = useCurrentFrame();
  const s = sp(f, 4, 12);
  const swing = Math.sin(f / 2.2) * 18 * Math.max(0, 1 - f / 30);
  return (
    <AbsoluteFill>
      <DeepBg f={f} />
      <div style={{ position: "absolute", top: 700, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
        <div style={{ ...card, background: "rgba(255,255,255,0.14)", border: "1.5px solid rgba(255,255,255,0.25)", width: "100%", padding: "30px 34px", display: "flex", alignItems: "center", gap: 26, transform: `translateY(${(1 - s) * -160}px)`, opacity: s }}>
          <div style={{ width: 96, height: 96, borderRadius: 28, background: `linear-gradient(135deg, ${AMBER}, #FCD34D)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${swing}deg)`, transformOrigin: "50% 10%" }}>
            <Icon size={56} c={INK} w={2.2}><path d="M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 003.4 0" /></Icon>
          </div>
          <div>
            <T s={28} w={600} c="rgba(255,255,255,0.7)">{N("Eslatma")}</T>
            <div><T s={56} w={800} c="white">{N("Bir narsani unutmang")}</T></div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 3. A pretty render is not the whole service (below the chin) ───────── */
export const Rasm: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.rasm;
  const s = sp(f, 0, 14);
  const stamp = sp(f, rel(17.84, R), 10, 220);
  const out = 1 - k(f, dur - 6, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...card, width: 860, padding: 16, transform: `translateY(${(1 - s) * 90}px) scale(${0.92 + 0.08 * s})` }}>
        <div style={{ position: "relative", height: 380, borderRadius: 22, overflow: "hidden" }}>
          <Img src={F("r_kitchen.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.12 - 0.08 * k(f, 0, dur)})` }} />
          <div style={{ position: "absolute", left: 18, top: 18 }}><Pill style={{ padding: "8px 18px" }}><T s={26} w={700}>{N("Chiroyli rasm")}</T></Pill></div>
          <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", background: `rgba(23,22,43,${0.45 * stamp})` }}>
            <div style={{ padding: "18px 34px", borderRadius: 24, border: "4px solid white", transform: `rotate(-6deg) scale(${2 - stamp})`, opacity: stamp }}>
              <T s={64} w={800} c="white">{N("Bu hali hammasi emas")}</T>
            </div>
          </AbsoluteFill>
        </div>
      </div>
    </Low>
  );
};

/* ───────── 4. Voice-over block (full) ───────── */
const XF = 8;
const FadeIn: React.FC<{ first?: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, XF], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
const Part: React.FC<{ r: { from: number; to: number }; first?: boolean; children: React.ReactNode }> = ({ r, first, children }) => (
  <Sequence from={r.from - FULL.vo.from} durationInFrames={r.to - r.from + XF} layout="none">
    <FadeIn first={first}>{children}</FadeIn>
  </Sequence>
);
const B: React.FC<{ src: string; r: { from: number; to: number }; rate?: number; first?: boolean }> = ({ src, r, rate, first }) => (
  <Part r={r} first={first}><Clip src={src} dur={r.to - r.from + XF} rate={rate} /><Shade /></Part>
);
const Shade: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,16,50,0.05) 35%, rgba(20,16,50,0.55) 100%)" }} />;

/** Layers that have to be planned: four switches turn on as they are named. */
const Layers: React.FC = () => {
  const f = useCurrentFrame();
  const o = (sec: number) => at(sec) - FULL.vo.from;
  const items: [number, string, React.ReactNode][] = [
    [19.36, "Kommunikatsiya tarmoqlari", <><path d="M4 6h10a4 4 0 014 4v8" /><path d="M4 12h6a2 2 0 012 2v4" /><circle cx="18" cy="20" r="1.5" /><circle cx="12" cy="20" r="1.5" /></>],
    [21.28, "Mebel joylashuvi", <><path d="M4 12V8a3 3 0 013-3h10a3 3 0 013 3v4" /><path d="M2 13a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2z" /></>],
    [22.6, "Yoritish", <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z" /></>],
    [24.14, "Materiallar", <><path d="M3 7l9-4 9 4-9 4z" /><path d="M3 7v10l9 4 9-4V7M12 11v10" /></>],
  ];
  const s = sp(f, 0, 14);
  const all = sp(f, o(26.3), 12, 200);
  const end = VO.hammasi.to - FULL.vo.from;
  const out = 1 - k(f, end - 6, end);
  return (
    <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(out, s) }}>
      <div style={{ ...card, width: 880, padding: "24px 32px 22px", transform: `translateY(${(1 - s) * 80}px)` }}>
        <T s={30} w={600} c={MUTED}>{N("Loyiha qatlamlari")}</T>
        {items.map(([t, label, ic], i) => {
          const p = sp(f, o(t), 14);
          const on = interpolate(f, [o(t) + 4, o(t) + 10], [0, 1], { ...cl, easing: EO });
          return (
            <Grow key={i} p={p} h={86}>
              <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4) }}>
                <div style={{ width: 56, height: 56, borderRadius: 18, background: "#EFEAFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={32}>{ic}</Icon>
                </div>
                <T s={38} w={700} style={{ flex: 1 }}>{N(label)}</T>
                <Switch on={on} />
              </div>
            </Grow>
          );
        })}
        <Grow p={all} h={104}>
          <div style={{ marginTop: 20, padding: "16px 22px", borderRadius: 20, background: "#ECFDF3", display: "flex", alignItems: "center", gap: 16 }}>
            <Check p={all} />
            <T s={36} w={800}>{N("Hammasi oldindan hisoblanadi")}</T>
          </div>
        </Grow>
      </div>
    </div>
  );
};

/** Mistakes pop up during the renovation (deep scene). */
const Xato: React.FC = () => {
  const f = useCurrentFrame();
  const R = VO.xato;
  const errs: [number, string][] = [
    [29.3, "Rozetka noto‘g‘ri joyda"],
    [30.4, "Mebel joyiga sig‘madi"],
    [31.3, "Quvur o‘tmaydi"],
  ];
  const h = sp(f, 0, 14);
  return (
    <AbsoluteFill>
      <DeepBg f={f} />
      <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: h }}>
        <Pill style={{ background: "rgba(255,255,255,0.12)", boxShadow: "none" }}><T s={28} w={600} c="rgba(255,255,255,0.8)">{N("Loyiha noto‘g‘ri bo‘lsa")}</T></Pill>
        <T s={92} w={800} c="white" style={{ marginTop: 24, letterSpacing: -3 }}>{N("Remont paytida")}</T>
      </div>
      <div style={{ position: "absolute", top: 760, left: 80, right: 80 }}>
        {errs.map(([t, label], i) => {
          const p = sp(f, rel(t, R), 12, 200);
          return (
            <div key={i} style={{ ...card, marginBottom: 22, padding: "24px 28px", display: "flex", alignItems: "center", gap: 20, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -60}px) scale(${0.9 + 0.1 * p})` }}>
              <div style={{ width: 64, height: 64, borderRadius: 20, background: "#FFF4E0", display: "flex", alignItems: "center", justifyContent: "center" }}><Warn size={38} /></div>
              <div>
                <T s={24} w={700} c={AMBER} style={{ letterSpacing: 2 }}>{N("XATO")}</T>
                <div><T s={42} w={800}>{N(label)}</T></div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** What the mistakes cost (over demolition footage). */
const Buzish: React.FC = () => {
  const f = useCurrentFrame();
  const R = VO.buzish;
  const s = sp(f, 0, 14);
  const rows: [number, string][] = [
    [33.3, "Ustalarga qaytadan to‘lov"],
    [36.6, "Buzib, boshqatdan qurish"],
  ];
  const lose = sp(f, rel(37.4, R), 12, 200);
  return (
    <div style={{ position: "absolute", top: 1040, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.4) }}>
      <div style={{ ...card, width: 880, padding: "26px 34px 28px", transform: `translateY(${(1 - s) * 80}px)` }}>
        <T s={30} w={600} c={MUTED}>{N("Natijada")}</T>
        {rows.map(([t, label], i) => {
          const p = sp(f, rel(t, R), 13);
          return (
            <Grow key={i} p={p} h={78}>
              <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 60}px)` }}>
                <div style={{ width: 56, height: 56, borderRadius: 18, background: "#FFF4E0", display: "flex", alignItems: "center", justifyContent: "center" }}><Warn size={32} /></div>
                <T s={40} w={700}>{N(label)}</T>
              </div>
            </Grow>
          );
        })}
        <Grow p={lose} h={110}>
          <div style={{ marginTop: 22, padding: "18px 22px", borderRadius: 22, background: "linear-gradient(90deg, #FFF4E0, #FFFBF2)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <T s={38} w={800}>{N("Vaqt va pul yo‘qotiladi")}</T>
            <Icon size={48} c={AMBER} w={2.4}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
          </div>
        </Grow>
      </div>
    </div>
  );
};

/** Price alone vs. what the service includes (light). */
const Tanlash: React.FC = () => {
  const f = useCurrentFrame();
  const R = VO.tanlash;
  const h = sp(f, 0, 14);
  const left = sp(f, rel(39.6, R), 14);
  const cross = k(f, rel(41.7, R), rel(41.7, R) + 12);
  const right = sp(f, rel(42.4, R), 14);
  const items: [number, string][] = [
    [42.9, "Chizmalar"],
    [43.3, "Kommunikatsiya"],
    [43.7, "3D vizualizatsiya"],
    [44.1, "Materiallar"],
  ];
  const q = sp(f, rel(44.5, R), 11, 200);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: h, transform: `translateY(${(1 - h) * -30}px)` }}>
        <Pill><T s={28} w={600} c={MUTED}>{N("Dizayn xizmatini tanlayotganda")}</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 440, left: 60, right: 60, display: "flex", gap: 24, alignItems: "flex-start" }}>
        <div style={{ ...card, flex: 1, padding: "28px 26px", opacity: Math.min(1, left * 1.4) * (1 - 0.45 * cross), transform: `translateY(${(1 - left) * 60}px) scale(${1 - 0.05 * cross})` }}>
          <T s={26} w={700} c={MUTED} style={{ letterSpacing: 2 }}>{N("FAQAT")}</T>
          <div><T s={70} w={800}>{N("Narx")}</T></div>
          <div style={{ marginTop: 20, height: 16, width: "70%", borderRadius: 8, background: "#ECEAF4" }} />
          <div style={{ marginTop: 12, height: 16, width: "50%", borderRadius: 8, background: "#ECEAF4" }} />
          <div style={{ position: "absolute", left: "10%", top: "58%", width: `${80 * cross}%`, height: 8, borderRadius: 4, background: AMBER, transform: "rotate(-24deg)", transformOrigin: "0 50%" }} />
        </div>
        <div style={{ ...card, flex: 1.25, padding: "28px 26px", border: `2.5px solid ${VIOLET}`, opacity: Math.min(1, right * 1.4), transform: `translateY(${(1 - right) * 60}px)` }}>
          <T s={26} w={700} c={VIOLET} style={{ letterSpacing: 2 }}>{N("XIZMAT TARKIBI")}</T>
          {items.map(([t, l], i) => {
            const p = sp(f, rel(t, R), 13);
            return (
              <Grow key={i} p={p} h={66}>
                <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 14, opacity: p }}>
                  <Check p={sp(f, rel(t, R) + 3, 12, 200)} size={40} c={VIOLET} />
                  <T s={34} w={700}>{N(l)}</T>
                </div>
              </Grow>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: q, transform: `scale(${0.85 + 0.15 * q})` }}>
        <div style={{ padding: "22px 44px", borderRadius: 34, background: `linear-gradient(135deg, ${VIOLET}, #9B7BFF)`, display: "flex", alignItems: "center", gap: 16, boxShadow: "0 24px 60px rgba(108,77,246,0.45)" }}>
          <Icon size={48} c="white" w={2.4}><path d="M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z" /></Icon>
          <T s={56} w={800} c="white">{N("Sifatiga e’tibor bering")}</T>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Team footage + gold A.D.C glass + "7 yillik tajriba". */
const Jamoa: React.FC = () => {
  const f = useCurrentFrame();
  const R = VO.jamoa;
  const c = sp(f, rel(46.8, R), 13);
  return (
    <>
      <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: "scale(0.7)" }}><AdcGlass f={f - 2} /></div>
      </div>
      <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, c * 1.4) }}>
        <div style={{ ...card, padding: "22px 40px", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${(1 - c) * 60}px)` }}>
          <T s={80} w={800} c={VIOLET} style={{ letterSpacing: -3, lineHeight: 1 }}>7</T>
          <T s={40} w={700}>{N("yillik tajriba")}</T>
        </div>
      </div>
    </>
  );
};

export const VoiceOver: React.FC = () => {
  const len = FULL.vo.to - FULL.vo.from;
  const o = (r: { from: number; to: number }) => ({ from: r.from - FULL.vo.from, to: r.to - FULL.vo.from });
  return (
    <AbsoluteFill style={{ backgroundColor: "#120E33" }}>
      <B src="b_cad.mp4" r={VO.komm} first />
      <B src="b_dining.mp4" r={VO.mebel} />
      <B src="b_light.mp4" r={VO.yorit} />
      <B src="b_stone.mp4" r={VO.mater} />
      <B src="b_plan.mp4" r={VO.hammasi} />
      <Part r={VO.xato}><Xato /></Part>
      <B src="b_remont.mp4" r={VO.buzish} rate={0.69} />
      <Part r={VO.tanlash}><Tanlash /></Part>
      <B src="t0173.mp4" r={{ from: VO.jamoa.from, to: VO.jamoa.from + 46 }} />
      <B src="t0168.mp4" r={{ from: VO.jamoa.from + 46, to: VO.jamoa.to - XF }} />
      <Sequence from={0} durationInFrames={o(VO.hammasi).to} layout="none"><Layers /></Sequence>
      <Sequence from={o(VO.buzish).from} durationInFrames={o(VO.buzish).to - o(VO.buzish).from} layout="none"><Buzish /></Sequence>
      <Sequence from={o(VO.jamoa).from} durationInFrames={len - o(VO.jamoa).from} layout="none"><Jamoa /></Sequence>
    </AbsoluteFill>
  );
};

/* ───────── 5. 400+ projects (below the chin) ───────── */
export const Tajriba: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 14);
  const n = Math.round(interpolate(f, [6, 46], [0, 400], { ...cl, easing: Easing.out(Easing.cubic) }));
  const out = 1 - k(f, dur - 6, dur);
  const bar = k(f, 6, 46);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...card, width: 860, padding: "26px 34px 30px", transform: `translateY(${(1 - s) * 90}px) scale(${0.92 + 0.08 * s})` }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <T s={30} w={600} c={MUTED}>{N("Shu kungacha")}</T>
            <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
              <T s={130} w={800} c={VIOLET} style={{ letterSpacing: -6, lineHeight: 1 }}>{n}+</T>
              <T s={40} w={700}>{N("loyiha")}</T>
            </div>
          </div>
          <Pill style={{ background: "#F3F0FF", boxShadow: "none" }}><T s={28} w={800} c={VIOLET}>A.D.C Studio</T></Pill>
        </div>
        <div style={{ marginTop: 20, height: 12, borderRadius: 6, background: "#ECEAF4", overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", background: `linear-gradient(90deg, ${VIOLET}, ${VIOLET2})` }} />
        </div>
      </div>
    </Low>
  );
};

/* ───────── 6. Quality design for your home (full, light) ───────── */
export const Sifat: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.cta;
  const title = "Xonadoningiz uchun sifatli dizayn";
  const t0 = rel(51.5, R);
  const t1 = rel(53.2, R);
  const s = sp(f, 0, 14);
  const items: [number, string][] = [
    [53.4, "Aniq loyiha"],
    [53.9, "Oldindan hisob-kitob"],
    [54.3, "Tajribali jamoa"],
  ];
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k(f, 4, 14) }}>
        <Pill><div style={{ width: 14, height: 14, borderRadius: 7, background: VIOLET }} /><T s={28} w={700} c={VIOLET}>A.D.C Studio</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 660, left: 70, right: 70 }}>
        <div style={{ ...card, padding: "36px 40px 34px", transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + 0.06 * s})`, opacity: s }}>
          <div style={{ minHeight: 160 }}>
            <T s={64} w={800} style={{ letterSpacing: -2 }}>{N(typed(title, f, t0, t1))}</T>
            {f < t1 + 10 && <Caret f={f} h={64} />}
          </div>
          {items.map(([t, l], i) => {
            const p = sp(f, rel(t, R), 13);
            return (
              <Grow key={i} p={p} h={78}>
                <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 50}px)` }}>
                  <Check p={sp(f, rel(t, R) + 4, 12, 200)} size={52} />
                  <T s={44} w={700}>{N(l)}</T>
                </div>
              </Grow>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 7. Button (below the chin): "Bepul konsultatsiya" with a click ───────── */
export const Btn: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.btn;
  const s = sp(f, 0, 14);
  const arrow = sp(f, rel(55.26, R), 10, 200);
  const click = rel(56.15, R);
  const cur = interpolate(f, [rel(55.5, R), click], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const press = f >= click && f < click + 5;
  const ring = interpolate(f, [click, click + 18], [0, 1], cl);
  const done = sp(f, click + 6, 12, 200);
  const bob = Math.sin(f / 5) * 8;
  const out = 1 - k(f, dur - 4, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, arrow * 1.4), transform: `translateY(${bob * arrow}px)` }}>
        <Pill><T s={32} w={700} c={INK}>{N("Pastdagi tugmani bosing")}</T><Icon size={36} c={VIOLET} w={2.6}><path d="M12 5v14M5 12l7 7 7-7" /></Icon></Pill>
      </div>
      <div style={{ position: "relative", transform: `translateY(${(1 - s) * 90}px) scale(${(0.9 + 0.1 * s) * (press ? 0.95 : 1)})` }}>
        <div style={{ position: "absolute", inset: -12 - 28 * ring, borderRadius: 70, border: `3px solid rgba(108,77,246,${0.8 * (1 - ring)})` }} />
        <div style={{ ...card, borderRadius: 60, padding: "28px 48px", display: "flex", alignItems: "center", gap: 20, background: `linear-gradient(135deg, ${VIOLET}, #8B6BFF)`, border: "1.5px solid rgba(255,255,255,0.5)" }}>
          {done > 0.05 ? (
            <Check p={done} size={56} c="rgba(255,255,255,0.25)" />
          ) : (
            <Icon size={56} c="white" w={2}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /><path d="M8 9h8M8 13h5" /></Icon>
          )}
          <T s={50} w={800} c="white">{N("Bepul konsultatsiya")}</T>
        </div>
        <Cursor x={interpolate(cur, [0, 1], [760, 520])} y={interpolate(cur, [0, 1], [230, 70])} press={press} o={k(f, rel(55.5, R), rel(55.65, R))} />
      </div>
    </Low>
  );
};


