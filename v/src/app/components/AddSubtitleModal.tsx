"use client";

import { Video } from "@/interface/data";
import { addSubtitle } from "@/services/videos";
import { FileTextOutlined, InboxOutlined } from "@ant-design/icons";
import { Button, Upload } from "antd";
import type { UploadFile } from "antd/es/upload/interface";
import { useState } from "react";
import toast from "react-hot-toast";
import BaseModal, { BaseModalProps } from "./BaseModal";

interface AddSubtitleModalProps extends BaseModalProps {
  video: Video;
}

function getTargetInfo(videoPath?: string) {
  if (!videoPath) return { dir: "", fileName: "" };
  const sepIndex = Math.max(
    videoPath.lastIndexOf("\\"),
    videoPath.lastIndexOf("/"),
  );
  const dir = sepIndex >= 0 ? videoPath.slice(0, sepIndex) : "";
  const fullName = sepIndex >= 0 ? videoPath.slice(sepIndex + 1) : videoPath;
  const dotIndex = fullName.lastIndexOf(".");
  const baseName = dotIndex > 0 ? fullName.slice(0, dotIndex) : fullName;
  return { dir, fileName: `${baseName}.srt` };
}

export default function AddSubtitleModal({
  video,
  open,
  onCancel,
}: AddSubtitleModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);

  const { dir, fileName } = getTargetInfo(video.Path);

  const resetState = () => {
    setSelectedFile(null);
    setFileList([]);
  };

  const handleClose = () => {
    if (loading) return;
    resetState();
    onCancel();
  };

  const handleAdd = async () => {
    if (!video._id || !selectedFile || loading) return;
    try {
      setLoading(true);
      const res = await addSubtitle(video._id, selectedFile);
      if (res.data?.success) {
        const savedName = res.data.fileName ?? fileName;
        toast.success(
          res.data.overwritten
            ? `Đã ghi đè phụ đề: ${savedName}`
            : `Đã thêm phụ đề: ${savedName}`,
        );
        resetState();
        onCancel();
      } else {
        toast.error(res.data?.error ?? "Không thể thêm phụ đề");
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error ?? "Có lỗi xảy ra khi thêm phụ đề";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      title="Thêm phụ đề (.srt)"
      width={560}
      open={open}
      onCancel={handleClose}
    >
      <div className="flex flex-col gap-4 w-full text-zinc-200">
        <div className="rounded-lg bg-zinc-900 border border-zinc-800 px-3.5 py-3 flex flex-col gap-1.5">
          <div className="text-sm font-medium text-zinc-100 break-words">
            {video.Name}
          </div>
          {dir && (
            <div className="text-xs text-zinc-500 break-all">
              Thư mục đích: <span className="text-zinc-300">{dir}</span>
            </div>
          )}
          {fileName && (
            <div className="text-xs text-zinc-500 break-all flex items-start gap-1.5">
              <FileTextOutlined className="mt-0.5 text-emerald-400 shrink-0" />
              <span>
                Lưu thành: <span className="text-emerald-400 font-medium">{fileName}</span>
                {" "}(tự động ghi đè nếu đã tồn tại)
              </span>
            </div>
          )}
        </div>

        <Upload.Dragger
          accept=".srt"
          maxCount={1}
          multiple={false}
          disabled={loading}
          fileList={fileList}
          beforeUpload={(file) => {
            if (!file.name.toLowerCase().endsWith(".srt")) {
              toast.error("Chỉ chấp nhận file định dạng .srt");
              return Upload.LIST_IGNORE;
            }
            setSelectedFile(file);
            setFileList([file]);
            return false;
          }}
          onRemove={() => {
            resetState();
          }}
          className="bg-zinc-950/60 border-zinc-800 hover:border-emerald-500/60 rounded-lg"
        >
          <p className="ant-upload-drag-icon mb-2">
            <InboxOutlined className="text-emerald-400 text-3xl" />
          </p>
          <p className="text-sm text-zinc-200 font-medium">
            Nhấn hoặc kéo thả 1 file .srt vào đây
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            File sẽ được sao chép vào thư mục video và đổi tên khớp với video
          </p>
        </Upload.Dragger>

        <div className="flex justify-end gap-2.5 pt-4 mt-1 border-t border-zinc-800">
          <Button
            onClick={handleClose}
            disabled={loading}
            className="h-10 px-5 rounded-lg font-medium"
          >
            Hủy
          </Button>
          <Button
            type="primary"
            loading={loading}
            disabled={!selectedFile || loading}
            onClick={handleAdd}
            className="h-10 px-6 rounded-lg font-medium"
          >
            Add
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
