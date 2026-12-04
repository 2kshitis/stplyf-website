
"use client";

import { Component, type ReactNode, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

function NeuralSphere({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null);

  const { positions, connections } = useMemo(() => {
    const count = 850;
    const radius = 1.65;
    const points: number[] = [];
    const lines: number[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;

      points.push(
        Math.cos(theta) * r * radius,
        y * radius,
        Math.sin(theta) * r * radius
      );
    }

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = i * 3;
        const b = j * 3;

        const distance = Math.hypot(
          points[a] - points[b],
          points[a + 1] - points[b + 1],
          points[a + 2] - points[b + 2]
        );

        if (distance < 0.23) {
          lines.push(
            points[a],
            points[a + 1],
            points[a + 2],
            points[b],
            points[b + 1],
            points[b + 2]
          );
        }
      }
    }

    return {
      positions: new Float32Array(points),
      connections: new Float32Array(lines),
    };
  }, []);

  useFrame((state, delta) => {
    if (!group.current || reduced) return;

    group.current.rotation.y += delta * 0.12;

    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      state.pointer.y * 0.2,
      0.03
    );
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>

        <pointsMaterial
          color="#b5f542"
          size={0.027}
          transparent
          opacity={0.95}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[connections, 3]}
          />
        </bufferGeometry>

        <lineBasicMaterial
          color="#82c52b"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </lineSegments>

      <mesh>
        <sphereGeometry args={[1.15, 32, 32]} />
        <meshBasicMaterial
          color="#82c52b"
          wireframe
          transparent
          opacity={0.035}
        />
      </mesh>

      <mesh rotation={[Math.PI / 2.8, 0.3, 0]}>
        <torusGeometry args={[2.05, 0.005, 8, 128]} />
        <meshBasicMaterial
          color="#b5f542"
          transparent
          opacity={0.3}
        />
      </mesh>
    </group>
  );
}

class GraphicsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <div className="sphere-fallback" /> : this.props.children; }
}

export default function NeuralScene() {
  const reduced = useReducedMotion() ?? false;

  return (
    <div className="neural-scene" aria-hidden="true">
      <div className="neural-glow" />

      <GraphicsBoundary>
      <Canvas
        camera={{ position: [0, 0, 5.8], fov: 45 }}
        dpr={[1, 1.25]}
        frameloop={reduced ? "demand" : "always"}
        gl={{ alpha: true, antialias: false }}
        fallback={<div className="sphere-fallback" />}
      >
        <Float
          speed={reduced ? 0 : 1.2}
          rotationIntensity={reduced ? 0 : 0.15}
          floatIntensity={reduced ? 0 : 0.25}
        >
          <NeuralSphere reduced={reduced} />
        </Float>
      </Canvas>
      </GraphicsBoundary>
    </div>
  );
}
