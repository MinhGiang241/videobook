import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const reqBody = await request.json();
    const id = typeof reqBody?.id === "string" ? reqBody.id.trim() : "";

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "ID video không hợp lệ", success: false },
        { status: 400 },
      );
    }

    const nowIso = new Date().toISOString();
    const updated = await Video.findByIdAndUpdate(
      id,
      {
        $inc: { WatchCount: 1 },
        $set: { LastWatchedAt: nowIso },
      },
      { new: true, strict: false },
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy video", success: false },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      id,
      watchCount: updated.WatchCount ?? 1,
      lastWatchedAt: updated.LastWatchedAt ?? nowIso,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể ghi lịch sử xem";
    console.error(message);
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
