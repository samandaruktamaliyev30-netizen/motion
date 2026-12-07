import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CAVEAT } from "../med/ui";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { BOARD, CTA, DURATION, SCORE, TICK0 } from "./data";

// v22: green chalkboard (same look as v20) laid out like the teacher's board photo:
// "Repetitor" | "Maktab o‘qituvchilari", six boxed rows, each cell written in crisp chalk-white as he
// says it. No ticks while he talks — at the end every cell gets its ✓ / ✗ (as on his board) and the
// total score is shown. Silent — no chalk sounds.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.3, 0.7, 0.2, 1);
const WHITE = "#ffffff";
const YEL = "#ffe68f";
const GRN = "#5dff8a";
const PINK = "#ff7a7a";
export const BX = 26, BY = 974, BW = 1028, BH = 930;
const IW = BW - 28; // inner width
const COL = [{ x: 12, w: 478 }, { x: 510, w: 478 }];
const ROW0 = 124, RH = 126, GAP = 4;
const FS = 46, LH = 50;
const CPF = 1.6;

type Cell = { key: keyof typeof BOARD; col: 0 | 1; row: number; lines: string[]; mark?: "ok" | "no" };
const CELLS: Cell[] = [
  { key: "L1", col: 0, row: 0, lines: ["I) O‘quvchini tanlash", "huquqi bor."], mark: "ok" },
  { key: "R1", col: 1, row: 0, lines: ["Tanlash huquqi yo‘q."], mark: "no" },
  { key: "L2", col: 0, row: 1, lines: ["II) Bolani charchagan", "holatida qabul qiladi."], mark: "no" },
  { key: "R2", col: 1, row: 1, lines: ["Bolani svejiy (sof) miya", "holatida oladi."], mark: "ok" },
  { key: "L3", col: 0, row: 2, lines: ["III) Metodik chegara", "yo‘q."], mark: "ok" },
  { key: "R3", col: 1, row: 2, lines: ["Erkinlik chegaralangan."], mark: "no" },
  { key: "L4", col: 0, row: 3, lines: ["IV) OTMga kirishga", "javobgar."], mark: "ok" },
  { key: "R4", col: 1, row: 3, lines: ["Ko‘p narsaga javobgar,", "OTM ular ichida yo‘q."], mark: "ok" },
  { key: "L5", col: 0, row: 4, lines: ["V) Dars o‘tganligi isboti", "shart emas."], mark: "ok" },
  { key: "R5", col: 1, row: 4, lines: ["Qilgan har bir ishi", "isboti kerak."], mark: "no" },
  { key: "L6", col: 0, row: 5, lines: ["VI) Qisqa muddatli."] },
  { key: "R6", col: 1, row: 5, lines: ["Vaqti bemalol."] },
];
const lineDur = (s: string) => Math.ceil(s.length / CPF);
const ORDER = ["L1", "R1", "L2", "R2", "L3", "R3", "L4", "R4", "L5", "R5"];
const REP_OK = CELLS.filter((c) => c.col === 0 && c.mark === "ok").length;
const SCH_OK = CELLS.filter((c) => c.col === 1 && c.mark === "ok").length;

const Chalk: React.FC<{ color: string }> = ({ color }) => (
  <svg width={150} height={110} viewBox="0 0 150 110" style={{ position: "absolute", left: -8, top: 0, overflow: "visible" }}>
    <g transform="rotate(-38 10 100)">
      <rect x={-4} y={91} width={92} height={17} rx={5} fill={color} />
      <rect x={-4} y={91} width={92} height={6} rx={3} fill="white" opacity={0.35} />
      <rect x={-4} y={103} width={92} height={5} rx={2} fill="black" opacity={0.12} />
      <ellipse cx={-4} cy={99.5} rx={4} ry={8.5} fill={color} />
    </g>
  </svg>
);

const Line: React.FC<{ text: string; start: number; color: string; x: number; y: number; size?: number }> = ({ text, start, color, x, y, size = FS }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + lineDur(text)], [0, 1], clamp);
  if (f < start) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, whiteSpace: "nowrap" }}>
      <div style={{ display: "inline-block", clipPath: `inset(-20px ${(1 - p) * 100}% -20px -10px)` }}>
        <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: size, lineHeight: `${LH}px`, color, letterSpacing: 0.3 }}>{N(text)}</span>
      </div>
      {p > 0 && p < 1 && (
        <div style={{ position: "absolute", top: -64 + Math.sin(f * 1.7) * 3, left: `calc(${p * 100}% - 4px)` }}>
          <Chalk color={color} />
        </div>
      )}
    </div>
  );
};

