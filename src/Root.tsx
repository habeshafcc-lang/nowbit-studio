import { Composition, Still } from "remotion";
import { Cover } from "./v001/Cover";
import { DiamondTest } from "./scenes/DiamondTest";
import { HookTest } from "./scenes/HookTest";
import { DeBeers, TOTAL } from "./v001/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="V001-DeBeers" component={DeBeers} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ captions: true }} />
      <Still id="V001-Cover" component={Cover} width={1080} height={1920} />
      <Composition id="DiamondTest" component={DiamondTest} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="HookTest" component={HookTest} durationInFrames={135} fps={30} width={1080} height={1920} />
    </>
  );
};
