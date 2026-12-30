import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import fs from "fs/promises";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connect();
    const rawDisks = await Video.distinct("Disk");
    const diskSet = new Set<string>(["D", "F", "G", "H", "I"]);

    for (const d of rawDisks) {
      if (typeof d === "string" && /^[A-Za-z]$/.test(d.trim())) {
        diskSet.add(d.trim().toUpperCase());
      }
    }

    const letters = Array.from(diskSet).sort();
    const results = await Promise.all(
      letters.map(async (letter) => {
        try {
          await fs.access(`${letter}:\\`);
          return [letter, true] as const;
        } catch {
          return [letter, false] as const;
        }
      }),
    );

    const disks = Object.fromEntries(results);
    return NextResponse.json({ success: true, disks });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể kiểm tra ổ đĩa";
    console.error(message);
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
