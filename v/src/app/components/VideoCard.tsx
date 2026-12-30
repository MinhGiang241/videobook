/* eslint-disable @typescript-eslint/no-explicit-any */
import { Video } from "@/interface/data";
import { Button, Dropdown, Tooltip } from "antd";
import Image from "next/image";
import React, { useState } from "react";
import { openVideo } from "../../services/videos";
import Link from "next/link";
import { formatDuration } from "../../services/utils";
import toast from "react-hot-toast";
import { MoreOutlined } from "@ant-design/icons";
import EditVideoModal from "./EditVideoModal";
import ImagePreviewModal from "./ImagePreviewModal";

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
    <Button type="text" onClick={onClick} className="w-full text-left flex items-center px-3 py-1.5 hover:bg-slate-800 rounded-md transition-colors">
      <div className={danger ? "text-red-400 font-medium" : "text-slate-200 font-medium"}>{text}</div>
    </Button>
  );
}

function VideoCard({
  item,
  active,
  setActive,
  thumbnailVersion,
  setThumbnailVersion,
}: {
  item: Video;
  active?: string;
  setActive: any;
  thumbnailVersion?: number;
  setThumbnailVersion: any;
}) {
  const [index, setIndex] = useState<number>(0);
  const items = [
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
        <DropDownItem danger text={"Xóa"} onClick={() => alert("Hello")} />
      ),
    },
  ];

  return (
    <>
      <Tooltip trigger={"hover"} title={item.Name} placement="top">
        <div className="group bg-slate-900/90 border border-slate-800/80 hover:border-emerald-500/50 rounded-xl overflow-hidden shadow-lg shadow-black/40 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 transform hover:-translate-y-1 select-text cursor-pointer flex flex-col w-full">
          <div className="h-44 w-full relative overflow-hidden bg-slate-950">
            <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-emerald-300 border border-emerald-500/20 z-10 text-xs font-bold px-2.5 py-1 rounded-md shadow-md flex items-center gap-1">
              <span>{formatDuration(item.Duration ?? 0)}</span>
            </div>
            <Image
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              src={
                !item.ImagePath
                  ? "https://unsplash.it/640/640"
                  : `${item.ImagePath ?? ""}?v=${thumbnailVersion}`
              }
              alt={item.Name ?? "Video thumbnail"}
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
              fill
            />
            <div className="absolute top-2 left-2 z-20 text-xs font-extrabold px-2.5 py-1 rounded-md bg-emerald-500/90 text-white shadow-lg shadow-emerald-900/50 backdrop-blur-sm">
              Disk {item.Disk}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
          </div>

          <div className="p-4 flex flex-col justify-between flex-1">
            <div className="mb-3">
              <div className="text-xs font-medium text-slate-400 mb-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(item.Name ?? "");
                    toast.success("Đã copy tên video!");
                  }}
                  aria-label="Sao chép tên video"
                  className="cursor-pointer bg-transparent border-0 p-0 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded"
                  title="Click to copy name"
                >
                  📋 Copy Name
                </button>
                <span className="text-slate-500 truncate max-w-[140px]">{item.DirectoryName}</span>
              </div>
              <Link 
                href={`/details?id=${item._id}`}
                className="text-sm font-semibold text-slate-100 hover:text-emerald-400 line-clamp-2 leading-snug transition-colors block"
              >
                {item.Name}
              </Link>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <div className="text-xs text-slate-400 font-medium">
                <span className="text-emerald-400 font-bold">
                  {Intl.NumberFormat("vi-VN", {
                    maximumFractionDigits: 2,
                  }).format((item?.Size ?? 0) / (1024 * 1024))}
                </span>{" "}
                MB
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  type="primary"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openVideo(item.Path);
                  }}
                  size="small"
                  className="bg-emerald-600 hover:bg-emerald-500 border-none font-semibold text-white shadow-sm flex items-center gap-1 h-7 px-2.5 rounded-md"
                >
                  Play
                </Button>
                <Button
                  className="bg-amber-600 hover:bg-amber-500 border-none text-white font-semibold flex items-center gap-1 h-7 px-2.5 rounded-md shadow-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActive(item._id);
                    setIndex(2);
                  }}
                  size="small"
                >
                  Image
                </Button>
                <Dropdown menu={{ items }} trigger={["click"]}>
                  <Button 
                    type="text" 
                    icon={<MoreOutlined className="text-slate-300 text-base" />} 
                    className="hover:bg-slate-800 text-slate-300 w-7 h-7 flex items-center justify-center rounded-md"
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
    </>
  );
}

export default VideoCard;
