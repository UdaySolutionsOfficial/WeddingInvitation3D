import { NextRequest, NextResponse } from "next/server";
import { readRsvps, saveRsvp } from "@/lib/store";
import { CELEBRATIONS, DIETARY_CHOICES } from "@/data/wedding";

const VALID_EVENTS = new Set(CELEBRATIONS.map((c) => c.id));
const VALID_DIETARY = new Set<string>(DIETARY_CHOICES);

export async function GET() {
  const list = await readRsvps();
  return NextResponse.json({ totalReplies: list.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const rawName = typeof body.name === "string" ? body.name.trim() : "";
    if (!rawName || rawName.length < 1 || rawName.length > 100) {
      return NextResponse.json(
        { error: "Please enter your name before sealing your reply." },
        { status: 400 }
      );
    }

    const attending = Boolean(body.attending);
    let guestCount = 0;
    let events: string[] = [];
    let dietary = "Vegetarian";

    if (attending) {
      const parsedCount = Number(body.guestCount);
      guestCount = Number.isFinite(parsedCount)
        ? Math.min(8, Math.max(1, Math.round(parsedCount)))
        : 1;
      const rawEvents = Array.isArray(body.events) ? body.events : [];
      events = rawEvents
        .filter((e): e is string => typeof e === "string" && VALID_EVENTS.has(e))
        .slice(0, 5);
      const rawDiet = typeof body.dietary === "string" ? body.dietary : "Vegetarian";
      dietary = VALID_DIETARY.has(rawDiet) ? rawDiet : "Vegetarian";
    }

    const record = {
      id: `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: rawName,
      attending,
      guestCount,
      events,
      dietary,
      createdAt: new Date().toISOString(),
    };

    // Optional forwarding webhook if configured via env
    const webhookUrl = process.env.RSVP_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record),
        });
      } catch {
        // Fall through to local durable persistence
      }
    }

    await saveRsvp(record);

    return NextResponse.json({
      accepted: true,
      id: record.id,
      attending: record.attending,
      guestCount: record.guestCount,
    });
  } catch {
    return NextResponse.json({ error: "Invalid reply payload." }, { status: 400 });
  }
}
