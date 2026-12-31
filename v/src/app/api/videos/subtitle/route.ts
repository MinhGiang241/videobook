/* eslint-disable @typescript-eslint/no-explicit-any */
import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { writeLog } from "@/services/logger";
import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";

connect();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const id = String(formData.get("id") ?? "").trim();
    const file = formData.get("file");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Thiếu ID video" },
        { status: 400 },
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "Vui lòng chọn file phụ đề .srt" },
        { status: 400 },
      );
    }

    const uploadedExt = path.extname(file.name).toLowerCase();
    if (uploadedExt !== ".srt") {
      return NextResponse.json(
        { success: false, error: "Chỉ hỗ trợ file phụ đề định dạng .srt" },
        { status: 400 },
      );
    }

    const video: any = await Video.findById(id).lean();
    if (!video) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy video" },
        { status: 404 },
      );
    }

    const videoPath: string | undefined = video.Path;
    if (!videoPath) {
      return NextResponse.json(
        { success: false, error: "Video không có đường dẫn file hợp lệ" },
        { status: 400 },
      );
    }

    const videoDir = path.dirname(videoPath);
    const videoBaseName = path.basename(videoPath, path.extname(videoPath));
    const fileName = `${videoBaseName}.srt`;
    const targetPath = path.join(videoDir, fileName);

    try {
      const stat = await fs.stat(videoDir);
      if (!stat.isDirectory()) {
        return NextResponse.json(
          { success: false, error: "Thư mục chứa video không hợp lệ" },
          { status: 400 },
        );
      }
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: `Không tìm thấy thư mục chứa video (ổ ${video.Disk ?? ""} có thể đang offline)`,
        },
        { status: 400 },
      );
    }

    let overwritten = false;
    try {
      await fs.access(targetPath);
      overwritten = true;
    } catch {
      overwritten = false;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    void writeLog({
      level: "info",
      action: "SUBTITLE",
      videoId: id,
      videoName: video.Name,
      disk: video.Disk,
      folder: video.Folder,
      message: `${overwritten ? "Ghi đè" : "Thêm"} phụ đề: ${fileName}`,
      meta: {
        sourceName: file.name,
        targetPath,
        overwritten,
        size: buffer.length,
      },
    });

    return NextResponse.json({
      success: true,
      fileName,
      targetPath,
      overwritten,
    });
  } catch (error: any) {
    console.error("Add subtitle error:", error);
    void writeLog({
      level: "error",
      action: "SUBTITLE",
      message: `Lỗi thêm phụ đề: ${error?.message ?? error}`,
    });
    return NextResponse.json(
      { success: false, error: error?.message ?? "Không thể thêm phụ đề" },
      { status: 500 },
    );
  }
}
