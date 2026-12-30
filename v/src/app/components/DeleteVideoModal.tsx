"use client";

import { Video } from "@/interface/data";
import { deleteVideo } from "@/services/videos";
import { Button, Checkbox } from "antd";
import { useState } from "react";
import toast from "react-hot-toast";
import BaseModal, { BaseModalProps } from "./BaseModal";

interface DeleteVideoModalProps extends BaseModalProps {
  video: Video;
  onDeleted?: (id: string) => void;
}

export default function DeleteVideoModal({
  video,
  open,
  onCancel,
  onDeleted,
}: DeleteVideoModalProps) {
  const [deleteFile, setDeleteFile] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (loading) return;
    setDeleteFile(false);
    onCancel();
  };

  const handleDelete = async () => {
    if (!video._id || loading) return;
    try {
      setLoading(true);
      const res = await deleteVideo(video._id, deleteFile);
      if (res.data?.success) {
        if (res.data?.warning) {
          toast.success("Đã gỡ khỏi thư viện");
          toast.error(res.data.warning);
        } else if (deleteFile) {
          toast.success("Đã xóa video và file trên ổ đĩa");
        } else {
          toast.success("Đã gỡ video khỏi thư viện");
        }
        onDeleted?.(video._id);
        setDeleteFile(false);
        onCancel();
      } else {
        toast.error(res.data?.error ?? "Không thể xóa video");
      }
    } catch {
      toast.error("Có lỗi xảy ra khi xóa video");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      title="Xóa video"
      width={520}
      open={open}
      onCancel={handleClose}
    >
      <div className="flex flex-col gap-4 w-full text-zinc-200">
        <p className="text-sm text-zinc-300 leading-relaxed">
          Bạn có chắc muốn gỡ video này khỏi thư viện?
        </p>

        <div className="rounded-lg bg-zinc-900 border border-zinc-800 px-3.5 py-3 flex flex-col gap-1">
          <div className="text-sm font-medium text-zinc-100 break-words">
            {video.Name}
          </div>
          {video.Path && (
            <div className="text-xs text-zinc-500 break-all">{video.Path}</div>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Checkbox
            checked={deleteFile}
            disabled={loading}
            onChange={(e) => setDeleteFile(e.target.checked)}
            className="text-zinc-200"
          >
            Xóa luôn file video và thumbnail trên ổ đĩa
          </Checkbox>
          {deleteFile && (
            <p className="text-xs text-red-400 pl-6">
              Hành động này sẽ xóa vĩnh viễn file trên ổ đĩa và không thể hoàn tác.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2.5 pt-4 mt-1 border-t border-zinc-800">
          <Button
            onClick={handleClose}
            disabled={loading}
            className="h-10 px-5 rounded-lg font-medium"
          >
            Hủy
          </Button>
          <Button
            danger
            type="primary"
            loading={loading}
            disabled={loading}
            onClick={handleDelete}
            className="h-10 px-6 rounded-lg font-medium"
          >
            {deleteFile ? "Xóa vĩnh viễn" : "Gỡ khỏi thư viện"}
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
