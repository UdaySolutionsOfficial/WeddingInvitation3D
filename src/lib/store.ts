import { promises as fs } from "node:fs";
import path from "node:path";

export interface RsvpRecord {
  id: string;
  name: string;
  attending: boolean;
  guestCount: number;
  events: string[];
  dietary: string;
  createdAt: string;
}

export interface BlessingLampRecord {
  id: string;
  text: string;
  createdAt: string;
}

export interface BlessingsStore {
  count: number;
  lamps: BlessingLampRecord[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const RSVP_PATH = path.join(DATA_DIR, "rsvps.json");
const BLESSINGS_PATH = path.join(DATA_DIR, "blessings.json");

const DEFAULT_BLESSINGS: BlessingsStore = {
  count: 2202,
  lamps: [
    {
      id: "lamp-seed-1",
      text: "May your home always glow with laughter and filter coffee.",
      createdAt: "2026-12-01T04:00:00.000Z",
    },
    {
      id: "lamp-seed-2",
      text: "Endless blessings from Hyderabad for a lifetime together.",
      createdAt: "2026-12-01T04:15:00.000Z",
    },
    {
      id: "lamp-seed-3",
      text: "Wishing Srinu & Madhavi serene mornings and joyful festivals.",
      createdAt: "2026-12-01T04:30:00.000Z",
    },
  ],
};

// In-memory fallback when filesystem is read-only (e.g., serverless preview)
let memoryRsvps: RsvpRecord[] = [];
let memoryBlessings: BlessingsStore = structuredClone(DEFAULT_BLESSINGS);

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

export async function readRsvps(): Promise<RsvpRecord[]> {
  try {
    const raw = await fs.readFile(RSVP_PATH, "utf-8");
    const parsed = JSON.parse(raw) as RsvpRecord[];
    memoryRsvps = parsed;
    return parsed;
  } catch {
    return memoryRsvps;
  }
}

export async function saveRsvp(record: RsvpRecord): Promise<void> {
  const existing = await readRsvps();
  const next = [...existing, record].slice(-500);
  memoryRsvps = next;
  if (await ensureDir()) {
    try {
      await fs.writeFile(RSVP_PATH, JSON.stringify(next, null, 2), "utf-8");
    } catch {
      // Fallback already persisted in memoryRsvps
    }
  }
}

export async function readBlessings(): Promise<BlessingsStore> {
  try {
    const raw = await fs.readFile(BLESSINGS_PATH, "utf-8");
    const parsed = JSON.parse(raw) as BlessingsStore;
    if (typeof parsed.count === "number" && Array.isArray(parsed.lamps)) {
      memoryBlessings = parsed;
      return parsed;
    }
    return memoryBlessings;
  } catch {
    return memoryBlessings;
  }
}

export async function saveBlessings(store: BlessingsStore): Promise<void> {
  memoryBlessings = store;
  if (await ensureDir()) {
    try {
      await fs.writeFile(BLESSINGS_PATH, JSON.stringify(store, null, 2), "utf-8");
    } catch {
      // Fallback already persisted in memoryBlessings
    }
  }
}
