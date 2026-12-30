/* eslint-disable @typescript-eslint/no-explicit-any */
import Video from "@/models/video";
import { writeLog } from "@/services/logger";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const reqBody = await request.json();
    const { _id, ...updateData } = reqBody;

    const video = await Video.findByIdAndUpdate(_id, updateData, {
      new: true,
      runValidators: true,
    });

    void writeLog({
      level: "info",
      action: "EDIT",
      videoId: _id?.toString(),
      videoName: video?.Name ?? updateData?.Name,
      disk: video?.Disk ?? updateData?.Disk,
      folder: video?.Folder ?? updateData?.Folder,
      message: `Cập nhật thông tin video: ${video?.Name ?? _id}`,
      meta: { fields: Object.keys(updateData) },
    });

    return NextResponse.json({ video, success: true });
  } catch (error: any) {
    console.error(error.message);
    void writeLog({
      level: "error",
      action: "EDIT",
      message: `Lỗi cập nhật video: ${error.message}`,
    });
    return NextResponse.json(
      { error: error.message, success: false },
      { status: 500 },
    );
  }
}
