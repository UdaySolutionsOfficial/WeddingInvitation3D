"use client";

import React, { useEffect, useState } from "react";
import { X, Volume2, VolumeX, Sparkles } from "lucide-react";
import { CHAPTERS, WEDDING_EVENT } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";

interface ChapterMenuProps {
  open: boolean;
  activeIndex: number;
  onClose: () => void;
  onSelect: (index: number) => void;
}

export function ChapterMenu({ open, activeIndex, onClose, onSelect }: ChapterMenuProps) {
  const [reducedMotion, setReducedMotion] = useState(journeyStore.reducedMotion);
  const [muted, setMuted] = useState(templeAudio.isMuted());

  useEffect(() => {
    const unsubAudio = templeAudio.subscribe((m) => setMuted(m));
    return unsubAudio;
  }, []);

  useEffect(() => {
    if (!open) return;
    journeyStore.setScrollPaused(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      journeyStore.setScrollPaused(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const toggleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    journeyStore.reducedMotion = next;
    journeyStore.emit();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chapter Navigation"
      className="fixed inset-0 z-50 flex items-center justify-start bg-black/70 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-r border-[#d6b36c]/25 bg-[#19090d]/95 p-7 text-[#f8f0df] shadow-2xl">
        <div>
          <div className="flex items-center justify-between border-b border-[#d6b36c]/20 pb-5">
            <div>
              <p className="text-[10px] tracking-[0.28em] text-[#d4a95c] uppercase">
                THE TEMPLE WALK
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-medium text-[#f7e7c4]">
                {WEDDING_EVENT.coupleLine}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chapter menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6b36c]/30 text-[#e6c88a] transition hover:bg-[#d6b36c]/15 focus-visible:outline-2 focus-visible:outline-[#efd59f]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ol className="mt-5 space-y-1.5">
            {CHAPTERS.map((chapter, idx) => {
              const active = idx === activeIndex;
              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(idx)}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left transition ${
                      active
                        ? "bg-[#5a1522]/75 text-[#fff2d2] ring-1 ring-[#d6b36c]/45"
                        : "text-[#dcc6a0]/80 hover:bg-white/5 hover:text-[#f8f0df]"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-5 text-[11px] font-medium tracking-wider text-[#d4a95c]/80">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="font-serif-display text-lg tracking-wide">
                        {chapter.title}
                      </span>
                    </span>
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#f4cb78] shadow-[0_0_8px_#f4cb78]" />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-6 space-y-3 border-t border-[#d6b36c]/20 pt-5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => templeAudio.toggle()}
              className="flex flex-1 items-center justify-center gap-2 rounded border border-[#d6b36c]/30 px-3 py-2 text-[11px] tracking-[0.16em] text-[#e6c88a] uppercase transition hover:bg-white/5"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span>{muted ? "Sound Off" : "Sound On"}</span>
            </button>
            <button
              type="button"
              onClick={toggleReducedMotion}
              aria-pressed={reducedMotion}
              className="flex flex-1 items-center justify-center gap-2 rounded border border-[#d6b36c]/30 px-3 py-2 text-[11px] tracking-[0.16em] text-[#e6c88a] uppercase transition hover:bg-white/5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{reducedMotion ? "Gentle Motion" : "Full Motion"}</span>
            </button>
          </div>
          <p className="text-center text-[11px] tracking-[0.2em] text-[#c7aa76]/70 uppercase">
            {WEDDING_EVENT.dateLine}
          </p>
        </div>
      </div>
    </div>
  );
}
