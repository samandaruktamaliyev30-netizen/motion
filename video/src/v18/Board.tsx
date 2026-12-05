import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CAVEAT } from "../med/ui";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { BOARD, CTA, DURATION } from "./data";

// Whiteboard in the lower half, modelled on the teacher's own board photo: two boxed headers,
// a red/blue dashed divider, blue marker handwriting, point 5 in red. Each point is written
// at the moment he says it. Silent — no marker/chalk sounds.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.3, 0.7, 0.2, 1);
const BLUE = "#1d46b8";
const RED = "#d42a2a";
export const BX = 26, BY = 974, BW = 1028, BH = 930; // board rectangle (in the 1080x1920 frame)
const COLX = [22, 534];
const LH = 58;
const FS = 49;
const CPF = 1.5; // handwriting speed, characters per frame

type Item = { key: keyof typeof BOARD; col: 0 | 1; row: number; lines: string[]; red?: boolean; underline?: boolean };
const ROWS = [170, 294, 360, 484, 666, 790]; // y of each row inside the board
const ITEMS: Item[] = [
  { key: "L1", col: 0, row: 0, lines: ["1) Maqsadli = oson o‘qiydi."] },
  { key: "R1", col: 1, row: 0, lines: ["1) Har doim ham emas =", "o‘qishi qiyin."] },
  { key: "L2", col: 0, row: 1, lines: ["2) Ota-ona nazorati bor."] },
  { key: "R2", col: 1, row: 1, lines: ["2) Doim ham nazorat yo‘q."] },
  { key: "L3", col: 0, row: 2, lines: ["3) Darslarni sanaydi —", "vaqt yetkazolmaydi."] },
  { key: "R3", col: 1, row: 2, lines: ["3) Soatlarni sanaydi —", "vaqti o‘tmaydi."] },
  { key: "L4", col: 0, row: 3, lines: ["4) Baho muhim emas!!", "Natija — hayot-mamot:", "o‘qishga kirish."] },
  { key: "R4", col: 1, row: 3, lines: ["4) Eng dolzarb maqsad —", "ChSB va BSB lar.", "Prioritet — baho."], underline: true },
  { key: "L5", col: 0, row: 4, lines: ["5) Bir maqsadli odamlar —", "yig‘ma linza kabi."], red: true },
  { key: "R5", col: 1, row: 4, lines: ["5) Turli maqsadli —", "sochma linza."], red: true },
];

const lineDur = (s: string) => Math.ceil(s.length / CPF);

// one handwritten line revealed left→right with a marker tip riding the edge
const Line: React.FC<{ text: string; start: number; color: string; x: number; y: number; indent: number }> = ({ text, start, color, x, y, indent }) => {
  const f = useCurrentFrame();
  const dur = lineDur(text);
  const p = interpolate(f, [start, start + dur], [0, 1], clamp);
  if (f < start) return null;
  const writing = p > 0 && p < 1;
  const bob = Math.sin(f * 1.7) * 3;
  return (
    <div style={{ position: "absolute", left: x + indent, top: y, whiteSpace: "nowrap" }}>
      <div style={{ position: "relative", display: "inline-block", clipPath: `inset(-20px ${(1 - p) * 100}% -20px -10px)` }}>
        <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: FS, lineHeight: `${LH}px`, color, letterSpacing: 0.3 }}>{N(text)}</span>
      </div>
      {writing && (
        <div style={{ position: "absolute", top: -64 + bob, left: `calc(${p * 100}% - 4px)`, width: 0, height: 0 }}>
          <Marker color={color} />
        </div>
      )}
    </div>
  );
};

const Marker: React.FC<{ color: string }> = ({ color }) => (
  <svg width={150} height={110} viewBox="0 0 150 110" style={{ position: "absolute", left: -8, top: 0, overflow: "visible" }}>
    <g transform="rotate(-38 10 100)">
      <rect x={10} y={88} width={120} height={22} rx={6} fill="#f1f1f1" stroke="#9aa0a6" strokeWidth={1.5} />
      <rect x={96} y={86} width={40} height={26} rx={6} fill={color} />
      <rect x={30} y={92} width={50} height={14} rx={3} fill={color} opacity={0.85} />
      <path d="M10 92 L-6 99 L10 106 Z" fill="#555" />
      <path d="M-6 99 L-12 99" stroke={color} strokeWidth={4} strokeLinecap="round" />
    </g>
    <ellipse cx={0} cy={108} rx={50} ry={8} fill="black" opacity={0.08} />
  </svg>
);

