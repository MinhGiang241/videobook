import fs from "fs/promises";
import path from "path";

export type LogLevel = "info" | "warn" | "error";

export type LogAction =
  | "PLAY"
  | "OPEN_FOLDER"
  | "ADD"
  | "EDIT"
  | "DELETE"
  | "THUMB_UPDATE"
  | "SUBTITLE"
  | "EXPORT"
  | "FAVORITE"
  | "ERROR";

export interface LogEntry {
  time: string;
  level: LogLevel;
  action: LogAction;
  videoId?: string;
  videoName?: string;
  disk?: string;
  folder?: string;
  message: string;
  meta?: Record<string, unknown>;
}

const LOGS_DIR = path.resolve(process.cwd(), "..", "logs");
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function writeLog(
  entry: Omit<LogEntry, "time"> & { time?: string },
): Promise<void> {
  try {
    await fs.mkdir(LOGS_DIR, { recursive: true });
    const record: LogEntry = {
      time: entry.time ?? new Date().toISOString(),
      ...entry,
    };
    const filePath = path.join(LOGS_DIR, `${getLocalDateString()}.jsonl`);
    await fs.appendFile(filePath, JSON.stringify(record) + "\n", "utf8");
  } catch (err) {
    // Never let logging failures break the main API flow
    console.error("writeLog failed:", err);
  }
}

export async function listLogDates(): Promise<string[]> {
  try {
    const entries = await fs.readdir(LOGS_DIR);
    return entries
      .filter((name) => name.endsWith(".jsonl") && DATE_RE.test(name.slice(0, -6)))
      .map((name) => name.slice(0, -6))
      .sort()
      .reverse();
  } catch {
    return [];
  }
}

export async function readLogs(options: {
  date?: string;
  fromDate?: string;
  toDate?: string;
  level?: string;
  action?: string;
  text?: string;
  page?: number;
  pageSize?: number;
}): Promise<{
  dates: string[];
  date: string;
  logs: LogEntry[];
  total: number;
  page: number;
  pageSize: number;
}> {
  const pageSize = Math.min(200, Math.max(1, options.pageSize ?? 30));
  const page = Math.max(1, options.page ?? 1);
  const dates = await listLogDates();

  const hasFrom = Boolean(options.fromDate && DATE_RE.test(options.fromDate));
  const hasTo = Boolean(options.toDate && DATE_RE.test(options.toDate));

  let targetDates: string[] = [];
  let selectedDate = "";

  if (hasFrom || hasTo) {
    const from = hasFrom ? options.fromDate! : "0000-00-00";
    const to = hasTo ? options.toDate! : "9999-99-99";
    targetDates = dates.filter((d) => d >= from && d <= to);
    selectedDate = hasFrom && hasTo && from === to ? from : "";
  } else {
    selectedDate =
      options.date && DATE_RE.test(options.date)
        ? options.date
        : dates[0] ?? getLocalDateString();
    targetDates = dates.includes(selectedDate) ? [selectedDate] : [];
  }

  if (targetDates.length === 0) {
    return { dates, date: selectedDate, logs: [], total: 0, page, pageSize };
  }

  const q = options.text?.trim().toLowerCase() ?? "";
  const parsed: LogEntry[] = [];

  for (const d of targetDates) {
    const filePath = path.join(LOGS_DIR, `${d}.jsonl`);
    let raw = "";
    try {
      raw = await fs.readFile(filePath, "utf8");
    } catch {
      continue;
    }

    for (const line of raw.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try {
        const item = JSON.parse(line) as LogEntry;
        if (options.level && item.level !== options.level) continue;
        if (options.action && item.action !== options.action) continue;
        if (q) {
          const hay = `${item.message ?? ""} ${item.videoName ?? ""} ${item.action ?? ""} ${item.disk ?? ""} ${item.folder ?? ""}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        parsed.push(item);
      } catch {
        // skip malformed line
      }
    }
  }

  parsed.sort((a, b) => (b.time ?? "").localeCompare(a.time ?? "")); // newest first
  const total = parsed.length;
  const start = (page - 1) * pageSize;
  return {
    dates,
    date: selectedDate,
    logs: parsed.slice(start, start + pageSize),
    total,
    page,
    pageSize,
  };
}

export async function deleteLogDate(date: string): Promise<boolean> {
  if (!DATE_RE.test(date)) return false;
  const filePath = path.join(LOGS_DIR, `${date}.jsonl`);
  try {
    await fs.unlink(filePath);
    return true;
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") return false;
    throw err;
  }
}

export async function deleteLogs(options?: {
  fromDate?: string;
  toDate?: string;
}): Promise<{ deletedCount: number; deletedDates: string[] }> {
  const dates = await listLogDates();
  const hasFrom = Boolean(options?.fromDate && DATE_RE.test(options.fromDate));
  const hasTo = Boolean(options?.toDate && DATE_RE.test(options.toDate));

  let targetDates: string[];
  if (hasFrom || hasTo) {
    const from = hasFrom ? options!.fromDate! : "0000-00-00";
    const to = hasTo ? options!.toDate! : "9999-99-99";
    targetDates = dates.filter((d) => d >= from && d <= to);
  } else {
    targetDates = dates;
  }

  const deletedDates: string[] = [];
  for (const d of targetDates) {
    const deleted = await deleteLogDate(d);
    if (deleted) {
      deletedDates.push(d);
    }
  }

  return { deletedCount: deletedDates.length, deletedDates };
}
