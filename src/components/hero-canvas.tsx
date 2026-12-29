"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { HeroScene } from "@/components/hero-scene";

function PauseWhenOffscreen() {
  const gl = useThree((state) => state.gl);
  const setFrameloop = useThree((state) => state.setFrameloop);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setFrameloop(entry.isIntersecting ? "always" : "never");
    }, { rootMargin: "120px" });

    observer.observe(gl.domElement);
    return () => {
      observer.disconnect();
      setFrameloop("always");
    };
  }, [gl, setFrameloop]);

  return null;
}

export default function HeroCanvas({ ambient, audioLevelRef, scrollVelocityRef }: { ambient: boolean; audioLevelRef: { current: number }; scrollVelocityRef: { current: number } }) {
  return (
    <Canvas
      className="hero-canvas"
      frameloop="always"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.2], fov: 38 }}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power", stencil: false, depth: true }}
      fallback={<div className="hero-scene-fallback" aria-hidden="true" />}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <PauseWhenOffscreen />
        <ambientLight intensity={0.34} />
        <HeroScene ambient={ambient} audioLevelRef={audioLevelRef} scrollVelocityRef={scrollVelocityRef} />
      </Suspense>
    </Canvas>
  );
}
