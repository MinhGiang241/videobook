import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import fs from "fs/promises";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const reqBody = await request.json();
    const id = typeof reqBody?.id === "string" ? reqBody.id.trim() : "";
    const deleteFile = Boolean(reqBody?.deleteFile);

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID video không hợp lệ", success: false },
        { status: 400 },
      );
    }

    const video = await Video.findById(id);
    if (!video) {
      return NextResponse.json(
        { error: "Không tìm thấy video", success: false },
        { status: 404 },
      );
    }

    let fileDeleted = false;
    let thumbnailDeleted = false;
    const warnings: string[] = [];

    if (deleteFile) {
      if (video.Path) {
        try {
          await fs.unlink(video.Path);
          fileDeleted = true;
        } catch (err: unknown) {
          const code = (err as NodeJS.ErrnoException)?.code;
          if (code !== "ENOENT") {
            warnings.push(`Không thể xóa file video (${code ?? "lỗi không xác định"})`);
          }
        }
      }

      if (video.ThumbNail) {
        try {
          await fs.unlink(video.ThumbNail);
          thumbnailDeleted = true;
        } catch (err: unknown) {
          const code = (err as NodeJS.ErrnoException)?.code;
          if (code !== "ENOENT") {
            warnings.push(`Không thể xóa thumbnail (${code ?? "lỗi không xác định"})`);
          }
        }
      }
    }

    await Video.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      id,
      fileDeleted,
      thumbnailDeleted,
      warning: warnings.length > 0 ? warnings.join("; ") : undefined,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể xóa video";
    console.error(message);
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
