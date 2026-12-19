import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { continueRender, delayRender, staticFile } from "remotion";

// Procedural round-brilliant style diamond (lathe profile, flat-shaded facets).
export const useBrilliantGeometry = () =>
  useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0001, 0.62), // table centre
      new THREE.Vector2(0.56, 0.62), // table edge
      new THREE.Vector2(0.86, 0.38), // crown break
      new THREE.Vector2(1.0, 0.18), // girdle top
      new THREE.Vector2(1.0, 0.14), // girdle bottom
      new THREE.Vector2(0.55, -0.42), // pavilion break
      new THREE.Vector2(0.0001, -1.0), // culet
    ];
    const g = new THREE.LatheGeometry(pts, 16);
    const ng = g.toNonIndexed();
    ng.computeVertexNormals();
    return ng;
  }, []);

export const useStudioEnv = (file = "hdri/studio_small_09_2k.hdr") => {
  const { gl, scene } = useThree();
  const [handle] = useState(() => delayRender("Loading HDRI"));
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    new HDRLoader().load(staticFile(file), (tex) => {
      const env = pmrem.fromEquirectangular(tex).texture;
      scene.environment = env;
      tex.dispose();
      continueRender(handle);
    });
    return () => pmrem.dispose();
  }, [gl, scene, file, handle]);
};

export const Diamond: React.FC<{ rotationY: number; tilt?: number; scale?: number }> = ({
  rotationY,
  tilt = 0.35,
  scale = 1,
}) => {
  const geo = useBrilliantGeometry();
  return (
    <mesh geometry={geo} rotation={[tilt, rotationY, 0]} scale={scale}>
      <meshPhysicalMaterial
        color="#ffffff"
        metalness={0}
        roughness={0}
        transmission={1}
        thickness={1.4}
        ior={2.42}
        dispersion={6}
        specularIntensity={1}
        envMapIntensity={2.2}
        flatShading
      />
    </mesh>
  );
};
