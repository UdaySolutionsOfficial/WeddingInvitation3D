"use client";

import React, { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  CHAPTERS,
  FAMILY_SCROLLS,
  STORY_MOMENTS,
  WEDDING_EVENT,
} from "@/data/wedding";
import { journeyStore, type ChapterBound, type JourneyPhase } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";
import { TempleCanvas } from "./three/TempleCanvas";
import { GlobalHud } from "./ui/GlobalHud";
import { CelebrationsSection } from "./chapters/CelebrationsSection";
import { VenueCard } from "./chapters/VenueCard";
import { RsvpShrinePanel } from "./chapters/RsvpShrinePanel";
import { BlessingsOverlay } from "./chapters/BlessingsOverlay";
import { MuhurthamOverlay } from "./chapters/MuhurthamOverlay";
import { FeastOverlay } from "./chapters/FeastOverlay";
import { ThousandLampsOverlay } from "./chapters/ThousandLampsOverlay";
import { StoryGalleryModal } from "./chapters/StoryGalleryModal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function railPosition(scrollY: number, bounds: ChapterBound[]): {
  progress: number;
  activeIdx: number;
} {
  if (bounds.length === 0) return { progress: -1, activeIdx: 0 };
  const first = bounds[0];
  if (scrollY <= first.start) return { progress: -1, activeIdx: 0 };

  let active = bounds[0];
  for (let i = 0; i < bounds.length; i++) {
    if (scrollY >= bounds[i].start) {
      active = bounds[i];
    } else {
      break;
    }
  }

  let frac = 0;
  if (active.hasStickySpan && active.stickyEnd > active.start) {
    if (scrollY <= active.stickyEnd) {
      frac =
        ((scrollY - active.start) / Math.max(1, active.stickyEnd - active.start)) * 0.9;
    } else {
      frac =
        0.9 +
        ((scrollY - active.stickyEnd) / Math.max(1, active.end - active.stickyEnd)) * 0.1;
    }
  } else {
    frac = (scrollY - active.start) / Math.max(1, active.end - active.start);
  }
  const clampedFrac = Math.min(1, Math.max(0, frac));
  // Continuous -1 .. 14 progress matching CHAPTERS[0..14] with zero skip/gap!
  return {
    progress: active.index - 1 + clampedFrac,
    activeIdx: active.index,
  };
}

