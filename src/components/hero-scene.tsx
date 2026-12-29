"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScrollVelocity;

  void main() {
    vec3 transformed = position;
    float waveA = sin(position.y * 3.4 + uTime * 0.42 + uPointer.x * 0.7);
    float waveB = cos(position.x * 3.1 - uTime * 0.31 + uPointer.y * 0.7);
    float scrollWave = sin(position.z * 2.7 + uTime * 0.24) * uScrollVelocity * 0.006;
    transformed += normal * (waveA * 0.028 + waveB * 0.022 + scrollWave);
    vec4 modelPosition = modelMatrix * vec4(transformed, 1.0);
    vNormal = normalize(mat3(modelMatrix) * normal);
    vPosition = modelPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * modelPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;
  uniform float uAmbient;
  uniform float uAudio;
  uniform float uScrollVelocity;
  uniform vec2 uPointer;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(cameraPosition - vPosition);
    float rim = pow(1.0 - max(dot(normal, viewDirection), 0.0), 2.2);
    float directional = max(dot(normal, normalize(vec3(-0.42, 0.72, 0.56))), 0.0);
    float pulse = 0.5 + 0.5 * sin(uTime * 0.32 + vPosition.y * 1.4);
    float pointerGlow = 0.5 + 0.5 * sin(uPointer.x * 2.0 + uPointer.y * 1.4);
    vec3 deep = vec3(0.024, 0.055, 0.073);
    vec3 teal = vec3(0.16, 0.74, 0.70);
    vec3 ice = vec3(0.63, 0.88, 0.90);
    vec3 color = mix(deep, teal, 0.18 + directional * 0.42 + pulse * 0.06);
    color += ice * rim * (0.42 + uAmbient * 0.22 + pointerGlow * 0.08 + uAudio * 0.5);
    color += teal * clamp(uScrollVelocity * 0.35, 0.0, 0.28) * 0.32;
    color += teal * pow(max(dot(normal, normalize(vec3(0.8, -0.3, 0.5))), 0.0), 5.0) * 0.25;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export function HeroScene({ ambient, audioLevelRef, scrollVelocityRef }: { ambient: boolean; audioLevelRef: { current: number }; scrollVelocityRef: { current: number } }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const material = materialRef.current;
    if (material) {
      material.uniforms.uTime.value += Math.min(delta, 0.05);
      material.uniforms.uPointer.value.set(state.pointer.x, state.pointer.y);
      material.uniforms.uAudio.value = audioLevelRef.current;
      material.uniforms.uScrollVelocity.value = THREE.MathUtils.damp(
        material.uniforms.uScrollVelocity.value,
        scrollVelocityRef.current,
        3.2,
        delta
      );
      material.uniforms.uAmbient.value = THREE.MathUtils.damp(
        material.uniforms.uAmbient.value,
        ambient ? 1 : 0,
        2.2,
        delta
      );
    }
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.2,
        1.8,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.13,
        1.8,
        delta
      );
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[1.34, 5]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={{
            uTime: { value: 0 },
            uPointer: { value: new THREE.Vector2(0, 0) },
            uAmbient: { value: ambient ? 1 : 0 },
            uAudio: { value: 0 },
            uScrollVelocity: { value: 0 }
          }}
          wireframe={false}
        />
      </mesh>
      <mesh scale={1.48}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial color="#83d8d1" wireframe transparent opacity={0.11} />
      </mesh>
    </group>
  );
}
