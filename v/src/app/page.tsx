/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import { ResultResponseList, ResultResponseOption } from "@/interface/api";
import { Video } from "@/interface/data";
import { GetProps, Input, Pagination, Select, Spin } from "antd";
import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import VideoCard from "./components/VideoCard";
import SkeletonImage from "antd/es/skeleton/Image";

type SearchProps = GetProps<typeof Input.Search>;
const { Search } = Input;

export default function Home() {
  const [sort, setSort] = useState<string>("Random");
  const [order, setOrder] = useState<number>(-1);
  const [list, setList] = useState<Video[]>([]);
  const [skip, setSkip] = useState(0);
  const [limit, setLimit] = useState(12);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [oploading, setOpLoading] = useState(true);
  const [page, setPage] = useState<number>(1);
  const [text, setText] = useState<string | undefined>();
  const [disk, setDisk] = useState<string>("");
  const [folder, setFolder] = useState<string>("");
  const [thumbnailVersion, setThumbnailVersion] = useState(Date.now());
  const [folders, setFolders] = useState<{ value?: string; label?: string }[]>(
    [],
  );
  const [active, setActive] = useState<string | undefined>(undefined);

  const getOptions = async () => {
    try {
      setOpLoading(true);
      const result: ResultResponseOption = await axios.get(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/option`,
      );
      if (result?.data?.success) {
        const re = result?.data?.list ?? ({} as any);
        let op = (re[disk] as { value?: string; label?: string }[]) ?? [];
        op = [
          { value: "", label: "All" },
          ...op.sort((a, b) => (a?.label ?? "").localeCompare(b?.label ?? "")),
        ];
        setFolders(op);
      } else {
        toast.error(result?.data?.error ?? "Có lỗi xảy ra");
      }
      setOpLoading(false);
    } catch (e: any) {
      setOpLoading(false);
    }
  };

  const getVideoList = async () => {
    try {
      setLoading(true);
      const result: ResultResponseList = await axios.post(
        `${process.env.NEXT_PUBLIC_LOCAL}/api/videos/list`,
        {
          skip,
          limit,
          text,
          sort,
          order,
          disk,
          folder,
        },
      );

      setLoading(false);

      if (result?.data?.success) {
        setTotal(result?.data?.total ?? 0);
        setList(result?.data?.list ?? []);
      } else {
        toast.error(result?.data?.error ?? "Có lỗi xảy ra");
      }
    } catch (e: any) {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOptions();
    getVideoList();
  }, [limit, skip, page, text, sort, order, disk, folder]);

  const onShowSizeChange = (current: number, size: number) => {
    setLimit(size);
    setPage(1);
    setSkip(0);
  };

  const onPageChange = (page: number, pageSize: number) => {
    setPage(page);
    setSkip(limit * (page - 1));
  };

  const onSearch: SearchProps["onSearch"] = (value, _e, info) => {
    setText(value?.trim());
    setSkip(0);
    setPage(1);
  };

  const onSortChange = (value: any) => {
    setSort(value);
    setSkip(0);
    setPage(1);
  };

  const onOrderChange = (value: any) => {
    setOrder(value);
    setSkip(0);
    setPage(1);
  };

  const onDiskChange = (value: any) => {
    setDisk(value);
    setFolder("");
    setSkip(0);
    setPage(1);
  };

  const onFolderChange = (value: any) => {
    setFolder(value);
    setSkip(0);
    setPage(1);
  };

  const options = [
    { value: "Name", label: "Name" },
    { value: "Size", label: "Size" },
    { value: "CreatedAt", label: "CreatedAt" },
    { value: "Path", label: "Path" },
    { value: "LastAccessTime", label: "LastAccessTime" },
    { value: "Duration", label: "Duration" },
    { value: "Width", label: "Width" },
    { value: "Height", label: "Height" },
    { value: "Random", label: "Random" },
  ];

  const orders = [
    { value: 1, label: "Ascending" },
    { value: -1, label: "Descending" },
  ];

  const disks = [
    { value: "", label: "All Disks" },
    { value: "I", label: "Disk I" },
    { value: "G", label: "Disk G" },
    { value: "H", label: "Disk H" },
    { value: "F", label: "Disk F" },
    { value: "D", label: "Disk D" },
  ];

  return (
    <div className="w-full flex justify-center items-center flex-col mx-auto max-w-[1400px] animate-fade-in py-6">
      {folders.map((a: any) => a.Value)}

      {/* Search & Filter Toolbar */}
      <div className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-800 p-5 rounded-2xl shadow-xl shadow-black/30 mb-8 flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5 flex-1 min-w-[260px]">
          <span className="text-xs text-white mb-0.5 font-semibold">Tìm kiếm</span>
          <Search
            allowClear
            placeholder="Tìm kiếm video theo tên, đường dẫn..."
            onSearch={onSearch}
            enterButton="Tìm kiếm"
            size="large"
            className="w-full custom-search"
          />
        </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-[170px]">
            <span className="text-xs text-white mb-0.5 font-semibold">Sắp xếp</span>
            <Select
              value={sort}
              onChange={onSortChange}
              showSearch
              className="w-full"
              placeholder="Sorted By"
              optionFilterProp="label"
              options={options}
              size="large"
            />
          </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-[150px]">
            <span className="text-xs text-white mb-0.5 font-semibold">Thứ tự</span>
            <Select
              value={order}
              onChange={onOrderChange}
              showSearch
              className="w-full"
              placeholder="Order"
              optionFilterProp="label"
              options={orders}
              size="large"
            />
          </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-[130px]">
            <span className="text-xs text-white mb-0.5 font-semibold">Ổ đĩa</span>
            <Select
              value={disk}
              onChange={onDiskChange}
              showSearch
              className="w-full"
              placeholder="Disk"
              optionFilterProp="label"
              options={disks}
              size="large"
            />
          </div>

          {!oploading && (
            <div className="flex flex-col gap-1.5 w-full sm:w-[240px]">
              <span className="text-xs text-white mb-0.5 font-semibold">Thư mục</span>
              <Select
                value={folder}
                onChange={onFolderChange}
                showSearch
                className="w-full"
                placeholder="Folder"
                optionFilterProp="label"
                options={folders}
                size="large"
              />
            </div>
          )}
      </div>

      {/* Top Pagination */}
      <div className="w-full flex justify-between items-center mb-6 bg-slate-900/50 p-3 rounded-xl border border-slate-800/80">
        <div className="text-sm font-medium text-slate-300 px-2">
          Tổng số: <span className="text-emerald-400 font-bold">{total}</span> video
        </div>
        <Pagination
          current={page}
          pageSizeOptions={[2, 4, 8, 12, 20, 40, 100, 200]}
          pageSize={limit}
          showSizeChanger
          onShowSizeChange={onShowSizeChange}
          onChange={onPageChange}
          defaultCurrent={1}
          showTotal={(total, range) => `${range[0]}-${range[1]} của ${total}`}
          showQuickJumper
          total={total}
          className="dark-pagination"
        />
      </div>

      {/* Content Grid / Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8 w-full">
          {Array.from({ length: limit }).map((_, i) => (
            <div
              className="flex flex-col w-full h-[280px] bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg p-4 animate-pulse justify-between"
              key={i}
            >
              <div className="w-full h-36 bg-slate-800 rounded-lg mb-4" />
              <div className="space-y-2">
                <div className="h-4 bg-slate-800 rounded w-3/4" />
                <div className="h-4 bg-slate-800 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="w-full py-20 flex flex-col items-center justify-center bg-slate-900/40 border border-slate-800 rounded-2xl">
          <div className="text-4xl mb-3">📭</div>
          <div className="text-lg font-semibold text-slate-300">Không tìm thấy video nào</div>
          <p className="text-sm text-slate-500 mt-1">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-8 w-full">
          {list.map((t, i) => (
            <VideoCard
              setThumbnailVersion={setThumbnailVersion}
              thumbnailVersion={thumbnailVersion}
              active={active}
              setActive={setActive}
              item={t}
              key={i}
            />
          ))}
        </div>
      )}

      {/* Bottom Pagination */}
      <div className="w-full flex justify-end items-center mb-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800/80">
        <Pagination
          current={page}
          pageSizeOptions={[2, 4, 8, 12, 20, 40, 100, 200]}
          pageSize={limit}
          showSizeChanger
          onShowSizeChange={onShowSizeChange}
          onChange={onPageChange}
          defaultCurrent={1}
          showTotal={(total, range) => `${range[0]}-${range[1]} của ${total}`}
          showQuickJumper
          total={total}
        />
      </div>
    </div>
  );
}
