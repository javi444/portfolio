"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

interface LoadingScreenProps {
  isModelLoaded: boolean;
  onFinish: () => void;
}

export default function LoadingScreen({ isModelLoaded, onFinish }: LoadingScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const [isCounterDone, setIsCounterDone] = useState(false);

  useEffect(() => {
    if (!counterRef.current) return;

    const counterObj = { value: 1 };
    
    // Animate from 1 to 100 over a smooth duration
    const tween = gsap.to(counterObj, {
      value: 100,
      duration: 2.2, // Gives the loading a nice premium feel, not too fast
      ease: "power3.inOut",
      onUpdate: () => {
        if (counterRef.current) {
          // Format with leading zeros or just numbers. User requested 1 to 100.
          counterRef.current.textContent = Math.round(counterObj.value).toString();
        }
      },
      onComplete: () => {
        setIsCounterDone(true);
      }
    });

    return () => {
      tween.kill();
    };
  }, []);

  useEffect(() => {
    // When both the minimum animation time has elapsed and the 3D model has rendered its first frame
    if (isCounterDone && isModelLoaded && containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 1,
        ease: "power3.inOut",
        onComplete: onFinish
      });
    }
  }, [isCounterDone, isModelLoaded, onFinish]);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
    >
      <div className="flex items-end text-white" style={{ perspective: "1000px" }}>
        {/* Usando la fuente general, pero aplicando pesos para el contraste */}
        <span 
          ref={counterRef} 
          className="text-8xl md:text-[15rem] font-bold leading-none tracking-tighter"
        >
          1
        </span>
        {/* Minimalist % symbol to accompany the number */}
        <span className="text-3xl md:text-6xl font-light mb-2 md:mb-6 ml-2 text-zinc-500">
          %
        </span>
      </div>
    </div>
  );
}
