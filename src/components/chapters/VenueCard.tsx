"use client";

import React, { useState } from "react";
import { RotateCcw, RotateCw, Plus, Minus } from "lucide-react";
import { VENUE_DETAILS } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";

export function VenueCard() {
  const [travelOpen, setTravelOpen] = useState(false);

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col-reverse items-center justify-between px-4 pt-14 pb-4 md:flex-row md:items-center md:justify-between md:pt-0 md:pb-0">
      {/* Diorama Rotation Controls (bottom on mobile, bottom-left under diorama on desktop) */}
      <div className="pointer-events-auto flex items-center gap-2 self-center rounded-full border border-[#d6b36c]/40 bg-[#1c0c10]/85 px-3.5 py-1.5 text-[11px] tracking-wide text-[#f0dab0] shadow-xl backdrop-blur-md md:mt-80 md:ml-14">
        <button
          type="button"
          onClick={() => journeyStore.rotateVenue(-0.65)}
          aria-label="Rotate venue model left"
          className="rounded-full p-1 text-[#e6c88a] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
        <span className="px-1 font-medium">Drag to rotate</span>
        <button
          type="button"
          onClick={() => journeyStore.rotateVenue(0.65)}
          aria-label="Rotate venue model right"
          className="rounded-full p-1 text-[#e6c88a] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Cream Venue Details Card (compact upper half on mobile, right column on desktop) */}
      <aside className="pointer-events-auto w-full max-w-[335px] rounded-2xl border border-[#e3d1ab] bg-[#f8f1e3] p-4 text-[#3a181c] shadow-[0_24px_54px_rgba(0,0,0,0.6)] md:max-w-[390px] md:p-7">
        <div className="flex items-center gap-2.5">
          <span className="h-px w-6 bg-[#9b6b59]" aria-hidden="true" />
          <span className="text-[10px] font-semibold tracking-[0.25em] text-[#7c3737] uppercase">
            {VENUE_DETAILS.eyebrow}
          </span>
        </div>

        <h2 className="font-serif-display mt-2 text-[24px] leading-[1.08] font-normal text-[#361518] md:mt-3 md:text-[38px]">
          {VENUE_DETAILS.name}
        </h2>

        <p className="font-serif-display mt-1.5 text-[13px] leading-snug text-[#683e3b] md:mt-2.5 md:text-base">
          {VENUE_DETAILS.address}
        </p>

        <div className="mt-3 space-y-2 md:mt-5 md:space-y-2.5">
          <a
            href={VENUE_DETAILS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-md bg-[#611e27] px-4 py-2 text-center text-xs font-semibold tracking-wider text-[#f9f1df] transition hover:bg-[#772530] focus-visible:outline-2 focus-visible:outline-[#611e27] md:py-3"
          >
            Open in Google Maps
          </a>

          <div className="grid grid-cols-2 gap-2 md:gap-2.5">
            <a
              href={VENUE_DETAILS.phoneHref}
              className="block rounded-md border border-[#d8c49e] bg-transparent px-3 py-1.5 text-center text-xs font-semibold text-[#471f22] transition hover:bg-[#efe3cb] focus-visible:outline-2 focus-visible:outline-[#611e27] md:py-2.5"
            >
              Call
            </a>
            <a
              href={VENUE_DETAILS.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md border border-[#d8c49e] bg-transparent px-3 py-1.5 text-center text-xs font-semibold text-[#471f22] transition hover:bg-[#efe3cb] focus-visible:outline-2 focus-visible:outline-[#611e27] md:py-2.5"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <p className="font-serif-display mt-2.5 text-xs italic text-[#734a45] md:mt-4 md:text-sm">
          {VENUE_DETAILS.contactText}
        </p>

        <div className="mt-2.5 border-t border-[#e0cea9] pt-2 md:mt-4 md:pt-3">
          <button
            type="button"
            onClick={() => setTravelOpen((v) => !v)}
            aria-expanded={travelOpen}
            className="flex w-full items-center justify-between text-xs font-semibold text-[#4a2224] transition hover:text-[#7c262e] focus-visible:outline-2 focus-visible:outline-[#611e27]"
          >
            <span>Travel &amp; stay</span>
            {travelOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>

          {travelOpen && (
            <ul className="mt-2.5 space-y-1.5 text-[11.5px] leading-relaxed text-[#5c3634]">
              {VENUE_DETAILS.travelNotes.map((note, idx) => (
                <li key={idx}>• {note}</li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