// hand-drawn chalk rectangle, drawn as a stroke
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; dur?: number }> = ({ x, y, w, h, start, color, dur = 12 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = interpolate(f, [start, start + dur], [0, 1], { ...clamp, easing: EASE });
  const per = 2 * (w + h) + 40;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={w} height={h}>
      <path d={`M3 4 L${w - 2} 2 L${w} ${h - 3} L2 ${h} Z`} fill="none" stroke={color} strokeWidth={3.6} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={(1 - d) * per} />
    </svg>
  );
};

const Tick: React.FC<{ x: number; y: number; at: number; kind: "ok" | "no" }> = ({ x, y, at, kind }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const d = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: EASE });
  const pop = interpolate(f, [at, at + 5, at + 10], [0.6, 1.25, 1], clamp);
  const c = kind === "ok" ? GRN : PINK;
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", transform: `scale(${pop})` }} width={44} height={44} viewBox="0 0 44 44">
      {kind === "ok" ? (
        <path d="M5 24 L17 36 L40 6" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={(1 - d) * 70} />
      ) : (
        <>
          <path d="M8 8 L36 36" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray={40} strokeDashoffset={Math.max(0, 1 - d * 2) * 40} />
          <path d="M36 8 L8 36" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray={40} strokeDashoffset={Math.max(0, 2 - d * 2) * 40} />
        </>
      )}
    </svg>
  );
};

const RowGlow: React.FC = () => {
  const f = useCurrentFrame();
  const starts = [BOARD.L1, BOARD.L2, BOARD.L3, BOARD.L4, BOARD.L5, BOARD.L6];
  let i = -1;
  starts.forEach((s, k) => {
    if (f >= s - 4) i = k;
  });
  if (i < 0) return null;
  const end = i + 1 < starts.length ? starts[i + 1] - 4 : CTA;
  const o = interpolate(f, [starts[i] - 4, starts[i] + 8, end - 8, end], [0, 1, 1, 0], clamp);
  return <div style={{ position: "absolute", left: 4, right: 4, top: ROW0 + i * RH - 4, height: RH - GAP + 8, borderRadius: 12, background: "rgba(255,255,255,0.06)", opacity: o }} />;
};

export const Board22: React.FC = () => {
  const f = useCurrentFrame();
  const appear = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: EASE });
  const dim = Math.max(interpolate(f, [SCORE, SCORE + 10], [0, 0.93], clamp), interpolate(f, [CTA, CTA + 10], [0, 1], clamp));
  return (
    <AbsoluteFill>
      {/* brick-ish warm wall behind the board (his room has a brick wall) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, bottom: 0, background: "radial-gradient(120% 80% at 50% 30%, #3b2f26 0%, #2a211b 60%, #1a1410 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, bottom: 0, opacity: 0.18, backgroundImage: "linear-gradient(0deg, rgba(0,0,0,0.6) 3px, transparent 3px), linear-gradient(90deg, rgba(0,0,0,0.6) 3px, transparent 3px)", backgroundSize: "120px 46px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 40, background: "linear-gradient(180deg, rgba(0,0,0,0.55), transparent)" }} />
      <div style={{ position: "absolute", left: BX, top: BY + (1 - appear) * 60, width: BW, height: BH, opacity: appear, borderRadius: 10, padding: 14, background: "linear-gradient(135deg,#a0703f,#6b4423 40%,#8f5f33 60%,#5a381c)", boxShadow: "0 24px 50px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,255,255,0.08)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 3, overflow: "hidden", background: "radial-gradient(120% 90% at 40% 30%, #2f6a52 0%, #24543f 55%, #1b4232 100%)", boxShadow: "inset 0 0 40px rgba(0,0,0,0.45)" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(45% 14% at 28% 22%, rgba(255,255,255,0.07), transparent), radial-gradient(38% 12% at 72% 64%, rgba(255,255,255,0.06), transparent), radial-gradient(30% 10% at 40% 88%, rgba(255,255,255,0.05), transparent)" }} />
          <svg style={{ position: "absolute", inset: 0 }} width="100%" height="100%">
            <defs>
              <filter id="dust22" x="0" y="0" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.05" numOctaves={3} seed={4} />
                <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 -0.2" />
              </filter>
              <filter id="chalk22" x="-5%" y="-20%" width="110%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves={2} seed={7} result="n" />
                <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.0 2.2" result="holes" />
                <feComposite in="SourceGraphic" in2="holes" operator="in" result="grain" />
                <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={2} seed={3} result="w" />
                <feDisplacementMap in="grain" in2="w" scale={0.9} />
              </filter>
            </defs>
          </svg>
          <RowGlow />
          <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.45))" }}>
            {/* headers */}
            <Box x={110} y={30} w={280} h={74} start={BOARD.headL} color={YEL} />
            <Line text="Repetitor" start={BOARD.headL + 8} color={YEL} x={168} y={42} size={48} />
            <Box x={540} y={30} w={420} h={74} start={BOARD.headR} color={YEL} />
            <Line text="Maktab o‘qituvchilari" start={BOARD.headR + 8} color={YEL} x={566} y={42} size={48} />
            {/* centre divider */}
            {f > BOARD.div && (
              <svg style={{ position: "absolute", left: IW / 2 - 6, top: 116 }} width={12} height={BH - 150}>
                <line x1={6} y1={0} x2={6} y2={interpolate(f, [BOARD.div, BOARD.div + 20], [0, BH - 160], { ...clamp, easing: EASE })} stroke={WHITE} strokeOpacity={0.6} strokeWidth={3} strokeDasharray="12 10" strokeLinecap="round" />
              </svg>
            )}
            {CELLS.map((c) => {
              const s0 = BOARD[c.key];
              const { x, w } = COL[c.col];
              const y = ROW0 + c.row * RH;
              const h = RH - GAP - 8;
              let s = s0 + 8;
              const two = c.lines.length > 1;
              const ty = y + (two ? 8 : 8 + LH / 2);
              return (
                <React.Fragment key={c.key}>
                  <Box x={x} y={y} w={w} h={h} start={s0} color={WHITE} dur={10} />
                  {c.lines.map((l, i) => {
                    const st = s;
                    s += lineDur(l) + 3;
                    return <Line key={i} text={l} start={st} color={WHITE} x={x + 16 + (i && c.col === 0 ? 36 : 0)} y={ty + i * LH} />;
                  })}
                  {c.mark && <Tick x={x + w - 52} y={y + 8} at={TICK0 + ORDER.indexOf(c.key) * 5} kind={c.mark} />}
                </React.Fragment>
              );
            })}
          </div>
          <div style={{ position: "absolute", inset: 0, background: "rgba(10,12,18,0.82)", opacity: dim }} />
        </div>
        {[[700, 46, WHITE], [770, 34, YEL], [826, 28, PINK]].map(([x, w, c], i) => (
          <div key={i} style={{ position: "absolute", left: x as number, bottom: 2, width: w as number, height: 10, borderRadius: 5, background: c as string, boxShadow: "0 2px 3px rgba(0,0,0,0.4)", opacity: 1 - dim * 0.8 }} />
        ))}
      </div>
      {f >= SCORE && f < CTA && <Score f={f - SCORE} dur={CTA - SCORE} />}
      {f >= CTA && <CommentCta f={f - CTA} dur={DURATION - CTA} />}
    </AbsoluteFill>
  );
};

