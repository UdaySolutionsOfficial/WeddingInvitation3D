"use client";

import React, { useEffect, useRef, useState } from "react";
import { journeyStore, type BlessingLampItem } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";

export function BlessingsOverlay() {
  const [count, setCount] = useState(journeyStore.blessingsCount);
  const [lamps, setLamps] = useState<BlessingLampItem[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  const pendingBatchRef = useRef(0);
  const flushTimerRef = useRef<number | null>(null);
  const lastMoveShowerRef = useRef(0);

  useEffect(() => {
    let active = true;
    fetch("/api/blessings")
      .then((r) => r.json())
      .then((data: { count?: number; lamps?: BlessingLampItem[] }) => {
        if (!active) return;
        if (typeof data.count === "number") {
          journeyStore.blessingsCount = Math.max(journeyStore.blessingsCount, data.count);
          setCount(journeyStore.blessingsCount);
        }
        if (Array.isArray(data.lamps)) {
          journeyStore.floatingLamps = data.lamps;
          setLamps(data.lamps);
        }
      })
      .catch(() => {});

    const unsub = journeyStore.subscribe(() => {
      setCount(journeyStore.blessingsCount);
      setLamps([...journeyStore.floatingLamps]);
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const scheduleFlush = () => {
    if (flushTimerRef.current !== null) return;
    flushTimerRef.current = window.setTimeout(async () => {
      flushTimerRef.current = null;
      const added = pendingBatchRef.current;
      if (added <= 0) return;
      pendingBatchRef.current = 0;

      try {
        const res = await fetch("/api/blessings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ increment: added }),
        });
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === "number") {
          journeyStore.blessingsCount = Math.max(journeyStore.blessingsCount, data.count);
          journeyStore.emit();
        }
      } catch {
        // Retain optimistic count
      }
    }, 850);
  };

  const triggerShower = (clientX: number, clientY: number) => {
    const nx = (clientX / Math.max(1, window.innerWidth) - 0.5) * 6.5;
    const ny = (0.5 - clientY / Math.max(1, window.innerHeight)) * 3.0 + 2.4;
    journeyStore.triggerBlessingShower(nx, ny, -67.2);
    pendingBatchRef.current += 1;
    scheduleFlush();
    templeAudio.playSparkle(860);
  };

  const handleSubmitLamp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setStatusNote("");
    try {
      const res = await fetch("/api/blessings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as {
        accepted?: boolean;
        count?: number;
        lamps?: BlessingLampItem[];
      };
      if (res.ok && data.accepted) {
        setMessage("");
        if (typeof data.count === "number") journeyStore.blessingsCount = data.count;
        if (Array.isArray(data.lamps)) journeyStore.floatingLamps = data.lamps;
        journeyStore.emit();
        templeAudio.playBell(5);
        setStatusNote("Your blessing lamp now floats upon the temple tank.");
      } else {
        setStatusNote("Could not float lamp right now. Please try again.");
      }
    } catch {
      setStatusNote("Connection interrupted while floating lamp.");
    } finally {
      setSending(false);
    }
  };

  const latestLamp = lamps[lamps.length - 1];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between px-4 py-6">
      {/* Interactive Akshithalu shower pad behind header & footer */}
      <div
        aria-hidden="true"
        className="pointer-events-auto absolute inset-0 z-0 touch-pan-y"
        onPointerDown={(e) => triggerShower(e.clientX, e.clientY)}
        onPointerMove={(e) => {
          if (e.buttons === 1) {
            const now = performance.now();
            if (now - lastMoveShowerRef.current > 45) {
              lastMoveShowerRef.current = now;
              triggerShower(e.clientX, e.clientY);
            }
          }
        }}
      />

      {/* Top AKSHITHALU counter aligned cleanly over Shrine Lintel */}
      <div className="pointer-events-none relative z-10 mt-2 text-center">
        <p className="text-[10px] tracking-[0.34em] text-[#e7d6b3] uppercase">
          AKSHITHALU
        </p>
        <h2 className="font-serif-display text-shadow-temple mt-1 text-3xl font-normal text-[#f8f0df] sm:text-5xl">
          <span>{count.toLocaleString()}</span>{" "}
          <span className="italic text-[#ead5a9]">blessings showered</span>
        </h2>
        <p className="mt-1.5 text-[10px] tracking-[0.26em] text-[#ded1b7]/90 uppercase">
          CLICK OR DRAG ANYWHERE TO SHOWER YELLOW RICE &amp; PETALS
        </p>
      </div>

      {/* Bottom Floating Lamp Input Bar (matches blessings.png) */}
      <div className="pointer-events-auto relative z-10 mb-3 w-full max-w-xl">
        {latestLamp && (
          <p className="font-serif-display mb-2 text-center text-sm italic text-[#d8e8ea]/85">
            &ldquo;{latestLamp.text}&rdquo;
          </p>
        )}

        <form
          onSubmit={handleSubmitLamp}
          className="flex flex-col gap-2 rounded-lg border border-[#d6b36c]/40 bg-[#140d0c]/85 p-2 shadow-2xl backdrop-blur-md sm:flex-row"
        >
          <input
            type="text"
            value={message}
            maxLength={140}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a blessing — it becomes a lamp on the water"
            aria-label="Write a blessing message"
            className="font-serif-display flex-1 bg-transparent px-3 py-2 text-base italic text-[#f8f0df] placeholder:text-[#bfa882] focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !message.trim()}
            className="rounded border border-[#e6c37c]/55 bg-gradient-to-b from-[#b68944] to-[#8a6024] px-5 py-2.5 text-[11px] font-semibold tracking-[0.2em] text-[#fff6e3] uppercase transition hover:brightness-110 disabled:opacity-50"
          >
            {sending ? "FLOATING..." : "FLOAT A LAMP"}
          </button>
        </form>

        {statusNote && (
          <p role="status" className="mt-1.5 text-center text-xs text-[#f4d48c]">
            {statusNote}
          </p>
        )}
      </div>
    </div>
  );
}
