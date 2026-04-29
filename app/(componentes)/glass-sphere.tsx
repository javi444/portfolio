"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";
import { createNoise3D } from "simplex-noise";

export function GlassSphere() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Use simplex noise for smooth 3D displacement
  const noise3D = useMemo(() => createNoise3D(), []);

  // Store original positions for calculating displacement
  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.2, 128); // High detail for smooth deformation
    geo.computeVertexNormals();
    return geo;
  }, []);

  const positions = useMemo(() => {
    return geometry.attributes.position.clone();
  }, [geometry]);

  useFrame((state) => {
    if (!meshRef.current) return;

    // Automatic rotation
    meshRef.current.rotation.y += 0.005;
    meshRef.current.rotation.x += 0.002;

    const time = state.clock.getElapsedTime();
    const positionAttribute = meshRef.current.geometry.attributes.position;
    const vertex = new THREE.Vector3();

    // CPU-based displacement for simplicity and compatibility with MeshTransmissionMaterial
    for (let i = 0; i < positionAttribute.count; i++) {
      vertex.fromBufferAttribute(positions, i);

      // Calculate noise based on original position and time
      const noise = noise3D(
        vertex.x * 0.8 + time * 0.2,
        vertex.y * 0.8 + time * 0.3,
        vertex.z * 0.8 + time * 0.2
      );

      // Displace along the normal (which is the same as normalized position for a sphere)
      const displacement = 0.3 * noise; // Displacement strength
      vertex.normalize().multiplyScalar(1.2 + displacement); // Base radius 1.2

      positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }

    positionAttribute.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <MeshTransmissionMaterial
        backside
        samples={4}
        thickness={0.5}
        chromaticAberration={0.05}
        anisotropy={0.1}
        distortion={0.2}
        distortionScale={0.5}
        temporalDistortion={0.1}
        ior={1.5}
        color="#ffffff"
        attenuationDistance={1}
        attenuationColor="#ffffff"
        transmission={1}
        roughness={0.1}
        clearcoat={1}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}
