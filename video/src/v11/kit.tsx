import React from "react";
import { Easing, interpolate, spring, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";
export { fontFamily as MONT } from "../reel/ui";
export { INTER } from "../shared/StyleCaptions";

export const HAND = "Caveat";
loadFont({ family: HAND, url: staticFile("fonts/caveat-latin.woff2"), weight: "400 700" });
loadFont({ family: HAND, url: staticFile("fonts/caveat-latin-ext.woff2"), weight: "400 700", unicodeRange: "U+0100-02BA, U+02BD-02C5, U+1E00-1E9F" });

// Warm "architect's paper" palette — no red anywhere.
export const PAPER = "#F3EEE5";
export const PAPER2 = "#EAE2D4";
export const INK = "#1A1D21";
export const FOREST = "#23574A";
export const FOREST2 = "#3E7D6B";
export const BRASS = "#B8873A";
export const SAND = "#E3D7C3";
export const MUTED = "#8A8276";
export const AMBER = "#D9982F";

export const N = toNewAlphabet;
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EO = Easing.bezier(0.16, 1, 0.3, 1);
/** eased 0..1 between frames a and b */
export const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
export const spr = (f: number, delay = 0, damping = 13) =>
  spring({ frame: f - delay, fps: 30, config: { damping, mass: 0.8, stiffness: 150 } });

/** SVG path that draws itself (p = 0..1). */
export const Draw: React.FC<{ d: string; p: number; color?: string; w?: number; fill?: string; dash?: boolean }> = ({
  d,
  p,
  color = INK,
  w = 5,
  fill = "none",
}) => (
  <path
    d={d}
    pathLength={1}
    strokeDasharray={1}
    strokeDashoffset={1 - Math.max(0, Math.min(1, p))}
    stroke={color}
    strokeWidth={w}
    fill={fill}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

/** Scene shell: soft rise-in with de-blur, lift-out at the end. */
export const SceneWrap: React.FC<{ f: number; dur: number; children: React.ReactNode; top?: number; noIn?: boolean }> = ({
  f,
  dur,
  children,
  top = 770,
  noIn = false,
}) => {
  const i = noIn ? 1 : k(f, 0, 12);
  const o = interpolate(f, [dur - 8, dur], [0, 1], cl);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        height: 1140,
        opacity: i * (1 - o),
        transform: `translateY(${(1 - i) * 70 - o * 50}px) scale(${0.96 + 0.04 * i})`,
        filter: `blur(${(1 - i) * 10 + o * 8}px)`,
      }}
    >
      {children}
    </div>
  );
};

/** Small uppercase label pill. */
export const Pill: React.FC<{ text: string; bg?: string; color?: string; size?: number }> = ({
  text,
  bg = INK,
  color = PAPER,
  size = 26,
}) => (
  <span
    style={{
      display: "inline-block",
      padding: `${size * 0.35}px ${size * 0.8}px`,
      borderRadius: 999,
      background: bg,
      color,
      fontFamily: "Inter",
      fontWeight: 700,
      fontSize: size,
      letterSpacing: size * 0.12,
      whiteSpace: "nowrap",
    }}
  >
    {N(text)}
  </span>
);

/** Word-by-word masked rise for headlines. */
export const Rise: React.FC<{ f: number; text: string; delay?: number; size: number; color?: string; weight?: number; font?: string; gap?: number; step?: number }> = ({
  f,
  text,
  delay = 0,
  size,
  color = INK,
  weight = 800,
  font = "Montserrat",
  gap = 0.28,
  step = 3,
}) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * gap}px` }}>
    {N(text)
      .split(" ")
      .map((w, i) => {
        const p = k(f, delay + i * step, delay + i * step + 12);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08 }}>
            <span
              style={{
                display: "inline-block",
                fontFamily: font,
                fontWeight: weight,
                fontSize: size,
                lineHeight: 1.05,
                letterSpacing: -size * 0.02,
                color,
                transform: `translateY(${(1 - p) * 110}%)`,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
  </div>
);

export const card: React.CSSProperties = {
  background: "#FFFDF8",
  borderRadius: 34,
  boxShadow: "0 30px 60px rgba(60,45,20,0.14), 0 6px 14px rgba(60,45,20,0.08)",
  border: "1.5px solid rgba(26,29,33,0.06)",
};

// ---- simple line icons (24x24) ----
const Ico: React.FC<{ size: number; color: string; w?: number; children: React.ReactNode }> = ({ size, color, w = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
type IP = { size?: number; color?: string; w?: number };
export const ICoin: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <circle cx="12" cy="12" r="9" />
    <path d="M14.8 9.2c-.6-.9-1.6-1.3-2.8-1.3-1.6 0-2.8.8-2.8 2.1 0 2.9 5.8 1.4 5.8 4.2 0 1.3-1.3 2.1-3 2.1-1.3 0-2.4-.5-3-1.4M12 6v1.9M12 16.3V18" />
  </Ico>
);
export const IClock: React.FC<IP & { a?: number }> = ({ size = 60, color = INK, w, a = 0 }) => (
  <Ico size={size} color={color} w={w}>
    <circle cx="12" cy="12" r="9" />
    <path d={`M12 12 L${12 + 5.5 * Math.sin(a)} ${12 - 5.5 * Math.cos(a)}`} />
    <path d={`M12 12 L${12 + 3.6 * Math.sin(a / 12)} ${12 - 3.6 * Math.cos(a / 12)}`} />
  </Ico>
);
export const ICheck: React.FC<IP> = ({ size = 60, color = INK, w = 2.6 }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Ico>
);
export const IBolt: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
  </Ico>
);
export const IDrop: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" />
  </Ico>
);
export const IFan: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <circle cx="12" cy="12" r="1.6" />
    <path d="M12 10.4c0-3.4.6-6.4 3-6.4s2.3 3.6-3 6.4zM13.6 12c3.4 0 6.4.6 6.4 3s-3.6 2.3-6.4-3zM12 13.6c0 3.4-.6 6.4-3 6.4s-2.3-3.6 3-6.4zM10.4 12c-3.4 0-6.4-.6-6.4-3s3.6-2.3 6.4 3z" />
  </Ico>
);
export const IShield: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </Ico>
);
export const IWarn: React.FC<IP> = ({ size = 60, color = AMBER, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M12 3.5 2.8 19.5h18.4z" />
    <path d="M12 9.5v4.5M12 16.8v.2" />
  </Ico>
);
export const IBell: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </Ico>
);
export const IPlan: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <rect x="3" y="4" width="18" height="16" rx="1.5" />
    <path d="M10 4v7h11M10 15v5M3 12h4" />
  </Ico>
);
export const IHouse: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5" />
  </Ico>
);
export const ILayers: React.FC<IP> = ({ size = 60, color = INK, w }) => (
  <Ico size={size} color={color} w={w}>
    <path d="M12 3 2.5 8 12 13l9.5-5zM2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5" />
  </Ico>
);

// Bebas Neue — for the gold A.D.C mark (same as edit 8).
loadFont({ family: "Bebas Neue", url: staticFile("fonts/bebasneue-latin.woff2"), weight: "400" });
