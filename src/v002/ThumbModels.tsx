/** Models used by the Blender thumbnail (blender/costco_thumb.py). */
import React from "react";
import { ExportGLB } from "../kit3d/Export";
import { HotDog } from "../kit3d/props";

export const ThumbModels: React.FC<{ url: string }> = ({ url }) => (
  <ExportGLB url={url}>
    <HotDog f={0} contact={false} pose={{ agent: true, shades: 1, smile: -0.35, browAng: 0.9, brow: 0.05, handR: [-0.2, -0.4, 0.5], handL: [0.2, -0.4, 0.5] }} />
  </ExportGLB>
);
