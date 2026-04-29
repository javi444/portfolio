"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || !sliderRef.current) return;

    let ctx = gsap.context(() => {
      const slider = sliderRef.current!;
      
      // Calculate how far to translate to the left
      // We want the last card to stop near the right edge of the screen, or stop when the end of the slider hits the end of the viewport
      const getScrollAmount = () => {
        let sliderWidth = slider.scrollWidth;
        return -(sliderWidth - window.innerWidth);
      };

      const tween = gsap.to(slider, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${getScrollAmount() * -1}`, // The distance to scroll vertically is equal to the distance to translate horizontally
          pin: true,

          scrub: 1, // Smooth scrubbing, takes 1 second to "catch up" to the scrollbar
          invalidateOnRefresh: true, // Recalculates on window resize
        }
      });
    }, sectionRef);

    return () => ctx.revert(); // Cleanup GSAP on unmount
  }, []);

  return (
    <section ref={sectionRef} className="w-full h-screen bg-black overflow-hidden flex flex-col justify-center">
      <div className="container mx-auto px-6 mb-12 shrink-0">
        <h2 className="text-4xl md:text-5xl font-semibold text-white tracking-tight">
          What we do
        </h2>
      </div>
      
      {/* ScrollTrigger Horizontal Container */}
      <div className="w-full pl-6 md:pl-[calc(50vw-360px)] xl:pl-[calc(50vw-640px)]">
        
        {/* The Track that moves left */}
        <div ref={sliderRef} className="flex gap-6 w-max pb-10 pr-24">
          
          {/* Card 1: Art Direction */}
          <div className="group relative overflow-hidden w-[85vw] md:w-[420px] h-[550px] rounded-3xl flex flex-col items-center bg-gradient-to-br from-[#8d968b] to-[#606a5f] shadow-xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#8d968b]/20">
            <div className="absolute top-12 flex flex-col items-center">
              <div className="w-4 h-1 rounded-full bg-white/30 mb-6 transition-all duration-500 group-hover:w-8 group-hover:bg-white/50" />
              <h3 className="text-3xl font-medium text-white transition-transform duration-500 group-hover:scale-105">Art Direction</h3>
            </div>
            
            {/* Solid Elements */}
            <div className="absolute bottom-20 w-full flex justify-center px-8 relative h-full">
              <div className="absolute top-[40%] left-10 w-48 h-48 rounded-3xl bg-[#98a196] shadow-lg flex flex-col justify-between p-6 z-10 transition-transform duration-700 ease-out group-hover:-translate-y-6 group-hover:rotate-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-white" />
                  <span className="text-white text-sm font-medium">Consultation</span>
                </div>
                <span className="text-white text-4xl font-light self-end">01</span>
              </div>

              <div className="absolute top-[55%] right-10 w-48 h-48 rounded-3xl bg-[#717b70] shadow-xl flex flex-col justify-between p-6 rotate-12 z-0 transition-transform duration-700 ease-out delay-75 group-hover:-translate-y-4 group-hover:rotate-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 text-white">★</div>
                  <span className="text-white text-sm font-medium">Project Support</span>
                </div>
                <span className="text-white text-4xl font-light self-end">02</span>
              </div>
            </div>
          </div>

          {/* Card 2: Marketing */}
          <div className="group relative overflow-hidden w-[85vw] md:w-[420px] h-[550px] rounded-3xl flex flex-col items-center bg-gradient-to-br from-[#8278b8] via-[#5c88c7] to-[#12a6d5] shadow-xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#12a6d5]/20">
            <div className="absolute top-12 flex flex-col items-center">
              <div className="w-4 h-1 rounded-full bg-white/30 mb-6 transition-all duration-500 group-hover:w-8 group-hover:bg-white/50" />
              <h3 className="text-3xl font-medium text-white transition-transform duration-500 group-hover:scale-105">Marketing</h3>
            </div>

            <div className="absolute bottom-16 w-full flex justify-center items-end gap-6 px-12 h-64">
              <div className="flex flex-col items-center gap-4 transition-transform duration-500 ease-out group-hover:-translate-y-4">
                <div className="w-16 h-32 rounded-t-xl bg-[#6d96d2] shadow-lg" />
                <span className="text-white text-sm transition-opacity duration-300 opacity-70 group-hover:opacity-100">Jan</span>
              </div>
              <div className="flex flex-col items-center gap-4 transition-transform duration-500 ease-out delay-75 group-hover:-translate-y-8">
                <div className="w-16 h-20 rounded-t-xl bg-[#44a5d4] shadow-lg" />
                <span className="text-white text-sm transition-opacity duration-300 opacity-70 group-hover:opacity-100">Feb</span>
              </div>
              <div className="flex flex-col items-center gap-4 transition-transform duration-500 ease-out delay-150 group-hover:-translate-y-12">
                <div className="w-16 h-48 rounded-t-xl bg-[#a470df] shadow-lg flex items-start justify-center pt-4">
                  <span className="text-white font-medium">74%</span>
                </div>
                <span className="text-white font-bold text-sm">Mar</span>
              </div>
            </div>
          </div>

          {/* Card 3: Support */}
          <div className="group relative overflow-hidden w-[85vw] md:w-[420px] h-[550px] rounded-3xl flex flex-col items-center bg-gradient-to-br from-[#4dbb8a] to-[#04866b] shadow-xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#4dbb8a]/20">
            <div className="absolute top-12 flex flex-col items-center">
              <div className="w-4 h-1 rounded-full bg-white/30 mb-6 transition-all duration-500 group-hover:w-8 group-hover:bg-white/50" />
              <h3 className="text-3xl font-medium text-white transition-transform duration-500 group-hover:scale-105">Support</h3>
            </div>

            <div className="absolute bottom-24 w-full flex flex-col gap-4 px-12">
              <div className="flex items-center gap-4 transition-transform duration-700 ease-out group-hover:translate-x-4">
                <div className="w-2/5 h-8 rounded-full bg-[#62d29f] shadow-md flex items-center justify-end px-4">
                  <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-500">01 -</span>
                </div>
              </div>
              <div className="flex items-center gap-4 pl-12 transition-transform duration-700 ease-out delay-75 group-hover:-translate-x-2">
                <div className="w-3/5 h-8 rounded-full bg-[#35a87b] shadow-md flex items-center justify-end px-4">
                  <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-500">02 -</span>
                </div>
              </div>
              <div className="flex items-center gap-4 pl-24 transition-transform duration-700 ease-out delay-150 group-hover:translate-x-6">
                <div className="w-full h-8 rounded-full bg-[#1e9a6e] shadow-md flex items-center justify-end px-4">
                  <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-500">03 -</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Development */}
          <div className="group relative overflow-hidden w-[85vw] md:w-[420px] h-[550px] rounded-3xl flex flex-col items-center bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] shadow-xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#1e3a8a]/20">
            <div className="absolute top-12 flex flex-col items-center">
              <div className="w-4 h-1 rounded-full bg-white/30 mb-6 transition-all duration-500 group-hover:w-8 group-hover:bg-white/50" />
              <h3 className="text-3xl font-medium text-white transition-transform duration-500 group-hover:scale-105">Development</h3>
            </div>

            <div className="absolute bottom-16 w-full flex flex-col items-center gap-6 px-12 h-64 justify-end">
              <div className="flex gap-4 items-end transition-transform duration-700 ease-out group-hover:-translate-y-4">
                <div className="w-24 h-24 rounded-2xl bg-[#3b82f6] shadow-lg flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-[#93c5fd]" />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="w-16 h-10 rounded-xl bg-[#60a5fa] shadow-md transition-transform duration-500 group-hover:translate-x-2" />
                  <div className="w-20 h-10 rounded-xl bg-[#60a5fa] shadow-md transition-transform duration-500 delay-75 group-hover:translate-x-4" />
                </div>
              </div>
              <div className="w-48 h-12 rounded-xl bg-[#2563eb] shadow-lg transition-transform duration-700 ease-out group-hover:scale-105" />
            </div>
          </div>

          {/* Card 5: UX/UI Design */}
          <div className="group relative overflow-hidden w-[85vw] md:w-[420px] h-[550px] rounded-3xl flex flex-col items-center bg-gradient-to-br from-[#be123c] to-[#e11d48] shadow-xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#be123c]/20">
            <div className="absolute top-12 flex flex-col items-center">
              <div className="w-4 h-1 rounded-full bg-white/30 mb-6 transition-all duration-500 group-hover:w-8 group-hover:bg-white/50" />
              <h3 className="text-3xl font-medium text-white transition-transform duration-500 group-hover:scale-105">UX/UI Design</h3>
            </div>

            <div className="absolute bottom-16 w-full flex justify-center items-end px-12 h-64 perspective-1000">
              <div className="relative w-48 h-48">
                <div className="absolute inset-0 rounded-2xl bg-[#fb7185] shadow-lg transform transition-transform duration-700 ease-out group-hover:-translate-y-8 group-hover:-translate-x-4 group-hover:-rotate-6 z-20 flex flex-col p-4 gap-2">
                  <div className="w-full h-4 bg-white/40 rounded-full" />
                  <div className="w-2/3 h-4 bg-white/40 rounded-full" />
                </div>
                <div className="absolute inset-0 top-4 left-4 rounded-2xl bg-[#f43f5e] shadow-lg transform transition-transform duration-700 ease-out z-10" />
                <div className="absolute inset-0 top-8 left-8 rounded-2xl bg-[#e11d48] shadow-lg transform transition-transform duration-700 ease-out group-hover:translate-y-4 group-hover:translate-x-4 group-hover:rotate-3 z-0" />
              </div>
            </div>
          </div>

          {/* Card 6: SEO Optimization */}
          <div className="group relative overflow-hidden w-[85vw] md:w-[420px] h-[550px] rounded-3xl flex flex-col items-center bg-gradient-to-br from-[#c2410c] to-[#ea580c] shadow-xl transition-transform duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#c2410c]/20">
            <div className="absolute top-12 flex flex-col items-center">
              <div className="w-4 h-1 rounded-full bg-white/30 mb-6 transition-all duration-500 group-hover:w-8 group-hover:bg-white/50" />
              <h3 className="text-3xl font-medium text-white transition-transform duration-500 group-hover:scale-105">SEO Optimization</h3>
            </div>

            <div className="absolute bottom-20 w-full flex justify-center items-end gap-2 px-12 h-64">
              <div className="w-12 h-16 rounded-t-xl bg-[#fb923c] shadow-lg transition-transform duration-500 group-hover:scale-y-110 origin-bottom" />
              <div className="w-12 h-24 rounded-t-xl bg-[#f97316] shadow-lg transition-transform duration-500 delay-75 group-hover:scale-y-110 origin-bottom" />
              <div className="w-12 h-36 rounded-t-xl bg-[#ea580c] shadow-lg transition-transform duration-500 delay-150 group-hover:scale-y-110 origin-bottom" />
              <div className="w-12 h-48 rounded-t-xl bg-[#c2410c] shadow-lg flex items-start justify-center pt-4 transition-transform duration-500 delay-200 group-hover:scale-y-125 origin-bottom">
                 <div className="w-4 h-4 rounded-full bg-white mt-2 animate-pulse" />
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
