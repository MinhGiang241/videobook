/* eslint-disable @typescript-eslint/no-explicit-any */
import { Video } from "@/interface/data";
import { Button, Dropdown, Tooltip } from "antd";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { openVideo, recordWatch, toggleFavorite } from "../../services/videos";
import Link from "next/link";
import { formatDuration } from "../../services/utils";
import toast from "react-hot-toast";
import {
  CopyOutlined,
  HeartFilled,
  HeartOutlined,
  LoadingOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import EditVideoModal from "./EditVideoModal";
import ImagePreviewModal from "./ImagePreviewModal";
import DeleteVideoModal from "./DeleteVideoModal";
import AddSubtitleModal from "./AddSubtitleModal";

const PREVIEW_SEGMENTS = 6;
const SLIDE_INTERVAL_MS = 1500;
const MAX_PREVIEW_CACHE = 30;
const previewCache = new Map<string, string[]>();

function buildRandomTimestamps(duration: number): number[] {
  const start = duration * 0.05;
  const end = duration * 0.95;
  const segSize = (end - start) / PREVIEW_SEGMENTS;
  const points: number[] = [];
  for (let i = 0; i < PREVIEW_SEGMENTS; i++) {
    const segStart = start + i * segSize;
    points.push(Math.max(0, Math.floor(segStart + Math.random() * segSize)));
  }
  return points;
}

function setPreviewCacheEntry(id: string, frames: string[]) {
  if (previewCache.has(id)) {
    previewCache.delete(id);
  } else if (previewCache.size >= MAX_PREVIEW_CACHE) {
    const oldestKey = previewCache.keys().next().value;
    if (oldestKey) previewCache.delete(oldestKey);
  }
  previewCache.set(id, frames);
}

function DropDownItem({
  text,
  onClick,
  danger = false,
}: {
  text?: string;
  onClick?: React.MouseEventHandler<HTMLElement> | undefined;
  danger?: boolean;
}) {
  return (
    <Button type="text" onClick={onClick} className="w-full text-left flex items-center px-3 py-1.5 rounded-md transition-colors">
      <div className={danger ? "text-red-400 font-medium" : "text-zinc-200 font-medium"}>{text}</div>
    </Button>
  );
}

function VideoCard({
  item,
  active,
  setActive,
  thumbnailVersion,
  setThumbnailVersion,
  onDeleted,
  onFavoriteChange,
  isOnline = true,
}: {
  item: Video;
  active?: string;
  setActive: any;
  thumbnailVersion?: number;
  setThumbnailVersion: any;
  onDeleted?: (id: string) => void;
  onFavoriteChange?: (id: string, favorite: boolean) => void;
  isOnline?: boolean;
}) {
  const [index, setIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(Boolean(item.Favorite));
  const [togglingFav, setTogglingFav] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false);

  useEffect(() => {
    setIsFavorite(Boolean(item.Favorite));
  }, [item.Favorite]);

  const handleToggleFavorite = async (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!item._id || togglingFav) return;
    const next = !isFavorite;
    setIsFavorite(next);
    setTogglingFav(true);
    try {
      const res = await toggleFavorite(item._id, next);
      if (res.data?.success) {
        onFavoriteChange?.(item._id, next);
      } else {
        setIsFavorite(!next);
        toast.error(res.data?.error ?? "Không thể cập nhật yêu thích");
      }
    } catch {
      setIsFavorite(!next);
      toast.error("Không thể cập nhật yêu thích");
    } finally {
      setTogglingFav(false);
    }
  };
  const [previewFrames, setPreviewFrames] = useState<string[]>([]);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [isLoadingPreview, setIsLoadingPreview] = useState<boolean>(false);

  const slideTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewActiveRef = useRef<boolean>(false);

  const stopPreview = useCallback(() => {
    previewActiveRef.current = false;
    if (slideTimerRef.current) {
      clearInterval(slideTimerRef.current);
      slideTimerRef.current = null;
    }
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsHovering(false);
    setIsLoadingPreview(false);
    setActiveSlide(0);
  }, []);

  useEffect(() => {
    return () => {
      stopPreview();
    };
  }, [stopPreview]);

  const startCycling = useCallback((totalSlides: number) => {
    if (slideTimerRef.current) {
      clearInterval(slideTimerRef.current);
    }
    slideTimerRef.current = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % totalSlides);
    }, SLIDE_INTERVAL_MS);
  }, []);

  const handleThumbClick = async () => {
    if (!isOnline || !item._id || (item.Duration ?? 0) < 6) return;
    if (previewActiveRef.current) return;

    previewActiveRef.current = true;
    setIsHovering(true);

    const videoId = item._id;
    const cached = previewCache.get(videoId);
    if (cached && cached.length === PREVIEW_SEGMENTS) {
      setPreviewFrames(cached);
      setActiveSlide(1);
      startCycling(PREVIEW_SEGMENTS + 1);
      return;
    }

    const timestamps = buildRandomTimestamps(item.Duration ?? 0);
    const controller = new AbortController();
    abortRef.current = controller;
    const loaded: string[] = [];
    setIsLoadingPreview(true);

    try {
      for (let i = 0; i < timestamps.length; i++) {
        if (controller.signal.aborted || !previewActiveRef.current) return;
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/image`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: videoId,
                value: timestamps[i],
                width: 480,
                quality: 6,
              }),
              signal: controller.signal,
            },
          );
          if (!res.ok || controller.signal.aborted || !previewActiveRef.current) {
            return;
          }
          const json = await res.json();
          if (
            !json?.success ||
            !json?.data ||
            controller.signal.aborted ||
            !previewActiveRef.current
          ) {
            continue;
          }
          loaded.push(json.data as string);
          setPreviewFrames([...loaded]);
          setActiveSlide(loaded.length);

          // Wait the full display interval AFTER this frame finishes loading
          await new Promise<void>((resolve) => {
            const t = setTimeout(resolve, SLIDE_INTERVAL_MS);
            controller.signal.addEventListener(
              "abort",
              () => {
                clearTimeout(t);
                resolve();
              },
              { once: true },
            );
          });
        } catch {
          return;
        }
      }

      if (
        controller.signal.aborted ||
        !previewActiveRef.current ||
        loaded.length === 0
      ) {
        return;
      }

      if (loaded.length === PREVIEW_SEGMENTS) {
        setPreviewCacheEntry(videoId, loaded);
      }

      setActiveSlide(0);
      startCycling(loaded.length + 1);
    } finally {
      if (abortRef.current === controller) {
        setIsLoadingPreview(false);
      }
    }
  };

  const handlePlay = async (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (playing || !isOnline) return;
    try {
      setPlaying(true);
      await openVideo(item.Path);
      if (item._id) {
        void recordWatch(item._id).catch(() => {});
      }
    } catch {
      toast.error("Không thể mở video");
    } finally {
      setPlaying(false);
    }
  };
  const handleOpenFolder = async () => {
    if (!isOnline) {
      toast.error(`Ổ ${item.Disk} đang offline`);
      return;
    }
    const dir =
      item.DirectoryName ||
      item.Path?.replace(/[\\/][^\\/]+$/, "");
    if (!dir) {
      toast.error("Không xác định được thư mục chứa file");
      return;
    }
    try {
      await openVideo(dir);
    } catch {
      toast.error("Không thể mở thư mục");
    }
  };

  const items = [
    {
      key: "openFolder",
      label: (
        <DropDownItem
          text={"Mở thư mục"}
          onClick={handleOpenFolder}
        />
      ),
    },
    {
      key: "editName",
      label: (
        <DropDownItem
          text={"Sửa"}
          onClick={() => {
            setActive(item._id);
            setIndex(1);
          }}
        />
      ),
    },
    {
      key: "img",
      label: (
        <DropDownItem
          text={"Hình ảnh"}
          onClick={() => {
            setActive(item._id);
            setIndex(2);
          }}
        />
      ),
    },
    {
      key: "subtitle",
      label: (
        <DropDownItem
          text={"Thêm phụ đề"}
          onClick={() => {
            if (!isOnline) {
              toast.error(`Ổ ${item.Disk} đang offline`);
              return;
            }
            setActive(item._id);
            setIndex(4);
          }}
        />
      ),
    },
    {
      key: "delete",
      label: (
        <DropDownItem
          danger
          text={"Xóa"}
          onClick={() => {
            setActive(item._id);
            setIndex(3);
          }}
        />
      ),
    },
  ];

  return (
    <>
      <Tooltip trigger={"hover"} title={item.Name} placement="top">
        <div className="group bg-[#121215] border border-zinc-800/90 hover:border-zinc-700 rounded-xl overflow-hidden transition-colors duration-200 select-text flex flex-col w-full">
          <div
            onClick={handleThumbClick}
            onMouseLeave={stopPreview}
            className="h-44 w-full relative overflow-hidden bg-zinc-950 cursor-pointer"
          >
            <div className="absolute bottom-2 right-2 bg-black/80 text-zinc-100 z-20 text-xs font-medium px-2 py-0.5 rounded tabular-nums">
              {formatDuration(item.Duration ?? 0)}
            </div>
            <Image
              className={`object-cover group-hover:scale-[1.03] transition-transform duration-300 ease-out ${
                isOnline ? "" : "opacity-50 grayscale-[40%]"
              }`}
              src={
                !item.ImagePath
                  ? "/file.svg"
                  : `${item.ImagePath ?? ""}?v=${thumbnailVersion}`
              }
              alt={item.Name ?? "Video thumbnail"}
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
              fill
            />
            {activeSlide > 0 && previewFrames[activeSlide - 1] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewFrames[activeSlide - 1]}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none transition-opacity duration-200"
              />
            )}
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm yêu thích"}
              title={isFavorite ? "Bỏ yêu thích" : "Thêm yêu thích"}
              className="absolute top-2 right-2 z-20 w-7 h-7 rounded bg-black/65 hover:bg-black/80 border border-white/10 flex items-center justify-center cursor-pointer transition-colors"
            >
              {isFavorite ? (
                <HeartFilled className="text-rose-500 text-sm" />
              ) : (
                <HeartOutlined className="text-zinc-200 text-sm" />
              )}
            </button>
            <div
              title={isOnline ? `Ổ ${item.Disk} online` : `Ổ ${item.Disk} offline`}
              className="absolute top-2 left-2 z-20 flex flex-col items-center gap-[3px] min-w-[22px] text-sm font-bold leading-none px-1.5 py-1 rounded bg-black/70 text-zinc-100 border border-white/10"
            >
              <span>{item.Disk}</span>
              <span
                className={`w-1 h-1 rounded-full ${
                  isOnline ? "bg-emerald-500" : "bg-zinc-500"
                }`}
              />
            </div>
            {isLoadingPreview && previewFrames.length === 0 && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 pointer-events-none">
                <LoadingOutlined className="text-white text-2xl" spin />
              </div>
            )}
            {isLoadingPreview && previewFrames.length > 0 && (
              <div className="absolute bottom-2 left-2 z-20 w-6 h-6 rounded bg-black/75 border border-white/10 flex items-center justify-center pointer-events-none">
                <LoadingOutlined className="text-zinc-100 text-xs" spin />
              </div>
            )}
            {isHovering && previewFrames.length > 0 && (
              <div className="absolute bottom-0 left-0 right-0 z-20 flex gap-0.5 px-1 pb-0.5 pointer-events-none">
                {Array.from({ length: PREVIEW_SEGMENTS + 1 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-[2px] flex-1 rounded-full transition-colors duration-200 ${
                      idx === activeSlide ? "bg-white" : "bg-white/30"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="p-3.5 flex flex-col justify-between flex-1">
            <div className="mb-3">
              <div className="text-xs text-zinc-500 mb-1.5 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(item.Name ?? "");
                    toast.success("Đã copy tên video!");
                  }}
                  aria-label="Sao chép tên video"
                  className="cursor-pointer bg-transparent border-0 p-0 text-zinc-400 hover:text-zinc-200 font-medium transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded shrink-0"
                  title="Sao chép tên video"
                >
                  <CopyOutlined className="text-[11px]" /> Copy tên
                </button>
                <span className="text-zinc-500 truncate max-w-[140px]">{item.DirectoryName}</span>
              </div>
              <Link
                href={`/details?id=${item._id}`}
                className="text-sm font-medium text-zinc-100 hover:text-emerald-400 line-clamp-2 leading-snug transition-colors block"
              >
                {item.Name}
              </Link>
            </div>

            <div className="pt-2.5 border-t border-zinc-800/80 flex items-center justify-between gap-2">
              <div className="text-xs text-zinc-400 tabular-nums">
                <span className="text-zinc-200 font-medium">
                  {Intl.NumberFormat("vi-VN", {
                    maximumFractionDigits: 2,
                  }).format((item?.Size ?? 0) / (1024 * 1024))}
                </span>{" "}
                MB
              </div>
              <div className="flex items-center gap-1.5">
                <Tooltip title={!isOnline ? `Ổ ${item.Disk} đang offline` : undefined}>
                  <Button
                    type="primary"
                    loading={playing}
                    disabled={!isOnline || playing}
                    onClick={handlePlay}
                    size="small"
                    className="font-medium h-7 px-2.5 rounded-md"
                  >
                    Phát
                  </Button>
                </Tooltip>
                <Button
                  className="bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-200 font-medium h-7 px-2.5 rounded-md"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActive(item._id);
                    setIndex(2);
                  }}
                  size="small"
                >
                  Ảnh
                </Button>
                <Dropdown menu={{ items }} trigger={["click"]}>
                  <Button
                    type="text"
                    icon={<MoreOutlined className="text-zinc-400 text-base" />}
                    className="hover:bg-zinc-800 text-zinc-400 w-7 h-7 flex items-center justify-center rounded-md"
                    onClick={(e) => e.stopPropagation()}
                  />
                </Dropdown>
              </div>
            </div>
          </div>
        </div>
      </Tooltip>
      {index === 1 && (
        <EditVideoModal
          setIndex={setIndex}
          video={item}
          open={item._id === active}
          onCancel={() => {
            setActive(undefined);
          }}
        />
      )}
      {index === 2 && (
        <ImagePreviewModal
          thumbnailVersion={thumbnailVersion}
          setThumbnailVersion={setThumbnailVersion}
          setIndex={setIndex}
          video={item}
          open={item._id === active}
          onCancel={() => {
            setActive(undefined);
          }}
        />
      )}
      {index === 3 && (
        <DeleteVideoModal
          video={item}
          open={item._id === active}
          onCancel={() => {
            setIndex(0);
            setActive(undefined);
          }}
          onDeleted={(id) => {
            setIndex(0);
            setActive(undefined);
            onDeleted?.(id);
          }}
        />
      )}
      {index === 4 && (
        <AddSubtitleModal
          video={item}
          open={item._id === active}
          onCancel={() => {
            setIndex(0);
            setActive(undefined);
          }}
        />
      )}
    </>
  );
}

export default VideoCard;
