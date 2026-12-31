import { deleteLogs, readLogs } from "@/services/logger";
import { NextRequest, NextResponse } from "next/server";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const date = searchParams.get("date") ?? undefined;
    const fromDate = searchParams.get("fromDate") ?? undefined;
    const toDate = searchParams.get("toDate") ?? undefined;
    const level = searchParams.get("level") ?? undefined;
    const action = searchParams.get("action") ?? undefined;
    const text = searchParams.get("text") ?? undefined;
    const pageParam = Number(searchParams.get("page"));
    const pageSizeParam = Number(searchParams.get("pageSize"));
    const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
    const pageSize =
      Number.isFinite(pageSizeParam) && pageSizeParam > 0
        ? Math.floor(pageSizeParam)
        : 30;

    const result = await readLogs({
      date,
      fromDate,
      toDate,
      level,
      action,
      text,
      page,
      pageSize,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể đọc file logs";
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const fromDate = searchParams.get("fromDate")?.trim() || undefined;
    const toDate = searchParams.get("toDate")?.trim() || undefined;

    if (fromDate && !DATE_RE.test(fromDate)) {
      return NextResponse.json(
        { error: "Ngày bắt đầu không hợp lệ", success: false },
        { status: 400 },
      );
    }
    if (toDate && !DATE_RE.test(toDate)) {
      return NextResponse.json(
        { error: "Ngày kết thúc không hợp lệ", success: false },
        { status: 400 },
      );
    }
    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        { error: "Khoảng ngày không hợp lệ", success: false },
        { status: 400 },
      );
    }

    const { deletedCount, deletedDates } = await deleteLogs({
      fromDate,
      toDate,
    });
    return NextResponse.json({
      success: true,
      deletedCount,
      deletedDates,
      fromDate: fromDate ?? null,
      toDate: toDate ?? null,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Không thể xóa file log";
    return NextResponse.json(
      { error: message, success: false },
      { status: 500 },
    );
  }
}
