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

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SplitType from "split-type";
import { initGlassSphere } from "./glass-sphere";
import LoadingScreen from "./loading-screen";

export default function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isLoadingScreenDone, setIsLoadingScreenDone] = useState(false);

  // 1. Initialize Vanilla Three.js Scene
  useEffect(() => {
    let cleanupThreeJs: (() => void) | undefined;
    if (canvasContainerRef.current) {
      cleanupThreeJs = initGlassSphere(canvasContainerRef.current, {
        onLoad: () => setIsModelLoaded(true)
      });
    }

    return () => {
      if (cleanupThreeJs) cleanupThreeJs();
    };
  }, []);

  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // 2. Initialize GSAP text animations IMMEDIATELY but pause them
  useEffect(() => {
    if (!titleRef.current || !textRef.current) return;

    const splitTitle = new SplitType(titleRef.current, { types: "chars" });
    const chars = splitTitle.chars;

    let ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      tlRef.current = tl;

      tl.fromTo(
        chars,
        {
          yPercent: 120,
          opacity: 0,
          rotateX: -90,
          rotateY: 10,
          scale: 0.9,
          filter: "blur(10px)",
        },
        {
          yPercent: 0,
          opacity: 1,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          filter: "blur(0px)",
          stagger: {
            amount: 0.8,
            from: "start",
            ease: "power2.out"
          },
          duration: 1.6,
          ease: "expo.out",
          transformOrigin: "bottom center -50",
        },
        0 // Start at 0 seconds
      );

      tl.fromTo(
        textRef.current,
        {
          x: 40,
          opacity: 0,
          filter: "blur(8px)",
        },
        {
          x: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.5,
          ease: "power3.out",
        },
        0.6 // Start at 0.6 seconds (overlap)
      );
    });

    return () => {
      ctx.revert(); 
      splitTitle.revert();
    };
  }, []);

  // 3. Play animations when loading screen is completely finished
  useEffect(() => {
    if (isLoadingScreenDone && tlRef.current) {
      tlRef.current.play();
    }
  }, [isLoadingScreenDone]);

  return (
    <section className="relative w-full h-screen bg-black overflow-hidden flex items-center">
      <div style={{ display: isLoadingScreenDone ? 'none' : 'block' }}>
        <LoadingScreen 
          isModelLoaded={isModelLoaded} 
          onFinish={() => setIsLoadingScreenDone(true)} 
        />
      </div>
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
