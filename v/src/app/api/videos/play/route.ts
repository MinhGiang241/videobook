/* eslint-disable @typescript-eslint/no-explicit-any */
import Video from "@/models/video";
import { writeLog } from "@/services/logger";
import { execFile } from "child_process";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
// connect();

export async function POST(request: NextRequest) {
  const reqBody = await request.json();
  console.log("regbody", reqBody);
  const filePath = reqBody["url"];

  if (typeof filePath !== "string" || !filePath.trim()) {
    return NextResponse.json(
      { error: "Đường dẫn không hợp lệ", success: false },
      { status: 400 },
    );
  }

  const psScriptPath = "E:\\Video\\start.ps1";

  const isFolder = (() => {
    try {
      return fs.statSync(filePath).isDirectory();
    } catch {
      return false;
    }
  })();

  const action = isFolder ? "OPEN_FOLDER" : "PLAY";
  const videoName = path.basename(filePath);

  execFile(
    "powershell.exe",
    ["-ExecutionPolicy", "Bypass", "-File", psScriptPath, "-Path", filePath],
    (error, stdout, stderr) => {
      if (stderr?.trim()) {
        console.error(`PowerShell script error: ${stderr}`);
        void writeLog({
          level: "error",
          action,
          videoName,
          message: `Lỗi PowerShell (start.ps1): ${stderr.trim()}`,
          meta: { path: filePath },
        });
        return;
      }
      // start.ps1 ends with `exit 1` even on success, so only log unexpected codes
      if (error && (error as NodeJS.ErrnoException & { code?: number }).code !== 1) {
        console.error(`Error executing PowerShell script: ${error.message}`);
        void writeLog({
          level: "error",
          action,
          videoName,
          message: `Lỗi chạy start.ps1: ${error.message}`,
          meta: { path: filePath, code: error.code },
        });
        return;
      }
      console.log(`Output: ${stdout}`);
    },
  );

  void writeLog({
    level: "info",
    action,
    videoName,
    message: isFolder ? `Mở thư mục: ${filePath}` : `Phát video: ${filePath}`,
    meta: { path: filePath },
  });

  return NextResponse.json({ success: true });
}

export async function GET() {
  try {
    const list = await Video.find();

    await Video.updateMany(
      {
        Disk: "F",
        Folder: "b",
      },
      [
        {
          $set: {
            Type: ".mp4",

            Name: {
              $replaceOne: {
                input: "$Name",
                find: ".ts",
                replacement: ".mp4",
              },
            },

            Path: {
              $replaceOne: {
                input: {
                  $replaceOne: {
                    input: "$Path",
                    find: ".mkv",
                    replacement: ".mp4",
                  },
                },
                find: "F:",
                replacement: "I:",
              },
            },

            Disk: "I",

            DirectoryName: {
              $replaceOne: {
                input: "$DirectoryName",
                find: "F:",
                replacement: "I:",
              },
            },
          },
        },
      ],
    );

    // await Video.updateMany({}, [
    //   {
    //     $set: {
    //       Disk: { $arrayElemAt: [{ $split: ["$Path", ":"] }, 0] },
    //
    //       Folder: {
    //         $let: {
    //           vars: {
    //             parts: {
    //               $split: [
    //                 { $arrayElemAt: [{ $split: ["$Path", ":"] }, 1] },
    //                 "\\",
    //               ],
    //             },
    //           },
    //           in: {
    //             $arrayElemAt: [
    //               "$$parts",
    //               { $subtract: [{ $size: "$$parts" }, 2] },
    //             ],
    //           },
    //         },
    //       },
    //     },
    //   },
    // ]);

    return NextResponse.json({ list, total: list.length, success: true });
  } catch (error: any) {
    console.error(error.message);
    return NextResponse.json(
      { error: error.message, success: false },
      { status: 500 },
    );
  }
}