// hand-drawn rectangle around a header, drawn with a stroke
const HeaderBox: React.FC<{ x: number; w: number; label: string; start: number }> = ({ x, w, label, start }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [start, start + 16], [0, 1], { ...clamp, easing: EASE });
  const per = 2 * (w + 96);
  const y = 52;
  if (f < start) return null;
  return (
    <>
      <svg style={{ position: "absolute", left: x - 10, top: y - 10, overflow: "visible" }} width={w + 20} height={116}>
        <path
          d={`M12 10 L${w + 6} 12 L${w + 10} 104 L10 102 Z M${w - 10} 4 L${w + 14} 110`}
          fill="none"
          stroke={BLUE}
          strokeWidth={4}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={per + 140}
          strokeDashoffset={(1 - draw) * (per + 140)}
        />
      </svg>
      <Line text={label} start={start + 10} color={BLUE} x={x + 8} y={y + 18} indent={0} />
    </>
  );
};

const Divider: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start + 1) return null;
  const h = interpolate(f, [start, start + 22], [0, 1], { ...clamp, easing: EASE }) * (BH - 210);
  return (
    <svg style={{ position: "absolute", left: 500, top: 160 }} width={30} height={BH - 200}>
      <line x1={9} y1={0} x2={11} y2={h} stroke={BLUE} strokeWidth={3.5} strokeDasharray="14 9" strokeLinecap="round" />
      <line x1={19} y1={6} x2={21} y2={h} stroke={RED} strokeWidth={3.5} strokeDasharray="12 10" strokeLinecap="round" />
    </svg>
  );
};

// lens sketches under point 5: converging (yig‘ma) on the left, diverging (sochma) on the right
const Lens: React.FC<{ start: number; kind: "in" | "out"; x: number; y: number; color: string }> = ({ start, kind, x, y, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const lens = interpolate(f, [start, start + 14], [0, 1], { ...clamp, easing: EASE });
  const rays = interpolate(f, [start + 10, start + 34], [0, 1], { ...clamp, easing: EASE });
  const cx = 200;
  const lensPath =
    kind === "in"
      ? `M${cx} 6 Q${cx + 34} 55 ${cx} 104 Q${cx - 34} 55 ${cx} 6 Z`
      : `M${cx - 18} 6 L${cx + 18} 6 Q${cx + 4} 55 ${cx + 18} 104 L${cx - 18} 104 Q${cx - 4} 55 ${cx - 18} 6 Z`;
  const ys = [22, 55, 88];
  const rayPaths = ys.map((ry) => {
    const a = `M20 ${ry} L${cx} ${ry}`;
    const b = kind === "in" ? `L${cx + 140} 55` : `L${cx + 150} ${55 + (ry - 55) * 2.4}`;
    return a + " " + b;
  });
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible" }} width={420} height={110}>
      <path d={lensPath} fill={`${color}14`} stroke={color} strokeWidth={4} strokeDasharray={330} strokeDashoffset={(1 - lens) * 330} />
      {rayPaths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={(1 - rays) * 420} />
      ))}
      {kind === "in" && <circle cx={cx + 140} cy={55} r={8 * rays} fill={color} />}
    </svg>
  );
};

// opening question written on the empty board, wiped off when the headers come in
const HookText: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = interpolate(f, [BOARD.headL - 30, BOARD.headL - 6], [0, 1], { ...clamp, easing: EASE });
  if (wipe >= 1) return null;
  const l1 = "Faqat maktab + repetitor:";
  const l2 = "o‘qishga kira oladimi?";
  return (
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${wipe * 100}%)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, transform: "scale(1.45)", transformOrigin: "50% 50%" }}>
        <div style={{ position: "relative", width: 560, height: 130, margin: "0 auto" }}>
          <Line text={l1} start={BOARD.hook} color={BLUE} x={30} y={0} indent={0} />
          <Line text={l2} start={BOARD.hook + lineDur(l1) + 4} color={RED} x={60} y={62} indent={0} />
        </div>
      </div>
      {wipe > 0 && (
        <div style={{ position: "absolute", top: 160, bottom: 160, left: `calc(${wipe * 100}% - 70px)`, width: 120, borderRadius: 18, background: "linear-gradient(90deg,#2b2f38,#454b57)", boxShadow: "0 10px 24px rgba(0,0,0,0.3)" }} />
      )}
    </div>
  );
};

