/* eslint-disable no-var */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { NextRequest, NextResponse } from "next/server";

connect();

export async function POST(request: NextRequest) {
  try {
    const reqBody = await request.json();
    console.log("regbody", reqBody);
    const skip = reqBody["skip"];
    const limit = reqBody["limit"];
    const text = reqBody["text"];
    const sort = reqBody["sort"];
    const order = reqBody["order"];
    const disk = reqBody["disk"];
    const folder = reqBody["folder"];
    const favoriteOnly = Boolean(reqBody["favoriteOnly"]);
    const watchedOnly = Boolean(reqBody["watchedOnly"]);

    const sortOrder: 1 | -1 = order === 1 ? 1 : -1;
    const sortObj: Record<string, 1 | -1> = {};
    if (sort && sort !== "Random") {
      sortObj[sort] = sortOrder;
      if (sort !== "_id") {
        sortObj._id = sortOrder;
      }
    }
    const sortPipeline =
      sort === "Random"
        ? {
            $sample: {
              size: limit,
            },
          }
        : {
            $sort: sortObj,
          };

    const pipeline =
      sort === "Random" ? [] : [{ $skip: skip }, { $limit: limit }];
    const escapedText =
      typeof text === "string" && text.trim()
        ? text.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        : "";
    const searchPipeline = escapedText
      ? [
          {
            $match: {
              $expr: {
                $regexMatch: {
                  input: "$Name",
                  regex: escapedText,
                  options: "i",
                },
              },
            },
          },
        ]
      : [];
    const diskPipeline = disk
      ? [
          {
            $match: {
              Disk: disk,
            },
          },
        ]
      : [];

    const folderPipeline = folder
      ? [
          {
            $match: {
              Folder: folder,
            },
          },
        ]
      : [];

    const favoritePipeline = favoriteOnly
      ? [
          {
            $match: {
              Favorite: true,
            },
          },
        ]
      : [];

    const watchedPipeline = watchedOnly
      ? [
          {
            $match: {
              LastWatchedAt: { $exists: true, $nin: [null, ""] },
            },
          },
        ]
      : [];

    const list = await Video.aggregate([
      ...searchPipeline,
      ...diskPipeline,
      ...folderPipeline,
      ...favoritePipeline,
      ...watchedPipeline,
      sortPipeline,
      ...pipeline,
    ]);
    var total = 0;
    if (text) {
      const obj: any = await Video.aggregate([
        ...searchPipeline,
        ...diskPipeline,
        ...folderPipeline,
        ...favoritePipeline,
        ...watchedPipeline,
        { $count: "total" },
      ]);
      total = obj?.length >= 1 ? (obj[0]["total"] as number) : 0;
      console.log("obj", obj, total);
    } else {
      const obj: any = await Video.aggregate([
        ...searchPipeline,
        ...diskPipeline,
        ...folderPipeline,
        ...favoritePipeline,
        ...watchedPipeline,
        { $count: "total" },
      ]);
      total = obj?.length >= 1 ? (obj[0]["total"] as number) : 0;
    }
    return NextResponse.json({ list, total, success: true });
  } catch (error: any) {
    console.error(error.message);
    return NextResponse.json(
      { error: error.message, success: false },
      { status: 500 },
    );
  } finally {
  }
}
