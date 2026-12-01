"use client";

export type JourneyPhase = "LOADING" | "REVEALING" | "EXPLORING";

export interface ChapterBound {
  id: string;
  index: number;
  start: number;
  end: number;
  stickyEnd: number;
  hasStickySpan: boolean;
}

export interface BlessingLampItem {
  id: string;
  text: string;
}

type Listener = () => void;

class JourneyStore {
  // Continuous per-frame animation refs (mutated at 60fps without triggering React renders)
  progress = -1; // -1 at top of opening -> 0..14 across chapters
  activeChapterIndex = 0;
  chapterLocalProgress = 0;
  bounds: ChapterBound[] = [];

  phase: JourneyPhase = "LOADING";
  introReady = false;
  templeReady = false;
  reducedMotion = false;

  // Pointer Normalized Device Coordinates (-1..1) for grazing light & tilts
  pointerX = 0;
  pointerY = 0;

  // Interactive chapter states
  kolamTraceProgress = 0; // 0..1
  bellImpulses: [number, number] = [0, 0];
  scrollUnfurl = [0, 0]; // 0..1 groom, bride
  storyMomentIndex = 1; // 0..4
  galleryOpen = false;
  galleryPhotoIndex = 0;

  // Muhurtham 5 wicks
  litWicks: boolean[] = [false, false, false, false, false];
  flippedMedallions: boolean[] = [false, false, false, false, false];

  // Celebrations courtyard mood tint
  celebrationTint = "#1b2747";
  celebrationTintStrength = 0;

  // Venue diorama Y rotation (radians)
  venueTargetRotation = 0.25;

  // Feast dishes served (0..11)
  servedCount = 0;

  // Blessings shower & floating lamps
  blessingsCount = 2202;
  floatingLamps: BlessingLampItem[] = [];
  showerPulseQueue: { x: number; y: number; z: number }[] = [];

  // Thousand Lamps finale
  thousandLampsWaveStart: number | null = null;
  thousandLampsFinished = false;

  // UI listeners for discrete React state updates
  private listeners = new Set<Listener>();
  private scrollToChapterFn: ((index: number) => void) | null = null;
  private pauseScrollFn: ((paused: boolean) => void) | null = null;

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  emit() {
    this.listeners.forEach((fn) => fn());
  }

  registerScrollController(
    scrollToFn: (index: number) => void,
    pauseFn: (paused: boolean) => void
  ) {
    this.scrollToChapterFn = scrollToFn;
    this.pauseScrollFn = pauseFn;
  }

  scrollToChapter(index: number) {
    this.scrollToChapterFn?.(index);
  }

  setScrollPaused(paused: boolean) {
    this.pauseScrollFn?.(paused);
  }

  setPhase(phase: JourneyPhase) {
    if (this.phase === phase) return;
    this.phase = phase;
    this.emit();
  }

  setActiveChapter(index: number) {
    if (this.activeChapterIndex === index) return;
    this.activeChapterIndex = index;
    this.emit();
  }

  advanceKolam(step: number) {
    const next = Math.min(1, Math.max(this.kolamTraceProgress, this.kolamTraceProgress + step));
    if (next !== this.kolamTraceProgress) {
      this.kolamTraceProgress = next;
      this.emit();
    }
  }

  ringBell(index: 0 | 1) {
    this.bellImpulses[index] = 1.0;
  }

  advanceScrollUnfurl(index: 0 | 1, delta: number) {
    const next = Math.min(1, Math.max(0, this.scrollUnfurl[index] + delta));
    if (Math.abs(next - this.scrollUnfurl[index]) > 0.005) {
      this.scrollUnfurl[index] = next;
      this.emit();
    }
  }

  openGallery(photoIndex: number) {
    this.galleryPhotoIndex = photoIndex;
    this.galleryOpen = true;
    this.setScrollPaused(true);
    this.emit();
  }

  closeGallery() {
    this.galleryOpen = false;
    this.setScrollPaused(false);
    this.emit();
  }

  lightWick(idx: number): boolean {
    if (idx < 0 || idx > 4 || this.litWicks[idx]) return false;
    this.litWicks[idx] = true;
    this.emit();
    return true;
  }

  lightNextUnlitWick(): number {
    const idx = this.litWicks.findIndex((v) => !v);
    if (idx !== -1) {
      this.litWicks[idx] = true;
      this.emit();
    }
    return idx;
  }

  toggleMedallion(idx: number) {
    if (idx < 0 || idx > 4) return;
    this.flippedMedallions[idx] = !this.flippedMedallions[idx];
    this.emit();
  }

  setCelebrationTint(hex: string, strength: number) {
    this.celebrationTint = hex;
    this.celebrationTintStrength = strength;
  }

  rotateVenue(deltaRad: number) {
    this.venueTargetRotation += deltaRad;
  }

  serveNextDish(maxDishes: number): boolean {
    if (this.servedCount >= maxDishes) return false;
    this.servedCount += 1;
    this.emit();
    return true;
  }

  clearLeaf() {
    this.servedCount = 0;
    this.emit();
  }

  triggerBlessingShower(x: number, y: number, z: number) {
    this.blessingsCount += 1;
    this.showerPulseQueue.push({ x, y, z });
    this.emit();
  }

  startThousandLampsWave(nowSec: number) {
    if (this.thousandLampsWaveStart === null) {
      this.thousandLampsWaveStart = nowSec;
      this.emit();
    }
  }

  finishThousandLampsWave() {
    if (!this.thousandLampsFinished) {
      this.thousandLampsFinished = true;
      this.emit();
    }
  }
}

export const journeyStore = new JourneyStore();
