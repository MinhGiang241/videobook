/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { ResultResponseDetails } from "@/interface/api";
import { Video } from "@/interface/data";
import axios from "axios";
import { Suspense, useEffect, useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "antd";
import {
  getDiskStatus,
  openVideo,
  recordWatch,
  toggleFavorite,
} from "../../services/videos";
import { formatDuration } from "@/services/utils";
import VideoPlayer from "../components/VideoPlayer";
import ImagePreviewModal from "../components/ImagePreviewModal";
import DeleteVideoModal from "../components/DeleteVideoModal";
import AddSubtitleModal from "../components/AddSubtitleModal";
import EditVideoModal from "../components/EditVideoModal";
import Link from "next/link";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  EditOutlined,
  FileTextOutlined,
  FolderOpenOutlined,
  HeartFilled,
  HeartOutlined,
  PictureOutlined,
  PlaySquareOutlined,
} from "@ant-design/icons";

function DetailsContent() {
  const router = useRouter();
  const search = useSearchParams();
  const id = search.get("id");
  console.log("id", id);

  const [video, setVideo] = useState<Video | undefined>();
  const [loading, setLoading] = useState<boolean>(true);
  const [thumbnailVersion, setThumbnailVersion] = useState<number>(() => Date.now());
  const [isThumbModalOpen, setIsThumbModalOpen] = useState<boolean>(false);
  const [isSubtitleModalOpen, setIsSubtitleModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [diskStatus, setDiskStatus] = useState<Record<string, boolean>>({});
  const getDetailsVideo = async () => {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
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
    getDiskStatus()
      .then((res) => {
        if (res.data?.success && res.data.disks) {
          setDiskStatus(res.data.disks);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (id) {
      getDetailsVideo();
    } else {
      setLoading(false);
    }
  }, [id]);

  const isOnline = video?.Disk
    ? diskStatus[video.Disk.toUpperCase()] !== false
    : true;

  return (
    <div className="w-full max-w-[1040px] flex flex-col gap-5 py-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white font-medium bg-[#121215] border border-zinc-800 hover:border-zinc-700 px-3.5 py-2 rounded-lg transition-colors"
        >
          <ArrowLeftOutlined /> Quay lại danh sách
        </Link>
        <h1 className="text-base font-semibold text-zinc-200">Chi tiết video</h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-[#121215] border border-zinc-800/90 rounded-xl animate-pulse">
          <div className="flex flex-col gap-3">
            <div className="w-full h-[300px] rounded-lg bg-zinc-800/70" />
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 h-11 rounded-lg bg-zinc-800/70" />
              <div className="w-full sm:w-40 h-11 rounded-lg bg-zinc-800/70" />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <div className="h-6 w-4/5 rounded bg-zinc-800/70 mb-2" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="flex justify-between py-2 border-b border-zinc-800/70"
              >
                <div className="h-4 w-24 rounded bg-zinc-800/60" />
                <div className="h-4 w-32 rounded bg-zinc-800/70" />
              </div>
            ))}
          </div>
        </div>
      ) : video ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 bg-[#121215] border border-zinc-800/90 rounded-xl">
          <div className="flex flex-col gap-3">
            <div className="relative w-full h-[300px] rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800">
              <Image
                className={`object-cover ${
                  isOnline ? "" : "opacity-50 grayscale-[40%]"
                }`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                src={
                  video.ImagePath
                    ? `${video.ImagePath}?v=${thumbnailVersion}`
                    : "/file.svg"
                }
                alt={video.Name ?? "Video thumbnail"}
              />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/75 text-zinc-100 border border-white/10 text-sm font-bold leading-none px-2.5 py-1 rounded">
                <span>{video.Disk}</span>
                {!isOnline && (
                  <span className="text-[10px] font-medium text-red-400">
                    Offline
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <Button
                  disabled={!isOnline}
                  onClick={async () => {
                    await openVideo(video.Path);
                    if (video._id) {
                      recordWatch(video._id)
                        .then((res) => {
                          if (res.data?.success) {
                            setVideo((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    WatchCount: res.data.watchCount,
                                    LastWatchedAt: res.data.lastWatchedAt,
                                  }
                                : prev,
                            );
                          }
                        })
                        .catch(() => {});
                    }
                  }}
                  type="primary"
                  size="large"
                  icon={<PlaySquareOutlined />}
                  className="flex-1 min-w-0 font-medium h-11 rounded-lg"
                >
                  {isOnline ? "Phát trong ứng dụng" : `Ổ ${video.Disk} đang offline`}
                </Button>
                <Button
                  onClick={async () => {
                    if (!video._id) return;
                    const next = !video.Favorite;
                    setVideo((prev) => (prev ? { ...prev, Favorite: next } : prev));
                    try {
                      const res = await toggleFavorite(video._id, next);
                      if (!res.data?.success) {
                        setVideo((prev) => (prev ? { ...prev, Favorite: !next } : prev));
                        toast.error(res.data?.error ?? "Không thể cập nhật yêu thích");
                      }
                    } catch {
                      setVideo((prev) => (prev ? { ...prev, Favorite: !next } : prev));
                      toast.error("Không thể cập nhật yêu thích");
                    }
                  }}
                  size="large"
                  icon={
                    video.Favorite ? (
                      <HeartFilled className="text-rose-500" />
                    ) : (
                      <HeartOutlined />
                    )
                  }
                  aria-label={video.Favorite ? "Bỏ yêu thích" : "Thêm yêu thích"}
                  title={video.Favorite ? "Bỏ yêu thích" : "Thêm yêu thích"}
                  className="bg-zinc-800 hover:bg-zinc-700 border-zinc-700 h-11 w-11 shrink-0 rounded-lg"
                />
                <Button
                  danger
                  onClick={() => setIsDeleteModalOpen(true)}
                  size="large"
                  icon={<DeleteOutlined />}
                  aria-label="Xóa video"
                  title="Xóa video"
                  className="h-11 w-11 shrink-0 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <Button
                  onClick={() => setIsEditModalOpen(true)}
                  size="large"
                  icon={<EditOutlined />}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100 font-medium h-11 px-3 rounded-lg"
                >
                  Sửa
                </Button>
                <Button
                  onClick={() => setIsThumbModalOpen(true)}
                  size="large"
                  icon={<PictureOutlined />}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100 font-medium h-11 px-3 rounded-lg"
                >
                  Thumbnail
                </Button>
                <Button
                  disabled={!isOnline}
                  onClick={() => setIsSubtitleModalOpen(true)}
                  size="large"
                  icon={<FileTextOutlined />}
                  title={
                    isOnline
                      ? "Thêm phụ đề (.srt)"
                      : `Ổ ${video.Disk} đang offline`
                  }
                  className="w-full bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-100 font-medium h-11 px-3 rounded-lg"
                >
                  Phụ đề
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-zinc-100 leading-snug border-b border-zinc-800 pb-3">
                {video.Name}
              </h2>

              <div className="flex flex-col text-sm">
                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Dung lượng</span>
                  <span className="text-zinc-100 tabular-nums">
                    {Intl.NumberFormat("vi-VN", {
                      maximumFractionDigits: 3,
                    }).format((video?.Size ?? -1) / (1024 * 1024))}{" "}
                    MB
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Thư mục</span>
                  <div className="flex items-center gap-2">
                    <span className="text-zinc-100 truncate max-w-[200px]" title={video.DirectoryName}>{video.DirectoryName}</span>
                    <Button
                      disabled={!isOnline}
                      onClick={() => {
                        openVideo(video.DirectoryName);
                      }}
                      size="small"
                      type="link"
                      icon={<FolderOpenOutlined />}
                      className="p-0 h-auto"
                    >
                      Mở
                    </Button>
                  </div>
                </div>

                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Thời lượng</span>
                  <span className="text-zinc-100 tabular-nums">{formatDuration(video.Duration ?? 0)}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Độ phân giải</span>
                  <span className="text-zinc-100 tabular-nums">{`${video.Width} × ${video.Height}`}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Ngày tạo</span>
                  <span className="text-zinc-100 tabular-nums">
                    {video.CreatedAt ? Intl.DateTimeFormat("vi-VN", formatDate).format(new Date(video.CreatedAt)) : "N/A"}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Truy cập gần nhất</span>
                  <span className="text-zinc-100 tabular-nums">
                    {video.LastAccessTime ? Intl.DateTimeFormat("vi-VN", formatDate).format(new Date(video.LastAccessTime)) : "N/A"}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Lượt xem</span>
                  <span className="text-zinc-100 tabular-nums">
                    {video.WatchCount ?? 0}
                  </span>
                </div>

                <div className="flex justify-between py-2 border-b border-zinc-800/70">
                  <span className="text-zinc-400">Xem gần nhất</span>
                  <span className="text-zinc-100 tabular-nums">
                    {video.LastWatchedAt ? Intl.DateTimeFormat("vi-VN", formatDate).format(new Date(video.LastWatchedAt)) : "Chưa xem"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-800/70 text-xs text-zinc-500 truncate" title={video.ThumbNail}>
              Thumbnail: {video.ThumbNail}
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full py-20 text-center bg-[#121215] border border-zinc-800/90 rounded-xl">
          <div className="text-base font-medium text-zinc-300">Không tìm thấy video</div>
        </div>
      )}

      {/* Video Player Section */}
      {!loading && video && (
        <div className="w-full bg-[#121215] border border-zinc-800/90 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-300 mb-3 flex items-center gap-2">
            <PlaySquareOutlined className="text-zinc-400" /> Trình phát
          </h3>
          {isOnline ? (
            <div className="w-full rounded-lg overflow-hidden bg-black flex justify-center border border-zinc-800">
              <VideoPlayer
                src={`${process.env.NEXT_PUBLIC_LOCAL}/api/videos/stream/${id}`}
              />
            </div>
          ) : (
            <div className="w-full py-12 text-center rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-400">
              Ổ <span className="font-semibold text-zinc-200">{video.Disk}</span> chưa kết nối — không thể phát video.
            </div>
          )}
        </div>
      )}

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

      {video && isEditModalOpen && (
        <EditVideoModal
          video={video}
          open={isEditModalOpen}
          setIndex={() => setIsEditModalOpen(false)}
          onCancel={() => setIsEditModalOpen(false)}
          onUpdated={(updated) => setVideo(updated)}
        />
      )}

      {video && isSubtitleModalOpen && (
        <AddSubtitleModal
          video={video}
          open={isSubtitleModalOpen}
          onCancel={() => setIsSubtitleModalOpen(false)}
        />
      )}

      {video && isDeleteModalOpen && (
        <DeleteVideoModal
          video={video}
          open={isDeleteModalOpen}
          onCancel={() => setIsDeleteModalOpen(false)}
          onDeleted={() => {
            setIsDeleteModalOpen(false);
            router.push("/");
          }}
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
