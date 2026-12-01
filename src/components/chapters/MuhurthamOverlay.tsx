"use client";

import React, { useEffect, useState } from "react";
import { WEDDING_EVENT } from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";

function computeRemaining(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

function toGoogleCalStamp(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  );
}

export function MuhurthamOverlay() {
  const [litCount, setLitCount] = useState(
    journeyStore.litWicks.filter(Boolean).length
  );
  const [remaining, setRemaining] = useState(() =>
    computeRemaining(WEDDING_EVENT.startIso)
  );

  useEffect(() => {
    const unsub = journeyStore.subscribe(() => {
      setLitCount(journeyStore.litWicks.filter(Boolean).length);
    });
    const timer = window.setInterval(() => {
      setRemaining(computeRemaining(WEDDING_EVENT.startIso));
    }, 1000);
    return () => {
      unsub();
      window.clearInterval(timer);
    };
  }, []);

  const allLit = litCount >= 5;

  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    WEDDING_EVENT.title
  )}&dates=${toGoogleCalStamp(WEDDING_EVENT.startIso)}/${toGoogleCalStamp(
    WEDDING_EVENT.endIso
  )}&details=${encodeURIComponent(WEDDING_EVENT.description)}&location=${encodeURIComponent(
    WEDDING_EVENT.location
  )}&ctz=${encodeURIComponent(WEDDING_EVENT.timezone)}`;

  return (
    <div className="flex h-full w-full flex-col items-center justify-end px-4 pb-6">
      {!allLit ? (
        <div className="pointer-events-auto flex flex-col items-center gap-3 text-center">
          <p className="text-[11px] tracking-[0.26em] text-[#f5deae] uppercase text-shadow-temple">
            LIGHT ALL FIVE WICKS OF THE KUTHUVILAKKU ({litCount} / 5)
          </p>
          <button
            type="button"
            onClick={() => {
              const idx = journeyStore.lightNextUnlitWick();
              if (idx !== -1) templeAudio.playSparkle(540 + idx * 90);
            }}
            className="rounded-full border border-[#d6b36c]/55 bg-[#241011]/85 px-6 py-2 text-xs font-medium tracking-[0.2em] text-[#f4d89b] uppercase backdrop-blur-md transition hover:bg-[#3a181a]"
          >
            Light a wick
          </button>
        </div>
      ) : (
        <div className="pointer-events-auto w-full max-w-[440px] rounded-xl border border-[#d6b36c]/45 bg-[#1b0e0d]/88 p-4 text-center shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-md">
          <div className="grid grid-cols-4 divide-x divide-[#d6b36c]/20 pb-3.5">
            {[
              { value: remaining.days, label: "Days" },
              { value: remaining.hours, label: "Hours" },
              { value: remaining.minutes, label: "Minutes" },
              { value: remaining.seconds, label: "Seconds" },
            ].map((cell) => (
              <div key={cell.label} className="px-2">
                <div className="font-serif-display text-2xl font-medium text-[#f8eed8] sm:text-3xl">
                  {String(cell.value).padStart(2, "0")}
                </div>
                <div className="mt-0.5 text-[10px] tracking-[0.14em] text-[#c7ae80]">
                  {cell.label}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <a
              href={gcalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#e7ca88] px-3 py-2.5 text-xs font-semibold text-[#2b170b] transition hover:bg-[#f3da9f] focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
            >
              Google Calendar
            </a>
            <a
              href="/api/calendar.ics"
              download="srinu-madhavi-wedding.ics"
              className="rounded-md border border-[#d6b36c]/45 bg-black/30 px-3 py-2.5 text-xs font-semibold text-[#f5e7c9] transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#f4cb78]"
            >
              Download .ics
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
