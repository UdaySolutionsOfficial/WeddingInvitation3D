import { NextRequest, NextResponse } from "next/server";
import { readBlessings, saveBlessings } from "@/lib/store";

function sanitizeLampText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 140);
}

export async function GET() {
  const store = await readBlessings();
  return NextResponse.json({
    count: store.count,
    // Keep any author metadata out of public response: only id + text
    lamps: store.lamps.slice(-30).map((l) => ({ id: l.id, text: l.text })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const store = await readBlessings();

    const rawIncrement = Number(body.increment ?? 0);
    const boundedIncrement = Number.isFinite(rawIncrement)
      ? Math.min(50, Math.max(0, Math.floor(rawIncrement)))
      : 0;

    const cleanedMessage = sanitizeLampText(body.message);
    let nextLamps = store.lamps;
    let addedCount = boundedIncrement;
    let createdLamp: { id: string; text: string } | null = null;

    if (cleanedMessage.length > 0) {
      const lamp = {
        id: `lamp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: cleanedMessage,
        createdAt: new Date().toISOString(),
      };
      nextLamps = [...store.lamps, lamp].slice(-60);
      addedCount += 1;
      createdLamp = { id: lamp.id, text: lamp.text };
    }

    if (addedCount === 0 && !createdLamp) {
      return NextResponse.json(
        { error: "Provide an increment or blessing message." },
        { status: 400 }
      );
    }

    const updated = {
      count: store.count + addedCount,
      lamps: nextLamps,
    };

    await saveBlessings(updated);

    return NextResponse.json({
      accepted: true,
      count: updated.count,
      lamp: createdLamp,
      lamps: updated.lamps.slice(-30).map((l) => ({ id: l.id, text: l.text })),
    });
  } catch {
    return NextResponse.json({ error: "Invalid blessing payload." }, { status: 400 });
  }
}
