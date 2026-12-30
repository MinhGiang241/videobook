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
}
export default function EditVideoModal({
  video,
  open,
  onCancel,
  setIndex,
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
        setInfo(res.data?.video as Video);
        toast.success("Update thành công");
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
      <div className="flex flex-col gap-4 w-full bg-[#111827] p-6 rounded-2xl border border-slate-800 shadow-xl text-slate-100">
        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Tên Video (Name)</label>
          <Input className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium" onChange={onChangeText} value={info?.Name} title="Name" />
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Đường dẫn (Path)</label>
          <Input className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium" onChange={onChangeText} value={info?.Path} title="Path" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Định dạng (Type)</label>
            <Input className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium" onChange={onChangeText} value={info?.Type} title="Type" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Ổ đĩa (Disk)</label>
            <Input className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium" onChange={onChangeText} value={info?.Disk} title="Disk" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Thư mục (Folder)</label>
            <Input className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium" onChange={onChangeText} value={info?.Folder} title="Folder" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Tên Thư mục (DirectoryName)</label>
            <Input className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium" onChange={onChangeText} value={info?.DirectoryName} title="DirectoryName" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Thumbnail URL</label>
            <Input
              className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium"
              onChange={onChangeText}
              value={info?.ThumbNail}
              title="ThumbNail"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Image Path</label>
            <Input
              className="bg-[#1f2937] text-slate-100 border-slate-700 hover:border-emerald-500 focus:border-emerald-500 h-11 rounded-xl px-4 text-sm font-medium"
              onChange={onChangeText}
              value={info?.ImagePath}
              title="ImagePath"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Thời lượng (Duration)</label>
          <Input
            disabled
            className="bg-[#0b0f19] text-slate-400 border-slate-800 h-11 rounded-xl px-4 text-sm font-medium cursor-not-allowed"
            onChange={onChangeText}
            value={formatDuration(info.Duration ?? 0)}
            title="Duration"
          />
        </div>

        <div className="flex mt-6 w-full justify-end gap-3 pt-4 border-t border-slate-800">
          <Button
            onClick={() => {
              setLoading(false);
              setIndex(0);
              onCancel();
            }}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 font-semibold h-11 px-6 rounded-xl transition-all"
          >
            Hủy
          </Button>
          <Button 
            type="primary" 
            loading={loading} 
            onClick={onClick}
            className="bg-emerald-600 hover:bg-emerald-500 font-bold h-11 px-8 rounded-xl shadow-lg shadow-emerald-600/20 transition-all text-white border-none"
          >
            Cập nhật
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
