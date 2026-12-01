"use client";

import React, { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";
import { ChapterMenu } from "./ChapterMenu";

export function GlobalHud() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [phase, setPhase] = useState(journeyStore.phase);
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubStore = journeyStore.subscribe(() => {
      setActiveIndex(journeyStore.activeChapterIndex);
      setPhase(journeyStore.phase);
    });
    const unsubAudio = templeAudio.subscribe((m) => setMuted(m));
    return () => {
      unsubStore();
      unsubAudio();
    };
  }, []);

  // Custom circular golden cursor ring on desktop fine-pointer
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (!isFine) return;

    let raf = 0;
    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const tick = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${cx - 14}px, ${cy - 14}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const handleToggleSound = () => {
    templeAudio.toggle();
  };

  return (
    <>
      {/* Custom subtle gold cursor ring */}
      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 hidden h-7 w-7 rounded-full border border-[#e6c88a]/55 md:block"
        style={{ transition: "opacity 0.25s ease" }}
      />

      {/* Top Left Monogram Badge (opens Chapter Menu) */}
      <div
        className={`fixed top-5 left-5 z-40 transition-opacity duration-700 ${
          phase === "LOADING" ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open chapter navigation menu"
          className="font-serif-display flex items-center gap-1.5 rounded-md border border-[#d6b36c]/35 bg-[#1b0b0f]/80 px-4 py-1.5 text-sm tracking-[0.18em] text-[#efd59f] shadow-lg backdrop-blur-md transition hover:border-[#efd59f]/70 hover:bg-[#2a1117]/90 focus-visible:outline-2 focus-visible:outline-[#efd59f]"
        >
          <span>S</span>
          <span className="italic text-[#d4a95c]">&amp;</span>
          <span>M</span>
        </button>
      </div>

      {/* Top Right Sound Toggle */}
      <div
        className={`fixed top-5 right-5 z-40 transition-opacity duration-700 ${
          phase === "LOADING" ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={!muted}
          aria-label={muted ? "Turn temple sound on" : "Mute temple sound"}
          className="flex items-center gap-2.5 rounded-md border border-[#d6b36c]/35 bg-[#1b0b0f]/80 px-3.5 py-2 text-[11px] font-medium tracking-[0.22em] text-[#efd59f] uppercase shadow-lg backdrop-blur-md transition hover:border-[#efd59f]/70 hover:bg-[#2a1117]/90 focus-visible:outline-2 focus-visible:outline-[#efd59f]"
        >
          <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
            <span
              className={`w-[2px] rounded-full bg-[#e6c88a] ${
                muted ? "h-1.5 opacity-45" : "h-3 animate-eq-1"
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-[#e6c88a] ${
                muted ? "h-2.5 opacity-45" : "h-3 animate-eq-2"
              }`}
            />
            <span
              className={`w-[2px] rounded-full bg-[#e6c88a] ${
                muted ? "h-1 opacity-45" : "h-3 animate-eq-3"
              }`}
            />
          </span>
          <span>{muted ? "SOUND" : "SOUND ON"}</span>
        </button>
      </div>

      {/* Right Edge Vertical Chapter Progress Rail */}
      <nav
        aria-label="Invitation chapters"
        className={`fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex transition-opacity duration-700 ${
          activeIndex === 0 && phase === "LOADING"
            ? "opacity-0 pointer-events-none"
            : "opacity-100"
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 w-px bg-[#d6b36c]/25"
        />
        {CHAPTERS.map((chapter, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => journeyStore.scrollToChapter(idx)}
              aria-label={`Jump to ${chapter.title}`}
              aria-current={isActive ? "step" : undefined}
              className="group relative flex h-4 w-4 items-center justify-center focus-visible:outline-2 focus-visible:outline-[#efd59f]"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-2.5 w-2.5 bg-[#f4cb78] shadow-[0_0_12px_rgba(244,203,120,0.95)]"
                    : "h-1.5 w-1.5 border border-[#d6b36c]/50 bg-[#1b0b0f]/75 group-hover:scale-125 group-hover:border-[#f4cb78]"
                }`}
              />
              <span className="pointer-events-none absolute right-6 whitespace-nowrap rounded bg-[#1b0b0f]/90 px-2 py-0.5 text-[10px] tracking-[0.16em] text-[#efd59f] uppercase opacity-0 shadow-md ring-1 ring-[#d6b36c]/30 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                {chapter.title}
              </span>
            </button>
          );
        })}
      </nav>

      <ChapterMenu
        open={menuOpen}
        activeIndex={activeIndex}
        onClose={() => setMenuOpen(false)}
        onSelect={(idx) => {
          setMenuOpen(false);
          requestAnimationFrame(() => {
            journeyStore.scrollToChapter(idx);
          });
        }}
      />
    </>
  );
}
