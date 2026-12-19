import { Composition } from "remotion";
import { DiamondTest } from "./scenes/DiamondTest";
import { HookTest } from "./scenes/HookTest";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="DiamondTest" component={DiamondTest} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="HookTest" component={HookTest} durationInFrames={135} fps={30} width={1080} height={1920} />
    </>
  );
};
