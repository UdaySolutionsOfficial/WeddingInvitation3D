"use client";

import React, { useEffect, useRef, useState } from "react";
import { CELEBRATIONS, DIETARY_CHOICES } from "@/data/wedding";
import { templeAudio } from "@/lib/audio";

export function RsvpShrinePanel() {
  const [name, setName] = useState("");
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(2);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    "engagement",
    "haldi",
    "groom-welcome",
    "wedding-ceremony",
    "reception",
  ]);
  const [dietary, setDietary] = useState<string>("Vegetarian");
  const [status, setStatus] = useState<"IDLE" | "SENDING" | "CONFIRMED" | "ERROR">("IDLE");
  const [errorMsg, setErrorMsg] = useState("");
  const [holdProgress, setHoldProgress] = useState(0);
  const [showBurst, setShowBurst] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);

  // Prefill from ?invite= or ?guest= query param ONLY while empty
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const paramName = (params.get("invite") || params.get("guest") || "").trim();
    if (paramName) {
      setName((prev) => (prev.trim() === "" ? paramName : prev));
    }
  }, []);

  const toggleEvent = (id: string) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const submitReply = async () => {
    if (status === "SENDING") return;
    if (!name.trim()) {
      setErrorMsg("Please enter your name before sealing your reply.");
      nameInputRef.current?.focus();
      return;
    }

    setErrorMsg("");
    setStatus("SENDING");
    try {
      const payload = {
        name: name.trim(),
        attending,
        guestCount: attending ? guestCount : 0,
        events: attending ? selectedEvents : [],
        dietary,
      };
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { accepted?: boolean; error?: string };
      if (!res.ok || !json.accepted) {
        setStatus("ERROR");
        setErrorMsg(json.error || "Unable to seal reply right now. Please try again.");
        return;
      }

      setStatus("CONFIRMED");
      setShowBurst(true);
      templeAudio.playNadaswaramPhrase();
      window.setTimeout(() => setShowBurst(false), 3200);
    } catch {
      setStatus("ERROR");
      setErrorMsg("Connection interrupted. Your answers are preserved — please retry.");
    }
  };

  const stopHold = () => {
    if (holdTimerRef.current !== null) {
      cancelAnimationFrame(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    holdStartRef.current = null;
    setHoldProgress(0);
  };

  const startHold = (e: React.PointerEvent<HTMLButtonElement>) => {
    // Keyboard activation uses onClick directly
    if (!e.pointerType) return;
    if (status === "SENDING") return;
    if (!name.trim()) {
      setErrorMsg("Please enter your name first.");
      nameInputRef.current?.focus();
      return;
    }

    setErrorMsg("");
    holdStartRef.current = performance.now();
    const duration = 820;

    const step = (now: number) => {
      if (holdStartRef.current === null) return;
      const pct = Math.min(1, (now - holdStartRef.current) / duration);
      setHoldProgress(pct);
      if (pct >= 1) {
        stopHold();
        void submitReply();
      } else {
        holdTimerRef.current = requestAnimationFrame(step);
      }
    };
    holdTimerRef.current = requestAnimationFrame(step);
  };

  const handleKeyboardClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // e.detail === 0 indicates keyboard Enter/Space activation rather than pointer click
    if (e.detail === 0) {
      void submitReply();
    }
  };

  const circumference = 2 * Math.PI * 24;

  return (
    <div className="pointer-events-auto relative mx-auto w-full max-w-[490px] rounded-xl border border-[#d6b36c]/35 bg-[#1c1311]/92 px-5 py-6 text-center text-[#f7eedc] shadow-[0_24px_65px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-8 sm:py-7">
      {/* Celebratory petal shimmer on wax seal confirmation */}
      {showBurst && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
        >
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="absolute inline-block h-2.5 w-2.5 animate-ping rounded-full"
              style={{
                left: `${10 + ((i * 37) % 80)}%`,
                top: `${15 + ((i * 23) % 70)}%`,
                backgroundColor: i % 2 === 0 ? "#e7b95a" : "#d95b5b",
                animationDuration: `${0.7 + (i % 4) * 0.25}s`,
              }}
            />
          ))}
        </div>
      )}

      <h2 className="font-serif-display text-3xl font-normal tracking-wide text-[#faf1de] sm:text-4xl">
        Your Reply
      </h2>

      {/* Wooden hanging nameplate input */}
      <div className="relative mx-auto mt-3.5 max-w-[290px]">
        <div className="flex justify-between px-8" aria-hidden="true">
          <span className="h-2.5 w-px bg-[#d6b36c]/60" />
          <span className="h-2.5 w-px bg-[#d6b36c]/60" />
        </div>
        <input
          ref={nameInputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          aria-label="Your name"
          className="font-serif-display w-full rounded-full border border-[#d6b36c]/55 bg-gradient-to-b from-[#dfc090] to-[#bc925d] px-5 py-2 text-center text-lg font-medium text-[#2b170b] placeholder:text-[#5c3c24] shadow-inner focus:outline-2 focus:outline-[#f4cb78]"
        />
      </div>

      {/* Attendance Toggles */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setAttending(true)}
          aria-pressed={attending}
          className={`rounded border px-3 py-2 text-xs font-semibold transition ${
            attending
              ? "border-[#e9c87f] bg-gradient-to-b from-[#ead19b] to-[#caa058] text-[#28150c] shadow"
              : "border-[#d6b36c]/30 bg-black/25 text-[#d9c39b] hover:bg-white/5"
          }`}
        >
          Joyfully attend
        </button>
        <button
          type="button"
          onClick={() => setAttending(false)}
          aria-pressed={!attending}
          className={`rounded border px-3 py-2 text-xs font-semibold transition ${
            !attending
              ? "border-[#e9c87f] bg-gradient-to-b from-[#ead19b] to-[#caa058] text-[#28150c] shadow"
              : "border-[#d6b36c]/30 bg-black/25 text-[#d9c39b] hover:bg-white/5"
          }`}
        >
          Regretfully miss
        </button>
      </div>

      {/* A LAMP FOR EACH GUEST */}
      <div className={`mt-4 transition-opacity ${attending ? "opacity-100" : "opacity-35 pointer-events-none"}`}>
        <div className="flex items-center justify-center gap-2 text-[9px] tracking-[0.22em] text-[#cbb082] uppercase">
          <span className="h-px flex-1 bg-[#d6b36c]/25" />
          <span>A LAMP FOR EACH GUEST</span>
          <span className="h-px flex-1 bg-[#d6b36c]/25" />
        </div>
        <div className="mt-2.5 flex items-end justify-between border-b border-[#614331] px-2 pb-1.5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
            const lit = attending && n <= guestCount;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setGuestCount(n)}
                disabled={!attending}
                aria-label={`${n} guest${n > 1 ? "s" : ""}`}
                className="group flex flex-col items-center gap-1 focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
              >
                <span
                  className={`h-3 w-1.5 rounded-full transition-all duration-300 ${
                    lit
                      ? "bg-[#fff1a8] shadow-[0_0_10px_#ffae38] opacity-100 scale-100"
                      : "opacity-0 scale-50"
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`h-2 w-5 rounded-b-full border transition ${
                    lit
                      ? "border-[#e5a858] bg-[#a33d27]"
                      : "border-[#5d3324] bg-[#452118]"
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`mt-0.5 rounded px-1.5 text-[10px] ${
                    guestCount === n && attending
                      ? "border border-[#d6b36c]/60 text-[#f5da9a]"
                      : "text-[#bfa67a]"
                  }`}
                >
                  {n}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CELEBRATIONS TO ATTEND */}
      <div className={`mt-3.5 transition-opacity ${attending ? "opacity-100" : "opacity-35 pointer-events-none"}`}>
        <div className="flex items-center justify-center gap-2 text-[9px] tracking-[0.22em] text-[#cbb082] uppercase">
          <span className="h-px flex-1 bg-[#d6b36c]/25" />
          <span>CELEBRATIONS TO ATTEND</span>
          <span className="h-px flex-1 bg-[#d6b36c]/25" />
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1.5 border-b border-[#614331] pb-2">
          {CELEBRATIONS.map((c) => {
            const active = attending && selectedEvents.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                disabled={!attending}
                onClick={() => toggleEvent(c.id)}
                aria-pressed={active}
                className={`flex flex-col items-center rounded px-1 py-1 text-[9.5px] leading-tight transition ${
                  active
                    ? "text-[#fbe6b5] underline decoration-[#d4a95c] underline-offset-4"
                    : "text-[#9f8965] opacity-65 hover:opacity-100"
                }`}
              >
                <span
                  className={`mb-1 h-3.5 w-6 rounded-full border ${
                    active
                      ? "border-[#e5b865] bg-gradient-to-b from-[#f0b44c] to-[#a14f23]"
                      : "border-[#6b5340] bg-[#362820]"
                  }`}
                  aria-hidden="true"
                />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* AT THE FEAST */}
      <div className={`mt-3.5 transition-opacity ${attending ? "opacity-100" : "opacity-35 pointer-events-none"}`}>
        <div className="flex items-center justify-center gap-2 text-[9px] tracking-[0.22em] text-[#cbb082] uppercase">
          <span className="h-px flex-1 bg-[#d6b36c]/25" />
          <span>AT THE FEAST</span>
          <span className="h-px flex-1 bg-[#d6b36c]/25" />
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {DIETARY_CHOICES.map((choice) => {
            const active = dietary === choice;
            return (
              <button
                key={choice}
                type="button"
                disabled={!attending}
                onClick={() => setDietary(choice)}
                aria-pressed={active}
                className={`rounded border px-2.5 py-1.5 text-[11px] transition ${
                  active
                    ? "border-[#d8b46d] bg-[#6d4f28]/55 text-[#f7e7c0]"
                    : "border-[#d6b36c]/25 bg-black/20 text-[#bca682] hover:bg-white/5"
                }`}
              >
                {choice}
              </button>
            );
          })}
        </div>
      </div>

      {/* Status / Validation feedback */}
      {errorMsg && (
        <p role="alert" className="mt-3 text-xs text-[#ff9b8e]">
          {errorMsg}
        </p>
      )}
      {status === "CONFIRMED" && (
        <p role="status" className="mt-3 text-xs font-medium text-[#f4d48c]">
          Your seal is set, {name}. We look forward to celebrating with you!
        </p>
      )}

      {/* Red V&N Wax Seal Hold Button */}
      <div className="mt-4 flex items-center justify-center gap-3.5">
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onClick={handleKeyboardClick}
          disabled={status === "SENDING"}
          aria-label="Hold to seal your reply (or press Enter)"
          className="relative flex h-14 w-14 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
        >
          <svg className="absolute inset-0 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
            <circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke="rgba(218, 179, 108, 0.25)"
              strokeWidth="2.5"
            />
            <circle
              cx="28"
              cy="28"
              r="24"
              fill="none"
              stroke="#f4cb78"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - (status === "CONFIRMED" ? 1 : holdProgress))}
            />
          </svg>
          <span className="font-serif-display flex h-10 w-10 items-center justify-center rounded-full border border-[#e36c6e]/50 bg-gradient-to-b from-[#bf2830] to-[#7d1118] text-xs font-semibold tracking-wider text-[#f7d8b5] shadow-lg">
            SM
          </span>
        </button>

        <span className="text-xs font-medium tracking-wide text-[#e5d2af]">
          {status === "SENDING"
            ? "Sealing your reply..."
            : status === "CONFIRMED"
            ? "Reply sealed with blessings"
            : "Hold to seal your reply"}
        </span>
      </div>
    </div>
  );
}
