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
import { initGlassSphere } from "./glass-sphere";

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 1. Initialize GSAP text animations
    if (!titleRef.current || !textRef.current) return;

    const splitTitle = new SplitType(titleRef.current, { types: "chars" });
    const chars = splitTitle.chars;

    let ctx = gsap.context(() => {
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

    // 2. Initialize Vanilla Three.js Scene
    let cleanupThreeJs: (() => void) | undefined;
    if (canvasContainerRef.current) {
      cleanupThreeJs = initGlassSphere(canvasContainerRef.current);
    }

    return () => {
      ctx.revert(); 
      splitTitle.revert();
      if (cleanupThreeJs) cleanupThreeJs();
    };
  }, []);

  return (
    <section className="relative w-full h-screen bg-black overflow-hidden flex items-center">
      {/* 3D Background Container - Positioned on the right */}
      <div 
        ref={canvasContainerRef}
        className="absolute right-0 top-0 w-full md:w-1/2 h-full z-0 pointer-events-none"
      />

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