export function WeddingExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const lenisRef = useRef<Lenis | null>(null);
  const galleryTriggerRef = useRef<HTMLButtonElement>(null);

  const [phase, setPhase] = useState<JourneyPhase>(journeyStore.phase);
  const [activeIndex, setActiveIndex] = useState(0);
  const [storyIndex, setStoryIndex] = useState(1);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [ascentLineIdx, setAscentLineIdx] = useState<0 | 1>(0);

  // Sync reduced motion system preference
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    journeyStore.reducedMotion = mq.matches;
    const onChange = () => {
      journeyStore.reducedMotion = mq.matches;
      journeyStore.emit();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Opening readiness sequence (pseudocode lines 45-68)
  useEffect(() => {
    const startedAt = performance.now();
    const minIntroMs = 600;
    const timeoutMs = 2000;

    const tryReveal = (force = false) => {
      const elapsed = performance.now() - startedAt;
      const ready = journeyStore.introReady && journeyStore.templeReady && elapsed >= minIntroMs;
      if (journeyStore.phase === "LOADING" && (ready || force)) {
        journeyStore.setPhase("REVEALING");
        window.setTimeout(() => {
          journeyStore.setPhase("EXPLORING");
        }, 650);
      }
    };

    const unsub = journeyStore.subscribe(() => {
      setPhase(journeyStore.phase);
      setActiveIndex(journeyStore.activeChapterIndex);
      setStoryIndex(journeyStore.storyMomentIndex);
      setGalleryOpen(journeyStore.galleryOpen);
      setGalleryIdx(journeyStore.galleryPhotoIndex);
      tryReveal(false);
    });

    const interval = window.setInterval(() => tryReveal(false), 180);
    const hardTimeout = window.setTimeout(() => tryReveal(true), timeoutMs);

    return () => {
      unsub();
      window.clearInterval(interval);
      window.clearTimeout(hardTimeout);
    };
  }, []);

  // Measure section bounds and wire Lenis + GSAP ScrollTrigger
  useGSAP(
    () => {
      const lenis = new Lenis({
        lerp: journeyStore.reducedMotion ? 0.35 : 0.085,
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      const measureBounds = () => {
        const bounds: ChapterBound[] = sectionRefs.current
          .filter((el): el is HTMLElement => Boolean(el))
          .map((el, idx) => {
            const top = el.offsetTop;
            const height = el.offsetHeight;
            const hasSticky = Boolean(CHAPTERS[idx]?.hasStickySpan);
            return {
              id: CHAPTERS[idx]?.id ?? `chapter-${idx}`,
              index: idx,
              start: top,
              end: top + height,
              stickyEnd: hasSticky ? top + Math.max(0, height - window.innerHeight * 0.25) : top + height,
              hasStickySpan: hasSticky,
            };
          });
        journeyStore.bounds = bounds;
        ScrollTrigger.refresh();
      };

      const updateScrollProgress = (scrollY: number) => {
        const { progress: p, activeIdx } = railPosition(scrollY, journeyStore.bounds);
        journeyStore.progress = p;
        journeyStore.setActiveChapter(activeIdx);

        if (p >= 1.0 && p < 2.0) {
          setAscentLineIdx(p < 1.5 ? 0 : 1);
        }
      };

      lenis.on("scroll", (ev: { scroll: number }) => {
        ScrollTrigger.update();
        updateScrollProgress(ev.scroll);
      });

      const onTick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      measureBounds();
      updateScrollProgress(window.scrollY);
      window.addEventListener("resize", measureBounds);

      journeyStore.registerScrollController(
        (idx: number) => {
          const bound = journeyStore.bounds[idx];
          if (!bound) return;
          lenis.start();
          const targetY = idx === 0 ? 0 : bound.start + (bound.end - bound.start) * 0.36;
          lenis.scrollTo(targetY, {
            duration: journeyStore.reducedMotion ? 0.15 : 1.05,
            force: true,
          });
        },
        (paused: boolean) => {
          if (paused) lenis.stop();
          else lenis.start();
        }
      );

      return () => {
        window.removeEventListener("resize", measureBounds);
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    },
    { scope: containerRef }
  );

  const unlockFirstGesture = () => {
    templeAudio.unlock();
  };

  const activeMoment = STORY_MOMENTS[storyIndex] ?? STORY_MOMENTS[1];
  const chapterVisibility = (idx: number) =>
    activeIndex === idx
      ? "opacity-100 transition-opacity duration-300"
      : "opacity-0 transition-opacity duration-200 [&_*]:!pointer-events-none";

  return (
    <div
      ref={containerRef}
      onPointerDown={unlockFirstGesture}
      onKeyDown={unlockFirstGesture}
      className="relative min-h-screen w-full"
    >
      {/* Persistent 3D Temple World Canvas */}
      <TempleCanvas />

      {/* Persistent Global HUD */}
      <GlobalHud />

      {/* Native Semantic Document Sections Driving Shared Scroll Progress */}
      <main className="relative z-10 pointer-events-none">
        {/* 0. LANTERN OPENING (matches lantern-opening.png & step_42_shot_3.png) */}
        <section
          id="lantern-opening"
          ref={(el) => {
            sectionRefs.current[0] = el;
          }}
          style={{ height: `${CHAPTERS[0].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-between px-4 py-10 text-center ${chapterVisibility(0)}`}>
            <div className="h-4" />

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-4 text-[10px] font-medium tracking-[0.38em] text-[#ecd5a7] uppercase text-shadow-temple sm:text-[11px]">
                <span className="h-px w-8 bg-[#d6b36c]/60 sm:w-12" />
                <span>THE WEDDING OF</span>
                <span className="h-px w-8 bg-[#d6b36c]/60 sm:w-12" />
              </div>

              <h1 className="font-serif-display text-gold-gradient mt-2 text-6xl leading-none font-normal tracking-tight sm:text-8xl md:text-[128px]">
                Srinu <span className="italic">&amp;</span> Madhavi
              </h1>

              <p className="font-serif-display text-shadow-temple mt-2 text-2xl italic text-[#f8f0df] sm:text-4xl">
                {WEDDING_EVENT.welcomeLine}
              </p>

              <p className="text-shadow-temple mt-2.5 text-[11px] font-medium tracking-[0.3em] text-[#f2dfba] uppercase sm:text-xs">
                {WEDDING_EVENT.dateLine}
              </p>

              <button
                type="button"
                onClick={() => {
                  templeAudio.unlock();
                  journeyStore.scrollToChapter(1);
                }}
                className={`pointer-events-auto mt-6 rounded-full border border-[#e7c989]/55 bg-[#1b0c0f]/75 px-7 py-2.5 text-[11px] font-medium tracking-[0.26em] text-[#f6e3ba] uppercase shadow-xl backdrop-blur-md transition duration-500 hover:border-[#fff0cb] hover:bg-[#2d1418] focus-visible:outline-2 focus-visible:outline-[#f4cb78] ${
                  phase === "LOADING" ? "opacity-75" : "opacity-100"
                }`}
              >
                EXPLORE THE INVITATION
              </button>
            </div>

            <p className="text-shadow-temple text-[10px] font-medium tracking-[0.32em] text-[#f3e4c8]/90 uppercase">
              SOUND ON FOR THE FULL EXPERIENCE
            </p>
          </div>
        </section>

        {/* 1. GOPURAM ARRIVAL (matches gopuram.png) */}
        <section
          id="gopuram"
          ref={(el) => {
            sectionRefs.current[1] = el;
          }}
          style={{ height: `${CHAPTERS[1].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-between px-4 py-12 text-center ${chapterVisibility(1)}`}>
            <div className="mt-4 flex flex-col items-center">
              <p className="text-[10px] font-semibold tracking-[0.34em] text-[#261411]/85 uppercase sm:text-[11px]">
                {WEDDING_EVENT.eldersLine}
              </p>
              <h2 className="font-serif-display text-gold-gradient mt-2 text-5xl leading-none font-normal sm:text-7xl md:text-8xl">
                Srinu <span className="italic">&amp;</span> Madhavi
              </h2>
            </div>

            <div className="mb-2 flex flex-col items-center">
              <p className="font-serif-display text-shadow-temple text-2xl italic text-[#fff6e5] sm:text-3xl">
                {WEDDING_EVENT.inviteLine}
              </p>
              <p className="text-shadow-temple mt-2 text-[11px] font-medium tracking-[0.3em] text-[#f4e4c5] uppercase">
                {WEDDING_EVENT.fullDateLine}
              </p>
              <p className="text-shadow-temple mt-4 text-[10px] tracking-[0.35em] text-[#f8f0df]/90 uppercase">
                SCROLL ON
              </p>
            </div>
          </div>
        </section>

        {/* 2. GOPURAM ASCENT */}
        <section
          id="gopuram-ascent"
          ref={(el) => {
            sectionRefs.current[2] = el;
          }}
          style={{ height: `${CHAPTERS[2].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-end px-4 pb-16 text-center ${chapterVisibility(2)}`}>
            <p className="text-[10px] tracking-[0.32em] text-[#f2dfb9] uppercase text-shadow-temple">
              THE TEMPLE TOWER
            </p>
            <h2 className="font-serif-display text-shadow-temple mt-2 max-w-2xl text-2xl italic font-normal text-[#fff6e4] transition-opacity duration-500 sm:text-4xl">
              {ascentLineIdx === 0
                ? "Seven tiers of painted stone, looking over generations."
                : "Every doorway asks you to look up before stepping inside."}
            </h2>
          </div>
        </section>

        {/* 3. THE THRESHOLD (matches threshold.png) */}
        <section
          id="threshold"
          ref={(el) => {
            sectionRefs.current[3] = el;
          }}
          style={{ height: `${CHAPTERS[3].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-end px-4 pb-12 text-center ${chapterVisibility(3)}`}>
            <p className="text-shadow-temple text-[10px] font-medium tracking-[0.32em] text-[#eed5a4] uppercase">
              TRACE THE KOLAM WITH YOUR LIGHT
            </p>
            <p className="font-serif-display text-shadow-temple mt-1.5 text-xl italic text-[#fff4de] sm:text-2xl">
              A kolam of rice flour welcomes every guest at the threshold.
            </p>
          </div>
        </section>

        {/* 4. THE PILLAR HALL (matches pillar-hall.png & step_42_shot_8.png) */}
        <section
          id="pillar-hall"
          ref={(el) => {
            sectionRefs.current[4] = el;
          }}
          style={{ height: `${CHAPTERS[4].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-between px-4 py-14 text-center ${chapterVisibility(4)}`}>
            <div className="h-6" />
            <h2 className="font-serif-display text-shadow-temple max-w-xl text-2xl italic font-normal text-[#f6e7c9] sm:text-4xl">
              Every step, a blessing from those who walked before us.
            </h2>
            <p className="text-shadow-temple text-[10px] tracking-[0.32em] text-[#e6cca0]/90 uppercase">
              YOUR CURSOR IS A LAMP — LET IT WANDER OVER THE CARVINGS
            </p>
          </div>
        </section>

        {/* 5. THE OLAI (matches palm-leaf-invitation.png) */}
        <section
          id="olai"
          ref={(el) => {
            sectionRefs.current[5] = el;
          }}
          style={{ height: `${CHAPTERS[5].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-start px-4 pt-14 text-center ${chapterVisibility(5)}`}>
            <h2 className="font-serif-display text-shadow-temple text-3xl font-normal tracking-[0.08em] text-[#ecd194] sm:text-5xl">
              PALM-LEAF SCROLL
            </h2>
            <p className="font-serif-display text-shadow-temple mt-2 text-xl italic text-[#f8ead0] sm:text-3xl">
              An invitation written the old way — on palm leaves.
            </p>
          </div>
        </section>

        {/* 6. THE TWO FAMILIES (matches family-scrolls.png) */}
        <section
          id="families"
          ref={(el) => {
            sectionRefs.current[6] = el;
          }}
          style={{ height: `${CHAPTERS[6].durationVh}vh` }}
          className="relative"
        >
          <div className={`pointer-events-none fixed inset-0 z-10 flex h-screen w-full flex-col items-center justify-between px-4 pt-16 pb-8 text-center sm:py-10 ${chapterVisibility(6)}`}>
            <h2 className="font-serif-display text-shadow-temple text-2xl font-normal tracking-[0.08em] text-[#ecd194] sm:text-5xl">
              THE TWO FAMILIES
            </h2>

            {/* Accessible semantic copy for screen readers */}
            <div className="sr-only">
              <section aria-label={FAMILY_SCROLLS.groom.heading}>
                <h3>
                  {FAMILY_SCROLLS.groom.title} {FAMILY_SCROLLS.groom.surname}
                </h3>
                <p>
                  {FAMILY_SCROLLS.groom.relation} {FAMILY_SCROLLS.groom.parents.join(" ")}
                </p>
                <p>
                  {FAMILY_SCROLLS.groom.grandRelation}{" "}
                  {FAMILY_SCROLLS.groom.grandparents.join(" ")}
                </p>
              </section>
              <section aria-label={FAMILY_SCROLLS.bride.heading}>
                <h3>
                  {FAMILY_SCROLLS.bride.title} {FAMILY_SCROLLS.bride.surname}
                </h3>
                <p>
                  {FAMILY_SCROLLS.bride.relation} {FAMILY_SCROLLS.bride.parents.join(" ")}
                </p>
                <p>
                  {FAMILY_SCROLLS.bride.grandRelation}{" "}
                  {FAMILY_SCROLLS.bride.grandparents.join(" ")}
                </p>
              </section>
            </div>

            <p className="font-serif-display text-shadow-temple text-lg italic text-[#f8ead0] sm:text-3xl">
              Drag a scroll downward to unroll it.
            </p>
          </div>
        </section>

        {/* 7. OUR STORY (matches our-story.png) */}
        <section
          id="our-story"
          ref={(el) => {
            sectionRefs.current[7] = el;
          }}
          style={{ height: `${CHAPTERS[7].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full flex-col items-center justify-end px-4 pb-10 text-center ${chapterVisibility(7)}`}>
            <div className="rounded-2xl bg-gradient-to-t from-[#190c0a]/75 via-[#190c0a]/45 to-transparent px-8 pt-6 pb-5 backdrop-blur-[2px]">
              <p className="text-[10px] font-semibold tracking-[0.32em] text-[#ecd198] uppercase text-shadow-temple">
                {activeMoment.eyebrow}
              </p>
              <h2 className="font-serif-display text-shadow-temple mt-1 text-4xl italic font-normal text-[#fff7e6] sm:text-5xl">
                {activeMoment.title}
              </h2>
              <p className="font-serif-display text-shadow-temple mt-1.5 max-w-xl text-base text-[#f5e7cb] sm:text-lg">
                {activeMoment.copy}
              </p>

              {/* Looping kolam timeline indicator */}
              <div className="mt-3.5 flex items-center justify-center gap-2" aria-hidden="true">
                {STORY_MOMENTS.map((m, idx) => (
                  <span
                    key={m.id}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      idx === storyIndex ? "w-6 bg-[#f2cb79]" : "w-1.5 bg-[#f2cb79]/35"
                    }`}
                  />
                ))}
              </div>

              <button
                ref={galleryTriggerRef}
                type="button"
                onClick={() => journeyStore.openGallery(storyIndex)}
                className="pointer-events-auto mt-4 rounded-md border border-[#d6b36c]/55 bg-[#2a1013]/90 px-6 py-2.5 text-[10px] font-semibold tracking-[0.24em] text-[#f5e1b8] uppercase shadow-lg transition hover:bg-[#3f161b] focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
              >
                VIEW PHOTOGRAPHS
              </button>
            </div>
          </div>
        </section>

        {/* 8. MUHURTHAM (matches muhurtham.png) */}
        <section
          id="muhurtham"
          ref={(el) => {
            sectionRefs.current[8] = el;
          }}
          style={{ height: `${CHAPTERS[8].durationVh}vh` }}
          className="relative"
        >
          <div className={`pointer-events-none fixed inset-0 z-10 h-screen w-full ${chapterVisibility(8)}`}>
            <MuhurthamOverlay />
          </div>
        </section>

        {/* 9. THE CELEBRATIONS (matches celebrations.png) */}
        <section
          id="celebrations"
          ref={(el) => {
            sectionRefs.current[9] = el;
          }}
          style={{ height: `${CHAPTERS[9].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full items-center justify-center ${chapterVisibility(9)}`}>
            <CelebrationsSection />
          </div>
        </section>

        {/* 10. THE VENUE (matches venue.png) */}
        <section
          id="venue"
          ref={(el) => {
            sectionRefs.current[10] = el;
          }}
          style={{ height: `${CHAPTERS[10].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full items-center justify-center ${chapterVisibility(10)}`}>
            <VenueCard />
          </div>
        </section>

        {/* 11. THE FEAST (matches feast.png) */}
        <section
          id="feast"
          ref={(el) => {
            sectionRefs.current[11] = el;
          }}
          style={{ height: `${CHAPTERS[11].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 h-screen w-full ${chapterVisibility(11)}`}>
            <FeastOverlay />
          </div>
        </section>

        {/* 12. YOUR REPLY (matches rsvp.png) */}
        <section
          id="rsvp"
          ref={(el) => {
            sectionRefs.current[12] = el;
          }}
          style={{ height: `${CHAPTERS[12].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 flex h-screen w-full items-center justify-center px-4 ${chapterVisibility(12)}`}>
            <RsvpShrinePanel />
          </div>
        </section>

        {/* 13. SHOWER YOUR BLESSINGS (matches blessings.png) */}
        <section
          id="blessings"
          ref={(el) => {
            sectionRefs.current[13] = el;
          }}
          style={{ height: `${CHAPTERS[13].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 h-screen w-full ${chapterVisibility(13)}`}>
            <BlessingsOverlay />
          </div>
        </section>

        {/* 14. A THOUSAND LAMPS (matches step_11_shot_4.png) */}
        <section
          id="thousand-lamps"
          ref={(el) => {
            sectionRefs.current[14] = el;
          }}
          style={{ height: `${CHAPTERS[14].durationVh}vh` }}
          className="relative"
        >
          <div className={`sticky top-0 h-screen w-full ${chapterVisibility(14)}`}>
            <ThousandLampsOverlay />
          </div>
        </section>
      </main>

      {/* Accessible Our Story Gallery Lightbox */}
      <StoryGalleryModal
        open={galleryOpen}
        initialIndex={galleryIdx}
        triggerRef={galleryTriggerRef}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
}
