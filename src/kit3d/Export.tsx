/** Writes kit3d models to a .glb so Blender can path-trace them (thumbnails, posters). Run with tools/export-glb.mjs. */
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { useFonts } from "./core";

const Send: React.FC<{ url: string; children: React.ReactNode }> = ({ url, children }) => {
  const ref = useRef<THREE.Group>(null); const [h] = React.useState(() => delayRender("glb export"));
  useLayoutEffect(() => {
    const g = ref.current; if (!g || !url) { continueRender(h); return; }
    g.updateMatrixWorld(true);
    new GLTFExporter().parseAsync(g, { binary: true }).then((b) => fetch(url, { method: "POST", body: b as ArrayBuffer })).then(() => continueRender(h));
  }, [h, url]);
  return <group ref={ref}>{children}</group>;
};
export const ExportGLB: React.FC<{ url: string; children?: React.ReactNode }> = ({ url, children }) => (useFonts() ? <AbsoluteFill><ThreeCanvas width={64} height={64}><Send url={url}>{children}</Send></ThreeCanvas></AbsoluteFill> : null);
