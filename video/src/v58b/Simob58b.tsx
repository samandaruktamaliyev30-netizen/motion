import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { Simob58, SIMOB58_DURATION } from "../v58/Simob58";

/** v58b — v58 without the black-and-white hook: starts at 4.80 s. */
export const CUT58 = 144; // frames (4.80 s) — starts at "Agar sizlarning ham uyingizda…"
export const SIMOB58B_DURATION = SIMOB58_DURATION - CUT58;
export const Simob58b: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Sequence from={-CUT58}>
      <Simob58 noHook cut={CUT58} />
    </Sequence>
  </AbsoluteFill>
);
