/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { ResultResponseDetails } from "@/interface/api";
import { Video } from "@/interface/data";
import axios from "axios";
import { Suspense, useEffect, useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Button } from "antd";
import { openVideo } from "../../services/videos";
import { formatDuration } from "@/services/utils";
import VideoPlayer from "../components/VideoPlayer";
import ImagePreviewModal from "../components/ImagePreviewModal";
import Link from "next/link";
import { ArrowLeftOutlined, FolderOpenOutlined, PictureOutlined, PlaySquareOutlined } from "@ant-design/icons";

function DetailsContent() {
  const search = useSearchParams();
  const id = search.get("id");
  console.log("id", id);

  const [video, setVideo] = useState<Video | undefined>();
  const [thumbnailVersion, setThumbnailVersion] = useState<number>(() => Date.now());
  const [isThumbModalOpen, setIsThumbModalOpen] = useState<boolean>(false);
  const getDetailsVideo = async () => {
    try {
      const res: ResultResponseDetails = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/details`,
        {
          id,
        },
      );
      console.log("res ", res);

      if (res.status != 200) {
        toast.error("Error");
      } else if (res.data?.success) {
        setVideo(res.data?.video);
      } else {
        toast.error(res.data?.error ?? "Có lỗi xảy ra");
      }
    } catch {
      toast.error("Không thể tải chi tiết video");
    }
  };

  const formatDate: any = {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  };

  useEffect(() => {
    if (id) {
      getDetailsVideo();
    }
  }, [id]);

  return (
    <div className="w-full max-w-[1000px] flex flex-col gap-6 animate-fade-in py-6">
      <div className="flex items-center justify-between">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-xl transition-all shadow-md"
        >
          <ArrowLeftOutlined /> Quay lại danh sách
        </Link>
        <h1 className="text-xl font-bold text-slate-100">Chi tiết Video</h1>
      </div>

      {video ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl shadow-2xl shadow-black/40">
          <div className="flex flex-col gap-4">
            <div className="relative w-full h-[320px] rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner">
              <Image
                className="object-cover"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                src={
                  video.ImagePath
                    ? `${video.ImagePath}?v=${thumbnailVersion}`
                    : "/file.svg"
                }
                alt={video.Name ?? "Video thumbnail"}
              />
              <div className="absolute top-3 left-3 bg-emerald-500/90 text-white text-xs font-bold px-3 py-1 rounded-lg backdrop-blur-sm">
                Disk {video.Disk}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={() => {
                  openVideo(video.Path);
                }}
                type="primary"
                size="large"
                icon={<PlaySquareOutlined />}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 font-bold h-12 rounded-xl shadow-lg shadow-emerald-600/20 text-base"
              >
                Play Video trong ứng dụng
              </Button>
              <Button
                onClick={() => setIsThumbModalOpen(true)}
                size="large"
                icon={<PictureOutlined />}
                className="bg-amber-600 hover:bg-amber-500 border-none text-white font-bold h-12 px-5 rounded-xl shadow-lg shadow-amber-600/20 text-base"
              >
                Chọn Thumbnail
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div className="flex flex-col gap-3">
              <h2 className="text-lg font-bold text-slate-100 leading-snug border-b border-slate-800 pb-3">
                {video.Name}
              </h2>

              <div className="flex flex-col gap-2 text-sm text-slate-300">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="font-semibold text-emerald-400">Dung lượng:</span>
                  <span>
                    {Intl.NumberFormat("vi-VN", {
                      maximumFractionDigits: 3,
                    }).format((video?.Size ?? -1) / (1024 * 1024))}{" "}
                    MB
                  </span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-slate-800/60">
                  <span className="font-semibold text-emerald-400">Thư mục:</span>
                  <div className="flex items-center gap-2">
                    <span className="truncate max-w-[200px]" title={video.DirectoryName}>{video.DirectoryName}</span>
                    <Button
                      onClick={() => {
                        openVideo(video.DirectoryName);
                      }}
                      size="small"
                      type="link"
                      icon={<FolderOpenOutlined />}
                      className="text-emerald-400 p-0 h-auto hover:text-emerald-300"
                    >
                      Mở
                    </Button>
                  </div>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="font-semibold text-emerald-400">Thời lượng:</span>
                  <span>{formatDuration(video.Duration ?? 0)}</span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="font-semibold text-emerald-400">Độ phân giải:</span>
                  <span>{`${video.Width} x ${video.Height}`}</span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="font-semibold text-emerald-400">Ngày tạo:</span>
                  <span>
                    {video.CreatedAt ? Intl.DateTimeFormat("vi-VN", formatDate).format(new Date(video.CreatedAt)) : "N/A"}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-800/60">
                  <span className="font-semibold text-emerald-400">Truy cập gần nhất:</span>
                  <span>
                    {video.LastAccessTime ? Intl.DateTimeFormat("vi-VN", formatDate).format(new Date(video.LastAccessTime)) : "N/A"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-500 truncate" title={video.ThumbNail}>
              Thumbnail: {video.ThumbNail}
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full py-20 text-center bg-slate-900 border border-slate-800 rounded-2xl">
          <div className="text-xl font-semibold text-slate-300">Không thấy Video</div>
        </div>
      )}

      {/* Video Player Section */}
      <div className="w-full bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
          <span>📺 Trực tuyến Player</span>
        </h3>
        <div className="w-full rounded-xl overflow-hidden bg-slate-950 flex justify-center border border-slate-800">
          <VideoPlayer
            src={`${process.env.NEXT_PUBLIC_LOCAL}/api/videos/stream/${id}`}
          />
        </div>
      </div>

      {video && isThumbModalOpen && (
        <ImagePreviewModal
          video={video}
          open={isThumbModalOpen}
          setIndex={() => setIsThumbModalOpen(false)}
          thumbnailVersion={thumbnailVersion}
          setThumbnailVersion={setThumbnailVersion}
          onCancel={() => setIsThumbModalOpen(false)}
        />
      )}
    </div>
  );
}

export default function DetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1000px] mx-auto py-20 text-center text-slate-400">
          Đang tải...
        </div>
      }
    >
      <DetailsContent />
    </Suspense>
  );
}
