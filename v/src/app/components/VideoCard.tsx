/* eslint-disable @typescript-eslint/no-explicit-any */
import { Video } from "@/interface/data";
import { Button, Dropdown, Tooltip } from "antd";
import Image from "next/image";
import React, { useState } from "react";
import { openVideo } from "../../services/videos";
import Link from "next/link";
import { formatDuration } from "../../services/utils";
import toast from "react-hot-toast";
import { CopyOutlined, MoreOutlined } from "@ant-design/icons";
import EditVideoModal from "./EditVideoModal";
import ImagePreviewModal from "./ImagePreviewModal";
import DeleteVideoModal from "./DeleteVideoModal";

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
  isOnline = true,
}: {
  item: Video;
  active?: string;
  setActive: any;
  thumbnailVersion?: number;
  setThumbnailVersion: any;
  onDeleted?: (id: string) => void;
  isOnline?: boolean;
}) {
  const [index, setIndex] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);

  const handlePlay = async (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (playing || !isOnline) return;
    try {
      setPlaying(true);
      await openVideo(item.Path);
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
          <div className="h-44 w-full relative overflow-hidden bg-zinc-950">
            <div className="absolute bottom-2 right-2 bg-black/80 text-zinc-100 z-10 text-xs font-medium px-2 py-0.5 rounded tabular-nums">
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
            <div
              title={isOnline ? `Ổ ${item.Disk} online` : `Ổ ${item.Disk} offline`}
              className="absolute top-2 left-2 z-10 flex flex-col items-center gap-[3px] min-w-[22px] text-sm font-bold leading-none px-1.5 py-1 rounded bg-black/70 text-zinc-100 border border-white/10"
            >
              <span>{item.Disk}</span>
              <span
                className={`w-1 h-1 rounded-full ${
                  isOnline ? "bg-emerald-500" : "bg-zinc-500"
                }`}
              />
            </div>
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
    </>
  );
}

export default VideoCard;
