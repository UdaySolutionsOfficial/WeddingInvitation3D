"use client";

import React, { useEffect, useState } from "react";
import { FEAST_MENU } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";

export function FeastOverlay() {
  const [servedCount, setServedCount] = useState(journeyStore.servedCount);

  useEffect(() => {
    return journeyStore.subscribe(() => {
      setServedCount(journeyStore.servedCount);
    });
  }, []);

  const currentDish = servedCount > 0 ? FEAST_MENU[servedCount - 1] : null;
  const isFull = servedCount >= FEAST_MENU.length;

  const handleServe = () => {
    if (isFull) {
      journeyStore.clearLeaf();
      templeAudio.playSparkle(440);
    } else {
      journeyStore.serveNextDish(FEAST_MENU.length);
      templeAudio.playSparkle(520 + journeyStore.servedCount * 35);
    }
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-between px-4 py-8 text-center">
      {/* Top Feast Heading */}
      <div className="pointer-events-none mt-2">
        <p className="text-[10px] tracking-[0.34em] text-[#d6be93] uppercase">
          BANANA LEAF FEAST
        </p>
        <h2 className="font-serif-display text-shadow-temple mt-1 text-2xl italic font-normal text-[#f8f0df] sm:text-4xl">
          {servedCount === 0
            ? "A traditional feast awaits on the banana leaf."
            : isFull
            ? "The leaf is full. Please, eat well."
            : "Every dish in its sacred place."}
        </h2>
      </div>

      {/* Bottom Live Course Readout & Serve / Clear Leaf Action */}
      <div className="pointer-events-auto mb-2 flex flex-col items-center">
        <div aria-live="polite" className="min-h-[82px]">
          <p className="text-[11px] tracking-[0.26em] text-[#d6be93]">
            {servedCount} / {FEAST_MENU.length}
          </p>
          <h3 className="font-serif-display text-shadow-temple mt-0.5 text-3xl font-normal text-[#f8f0df] sm:text-4xl">
            {currentDish ? currentDish.name : "Traditional Banana Leaf"}
          </h3>
          <p className="font-serif-display text-shadow-temple mt-0.5 text-base italic text-[#dfd0b1]">
            {currentDish
              ? currentDish.description
              : "Tap the leaf or press below to begin serving."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleServe}
          className="mt-3 rounded border border-[#d6b36c]/45 bg-[#1a110d]/85 px-6 py-2.5 text-[11px] font-medium tracking-[0.24em] text-[#f1dbb0] uppercase shadow-lg backdrop-blur-md transition hover:border-[#efd59f] hover:bg-[#2a1a13] focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
        >
          {isFull ? "CLEAR THE LEAF" : "SERVE NEXT DISH"}
        </button>
      </div>
    </div>
  );
}