const CommentCta: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const k = (a: number) => interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const typed = Math.floor(interpolate(f, [16, 40], [0, 1], clamp) * 22);
  const msg = N("Yana bir farqi bor…").slice(0, typed);
  return (
    <div style={{ position: "absolute", top: BY + 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: out }}>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 76, color: "white", textAlign: "center", lineHeight: 1.05, opacity: k(0), transform: `translateY(${(1 - k(0)) * 30}px)` }}>
        {N("Yana qanday farqlarini bilasiz?")}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.12)", border: "1.5px solid rgba(255,255,255,0.25)", borderRadius: 999, padding: "18px 30px", width: 760, transform: `scale(${k(8)})` }}>
        <svg width={44} height={44} viewBox="0 0 24 24"><path d="M4 4h16v11H8l-4 4z" fill="none" stroke="white" strokeWidth={2} strokeLinejoin="round" /></svg>
        <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, color: "white" }}>
          {msg}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0 }}>|</span>
        </span>
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 36, color: "rgba(255,255,255,0.75)", opacity: k(14) }}>{N("Kommentariyada yozib qoldiring")}</div>
    </div>
  );
};

const Score: React.FC<{ f: number; dur: number }> = ({ f, dur }) => {
  const k = (a: number) => interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: EASE });
  const n = (v: number) => Math.round(interpolate(f, [10, 34], [0, v], clamp));
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const side = (label: string, ok: number, no: number, c: string, a: number) => (
    <div style={{ width: 400, textAlign: "center", opacity: k(a), transform: `translateY(${(1 - k(a)) * 30}px)` }}>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 50, color: YEL }}>{N(label)}</div>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 170, lineHeight: 1, color: c }}>{n(ok)}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 28, fontFamily: INTER, fontWeight: 700, fontSize: 38 }}>
        <span style={{ color: GRN }}>✓ {n(ok)}</span>
        <span style={{ color: PINK }}>✗ {n(no)}</span>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: BY + 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: out }}>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 84, color: "white", transform: `scale(${0.8 + 0.2 * k(0)})`, opacity: k(0) }}>{N("Umumiy hisob")}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {side("Repetitor", REP_OK, 5 - REP_OK, GRN, 4)}
        <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 120, color: "rgba(255,255,255,0.7)", opacity: k(8) }}>:</div>
        {side("Maktab o‘qituvchilari", SCH_OK, 5 - SCH_OK, "white", 8)}
      </div>
    </div>
  );
};
