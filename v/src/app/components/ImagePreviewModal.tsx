/* eslint-disable @typescript-eslint/no-explicit-any */

import { Video } from "@/interface/data";
import BaseModal, { BaseModalProps } from "./BaseModal";
import { useState } from "react";
import Image from "next/image";
import Button from "antd/es/button";
import Slider from "antd/es/slider";
import { formatDuration } from "@/services/utils";
import toast from "react-hot-toast";
import axios from "axios";
import { ResultResponseImage } from "@/interface/api";
import { openVideo } from "@/services/videos";

interface ImagePreviewProps extends BaseModalProps {
  video: Video;
  setIndex: any;
  thumbnailVersion?: number;
  setThumbnailVersion: any;
}

export default function ImagePreviewModal({
  video,
  open,
  setIndex,
  thumbnailVersion,
  setThumbnailVersion,
  onCancel,
}: ImagePreviewProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [image, setImage] = useState<string | undefined>(undefined);

  const onChangeImage = async (value: number) => {
    try {
      setLoading(true);

      const res: ResultResponseImage = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/image`,
        {
          id: video._id,
          value,
        },
      );
      if (res.status != 200) {
        toast.error("Error");
      } else if (res.data?.success) {
        setImage(res.data?.data);
      } else {
        toast.error(res.data?.error ?? "Có lỗi xảy ra");
      }

      setLoading(false);
    } catch (er: any) {
      toast.error(`Error ${er.Message}`);
      setLoading(false);
    }
  };

  const onSaveImage = async () => {
    try {
      setLoading(true);

      const res: ResultResponseImage = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/thump`,
        {
          id: video._id,
          value: image,
        },
      );
      if (res.status != 200) {
        toast.error("Error");
      } else if (res.data?.success) {
        setImage(undefined);
        setThumbnailVersion(Date.now());
        toast.success("Lưu ảnh thành công");
      } else {
        toast.error(res.data?.error ?? "Có lỗi xảy ra");
      }

      setLoading(false);
    } catch (er: any) {
      toast.error(`Error ${er.Message}`);
      setLoading(false);
    }
  };

  const onPlay = async () => {
    try {
      setLoading(true);
      const res: ResultResponseImage = await openVideo(video.Path);
      if (res.status != 200) {
        toast.error("Error");
      } else if (res.data?.success) {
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
      title="Xem & Chọn Thumbnail"
      open={open}
      onCancel={function (): void {
        setIndex(0);
        setLoading(false);
        onCancel();
      }}
    >
      <div className="w-full h-[400px] relative bg-black rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
        <Image
          fill
          className="object-contain"
          alt={video._id ?? ""}
          src={
            !image ? `${video.ImagePath ?? ""}?v=${thumbnailVersion}` : image
          }
        />
      </div>

      <div className="w-full px-4 my-6">
        <Slider
          disabled={loading}
          className="w-full"
          min={0}
          max={video.Duration}
          defaultValue={0}
          tooltip={{
            formatter: (value) => formatDuration(value ?? 0),
          }}
          onChange={onChangeImage}
        />
      </div>

      <div className="flex mt-2 w-full justify-center gap-4">
        <Button
          onClick={() => {
            setIndex(0);
            setLoading(false);
            setImage(undefined);
            onCancel();
          }}
          className="bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 font-semibold h-11 px-6 rounded-xl"
        >
          Đóng
        </Button>
        <Button
          type="primary"
          disabled={!image}
          loading={loading}
          onClick={onSaveImage}
          className="bg-emerald-600 hover:bg-emerald-500 font-bold h-11 px-8 rounded-xl shadow-lg shadow-emerald-600/20 disabled:opacity-50"
        >
          Lưu Thumbnail
        </Button>
        <Button 
          loading={loading} 
          onClick={onPlay}
          className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border-emerald-500/30 font-semibold h-11 px-6 rounded-xl"
        >
          Play Video
        </Button>
      </div>
    </BaseModal>
  );
}