export const Board: React.FC = () => {
  const f = useCurrentFrame();
  const appear = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: EASE });
  const dim = interpolate(f, [CTA, CTA + 10], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {/* dark damask-like wall behind the board */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, bottom: 0, background: "radial-gradient(120% 80% at 50% 30%, #3a3833 0%, #24231f 60%, #171614 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, bottom: 0, opacity: 0.14, backgroundImage: "radial-gradient(circle at 20px 20px, #c9a64a 2px, transparent 3px), radial-gradient(circle at 60px 60px, #c9a64a 1.5px, transparent 2.5px)", backgroundSize: "80px 80px" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 40, background: "linear-gradient(180deg, rgba(0,0,0,0.55), transparent)" }} />
      {/* the whiteboard */}
      <div style={{ position: "absolute", left: BX, top: BY + (1 - appear) * 60, width: BW, height: BH, opacity: appear, borderRadius: 12, padding: 13, background: "linear-gradient(135deg,#e9ecef,#9aa1a8 45%,#dfe3e6 55%,#8b9198)", boxShadow: "0 24px 50px rgba(0,0,0,0.55)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 4, overflow: "hidden", background: "linear-gradient(160deg,#ffffff 0%,#f4f6f6 55%,#eceff0 100%)" }}>
          {/* faint ghosting of old marker, like a used board */}
          <div style={{ position: "absolute", inset: 0, opacity: 0.5, background: "radial-gradient(40% 12% at 30% 20%, rgba(120,130,150,0.06), transparent), radial-gradient(30% 10% at 75% 70%, rgba(120,130,150,0.05), transparent)" }} />
          {/* "now" highlight on the row he is talking about */}
          <RowGlow />
          <HookText />
          <HeaderBox x={40} w={420} label="Repetitorga." start={BOARD.headL} />
          <HeaderBox x={540} w={430} label="Maktab o‘qituvchisiga." start={BOARD.headR} />
          <Divider start={BOARD.div} />
          {ITEMS.map((it) => {
            const s0 = BOARD[it.key];
            let s = s0;
            const color = it.red ? RED : BLUE;
            return (
              <React.Fragment key={it.key}>
                {it.lines.map((l, i) => {
                  const st = s;
                  s += lineDur(l) + 3;
                  return <Line key={i} text={l} start={st} color={color} x={COLX[it.col]} y={ROWS[it.row] + i * LH} indent={i ? 40 : 0} />;
                })}
                {it.underline && f > s && (
                  <svg style={{ position: "absolute", left: COLX[it.col] + 36, top: ROWS[it.row] + 3 * LH - 2 }} width={340} height={14}>
                    <path d="M2 8 Q170 2 336 9" stroke={BLUE} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeDasharray={340} strokeDashoffset={interpolate(f, [s, s + 10], [340, 0], clamp)} />
                  </svg>
                )}
              </React.Fragment>
            );
          })}
          <Lens start={BOARD.lensL} kind="in" x={COLX[0] + 30} y={ROWS[5] - 6} color={RED} />
          <Lens start={BOARD.lensR} kind="out" x={COLX[1] + 20} y={ROWS[5] - 6} color={RED} />
          <div style={{ position: "absolute", inset: 0, background: "rgba(10,12,18,0.86)", opacity: dim }} />
        </div>
      </div>
      {f >= CTA && <ShareCta dur={DURATION - CTA} f={f - CTA} />}
    </AbsoluteFill>
  );
};

// soft yellow highlighter wash behind the row currently being explained
const RowGlow: React.FC = () => {
  const f = useCurrentFrame();
  const starts = [BOARD.L1, BOARD.L2, BOARD.L3, BOARD.L4, BOARD.L5, BOARD.lensL];
  let i = -1;
  starts.forEach((s, k) => {
    if (f >= s - 4) i = k;
  });
  if (i < 0) return null;
  const end = i + 1 < starts.length ? starts[i + 1] - 4 : CTA;
  const o = interpolate(f, [starts[i] - 4, starts[i] + 8, end - 8, end], [0, 1, 1, 0], clamp);
  const heights = [2, 1, 2, 3, 2, 2.4];
  return (
    <div style={{ position: "absolute", left: 14, right: 14, top: ROWS[i] - 6, height: heights[i] * LH + 12, borderRadius: 14, background: "rgba(255,214,64,0.16)", opacity: o, zIndex: -0 }} />
  );
};

const ShareCta: React.FC<{ dur: number; f: number }> = ({ dur, f }) => {
  const k = (a: number) => interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: EASE });
  const clickAt = Math.min(120, dur - 40);
  const clicked = f >= clickAt;
  const press = interpolate(f, [clickAt - 2, clickAt + 1, clickAt + 7], [1, 0.9, 1], clamp);
  const cur = interpolate(f, [40, clickAt - 2], [220, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: BY + 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, opacity: out }}>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 84, color: "white", opacity: k(0), transform: `translateY(${(1 - k(0)) * 30}px)`, textAlign: "center", lineHeight: 1.05 }}>
        {N("Ota-onalarga ulashing!")}
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 38, color: "rgba(255,255,255,0.8)", opacity: k(10), textAlign: "center" }}>
        {N("Keyingi video: repetitor va maktab o‘qituvchisi")}
      </div>
      <div style={{ position: "relative", marginTop: 16, transform: `scale(${k(24)})` }}>
        <div style={{ transform: `scale(${press})`, background: clicked ? "rgba(20,24,34,0.55)" : "white", border: "2px solid white", color: clicked ? "white" : "#111", borderRadius: 999, padding: "22px 56px", fontFamily: INTER, fontWeight: 800, fontSize: 48, whiteSpace: "nowrap", boxShadow: "0 14px 36px rgba(0,0,0,0.4)" }}>
          {clicked ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
        </div>
        <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: 50 + cur, marginTop: 8, opacity: f > 34 && f < clickAt + 18 ? 1 : 0, transform: `scale(${press})` }}>
          <path d="M4 2l16 9-7 1.5L9.5 20z" fill="white" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};
