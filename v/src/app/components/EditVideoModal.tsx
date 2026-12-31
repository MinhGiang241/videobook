/* eslint-disable @typescript-eslint/no-explicit-any */
import { Button, Input } from "antd";
import { ChangeEventHandler, useState } from "react";
import BaseModal, { BaseModalProps } from "./BaseModal";
import { Video } from "@/interface/data";
import toast from "react-hot-toast";
import { ResultResponseDetails } from "@/interface/api";
import axios from "axios";
import { formatDuration } from "@/services/utils";

interface EditVideoProps extends BaseModalProps {
  video: Video;
  setIndex: any;
  onUpdated?: (video: Video) => void;
}
export default function EditVideoModal({
  video,
  open,
  onCancel,
  setIndex,
  onUpdated,
}: EditVideoProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [info, setInfo] = useState<Video>(video);
  const onChangeText: ChangeEventHandler<HTMLInputElement | undefined> = (
    e,
  ) => {
    const newInfo: any = { ...info };
    const key: string = e.target.title;
    newInfo[key] = e.target.value;
    setInfo(newInfo);
  };

  const onClick = async () => {
    try {
      setLoading(true);

      const trimmedInfo = Object.fromEntries(
        Object.entries(info).map(([k, v]) => [
          k,
          typeof v === "string" ? v.trim() : v,
        ]),
      ) as Video;

      const res: ResultResponseDetails = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/edit`,
        {
          ...trimmedInfo,
        },
      );

      if (res.status != 200) {
        toast.error("Error");
      } else if (res.data?.success) {
        const updated = res.data?.video as Video;
        setInfo(updated);
        toast.success("Update thành công");
        onUpdated?.(updated);
        onCancel();
      } else {
        toast.error(res.data?.error ?? "Có lỗi xảy ra");
      }
      setLoading(false);
    } catch (er: any) {
      toast.error(`Error ${er.Message}`);
      setLoading(false);
    }
  };

  return (
    <BaseModal
      title="Sửa thông tin Video"
      width={780}
      open={open}
      onCancel={() => {
        setLoading(false);
        setIndex(0);
        onCancel();
      }}
    >
      <div className="flex flex-col gap-4 w-full text-zinc-100">
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-medium text-zinc-400">Tên video</label>
          <Input className="h-10 rounded-lg text-sm" onChange={onChangeText} value={info?.Name} title="Name" />
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-medium text-zinc-400">Đường dẫn</label>
          <Input className="h-10 rounded-lg text-sm" onChange={onChangeText} value={info?.Path} title="Path" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">Định dạng</label>
            <Input className="h-10 rounded-lg text-sm" onChange={onChangeText} value={info?.Type} title="Type" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">Ổ đĩa</label>
            <Input className="h-10 rounded-lg text-sm" onChange={onChangeText} value={info?.Disk} title="Disk" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">Thư mục</label>
            <Input className="h-10 rounded-lg text-sm" onChange={onChangeText} value={info?.Folder} title="Folder" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">Tên thư mục</label>
            <Input className="h-10 rounded-lg text-sm" onChange={onChangeText} value={info?.DirectoryName} title="DirectoryName" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">Đường dẫn thumbnail</label>
            <Input
              className="h-10 rounded-lg text-sm"
              onChange={onChangeText}
              value={info?.ThumbNail}
              title="ThumbNail"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-zinc-400">Image path</label>
            <Input
              className="h-10 rounded-lg text-sm"
              onChange={onChangeText}
              value={info?.ImagePath}
              title="ImagePath"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-medium text-zinc-400">Thời lượng</label>
          <Input
            disabled
            className="h-10 rounded-lg text-sm cursor-not-allowed"
            onChange={onChangeText}
            value={formatDuration(info.Duration ?? 0)}
            title="Duration"
          />
        </div>

        <div className="flex mt-2 w-full justify-end gap-2.5 pt-4 border-t border-zinc-800">
          <Button
            onClick={() => {
              setLoading(false);
              setIndex(0);
              onCancel();
            }}
            className="h-10 px-5 rounded-lg font-medium"
          >
            Hủy
          </Button>
          <Button
            type="primary"
            loading={loading}
            onClick={onClick}
            className="h-10 px-6 rounded-lg font-medium"
          >
            Cập nhật
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
