import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { writeLog } from "@/services/logger";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const reqBody = await request.json();
    const id = typeof reqBody?.id === "string" ? reqBody.id.trim() : "";

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      void writeLog({
        level: "warn",
        action: "FAVORITE",
        message: `ID video không hợp lệ khi cập nhật yêu thích (${id || "rỗng"})`,
        meta: { status: 400 },
      });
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

    const nextValue =
      typeof reqBody?.favorite === "boolean"
        ? reqBody.favorite
        : !video.Favorite;

    await Video.findByIdAndUpdate(
      id,
      { $set: { Favorite: nextValue } },
      { new: true, strict: false },
    );

    void writeLog({
      level: "info",
      action: "FAVORITE",
      videoId: id,
      videoName: video.Name,
      disk: video.Disk,
      folder: video.Folder,
      message: nextValue
        ? `Thêm yêu thích: ${video.Name}`
        : `Bỏ yêu thích: ${video.Name}`,
    });

    return NextResponse.json({
      success: true,
      id,
      favorite: nextValue,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể cập nhật yêu thích";
    console.error(message);
    void writeLog({
      level: "error",
      action: "FAVORITE",
      message: `Lỗi cập nhật yêu thích: ${message}`,
    });
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
