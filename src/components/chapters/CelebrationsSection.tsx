"use client";

import React, { useState } from "react";
import { CELEBRATIONS, type CelebrationCard } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";

function CelebrationFlipCard({ card }: { card: CelebrationCard }) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (journeyStore.reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ rx: -ny * 5, ry: nx * 5 });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0 });
    journeyStore.setCelebrationTint(card.tint, 0);
  };

  const activateTint = () => {
    journeyStore.setCelebrationTint(card.tint, 0.85);
  };

  const toggleFlip = () => {
    setFlipped((v) => !v);
    activateTint();
    templeAudio.playSparkle(720);
  };

  return (
    <div
      className="perspective-1200 w-[280px] shrink-0 snap-center sm:w-[270px] lg:w-full"
      onMouseMove={handleMouseMove}
      onMouseEnter={activateTint}
      onMouseLeave={resetTilt}
      onFocus={activateTint}
    >
      <div
        className="preserve-3d relative h-[455px] w-full transition-transform duration-500 ease-out md:h-[420px] xl:h-[430px]"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
        }}
      >
        {/* FRONT FACE (matches celebrations.png) */}
        <article className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border border-[#dfca9f] bg-[#f8f1e3] text-[#3a181c] shadow-[0_24px_48px_rgba(5,4,15,0.55)]">
          <div>
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#e4d2ae]">
              <img
                src={card.image}
                alt={card.name}
                className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
            <div className="px-4 pt-3.5 pb-2">
              <h3 className="font-serif-display text-[23px] leading-tight font-medium text-[#3a181c]">
                {card.name}
              </h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#5e3835]">
                {card.meaning}
              </p>
            </div>
          </div>

          <div className="px-4 pb-3.5">
            <div className="border-t border-[#e1cfa9] pt-2.5 text-[11px] font-semibold text-[#472223]">
              <div>{card.date}</div>
              <div className="mt-0.5 text-[#754842]">{card.time}</div>
            </div>
            <div className="mt-2.5 border-t border-[#e1cfa9] pt-2.5">
              <button
                type="button"
                onClick={toggleFlip}
                aria-expanded={flipped}
                className="flex w-full items-center justify-between rounded-md border border-[#7e252c]/35 bg-[#7e252c]/10 px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-[#6b1a21] transition hover:bg-[#7e252c] hover:text-[#f9f1df] focus-visible:outline-2 focus-visible:outline-[#7e252c]"
              >
                <span>View venue &amp; dress code</span>
                <span aria-hidden="true">&rarr;</span>
              </button>
            </div>
          </div>
        </article>

        {/* REVERSE FACE (Venue, Dress Code, Silk Swatches) */}
        <article className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-hidden rounded-xl border border-[#dfca9f] bg-[#f3ead6] p-4 text-[#3a181c] shadow-[0_24px_48px_rgba(5,4,15,0.65)] md:p-4.5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#8a3539] uppercase">
              {card.date} · {card.time}
            </p>
            <h3 className="font-serif-display mt-1 text-2xl font-medium text-[#3a181c]">
              {card.name}
            </h3>

            <div className="mt-3 border-t border-[#dec9a0] pt-2.5">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#865f4b] uppercase">
                VENUE
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#421f20]">{card.venue}</p>
            </div>

            <div className="mt-2.5 border-t border-[#dec9a0] pt-2.5">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#865f4b] uppercase">
                DRESS CODE
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#421f20]">{card.dressCode}</p>
            </div>

            <div className="mt-2.5 border-t border-[#dec9a0] pt-2.5">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-[#865f4b] uppercase">
                SILK SWATCHES
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {card.swatches.map((sw) => (
                  <div key={sw.name} className="flex items-center gap-1.5">
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border border-black/20 shadow-sm"
                      style={{ backgroundColor: sw.hex }}
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-medium text-[#52302e]">{sw.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#dec9a0] pt-2.5">
            <button
              type="button"
              onClick={toggleFlip}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#611e27] px-3 py-2 text-[11px] font-semibold tracking-wide text-[#f9f1df] transition hover:bg-[#772530] focus-visible:outline-2 focus-visible:outline-[#7e252c]"
            >
              <span aria-hidden="true">&larr;</span>
              <span>Back to front</span>
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}

export function CelebrationsSection() {
  return (
    <div className="pointer-events-auto mx-auto flex w-full max-w-[1320px] flex-col items-center px-4 pt-12 md:pt-0 sm:px-6">
      <div className="mb-4 text-center sm:mb-5">
        <h2 className="font-serif-display text-shadow-temple text-4xl font-normal tracking-wide text-[#f9f1df] sm:text-5xl xl:text-6xl">
          The Celebrations
        </h2>
        <p className="font-serif-display text-shadow-temple mt-1 text-base italic text-[#e5d2af] sm:text-lg">
          Turn a card for the venue and dress code.
        </p>
      </div>

      <div className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto pb-4 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible">
        {CELEBRATIONS.map((card) => (
          <CelebrationFlipCard key={card.id} card={card} />
        ))}
      </div>
    </div>
  );
}
