import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";

/**
 * v74 — kadrlar/67 "Uyda yolg'iz: 5 ta kimyoviy yolg'on".
 * Split format: speaker on top, matching film shots below (pre-cut in footage/v74/film.mp4).
 * No motion graphics, no punch-ins — only kinetic subtitles after the user's Pinterest reference:
 * (on a clean black band between the videos, for legibility)
 * tight heavy grotesque in mixed sizes + a red script accent, word by word with the voice.
 * This is a per-video exception to the house caption style, requested by the user. Footage colour untouched.
 */
const SCRIPT = "Great Vibes";
loadFont({ family: SCRIPT, url: staticFile("fonts/great-vibes-latin-400-normal.woff2"), unicodeRange: "U+0000-00FF, U+0131, U+2000-206F" });
loadFont({ family: SCRIPT, url: staticFile("fonts/great-vibes-latin-ext-400-normal.woff2"), unicodeRange: "U+0100-02BA" });

export const KINO74_DURATION = 3536;
const FPS = 30, TOP_H = 740, BAND = 290, SEAM = TOP_H + BAND, CROP = 420;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);

type Kind = "s" | "b" | "r"; // small, BIG, red script
/** [end, ...lines]; a line is [kind, "word@seconds word@seconds"] ("_" = space inside one word) */
type Block = [number, ...[Kind, string][]];
const RAW: Block[] = [
  [1.32, ["s", "Hammamiz@0 biladigan@.3"], ["b", "Uyda@.7"], ["r", "Yolg'iz@1.0"]],
  [3.4, ["s", "filmining@1.6"], ["b", "5_ta@2.1"], ["r", "kimyoviy@2.5"], ["s", "yolg'oni@2.95"]],
  [5.6, ["b", "5-chisini@3.44"], ["s", "aytsam,@3.9 o'zingiz_ham@4.3"], ["r", "hayron@4.9"], ["s", "qolasiz@5.2"]],
  [6.25, ["b", "1-yolg'on@5.66"]],
  [8.0, ["b", "Kevinning@6.3"], ["s", "uyiga@7.0 kirgan@7.3 payti@7.55"]],
  [10.55, ["s", "eshikni@8.0 ochish@8.3 uchun@8.5"], ["b", "ruchkasini@9.0"], ["s", "ushlaydi-ku@9.5"], ["r", "o'g'ri@10.05"]],
  [13.2, ["s", "ana_o'sha@10.6 payti@11.2"], ["b", "eshik_ruchkasi@11.6"], ["r", "qizib@12.1"], ["s", "turgan-ku@12.4"]],
  [15.4, ["s", "Uni@13.3"], ["b", "600_gradus@13.7"], ["s", "gacha@14.5"], ["r", "qizdirib,@14.8"]],
  [18.35, ["s", "u@15.42 qizargunicha,@15.75 u@16.6"], ["b", "yog'och_eshik@16.95"], ["r", "yonib@17.6"], ["s", "ketgan@17.8 bo'lardi@18.1"]],
  [19.25, ["s", "Bu@18.4"], ["b", "1-yolg'on@18.65"]],
  [20.1, ["b", "2-yolg'on@19.3"]],
  [23.42, ["s", "Kevin@20.15 yuziga@20.8 dadasining@21.4"], ["b", "losyonini@22.0"], ["s", "surtadigan@22.5 joyi@22.9 bor@23.2"]],
  [26.4, ["r", "Soqol@23.44"], ["s", "olgandan@24.0 keyin@24.3"], ["b", "surtadigan@24.6"], ["s", "losyonni@25.0"]],
  [28.8, ["s", "Bu@26.4 losyon@27.4 faqat@27.9"], ["b", "qirilgan,@28.3"]],
  [30.75, ["r", "kesilgan@28.85"], ["s", "tanagagina@29.4 shunaqa@29.8"], ["b", "ta'sir@30.2"], ["s", "qiladi@30.5"]],
  [33.15, ["s", "Baqirgan@30.8 joyi@31.3 bor-ku,@31.6"], ["s", "u@31.85 ham@32.2"], ["b", "yolg'on@32.55"]],
  [36.3, ["s", "Yosh@33.4 bolada@33.7 —@34.2"], ["b", "soqoli@34.6"], ["s", "olinmagan@35.1 yuzda@35.8"]],
  [38.6, ["s", "bunday@36.4 ta'sir_bo'lmaydi,@36.9"], ["s", "ya'ni@37.6"], ["b", "achishtirmaydi@37.9"]],
  [41.2, ["s", "Aksincha,@38.7 bu@39.4 losyon@39.6"], ["r", "sovutishi@39.95"], ["s", "mumkin,@40.4"]],
  [42.85, ["s", "lekin@41.2 uni@41.5"], ["b", "achishtirmaydi@41.9"]],
  [44.6, ["b", "Garri@42.9"], ["s", "eshikni@43.2 ochib@43.5 kirayotganda@43.7"], ["r", "tepadan@44.2"]],
  [46.55, ["b", "gorelka@44.7"], ["s", "bilan@45.1 yondirilishi@45.35"], ["r", "esingizdami?@45.8"]],
  [48.6, ["s", "O'sha@46.6 gorelkaning@47.1"], ["b", "harorati@48.0"]],
  [52.4, ["s", "deyarli@48.65"], ["b", "1600_°C@49.7"]],
  [54.4, ["s", "Bu_yerda@52.5 esa@52.9 faqatgina@53.15"], ["b", "sochi@53.6"], ["r", "yonib@53.85"], ["s", "ketgan@54.05"]],
  [56.65, ["s", "Aslida@54.5 u@54.8 sochi@55.3 yonishi_bilan@55.7"], ["b", "qutulmasdi@56.05"]],
  [58.88, ["s", "Boshi@57.2 shunaqa@57.75"], ["r", "erib@58.0"], ["s", "ketgan@58.25 bo'lardi@58.5"]],
  [60.35, ["s", "erib@58.95 ketgan@59.2 bo'lardi@59.4"], ["b", "terisi@59.85"]],
  [61.75, ["b", "4-yolg'on@60.4"]],
  [64.15, ["s", "Aslida@61.85 kley@62.3"], ["b", "suvining@62.75"], ["r", "bug'lanishi@63.15"], ["s", "hisobiga@63.6"]],
  [66.95, ["s", "tez@64.25 bug'lanishi@64.45 hisobiga@64.8"], ["b", "qotib_qolishi@66.05"], ["s", "kerak@66.5"]],
  [69.75, ["r", "Sovuqda@67.0"], ["s", "esa@67.5 suv@67.7 bug'lanishi@68.05"], ["b", "unchalik_tez@68.6"], ["s", "bo'lmaydi@69.4"]],
  [72.15, ["s", "Demak,@69.8 o'sha@70.25"], ["b", "patlar@70.45"], ["r", "yopishib@70.8"], ["s", "qoladigan_sahna@71.2"]],
  [76.38, ["s", "aslida@73.0 kimyoviy@74.1 jihatdan@74.4"], ["r", "bo'rttirilgan@74.95"], ["b", "yolg'on@75.6"], ["s", "hisoblanadi@75.95"]],
  [78.5, ["s", "U@76.45 darajada@76.7 tez@77.1"], ["b", "qotmasligi@77.35"], ["s", "kerak_edi@77.95"]],
  [80.55, ["s", "Ya'ni@78.55"], ["b", "patlar@78.8"], ["s", "qotib_qoladi-ku@79.1"], ["r", "kley_bo'lib@79.8"]],
  [82.75, ["s", "O'sha@80.6 joyida_ham@81.0 salgina@81.7"], ["b", "yolg'oni@82.05"], ["s", "bor@82.3"]],
  [83.95, ["s", "Va@82.8 nihoyat@83.05"], ["b", "5-yolg'on@83.4"]],
  [85.05, ["s", "bu@84.0 zinadagi@84.2"], ["b", "smola@84.6"]],
  [87.2, ["s", "Smola@85.1"], ["r", "qishda@85.55"], ["b", "toshdek@85.9"], ["s", "qotib_qolgan@86.35 bo'lardi@86.7"]],
  [89.0, ["s", "Agar@87.3 u@87.55"], ["b", "suyuq@87.7"], ["s", "bo'lgan@88.1 taqdirda_ham,@88.35"]],
  [91.75, ["s", "Marvning@89.0"], ["b", "oyoqlari@89.45"], ["s", "smolada@90.6"], ["r", "kuyib@90.95"], ["s", "qolgan@91.2 bo'lardi@91.45"]],
  [93.9, ["s", "Chunki@91.8 smola@92.0"], ["b", "suyuq@92.55"], ["s", "holatda@93.0 turishi_uchun@93.3"]],
  [97.65, ["s", "u@94.0 kamida@94.5"], ["b", "100–150_°C@95.8"], ["s", "atrofida@97.25"]],
  [99.15, ["s", "haroratda@97.7"], ["b", "saqlanishi@98.4"], ["s", "kerak@98.85"]],
  [103.35, ["s", "Bu@99.2 ham@99.3"], ["r", "sahnalashtirilgan,@99.55"], ["s", "ya'ni@102.65"], ["b", "yolg'on@102.9"]],
  [106.35, ["s", "Nima@103.5 bo'lganda_ham,@103.9 film@104.8"], ["b", "judayam@105.3"], ["r", "ajoyib@105.65"], ["s", "chiqqan@106.0"]],
  [109.45, ["s", "Faqat@106.45 ba'zi_bir@107.1"], ["b", "kimyoviy,@107.55"], ["b", "fizikaviy@108.45"], ["s", "jihatdan@109.0"]],
  [111.65, ["s", "to'g'ri@110.1 kelmaydigan@110.35"], ["b", "joylarini@110.7"], ["s", "olmaganda,@111.1"]],
  [113.2, ["s", "film@111.7"], ["b", "judayam@112.1"], ["r", "zo'r@112.85"]],
  [115.9, ["s", "Uni@113.3 yana@113.4 bir_marta@113.55"], ["b", "qayta@113.9"], ["s", "ko'rsak_ham,@114.2"]],
  [116.8, ["s", "hammamiz@115.95"], ["r", "mazza@116.15"], ["s", "qilamiz@116.4"]],
  [117.87, ["b", "Yangi_yil@116.85"], ["r", "bilan!@117.25"]],
];

