import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Captions } from "./Captions";
import { Grain } from "./fx";
import { S, S1, S2, S3, S4 } from "./scenesA";
import { S5, S6, S7 } from "./scenesB";
import { S8, S9, S10, S11 } from "./scenesC";
import { C, sec } from "./theme";

const order: [number, React.FC][] = [
  [S.s1, S1], [S.s2, S2], [S.s3, S3], [S.s4, S4], [S.s5, S5], [S.s6, S6], [S.s7, S7], [S.s8, S8], [S.s9, S9], [S.s10, S10], [S.s11, S11],
];
export const TOTAL = sec(S.end);

export const DeBeers: React.FC<{ captions?: boolean }> = ({ captions = true }) => (
  <AbsoluteFill style={{ background: C.ink }}>
    {order.map(([start, Comp], i) => {
      const next = i < order.length - 1 ? order[i + 1][0] : S.end;
      return (
        <Sequence key={i} from={sec(start)} durationInFrames={sec(next) - sec(start)} premountFor={30}>
          <Comp />
        </Sequence>
      );
    })}
    {captions && <Captions />}
    <Grain />
    <Audio src={staticFile("audio/mix.wav")} />
  </AbsoluteFill>
);
