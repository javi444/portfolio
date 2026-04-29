"use client";

if (typeof window !== "undefined") {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (typeof args[0] === "string" && (
      args[0].includes("THREE.Clock:") || 
      args[0].includes("THREE.WebGLProgram: Program Info Log:") ||
      args[0].includes("warning X4122")
    )) {
      return; // Suppress these specific warnings
    }
    originalWarn(...args);
  };
}

import { useEffect, useRef } from "react";
import gsap from "gsap";
import SplitType from "split-type";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { GlassSphere } from "./glass-sphere";

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!titleRef.current || !textRef.current) return;

    // Split the text into characters
    const splitTitle = new SplitType(titleRef.current, { types: "chars" });
    const chars = splitTitle.chars;

    // Create GSAP context for easy cleanup
    let ctx = gsap.context(() => {
      // Animate characters (SplitText alternative)
      gsap.fromTo(
        chars,
        {
          y: 100,
          opacity: 0,
          rotateX: -90,
        },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          stagger: 0.05,
          duration: 1.2,
          ease: "power4.out",
          transformOrigin: "bottom center",
        }
      );

      // Animate description
      gsap.fromTo(
        textRef.current,
        {
          x: 50,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          delay: 0.8,
          ease: "power3.out",
        }
      );
    });

    return () => {
      ctx.revert(); // Cleanup GSAP animations
      splitTitle.revert(); // Cleanup SplitType DOM changes
    };
  }, []);

  return (
    <section className="relative w-full h-screen bg-black overflow-hidden flex items-center">
      {/* 3D Background Container - Positioned on the right */}
      <div className="absolute right-0 top-0 w-full md:w-1/2 h-full z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
          <ambientLight intensity={1.5} />
          <directionalLight position={[10, 10, 10]} intensity={2} />
          {/* Procedural Environment to avoid external HDR fetch errors and give a premium studio reflection */}
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 2, 0, 0]}>
              <Lightformer intensity={4} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={[10, 10, 1]} />
              <Lightformer intensity={2} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={[10, 2, 1]} />
              <Lightformer intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[20, 2, 1]} />
              <Lightformer type="ring" intensity={2} rotation-y={Math.PI / 2} position={[-0.1, -1, -5]} scale={10} />
            </group>
          </Environment>
          <GlassSphere />
        </Canvas>
      </div>

      {/* Foreground Content */}
      <div className="container mx-auto px-6 relative z-10 w-full pointer-events-none">
        <div className="flex flex-col md:flex-row items-center w-full">
          {/* Left Side: Title and Description */}
          <div className="w-full md:w-1/2 text-left pointer-events-auto" style={{ perspective: "1000px" }}>
            <h1 
              ref={titleRef} 
              className="text-6xl md:text-8xl font-bold text-white tracking-tighter"
              style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0% 100%)" }}
            >
              Creative<br />Developer
            </h1>
            <p ref={textRef} className="mt-8 text-zinc-400 text-lg md:text-xl font-light leading-relaxed max-w-md">
              Crafting immersive digital experiences through elegant code, modern design, and cutting-edge web technologies.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
