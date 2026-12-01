"use client";

import React, { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { STORY_MOMENTS } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";

interface StoryGalleryModalProps {
  open: boolean;
  initialIndex: number;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

export function StoryGalleryModal({
  open,
  initialIndex,
  triggerRef,
  onClose,
}: StoryGalleryModalProps) {
  const [idx, setIdx] = React.useState(initialIndex);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setIdx(initialIndex);
  }, [initialIndex, open]);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        triggerRef.current?.focus();
      } else if (e.key === "ArrowLeft") {
        setIdx((v) => (v - 1 + STORY_MOMENTS.length) % STORY_MOMENTS.length);
      } else if (e.key === "ArrowRight") {
        setIdx((v) => (v + 1) % STORY_MOMENTS.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  const moment = STORY_MOMENTS[idx] ?? STORY_MOMENTS[0];

  const handleClose = () => {
    journeyStore.closeGallery();
    onClose();
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Our Story Photograph Gallery"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#d6b36c]/35 bg-[#1b0b0f] text-[#f8f0df] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#d6b36c]/20 px-5 py-3.5">
          <div>
            <p className="text-[10px] tracking-[0.26em] text-[#d4a95c] uppercase">
              {moment.eyebrow}
            </p>
            <h3 className="font-serif-display text-2xl text-[#fff3d6]">{moment.title}</h3>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleClose}
            aria-label="Close photograph gallery"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d6b36c]/35 text-[#e6c88a] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative flex aspect-[4/3] max-h-[60vh] w-full items-center justify-center bg-[#0f0608]">
          <img
            src={moment.image}
            alt={moment.alt}
            className="h-full w-full object-contain"
          />
          <button
            type="button"
            onClick={() => setIdx((v) => (v - 1 + STORY_MOMENTS.length) % STORY_MOMENTS.length)}
            aria-label="Previous photograph"
            className="absolute left-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#d6b36c]/40 bg-[#1b0b0f]/80 text-[#efd59f] transition hover:bg-[#31131b] focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((v) => (v + 1) % STORY_MOMENTS.length)}
            aria-label="Next photograph"
            className="absolute right-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#d6b36c]/40 bg-[#1b0b0f]/80 text-[#efd59f] transition hover:bg-[#31131b] focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d6b36c]/20 px-5 py-3.5 text-sm">
          <p className="font-serif-display text-lg italic text-[#ead6b0]">{moment.copy}</p>
          <span className="text-xs tracking-[0.2em] text-[#d4a95c]">
            {idx + 1} / {STORY_MOMENTS.length}
          </span>
        </div>
      </div>
    </div>
  );
}
