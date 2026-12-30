"use client";

import { getDiskStatus } from "@/services/videos";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  LoadingOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { Button, Input, Progress, Select } from "antd";
import axios from "axios";
import { useEffect, useId, useState } from "react";
import toast from "react-hot-toast";
import BaseModal, { BaseModalProps } from "./BaseModal";

interface AddVideoModalProps extends BaseModalProps {
  onAdded?: () => void;
}

type FolderOption = { value: string; label: string };
type FileStatus = "pending" | "uploading" | "processing" | "done" | "error";

interface QueueItem {
  id: string;
  file: File;
  status: FileStatus;
  progress: number;
  error?: string;
}

function fileKey(file: File) {
  return `${file.name}::${file.size}::${file.lastModified}`;
}

export default function AddVideoModal({
  open,
  onCancel,
  onAdded,
}: AddVideoModalProps) {
  const fileInputId = useId();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [diskStatus, setDiskStatus] = useState<Record<string, boolean>>({});
  const [folderMap, setFolderMap] = useState<Record<string, FolderOption[]>>({});
  const [disk, setDisk] = useState<string>("");
  const [folder, setFolder] = useState<string>("");
  const [isNewFolder, setIsNewFolder] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    const loadOptions = async () => {
      try {
        setLoadingOptions(true);
        const [diskRes, optRes] = await Promise.all([
          getDiskStatus(),
          axios.get(`${process.env.NEXT_PUBLIC_LOCAL}/api/videos/option`),
        ]);
        if (cancelled) return;

        if (diskRes.data?.success && diskRes.data.disks) {
          const disks = diskRes.data.disks;
          setDiskStatus(disks);
          const firstOnline = Object.keys(disks)
            .sort()
            .find((d) => disks[d]);
          setDisk((prev) => (prev && disks[prev] ? prev : firstOnline ?? ""));
        }

        if (optRes.data?.success && optRes.data.list) {
          setFolderMap(optRes.data.list);
        }
      } catch {
        if (!cancelled) {
          toast.error("Không thể tải danh sách ổ đĩa / thư mục");
        }
      } finally {
        if (!cancelled) setLoadingOptions(false);
      }
    };

    loadOptions();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const appendFiles = (incoming: FileList | File[]) => {
    const list = Array.from(incoming);
    if (list.length === 0) return;
    setQueue((prev) => {
      const existing = new Set(prev.map((item) => item.id));
      const added: QueueItem[] = [];
      for (const file of list) {
        const id = fileKey(file);
        if (!existing.has(id)) {
          existing.add(id);
          added.push({ id, file, status: "pending", progress: 0 });
        }
      }
      return [...prev, ...added];
    });
  };

  const resetAndClose = () => {
    if (submitting) return;
    setQueue([]);
    setFolder("");
    setIsNewFolder(false);
    setCurrentIndex(-1);
    setIsDragging(false);
    onCancel();
  };

  const diskOptions = Object.keys(diskStatus)
    .sort()
    .map((d) => ({
      value: d,
      label: diskStatus[d] ? `Ổ ${d}` : `Ổ ${d} (Offline)`,
      disabled: !diskStatus[d],
    }));

  const existingFolders = (disk ? folderMap[disk] ?? [] : [])
    .filter((item) => item?.value)
    .sort((a, b) => (a.label ?? "").localeCompare(b.label ?? ""));

  const pendingItems = queue.filter((item) => item.status !== "done");
  const canSubmit =
    pendingItems.length > 0 &&
    Boolean(disk) &&
    Boolean(diskStatus[disk]) &&
    Boolean(folder.trim()) &&
    !submitting;

  const updateItem = (id: string, patch: Partial<QueueItem>) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;

    setSubmitting(true);
    let successCount = 0;
    let failCount = 0;

    const toUpload = queue.filter((item) => item.status !== "done");

    for (let i = 0; i < toUpload.length; i++) {
      const item = toUpload[i];
      setCurrentIndex(i);
      updateItem(item.id, { status: "uploading", progress: 0, error: undefined });

      try {
        const formData = new FormData();
        formData.append("file", item.file);
        formData.append("disk", disk);
        formData.append("folder", folder.trim());

        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/add`,
          formData,
          {
            onUploadProgress: (evt) => {
              if (evt.total) {
                const pct = Math.round((evt.loaded * 100) / evt.total);
                updateItem(item.id, {
                  progress: pct,
                  status: pct >= 100 ? "processing" : "uploading",
                });
              }
            },
          },
        );

        if (res.data?.success) {
          successCount++;
          updateItem(item.id, { status: "done", progress: 100 });
        } else {
          failCount++;
          updateItem(item.id, {
            status: "error",
            error: res.data?.error ?? "Không thể thêm video",
          });
        }
      } catch (err: unknown) {
        failCount++;
        const msg = axios.isAxiosError(err)
          ? (err.response?.data as { error?: string } | undefined)?.error ??
            "Có lỗi xảy ra"
          : "Có lỗi xảy ra";
        updateItem(item.id, { status: "error", error: msg });
      }
    }

    setSubmitting(false);
    setCurrentIndex(-1);

    if (successCount > 0) {
      window.dispatchEvent(new Event("videobook:refresh"));
      onAdded?.();
    }

    if (failCount === 0) {
      toast.success(
        successCount === 1
          ? "Đã thêm video thành công"
          : `Đã thêm ${successCount} video thành công`,
      );
      setQueue([]);
      setFolder("");
      setIsNewFolder(false);
      setIsDragging(false);
      onCancel();
    } else if (successCount > 0) {
      toast.error(`Thành công ${successCount}, lỗi ${failCount} video`);
    } else {
      toast.error("Không thể thêm các video đã chọn");
    }
  };

  const formatMB = (bytes: number) =>
    Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(
      bytes / (1024 * 1024),
    );

  const totalBytes = queue.reduce((sum, item) => sum + item.file.size, 0);

  return (
    <BaseModal
      title="Thêm video"
      width={600}
      open={open}
      onCancel={resetAndClose}
    >
      <div className="flex flex-col gap-4 w-full text-zinc-200">
        {/* File picker */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor={fileInputId}
              className="text-xs font-medium text-zinc-400"
            >
              File video
            </label>
            {queue.length > 0 && !submitting && (
              <button
                type="button"
                onClick={() => setQueue([])}
                className="text-xs text-zinc-500 hover:text-zinc-300 bg-transparent border-0 p-0 cursor-pointer"
              >
                Xóa tất cả ({queue.length})
              </button>
            )}
          </div>
          <input
            id={fileInputId}
            type="file"
            multiple
            accept="video/*,.mkv,.ts,.flv,.wmv,.avi,.mov,.mp4,.webm"
            disabled={submitting}
            className="sr-only"
            onChange={(e) => {
              if (e.target.files) {
                appendFiles(e.target.files);
              }
              e.target.value = "";
            }}
          />

          <label
            htmlFor={fileInputId}
            onDragOver={(e) => {
              e.preventDefault();
              if (!submitting) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (submitting) return;
              if (e.dataTransfer.files) {
                appendFiles(e.dataTransfer.files);
              }
            }}
            className={`w-full rounded-lg border border-dashed px-4 py-4 flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer ${
              isDragging
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-zinc-700 hover:border-zinc-500 bg-zinc-900/70"
            } ${submitting ? "pointer-events-none opacity-50" : ""}`}
          >
            <UploadOutlined className="text-lg text-zinc-400" />
            <span className="text-sm font-medium text-zinc-200">
              {queue.length > 0
                ? "Nhấn để thêm hoặc kéo thả thêm video"
                : "Nhấn để chọn hoặc kéo thả nhiều file video"}
            </span>
            <span className="text-xs text-zinc-500">
              Hỗ trợ MP4, MKV, TS, AVI, MOV, WebM...
            </span>
          </label>

          {/* Selected files queue */}
          {queue.length > 0 && (
            <div className="flex flex-col gap-1.5 mt-1">
              <div className="text-xs text-zinc-400 tabular-nums">
                Đã chọn{" "}
                <span className="text-zinc-200 font-medium">{queue.length}</span>{" "}
                file ({formatMB(totalBytes)} MB)
              </div>
              <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5 pr-1">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-lg border px-3 py-2 flex flex-col gap-1 ${
                      item.status === "done"
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : item.status === "error"
                          ? "border-red-500/40 bg-red-500/5"
                          : "border-zinc-800 bg-zinc-900/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {item.status === "done" && (
                          <CheckCircleOutlined className="text-emerald-400 shrink-0" />
                        )}
                        {item.status === "error" && (
                          <CloseCircleOutlined className="text-red-400 shrink-0" />
                        )}
                        {(item.status === "uploading" ||
                          item.status === "processing") && (
                          <LoadingOutlined className="text-emerald-400 shrink-0" />
                        )}
                        <span className="text-xs font-medium text-zinc-100 truncate">
                          {item.file.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] text-zinc-400 tabular-nums">
                          {item.status === "processing"
                            ? "Tạo thumbnail..."
                            : item.status === "uploading"
                              ? `${item.progress}%`
                              : `${formatMB(item.file.size)} MB`}
                        </span>
                        {!submitting && item.status !== "done" && (
                          <button
                            type="button"
                            onClick={() =>
                              setQueue((prev) =>
                                prev.filter((q) => q.id !== item.id),
                              )
                            }
                            aria-label={`Bỏ chọn ${item.file.name}`}
                            className="text-zinc-500 hover:text-zinc-200 bg-transparent border-0 p-0.5 cursor-pointer"
                          >
                            <CloseOutlined className="text-[10px]" />
                          </button>
                        )}
                      </div>
                    </div>
                    {item.status === "uploading" && (
                      <Progress
                        percent={item.progress}
                        size="small"
                        strokeColor="#10b981"
                        showInfo={false}
                      />
                    )}
                    {item.error && (
                      <span className="text-[11px] text-red-400">
                        {item.error}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Disk & Folder */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">
              Ổ đĩa lưu trữ
            </label>
            <Select
              value={disk || undefined}
              loading={loadingOptions}
              disabled={submitting}
              onChange={(val) => {
                setDisk(val);
                setFolder("");
              }}
              placeholder="Chọn ổ đĩa"
              options={diskOptions}
              className="w-full"
              size="large"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-400">
                Thư mục lưu trữ
              </label>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setIsNewFolder((prev) => !prev);
                  setFolder("");
                }}
                className="text-xs text-emerald-400 hover:text-emerald-300 bg-transparent border-0 p-0 cursor-pointer"
              >
                {isNewFolder ? "Chọn có sẵn" : "+ Thư mục mới"}
              </button>
            </div>
            {isNewFolder ? (
              <Input
                value={folder}
                disabled={submitting}
                onChange={(e) => setFolder(e.target.value)}
                placeholder="Nhập tên thư mục mới"
                size="large"
                className="w-full rounded-lg"
              />
            ) : (
              <Select
                value={folder || undefined}
                loading={loadingOptions}
                disabled={submitting || !disk}
                showSearch
                optionFilterProp="label"
                onChange={(val) => setFolder(val)}
                placeholder="Chọn thư mục"
                options={existingFolders}
                className="w-full"
                size="large"
              />
            )}
          </div>
        </div>

        {/* Target path preview */}
        {disk && folder.trim() && (
          <div className="text-xs text-zinc-400 bg-zinc-900/70 border border-zinc-800 rounded-lg px-3 py-2 break-all">
            Lưu tại:{" "}
            <span className="text-zinc-200 font-medium">
              {disk}:\New folder\{folder.trim()}
            </span>
          </div>
        )}

        {/* Progress hint */}
        {submitting && currentIndex >= 0 && (
          <div className="text-xs text-zinc-400">
            Đang xử lý file {currentIndex + 1}/{pendingItems.length}...
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2.5 pt-4 mt-1 border-t border-zinc-800">
          <Button
            onClick={resetAndClose}
            disabled={submitting}
            className="h-10 px-5 rounded-lg font-medium"
          >
            Hủy
          </Button>
          <Button
            type="primary"
            loading={submitting}
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="h-10 px-6 rounded-lg font-medium"
          >
            {pendingItems.length > 1
              ? `Thêm ${pendingItems.length} video`
              : "Thêm video"}
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}

