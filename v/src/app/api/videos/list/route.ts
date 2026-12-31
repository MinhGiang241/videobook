/* eslint-disable @typescript-eslint/no-explicit-any */
import { connect } from "@/database/dbConfig";
import Video from "@/models/video";
import { NextRequest, NextResponse } from "next/server";

connect();

// Fast deterministic 53-bit string hash (cyrb53) for stable seeded shuffling
function hashString(str: string): number {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function generateSeed(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function POST(request: NextRequest) {
  try {
    const reqBody = await request.json();
    console.log("regbody", reqBody);
    const skip = Math.max(0, Number(reqBody["skip"]) || 0);
    const limit = Math.max(1, Number(reqBody["limit"]) || 12);
    const text = reqBody["text"];
    const sort = reqBody["sort"];
    const order = reqBody["order"];
    const disk = reqBody["disk"];
    const folder = reqBody["folder"];
    const favoriteOnly = Boolean(reqBody["favoriteOnly"]);
    const watchedOnly = Boolean(reqBody["watchedOnly"]);
    const rawSeed = reqBody["randomSeed"];
    const effectiveSeed =
      typeof rawSeed === "string" && rawSeed.trim()
        ? rawSeed.trim()
        : generateSeed();

    const escapedText =
      typeof text === "string" && text.trim()
        ? text.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        : "";
    const matchStages: any[] = [];
    if (escapedText) {
      matchStages.push({
        $match: {
          $expr: {
            $regexMatch: {
              input: "$Name",
              regex: escapedText,
              options: "i",
            },
          },
        },
      });
    }
    if (disk) {
      matchStages.push({ $match: { Disk: disk } });
    }
    if (folder) {
      matchStages.push({ $match: { Folder: folder } });
    }
    if (favoriteOnly) {
      matchStages.push({ $match: { Favorite: true } });
    }
    if (watchedOnly) {
      matchStages.push({
        $match: {
          LastWatchedAt: { $exists: true, $nin: [null, ""] },
        },
      });
    }

    if (sort === "Random") {
      const idRows: { _id: any }[] = await Video.aggregate([
        ...matchStages,
        { $project: { _id: 1 } },
      ]);

      const ranked = idRows.map((row) => {
        const idStr = String(row._id);
        return {
          _id: row._id,
          idStr,
          score: hashString(`${effectiveSeed}:${idStr}`),
        };
      });

      ranked.sort(
        (a, b) => a.score - b.score || a.idStr.localeCompare(b.idStr),
      );

      const total = ranked.length;
      const pageEntries = ranked.slice(skip, skip + limit);
      const pageIds = pageEntries.map((item) => item._id);

      let list: any[] = [];
      if (pageIds.length > 0) {
        const docs = await Video.find({ _id: { $in: pageIds } }).lean();
        const docMap = new Map(docs.map((doc: any) => [String(doc._id), doc]));
        list = pageEntries
          .map((item) => docMap.get(item.idStr))
          .filter(Boolean);
      }

      return NextResponse.json({
        list,
        total,
        randomSeed: effectiveSeed,
        success: true,
      });
    }

    const sortOrder: 1 | -1 = order === 1 ? 1 : -1;
    const sortObj: Record<string, 1 | -1> = {};
    if (sort) {
      sortObj[sort] = sortOrder;
      if (sort !== "_id") {
        sortObj._id = sortOrder;
      }
    }

    const list = await Video.aggregate([
      ...matchStages,
      { $sort: sortObj },
      { $skip: skip },
      { $limit: limit },
    ]);

    const countResult: any = await Video.aggregate([
      ...matchStages,
      { $count: "total" },
    ]);
    const total = countResult?.length >= 1 ? (countResult[0]["total"] as number) : 0;

    return NextResponse.json({ list, total, success: true });
  } catch (error: any) {
    console.error(error.message);
    return NextResponse.json(
      { error: error.message, success: false },
      { status: 500 },
    );
  }
}
