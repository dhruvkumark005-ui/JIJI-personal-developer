"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import { HeroScene } from "@/components/hero-scene";

export default function HeroCanvas({ ambient, audioLevel, scrollVelocityRef }: { ambient: boolean; audioLevel: number; scrollVelocityRef: { current: number } }) {
  return (
    <Canvas
      className="hero-canvas"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.2], fov: 38 }}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power", stencil: false, depth: true }}
      fallback={<div className="hero-scene-fallback" aria-hidden="true" />}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.34} />
        <HeroScene ambient={ambient} audioLevel={audioLevel} scrollVelocityRef={scrollVelocityRef} />
      </Suspense>
    </Canvas>
  );
}
