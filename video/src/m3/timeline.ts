export const FPS = 30;
export const s = (sec: number) => Math.round(sec * FPS);

// The motion beats were timed on an earlier cut; WARP maps those times onto the user's own cut
// (anchors = start of each of the 18 sentences in both cuts).
const OLD = [0, 4.3, 5.82, 7.1, 9.78, 12.82, 14.16, 17.12, 20.22, 21.54, 22.48, 25.08, 27.3, 31.8, 35.4, 37.42, 42.22, 45.92, 48.4];
const NEW = [0, 4.48, 6.08, 7.3, 10.34, 13.36, 14.84, 18.28, 21.44, 22.76, 24.1, 26.8, 29.56, 33.56, 37.72, 39.96, 44.92, 48.62, 51.27];
export const warp = (t: number) => {
  if (t <= OLD[0]) return t;
  for (let i = 1; i < OLD.length; i++) {
    if (t <= OLD[i]) return NEW[i - 1] + ((t - OLD[i - 1]) / (OLD[i] - OLD[i - 1])) * (NEW[i] - NEW[i - 1]);
  }
  return t - OLD[OLD.length - 1] + NEW[NEW.length - 1];
};
export const sw = (sec: number) => Math.round(warp(sec) * FPS);
