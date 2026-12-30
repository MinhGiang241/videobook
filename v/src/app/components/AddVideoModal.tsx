"use client";

import { getDiskStatus } from "@/services/videos";
import {
  CheckCircleOutlined,
  CloseOutlined,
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

export default function AddVideoModal({
  open,
  onCancel,
  onAdded,
}: AddVideoModalProps) {
  const fileInputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [diskStatus, setDiskStatus] = useState<Record<string, boolean>>({});
  const [folderMap, setFolderMap] = useState<Record<string, FolderOption[]>>({});
  const [disk, setDisk] = useState<string>("");
  const [folder, setFolder] = useState<string>("");
  const [isNewFolder, setIsNewFolder] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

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

  const resetAndClose = () => {
    if (submitting) return;
    setFile(null);
    setFolder("");
    setIsNewFolder(false);
    setProgress(0);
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

  const canSubmit =
    Boolean(file) &&
    Boolean(disk) &&
    Boolean(diskStatus[disk]) &&
    Boolean(folder.trim()) &&
    !submitting;

  const handleSubmit = async () => {
    if (!canSubmit || !file) return;

    try {
      setSubmitting(true);
      setProgress(0);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("disk", disk);
      formData.append("folder", folder.trim());

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/add`,
        formData,
        {
          onUploadProgress: (evt) => {
            if (evt.total) {
              setProgress(Math.round((evt.loaded * 100) / evt.total));
            }
          },
        },
      );

      if (res.data?.success) {
        toast.success("Đã thêm video thành công");
        window.dispatchEvent(new Event("videobook:refresh"));
        onAdded?.();
        setFile(null);
        setFolder("");
        setIsNewFolder(false);
        setProgress(0);
        setIsDragging(false);
        onCancel();
      } else {
        toast.error(res.data?.error ?? "Không thể thêm video");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const msg = (err.response?.data as { error?: string } | undefined)?.error;
        toast.error(msg ?? "Có lỗi xảy ra khi thêm video");
      } else {
        toast.error("Có lỗi xảy ra khi thêm video");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formattedSize = file
    ? Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(
        file.size / (1024 * 1024),
      )
    : "";

  return (
    <BaseModal
      title="Thêm video"
      width={560}
      open={open}
      onCancel={resetAndClose}
    >
      <div className="flex flex-col gap-4 w-full text-zinc-200">
        {/* File picker */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={fileInputId}
            className="text-xs font-medium text-zinc-400"
          >
            File video
          </label>
          <input
            id={fileInputId}
            type="file"
            accept="video/*,.mkv,.ts,.flv,.wmv,.avi,.mov,.mp4,.webm"
            disabled={submitting}
            className="sr-only"
            onChange={(e) => {
              const selected = e.target.files?.[0] ?? null;
              if (selected) {
                setFile(selected);
              }
              // Allow picking the exact same file again later
              e.target.value = "";
            }}
          />

          {file ? (
            <div className="w-full rounded-lg border border-emerald-500/40 bg-emerald-500/5 px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircleOutlined className="text-emerald-400 text-lg shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-medium text-zinc-100 truncate">
                    {file.name}
                  </span>
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {formattedSize} MB
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor={fileInputId}
                  className={`text-xs font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer ${
                    submitting ? "pointer-events-none opacity-50" : ""
                  }`}
                >
                  Đổi file
                </label>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setFile(null)}
                  aria-label="Bỏ chọn file"
                  className="text-zinc-500 hover:text-zinc-200 bg-transparent border-0 p-1 cursor-pointer disabled:opacity-50"
                >
                  <CloseOutlined className="text-xs" />
                </button>
              </div>
            </div>
          ) : (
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
                const dropped = e.dataTransfer.files?.[0] ?? null;
                if (dropped) {
                  setFile(dropped);
                }
              }}
              className={`w-full rounded-lg border border-dashed px-4 py-5 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer ${
                isDragging
                  ? "border-emerald-500 bg-emerald-500/10"
                  : "border-zinc-700 hover:border-zinc-500 bg-zinc-900/70"
              } ${submitting ? "pointer-events-none opacity-50" : ""}`}
            >
              <UploadOutlined className="text-xl text-zinc-400" />
              <span className="text-sm font-medium text-zinc-200">
                Nhấn để chọn hoặc kéo thả file video
              </span>
              <span className="text-xs text-zinc-500">
                Hỗ trợ MP4, MKV, TS, AVI, MOV, WebM...
              </span>
            </label>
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
              {file ? `\\${file.name}` : ""}
            </span>
          </div>
        )}

        {/* Progress */}
        {submitting && (
          <div className="flex flex-col gap-1">
            <Progress
              percent={progress}
              size="small"
              strokeColor="#10b981"
              showInfo
            />
            <span className="text-xs text-zinc-400">
              {progress < 100
                ? "Đang sao chép file vào ổ đĩa..."
                : "Đang tạo thumbnail và lưu thông tin vào database..."}
            </span>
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
            Thêm video
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
