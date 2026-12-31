"use client";

import type { LogEntry } from "@/services/logger";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Button, DatePicker, Input, Pagination, Popconfirm, Select } from "antd";
import axios from "axios";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

const ACTION_OPTIONS = [
  { value: "", label: "Tất cả hành động" },
  { value: "PLAY", label: "Phát video" },
  { value: "OPEN_FOLDER", label: "Mở thư mục" },
  { value: "ADD", label: "Thêm video" },
  { value: "EDIT", label: "Sửa video" },
  { value: "DELETE", label: "Xóa video" },
  { value: "THUMB_UPDATE", label: "Cập nhật thumbnail" },
  { value: "EXPORT", label: "Export video.json" },
  { value: "FAVORITE", label: "Yêu thích" },
];

const LEVEL_OPTIONS = [
  { value: "", label: "Tất cả mức" },
  { value: "info", label: "Info" },
  { value: "warn", label: "Warn" },
  { value: "error", label: "Error" },
];

function levelStyle(level: string) {
  if (level === "error") {
    return "text-red-400 bg-red-500/10 border-red-500/30";
  }
  if (level === "warn") {
    return "text-amber-400 bg-amber-500/10 border-amber-500/30";
  }
  return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
}

function formatTime(iso: string) {
  try {
    return Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function LogsPage() {
  const [dates, setDates] = useState<string[]>([]);
  const [date, setDate] = useState<string>("");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [level, setLevel] = useState<string>("");
  const [action, setAction] = useState<string>("");
  const [text, setText] = useState<string>("");
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(30);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchLogs = useCallback(
    async (overrideDate?: string, overridePage?: number) => {
      try {
        setLoading(true);
        const params: Record<string, string | number> = {
          page: overridePage ?? page,
          pageSize,
        };
        const targetDate = overrideDate ?? date;
        if (fromDate || toDate) {
          if (fromDate) params.fromDate = fromDate;
          if (toDate) params.toDate = toDate;
        } else if (targetDate) {
          params.date = targetDate;
        }
        if (level) params.level = level;
        if (action) params.action = action;
        if (text.trim()) params.text = text.trim();

        const res = await axios.get("/api/logs", { params });
        if (res.data?.success) {
          setDates(res.data.dates ?? []);
          if (!fromDate && !toDate && !targetDate && res.data.date) {
            setDate(res.data.date);
          } else if (fromDate || toDate) {
            setDate(res.data.date ?? "");
          }
          setLogs(res.data.logs ?? []);
          setTotal(res.data.total ?? 0);
        } else {
          toast.error(res.data?.error ?? "Không thể tải logs");
        }
      } catch {
        toast.error("Không thể tải logs");
      } finally {
        setLoading(false);
      }
    },
    [date, fromDate, toDate, level, action, text, page, pageSize],
  );

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleDeleteLogs = async () => {
    try {
      setDeleting(true);
      const params: Record<string, string> = {};
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;

      const res = await axios.delete("/api/logs", { params });
      if (res.data?.success) {
        const count = res.data.deletedCount ?? 0;
        if (fromDate || toDate) {
          toast.success(`Đã xóa ${count} file log trong khoảng ngày đã chọn`);
        } else {
          toast.success(`Đã xóa tất cả log (${count} file)`);
        }
        setDate("");
        setPage(1);
        await fetchLogs("", 1);
      } else {
        toast.error(res.data?.error ?? "Không thể xóa log");
      }
    } catch {
      toast.error("Không thể xóa log");
    } finally {
      setDeleting(false);
    }
  };

  const deleteConfirmTitle =
    fromDate && toDate
      ? fromDate === toDate
        ? `Xóa file log ngày ${fromDate}?`
        : `Xóa logs từ ${fromDate} đến ${toDate}?`
      : fromDate
        ? `Xóa logs từ ngày ${fromDate} trở đi?`
        : toDate
          ? `Xóa logs đến ngày ${toDate}?`
          : "Xóa tất cả file log?";

  return (
    <div className="w-full max-w-[1200px] flex flex-col gap-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white font-medium bg-[#121215] border border-zinc-800 hover:border-zinc-700 px-3.5 py-2 rounded-lg transition-colors"
        >
          <ArrowLeftOutlined /> Quay lại danh sách
        </Link>
        <div className="flex items-center gap-2">
          <h1 className="text-base font-semibold text-zinc-200">
            Logs hoạt động
          </h1>
          <span className="text-xs text-zinc-500">
            (lưu cục bộ tại logs/*.jsonl)
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="w-full bg-[#121215] border border-zinc-800/90 p-4 rounded-xl flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5 flex-1 min-w-[220px]">
          <span className="text-xs text-zinc-400 font-medium">Tìm kiếm</span>
          <Input
            allowClear
            placeholder="Tìm theo tên video, nội dung..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setPage(1);
            }}
            size="large"
          />
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-[260px]">
          <span className="text-xs text-zinc-400 font-medium">Khoảng ngày</span>
          <DatePicker.RangePicker
            allowClear
            format="YYYY-MM-DD"
            placeholder={["Từ ngày", "Đến ngày"]}
            onChange={(_dates, dateStrings) => {
              setFromDate(dateStrings?.[0] ?? "");
              setToDate(dateStrings?.[1] ?? "");
              setDate("");
              setPage(1);
            }}
            className="w-full"
            size="large"
          />
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-[170px]">
          <span className="text-xs text-zinc-400 font-medium">Hành động</span>
          <Select
            value={action}
            onChange={(val) => {
              setAction(val);
              setPage(1);
            }}
            options={ACTION_OPTIONS}
            className="w-full"
            size="large"
          />
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-[140px]">
          <span className="text-xs text-zinc-400 font-medium">Mức độ</span>
          <Select
            value={level}
            onChange={(val) => {
              setLevel(val);
              setPage(1);
            }}
            options={LEVEL_OPTIONS}
            className="w-full"
            size="large"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            icon={<ReloadOutlined />}
            loading={loading}
            onClick={() => fetchLogs()}
            size="large"
          >
            Tải lại
          </Button>
          {dates.length > 0 && (
            <Popconfirm
              title={deleteConfirmTitle}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={handleDeleteLogs}
            >
              <Button
                danger
                icon={<DeleteOutlined />}
                loading={deleting}
                size="large"
                aria-label={
                  fromDate || toDate
                    ? "Xóa logs trong khoảng ngày"
                    : "Xóa tất cả logs"
                }
              />
            </Popconfirm>
          )}
        </div>
      </div>

      {/* Top pagination */}
      <div className="w-full flex flex-wrap justify-between items-center gap-3 bg-[#121215] px-4 py-2.5 rounded-xl border border-zinc-800/90">
        <div className="text-sm text-zinc-400">
          Tổng số <span className="text-zinc-100 font-semibold">{total}</span> dòng log
        </div>
        <Pagination
          current={page}
          pageSize={pageSize}
          total={total}
          pageSizeOptions={[20, 30, 50, 100, 200]}
          showSizeChanger
          showQuickJumper
          showTotal={(t, range) => `${range[0]}-${range[1]} / ${t}`}
          onChange={(p, s) => {
            if (s !== pageSize) {
              setPageSize(s);
              setPage(1);
            } else {
              setPage(p);
            }
          }}
        />
      </div>

      {/* Table */}
      <div className="w-full bg-[#121215] border border-zinc-800/90 rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-sm text-zinc-400">
            Đang tải logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center text-sm text-zinc-500">
            Chưa có log nào phù hợp
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/60 text-xs text-zinc-400">
                  <th className="py-2.5 px-3.5 font-medium whitespace-nowrap">
                    Thời gian
                  </th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                    Mức
                  </th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                    Hành động
                  </th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                    Ổ
                  </th>
                  <th className="py-2.5 px-3.5 font-medium">Nội dung</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((item, idx) => (
                  <tr
                    key={`${item.time}-${idx}`}
                    className="border-b border-zinc-800/60 last:border-b-0 hover:bg-zinc-900/40"
                  >
                    <td className="py-2.5 px-3.5 text-xs text-zinc-400 tabular-nums whitespace-nowrap">
                      {formatTime(item.time)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded border uppercase ${levelStyle(item.level)}`}
                      >
                        {item.level}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-xs font-medium text-zinc-200 whitespace-nowrap">
                      {item.action}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-zinc-300 font-semibold whitespace-nowrap">
                      {item.disk ?? "-"}
                    </td>
                    <td className="py-2.5 px-3.5 text-xs text-zinc-200 break-words max-w-[520px]">
                      {item.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom pagination */}
      {total > 0 && (
        <div className="w-full flex justify-end items-center bg-[#121215] px-4 py-3 rounded-xl border border-zinc-800/90">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={total}
            pageSizeOptions={[20, 30, 50, 100, 200]}
            showSizeChanger
            showQuickJumper
            showTotal={(t, range) => `${range[0]}-${range[1]} / ${t}`}
            onChange={(p, s) => {
              if (s !== pageSize) {
                setPageSize(s);
                setPage(1);
              } else {
                setPage(p);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