const parse = (line: string) => line.split(" ").map((w) => {
  const k = w.lastIndexOf("@");
  return { txt: N(w.slice(0, k).replace(/_/g, " ")), t: parseFloat(w.slice(k + 1)) };
});
const startOf = (line: string) => parse(line)[0].t;
// 4–5 line blocks become two screens (when each stays readable), so the words are never small
const B: Block[] = RAW.flatMap((b): Block[] => {
  const [end, ...ls] = b as [number, ...[Kind, string][]];
  if (ls.length < 4) return [b];
  const from = startOf(ls[0][1]);
  const best = [2, 3, 1].filter((k) => k < ls.length).find((k) => {
    const t = startOf(ls[k][1]);
    const last = parse(ls[k - 1][1]).slice(-1)[0].t;
    return t - from >= 0.75 && t - last >= 0.24 && end - t >= 0.5 && ls.length - k <= 3;
  });
  if (!best) return [b];
  return [[startOf(ls[best][1]) - 0.03, ...ls.slice(0, best)], [end, ...ls.slice(best)]];
});
const SH = "0 2px 3px rgba(0,0,0,.8), 0 4px 12px rgba(0,0,0,.75), 0 8px 30px rgba(0,0,0,.65)";

// big words fill the width; long ones shrink so nothing leaves the frame
const sizeOf = (kind: Kind, len: number) => (kind === "b" ? Math.min(132, 900 / (len * 0.56)) : kind === "r" ? Math.min(156, 860 / (len * 0.42)) : Math.min(62, 900 / (len * 0.54)));
const lenOf = (line: string) => parse(line).map((w) => w.txt).join(" ").length;
const heightOf = (kind: Kind, len: number) => sizeOf(kind, len) * (kind === "s" ? 1.06 : kind === "b" ? 0.95 : 0.98);

