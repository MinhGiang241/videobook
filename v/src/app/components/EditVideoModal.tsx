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
    console.log(e.target.title);
    const newInfo: any = { ...info };
    const key: string = e.target.title;
    newInfo[key] = e.target.value.trim();
    setInfo(newInfo);
  };

  const onClick = async () => {
    try {
      setLoading(true);

      const res: ResultResponseDetails = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/edit`,
        {
          ...info,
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
      width={700}
      open={open}
      onCancel={() => {
        setLoading(false);
        setIndex(0);
        onCancel();
      }}
    >
      <div className="flex flex-col gap-4 w-full">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">Name</label>
          <Input className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg" onChange={onChangeText} value={info?.Name} title="Name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">Path</label>
          <Input className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg" onChange={onChangeText} value={info?.Path} title="Path" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">Type</label>
          <Input className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg" onChange={onChangeText} value={info?.Type} title="Type" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">ThumbNail</label>
          <Input
            className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg"
            onChange={onChangeText}
            value={info?.ThumbNail}
            title="ThumbNail"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">ImagePath</label>
          <Input
            className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg"
            onChange={onChangeText}
            value={info?.ImagePath}
            title="ImagePath"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400">Disk</label>
            <Input className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg" onChange={onChangeText} value={info?.Disk} title="Disk" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-emerald-400">Folder</label>
            <Input className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg" onChange={onChangeText} value={info?.Folder} title="Folder" />
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">DirectoryName</label>
          <Input
            className="bg-slate-950 text-slate-100 border-slate-700 h-10 rounded-lg"
            onChange={onChangeText}
            value={info?.DirectoryName}
            title="DirectoryName"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-emerald-400">Duration</label>
          <Input
            disabled
            className="bg-slate-950/50 text-slate-400 border-slate-800 h-10 rounded-lg cursor-not-allowed"
            onChange={onChangeText}
            value={formatDuration(info.Duration ?? 0)}
            title="Duration"
          />
        </div>

        <div className="flex mt-6 w-full justify-center gap-4">
          <Button
            onClick={() => {
              setLoading(false);
              setIndex(0);
              onCancel();
            }}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 font-semibold h-11 px-6 rounded-xl"
          >
            Hủy
          </Button>
          <Button 
            type="primary" 
            loading={loading} 
            onClick={onClick}
            className="bg-emerald-600 hover:bg-emerald-500 font-bold h-11 px-8 rounded-xl shadow-lg shadow-emerald-600/20"
          >
            Cập nhật
          </Button>
        </div>
      </div>
    </BaseModal>
  );
}
