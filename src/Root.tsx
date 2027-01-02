import { Composition, Still } from "remotion";
import { Cover } from "./v001/Cover";
import { DiamondTest } from "./scenes/DiamondTest";
import { HookTest } from "./scenes/HookTest";
import { Costco } from "./v002/Video";
import { TOTAL as TOTAL2 } from "./v002/time";
import { Cover2 } from "./v002/Cover";
import { ThumbModels } from "./v002/ThumbModels";
import { Test } from "./v002/Test";
import { Cover3, CoverNight3 } from "./v003/Cover";
import { ThumbModels3, ThumbNight3 } from "./v003/ThumbModels";
import { Island003 } from "./v003/Video";
import { TOTAL as TOTAL3 } from "./v003/time";
import { IslandTest } from "./v003/Test";
import { Tape004 } from "./v004/Video";
import { Cover004 } from "./v004/Cover";
import { TOTAL as T4 } from "./v004/time";
import { DeBeers, TOTAL } from "./v001/Video";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="V001-DeBeers" component={DeBeers} durationInFrames={TOTAL} fps={30} width={1080} height={1920} defaultProps={{ captions: true }} />
      <Still id="V001-Cover" component={Cover} width={1080} height={1920} />
      <Composition id="V002-Costco" component={Costco} durationInFrames={TOTAL2} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: true }} />
      <Still id="V002-Cover" component={Cover2} width={1080} height={1920} defaultProps={{ plate: "renders/v002_thumb_plate.png" }} />
      <Still id="V002-ThumbModels" component={ThumbModels} width={64} height={64} defaultProps={{ url: "" }} />
      <Composition id="V003-Island" component={Island003} durationInFrames={TOTAL3} fps={30} width={1080} height={1920} defaultProps={{ captions: true, audio: true }} />
      <Still id="V003-Cover" component={Cover3} width={1080} height={1920} defaultProps={{ plate: "renders/v003_thumb_plate.png" }} />
      <Still id="V003-ThumbModels" component={ThumbModels3} width={64} height={64} defaultProps={{ url: "" }} />
      <Still id="V003-CoverNight" component={CoverNight3} width={1080} height={1920} defaultProps={{ plate: "renders/v003_night_plate.png" }} />
      <Still id="V003-ThumbNight" component={ThumbNight3} width={64} height={64} defaultProps={{ url: "" }} />
      <Composition id="V004-Cover" component={Cover004} durationInFrames={1} fps={30} width={1080} height={1920} />
      <Composition id="V004-Tape" component={Tape004} durationInFrames={T4} fps={30} width={1080} height={1920} />
      <Composition id="KitTest" component={Test} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="IslandTest" component={IslandTest} durationInFrames={120} fps={30} width={1080} height={1920} />
      <Composition id="DiamondTest" component={DiamondTest} durationInFrames={90} fps={30} width={1080} height={1920} />
      <Composition id="HookTest" component={HookTest} durationInFrames={135} fps={30} width={1080} height={1920} />
    </>
  );
};
