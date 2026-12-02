import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { INTER, type Phrase } from "./StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

/**
 * Caption styles taken from the user's references (Bobodost "Referns" folder), one per video so the
 * three edits look different. All are fixed-position, new alphabet, hidden under motion inserts.
 *
 *  - KeyWordCaptions  — "Cola va Pepsi": the spoken word appears big on its own, the phrase small above it.
 *  - MarkerCaptions   — "Xodim raqobatchiga": bold phrase, the key word on a frosted-glass marker (no yellow — user).
 *  - PillCaptions     — "Biznes egasi yoki xodim?": small white label, dark text, words typed in.
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

type P = { phrases: Phrase[]; top: number; hide?: [number, number][] };

const usePhrase = ({ phrases, hide = [] }: P) => {
  const f = useCurrentFrame();
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const p = phrases.find((x) => f >= x.from && f < x.to);
  if (!p) return null;
  const words = toNewAlphabet(p.text).split(" ");
  const t = f - p.from;
  const dur = p.to - p.from;
  // word timing ∝ length across the phrase
  const total = words.reduce((s, w) => s + w.length + 2, 0);
  const span = Math.max(1, dur - 4);
  let acc = 0;
  const starts = words.map((w) => {
    const st = 1 + (acc / total) * span;
    acc += w.length + 2;
    return st;
  });
  return { p, words, t, dur, starts, f };
};

/** The longest word (ignoring punctuation) is the key word of a phrase. */
const keyIndex = (words: string[]) => {
  let best = 0;
  words.forEach((w, i) => {
    if (w.replace(/[^\p{L}\d]/gu, "").length > words[best].replace(/[^\p{L}\d]/gu, "").length) best = i;
  });
  return best;
};

/* ---------- 1. KeyWordCaptions ("Cola va Pepsi") ---------- */
export const KeyWordCaptions: React.FC<P> = (props) => {
  const s = usePhrase(props);
  if (!s) return null;
  const { words, t, starts, p, f } = s;
  let cur = 0;
  starts.forEach((st, i) => {
    if (t >= st) cur = i;
  });
  const k = interpolate(t, [starts[cur], starts[cur] + 4], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [p.to - 3, p.to], [1, 0], clamp);
  const word = words[cur].replace(/[«»"]/g, "");
  return (
    <div style={{ position: "absolute", top: props.top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, opacity: out }}>
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 32, color: "rgba(255,255,255,0.85)", textShadow: "0 2px 8px rgba(0,0,0,0.6)", maxWidth: 900, textAlign: "center" }}>
        {words.slice(0, cur).join(" ")}
      </div>
      <div
        style={{
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 96,
          lineHeight: 1,
          letterSpacing: -2,
          color: "white",
          textShadow: "0 4px 0 rgba(0,0,0,0.25), 0 8px 28px rgba(0,0,0,0.55)",
          transform: `scale(${0.86 + k * 0.14})`,
          opacity: 0.4 + k * 0.6,
        }}
      >
        {word}
      </div>
    </div>
  );
};

/* ---------- 2. MarkerCaptions ("Xodim raqobatchiga") ---------- */
export const MarkerCaptions: React.FC<P> = (props) => {
  const s = usePhrase(props);
  if (!s) return null;
  const { words, t, starts, p, f } = s;
  const key = keyIndex(words);
  const out = interpolate(f, [p.to - 3, p.to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: props.top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ maxWidth: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "4px 14px" }}>
        {words.map((w, i) => {
          const k = interpolate(t, [starts[i], starts[i] + 4], [0, 1], { ...clamp, easing: EASE });
          const isKey = i === key;
          const mk = interpolate(t, [starts[i] + 2, starts[i] + 8], [0, 1], { ...clamp, easing: EASE });
          return (
            <span key={i} style={{ position: "relative", display: "inline-block", padding: isKey ? "0 10px" : 0, opacity: k, transform: `translateY(${(1 - k) * 12}px)` }}>
              {isKey ? (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "10%",
                    bottom: "2%",
                    borderRadius: 12,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.30), rgba(255,255,255,0.12))",
                    backdropFilter: "blur(14px) saturate(1.4)",
                    border: "1.5px solid rgba(255,255,255,0.6)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5), 0 8px 20px rgba(0,0,0,0.25)",
                    opacity: mk,
                    transform: `scale(${0.9 + mk * 0.1})`,
                  }}
                />
              ) : null}
              <span
                style={{
                  position: "relative",
                  fontFamily: INTER,
                  fontWeight: 800,
                  fontSize: isKey ? 66 : 58,
                  lineHeight: 1.15,
                  letterSpacing: -1,
                  color: "white",
                  textShadow: "0 2px 3px rgba(0,0,0,0.85), 0 4px 16px rgba(0,0,0,0.7)",
                  textTransform: "uppercase",
                }}
              >
                {w}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- 3. PillCaptions ("Biznes egasi yoki xodim?") ---------- */
export const PillCaptions: React.FC<P> = (props) => {
  const s = usePhrase(props);
  if (!s) return null;
  const { words, t, starts, p, f } = s;
  const inn = interpolate(t, [0, 5], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [p.to - 3, p.to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: props.top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: out }}>
      <div style={{ maxWidth: 880, background: "rgba(255,255,255,0.96)", borderRadius: 14, padding: "10px 22px 12px", boxShadow: "0 8px 24px rgba(0,0,0,0.28)", transform: `scale(${0.94 + inn * 0.06})`, opacity: inn, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 10px" }}>
        {words.map((w, i) => (
          <span key={i} style={{ fontFamily: INTER, fontWeight: 700, fontSize: 44, lineHeight: 1.2, color: "#14161A", opacity: t >= starts[i] ? 1 : 0.18 }}>
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};
