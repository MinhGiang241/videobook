import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { ensureThumbDeletable } from "@/services/fsPermissions";
import { writeLog } from "@/services/logger";
import { execFile } from "child_process";
import { createWriteStream } from "fs";
import fs from "fs/promises";
import path from "path";
import { Readable } from "stream";
import { pipeline } from "stream/promises";
import { promisify } from "util";
import { NextRequest, NextResponse } from "next/server";

const execFileAsync = promisify(execFile);

export const dynamic = "force-dynamic";

function sanitizeFolderName(raw: string): string {
  return raw
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\.+$/g, "")
    .trim();
}

export async function POST(request: NextRequest) {
  let targetPath = "";
  let thumbPath = "";

  try {
    await connect();
    const formData = await request.formData();

    const file = formData.get("file");
    const diskRaw = formData.get("disk");
    const folderRaw = formData.get("folder");

    if (!(file instanceof File) || file.size === 0) {
      void writeLog({
        level: "warn",
        action: "ADD",
        message: "Từ chối thêm video: file không hợp lệ hoặc rỗng",
        meta: { status: 400 },
      });
      return NextResponse.json(
        { error: "Vui lòng chọn file video hợp lệ", success: false },
        { status: 400 },
      );
    }

    const disk =
      typeof diskRaw === "string" ? diskRaw.trim().toUpperCase() : "";
    if (!/^[A-Z]$/.test(disk)) {
      void writeLog({
        level: "warn",
        action: "ADD",
        videoName: file.name,
        message: `Từ chối thêm video: ổ đĩa không hợp lệ (${String(diskRaw ?? "")})`,
        meta: { status: 400 },
      });
      return NextResponse.json(
        { error: "Ổ đĩa không hợp lệ", success: false },
        { status: 400 },
      );
    }

    const folder =
      typeof folderRaw === "string" ? sanitizeFolderName(folderRaw) : "";
    if (!folder || folder === "." || folder === "..") {
      void writeLog({
        level: "warn",
        action: "ADD",
        videoName: file.name,
        disk,
        message: `Từ chối thêm video: tên thư mục không hợp lệ (${String(folderRaw ?? "")})`,
        meta: { status: 400 },
      });
      return NextResponse.json(
        { error: "Tên thư mục lưu trữ không hợp lệ", success: false },
        { status: 400 },
      );
    }

    // Check drive online
    const driveRoot = `${disk}:\\`;
    try {
      await fs.access(driveRoot);
    } catch {
      void writeLog({
        level: "warn",
        action: "ADD",
        videoName: file.name,
        disk,
        folder,
        message: `Từ chối thêm video: ổ đĩa ${disk} đang offline hoặc không tồn tại`,
        meta: { status: 400 },
      });
      return NextResponse.json(
        { error: `Ổ đĩa ${disk} đang offline hoặc không tồn tại`, success: false },
        { status: 400 },
      );
    }

    const safeFileName = path.basename(file.name);
    const ext = path.extname(safeFileName);
    const baseName = path.basename(safeFileName, ext);

    const targetDir = path.join(driveRoot, "New folder", folder);
    await fs.mkdir(targetDir, { recursive: true });

    targetPath = path.join(targetDir, safeFileName);
    try {
      await fs.access(targetPath);
      void writeLog({
        level: "warn",
        action: "ADD",
        videoName: safeFileName,
        disk,
        folder,
        message: `File đã tồn tại khi thêm video: ${safeFileName}`,
        meta: { status: 409, path: targetPath },
      });
      return NextResponse.json(
        {
          error: `File "${safeFileName}" đã tồn tại trong thư mục này`,
          success: false,
        },
        { status: 409 },
      );
    } catch {
      // File does not exist yet — safe to write
    }

    // Stream file to target disk to avoid buffering large videos in RAM
    const nodeReadable = Readable.fromWeb(
      file.stream() as unknown as import("stream/web").ReadableStream,
    );
    await pipeline(nodeReadable, createWriteStream(targetPath));

    // Generate thumbnail into public/thumbs
    const thumbsDir = path.join(process.cwd(), "public", "thumbs");
    await fs.mkdir(thumbsDir, { recursive: true });
    thumbPath = path.join(thumbsDir, `${baseName}.jpg`);
    const imagePath = `/thumbs/${baseName}.jpg`;

    const makeThumb = async (timestamp: string) => {
      await execFileAsync("ffmpeg", [
        "-y",
        "-ss",
        timestamp,
        "-i",
        targetPath,
        "-frames:v",
        "1",
        "-q:v",
        "2",
        thumbPath,
      ]);
    };

    try {
      await makeThumb("00:00:30");
      await fs.access(thumbPath);
      await ensureThumbDeletable(thumbPath);
    } catch {
      try {
        await makeThumb("00:00:01");
        await ensureThumbDeletable(thumbPath);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Thumbnail generation failed:", err);
        void writeLog({
          level: "warn",
          action: "ADD",
          videoName: safeFileName,
          disk,
          folder,
          message: `Không tạo được thumbnail bằng ffmpeg cho: ${safeFileName}`,
          meta: { error: msg, path: targetPath },
        });
      }
    }

    // Probe metadata via ffprobe (JSON output)
    let width = 0;
    let height = 0;
    let duration = 0;
    try {
      const { stdout } = await execFileAsync("ffprobe", [
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height",
        "-show_entries",
        "format=duration",
        "-of",
        "json",
        targetPath,
      ]);
      const parsed = JSON.parse(stdout);
      const stream = parsed?.streams?.[0];
      width = Number(stream?.width) || 0;
      height = Number(stream?.height) || 0;
      duration = Math.floor(Number(parsed?.format?.duration) || 0);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("ffprobe metadata error:", err);
      void writeLog({
        level: "warn",
        action: "ADD",
        videoName: safeFileName,
        disk,
        folder,
        message: `Không đọc được metadata bằng ffprobe cho: ${safeFileName}`,
        meta: { error: msg, path: targetPath },
      });
    }

    const stat = await fs.stat(targetPath);
    const nowIso = stat.birthtime.toISOString();

    const video = await Video.create({
      Disk: disk,
      Folder: folder,
      DirectoryName: targetDir,
      Name: safeFileName,
      Path: targetPath,
      Size: stat.size,
      Type: ext,
      ThumbNail: thumbPath.replace(/\\/g, "/"),
      ImagePath: imagePath,
      Width: width,
      Height: height,
      Duration: duration,
      CreatedAt: nowIso,
      LastAccessTime: stat.atime.toISOString(),
    });

    void writeLog({
      level: "info",
      action: "ADD",
      videoId: video._id?.toString(),
      videoName: safeFileName,
      disk,
      folder,
      message: `Thêm video mới: ${safeFileName}`,
      meta: { size: stat.size, width, height, duration, path: targetPath },
    });

    return NextResponse.json({ success: true, video });
  } catch (error: unknown) {
    // Cleanup partially written file on unexpected error
    if (targetPath) {
      try {
        await fs.unlink(targetPath);
      } catch {
        // ignore cleanup error
      }
    }
    const message =
      error instanceof Error ? error.message : "Không thể thêm video";
    console.error(message);
    void writeLog({
      level: "error",
      action: "ADD",
      message: `Lỗi thêm video: ${message}`,
    });
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
