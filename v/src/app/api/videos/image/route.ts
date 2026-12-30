/* eslint-disable @typescript-eslint/no-explicit-any */
import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { writeLog } from "@/services/logger";
import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export async function POST(request: NextRequest) {
  try {
    await connect();
    const reqBody = await request.json();
    const id = reqBody["id"];
    const value = reqBody["value"];
    const rawWidth = Number(reqBody["width"]);
    const rawQuality = Number(reqBody["quality"]);

    const video = await Video.findOne({
      _id: id,
    });
    if (!video || !video.Path) {
      void writeLog({
        level: "warn",
        action: "THUMB_UPDATE",
        videoId: typeof id === "string" ? id : undefined,
        message: `Không tìm thấy video khi lấy frame (${String(id ?? "")})`,
        meta: { status: 404 },
      });
      return NextResponse.json(
        { error: "Không tìm thấy video", success: false },
        { status: 404 },
      );
    }

    const args = ["-ss", String(value), "-i", video.Path, "-frames:v", "1"];

    if (Number.isFinite(rawWidth) && rawWidth > 0) {
      const safeWidth = Math.min(1920, Math.max(160, Math.round(rawWidth)));
      args.push("-vf", `scale=${safeWidth}:-2`);
    }

    const safeQuality =
      Number.isFinite(rawQuality) && rawQuality >= 2 && rawQuality <= 31
        ? Math.round(rawQuality)
        : 2;

    args.push("-f", "image2", "-c:v", "mjpeg", "-q:v", String(safeQuality), "pipe:1");

    const { stdout } = await execFileAsync("ffmpeg", args, {
      encoding: "buffer",
      maxBuffer: 10 * 1024 * 1024,
      signal: request.signal,
    });

    const data = `data:image/jpeg;base64,${stdout.toString("base64")}`;
    return NextResponse.json({ data, success: true });
  } catch (error: any) {
    if (error?.name === "AbortError" || error?.code === "ABORT_ERR") {
      return new NextResponse(null, { status: 499 });
    }
    console.error(error.message);
    void writeLog({
      level: "error",
      action: "THUMB_UPDATE",
      message: `Lỗi trích frame bằng ffmpeg: ${error.message}`,
    });
    return NextResponse.json(
      { error: error.message, success: false },
      { status: 500 },
    );
  }
}