const Line: React.FC<{ kind: Kind; line: string; i: number; f: number }> = ({ kind, line, i, f }) => {
  const words = parse(line);
  const len = words.map((w) => w.txt).join(" ").length;
  const size = sizeOf(kind, len);
  const shift = kind === "b" ? 0 : (i % 2 ? 1 : -1) * Math.min(110, Math.max(0, (820 - len * size * 0.5) / 2));
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: size * 0.24, transform: `translateX(${shift}px)`, marginTop: i ? (kind === "r" ? -size * 0.04 : 0) : 0, marginBottom: kind === "r" ? -size * 0.08 : 0, position: "relative", zIndex: kind === "r" ? 3 : 1, whiteSpace: "nowrap", lineHeight: kind === "s" ? 1.06 : kind === "b" ? 0.95 : 1.1, fontSize: size }}>
      {words.map((w, j) => {
        const p = interpolate(f, [w.t * FPS - 2, w.t * FPS + 7], [0, 1], { ...clamp, easing: EASE });
        if (kind === "r")
          return <span key={j} style={{ fontFamily: SCRIPT, color: "#ff2338", WebkitTextStroke: "3.5px #ff2338", paintOrder: "stroke fill", filter: "drop-shadow(0 3px 5px rgba(0,0,0,.8))", padding: "0 .22em", margin: "0 -.22em", clipPath: `inset(-30% ${(1 - p) * 100}% -40% 0)`, transform: `translateY(${(1 - p) * 10}px)`, opacity: p > 0 ? 1 : 0 }}>{w.txt}</span>;
        const c = Math.round(interpolate(f, [w.t * FPS, w.t * FPS + 9], [190, 255], clamp));
        return <span key={j} style={{ fontFamily: INTER, fontWeight: kind === "b" ? 850 : 750, letterSpacing: "-0.055em", color: `rgb(${c},${c},${c})`, textShadow: SH, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 9}px)` : undefined, transform: `translateY(${(1 - p) * (kind === "b" ? 34 : 18)}px) scale(${kind === "b" ? 1.14 - 0.14 * p : 1})` }}>{w.txt}</span>;
      })}
    </div>
  );
};

const Kinetic = () => {
  const f = useCurrentFrame();
  const n = B.findIndex((b) => f < Math.round(b[0] * FPS));
  if (n < 0) return null;
  const [end, ...lines] = B[n];
  // text lives only inside the black band between the two videos, so it never blends with footage
  const h = (lines as [Kind, string][]).reduce((acc, [k, l]) => acc + heightOf(k, lenOf(l)), 0);
  const fit = Math.min(1, (BAND - 26) / h);
  const out = interpolate(f, [end * FPS - 4, end * FPS], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: TOP_H, height: BAND, display: "flex", flexDirection: "column", justifyContent: "center", opacity: out, transform: `scale(${fit})` }}>
      {(lines as [Kind, string][]).map(([k, l], i) => <Line key={i} kind={k} line={l} i={i} f={f} />)}
    </div>
  );
};

export const Kino74: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: TOP_H, overflow: "hidden" }}>
      <Video src={staticFile("v74/plate.mp4")} muted style={{ position: "absolute", left: 0, top: -CROP, width: 1080, height: 1920 }} />
    </div>
    <Video src={staticFile("v74/film.mp4")} muted style={{ position: "absolute", left: 0, top: SEAM, width: 1080, height: 980 }} />
    <Kinetic />
  </AbsoluteFill>
);
