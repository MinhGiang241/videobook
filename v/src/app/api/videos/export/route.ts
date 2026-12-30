import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { writeLog } from "@/services/logger";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await connect();

    const videos = await Video.find({})
      .select("-_id -__v")
      .sort({ LastAccessTime: -1 })
      .lean();

    const outputPath = path.resolve(process.cwd(), "..", "video.json");
    await fs.writeFile(outputPath, JSON.stringify(videos, null, 2), "utf8");

    void writeLog({
      level: "info",
      action: "EXPORT",
      message: `Export ${videos.length} video vào video.json`,
      meta: { count: videos.length, filePath: outputPath },
    });

    return NextResponse.json({
      success: true,
      count: videos.length,
      filePath: outputPath,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể export video.json";
    console.error(message);
    void writeLog({
      level: "error",
      action: "EXPORT",
      message: `Lỗi export video.json: ${message}`,
    });
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
