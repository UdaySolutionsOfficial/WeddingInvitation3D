"use client";

import React, { useEffect, useState } from "react";
import { WEDDING_EVENT } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";

export function ThousandLampsOverlay() {
  const [waveStarted, setWaveStarted] = useState(
    journeyStore.thousandLampsWaveStart !== null
  );
  const [finished, setFinished] = useState(journeyStore.thousandLampsFinished);

  useEffect(() => {
    return journeyStore.subscribe(() => {
      setWaveStarted(journeyStore.thousandLampsWaveStart !== null);
      setFinished(journeyStore.thousandLampsFinished);
    });
  }, []);

  return (
    <div className="flex h-full w-full flex-col items-center justify-between px-4 py-10 text-center">
      {/* Top poetic heading */}
      <div className="pointer-events-none mt-4">
        <p className="text-[10px] tracking-[0.34em] text-[#d6be93] uppercase">
          A THOUSAND LAMPS
        </p>
        <h2 className="font-serif-display text-shadow-temple mt-1.5 text-3xl italic font-normal text-[#f8f0df] sm:text-5xl">
          From one flame, a thousand.
        </h2>
      </div>

      {/* Bottom Finale Sign-off & Return to Temple */}
      <div className="pointer-events-auto mb-2 flex max-w-xl flex-col items-center gap-4">
        {!waveStarted && (
          <button
            type="button"
            onClick={() => {
              journeyStore.startThousandLampsWave(performance.now() / 1000);
              templeAudio.playBell(0);
            }}
            className="rounded-full border border-[#e7c989]/60 bg-[#231012]/90 px-6 py-2.5 text-[11px] font-semibold tracking-[0.24em] text-[#f5dc9f] uppercase shadow-xl backdrop-blur-md transition hover:bg-[#3a1a1d]"
          >
            Light the first lamp
          </button>
        )}

        <div
          aria-live="polite"
          className={`transition-opacity duration-700 ${
            finished || waveStarted ? "opacity-100" : "opacity-85"
          }`}
        >
          <p className="text-[10px] font-medium tracking-[0.34em] text-[#d6be93] uppercase">
            {WEDDING_EVENT.eldersLine}
          </p>
          <p className="font-serif-display text-gold-gradient mt-1.5 text-4xl font-normal sm:text-6xl">
            {WEDDING_EVENT.coupleLine}
          </p>
          <p className="font-serif-display mt-1 text-base italic text-[#e4d2ae]">
            With love, the families of Srinu &amp; Madhavi
          </p>
          <p className="mt-1.5 text-[10px] tracking-[0.28em] text-[#cbb388] uppercase">
            {WEDDING_EVENT.fullDateLine}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              journeyStore.scrollToChapter(1);
            }}
            className="rounded-full border border-[#e7c989]/55 bg-[#1b0c0f]/90 px-6 py-2.5 text-[11px] font-semibold tracking-[0.22em] text-[#f4d799] uppercase shadow-lg backdrop-blur-md transition hover:border-[#f8e4b6] hover:bg-[#2c1317] focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
          >
            Return to the Temple
          </button>
        </div>
      </div>
    </div>
  );
}
