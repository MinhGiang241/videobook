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
import {
  ClockCircleOutlined,
  HeartFilled,
  InboxOutlined,
  ReloadOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import { getDiskStatus } from "@/services/videos";

type SearchProps = GetProps<typeof Input.Search>;
const { Search } = Input;

function createRandomSeed() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function Home() {
  const [sort, setSort] = useState<string>("Random");
  const [order, setOrder] = useState<number>(-1);
  const [randomSeed, setRandomSeed] = useState<string>(() => createRandomSeed());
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
  const [viewMode, setViewMode] = useState<"all" | "favorite" | "watched">("all");
  const [diskStatus, setDiskStatus] = useState<Record<string, boolean>>({});
  const [checkingDisks, setCheckingDisks] = useState<boolean>(false);

  const fetchDiskStatus = async () => {
    try {
      setCheckingDisks(true);
      const res = await getDiskStatus();
      if (res.data?.success && res.data.disks) {
        setDiskStatus(res.data.disks);
      }
    } catch {
      // keep previous status if check fails
    } finally {
      setCheckingDisks(false);
    }
  };

  useEffect(() => {
    fetchDiskStatus();
  }, []);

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
          { value: "", label: "Tất cả" },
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
          favoriteOnly: viewMode === "favorite",
          watchedOnly: viewMode === "watched",
          randomSeed: sort === "Random" ? randomSeed : undefined,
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
  }, [limit, skip, page, text, sort, order, disk, folder, viewMode, randomSeed]);

  useEffect(() => {
    const handleRefresh = () => {
      fetchDiskStatus();
      getOptions();
      if (sort === "Random") {
        setRandomSeed(createRandomSeed());
      } else {
        getVideoList();
      }
    };
    window.addEventListener("videobook:refresh", handleRefresh);
    return () => window.removeEventListener("videobook:refresh", handleRefresh);
  }, [limit, skip, page, text, sort, order, disk, folder, viewMode, randomSeed]);

  const onReshuffle = () => {
    setSkip(0);
    setPage(1);
    setRandomSeed(createRandomSeed());
  };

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
    if (sort === "Random") setRandomSeed(createRandomSeed());
  };

  const onSortChange = (value: any) => {
    setSort(value);
    setSkip(0);
    setPage(1);
    if (value === "Random") setRandomSeed(createRandomSeed());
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
    if (sort === "Random") setRandomSeed(createRandomSeed());
  };

  const onFolderChange = (value: any) => {
    setFolder(value);
    setSkip(0);
    setPage(1);
    if (sort === "Random") setRandomSeed(createRandomSeed());
  };

  const options = [
    { value: "Name", label: "Tên" },
    { value: "Size", label: "Dung lượng" },
    { value: "CreatedAt", label: "Ngày tạo" },
    { value: "Path", label: "Đường dẫn" },
    { value: "LastAccessTime", label: "Truy cập gần nhất" },
    { value: "LastWatchedAt", label: "Xem gần nhất" },
    { value: "WatchCount", label: "Lượt xem" },
    { value: "Duration", label: "Thời lượng" },
    { value: "Width", label: "Chiều rộng" },
    { value: "Height", label: "Chiều cao" },
    { value: "Random", label: "Ngẫu nhiên" },
  ];

  const orders = [
    { value: 1, label: "Tăng dần" },
    { value: -1, label: "Giảm dần" },
  ];

  const disks = [
    { value: "", label: "Tất cả ổ đĩa" },
    ...Object.keys(diskStatus)
      .sort()
      .map((d) => ({
        value: d,
        label: `${d}${diskStatus[d] ? "" : " (Offline)"}`,
      })),
  ];
  const diskLetters = Object.keys(diskStatus).sort();

  return (
    <div className="w-full flex justify-center items-center flex-col mx-auto max-w-[1400px] py-6">
      {/* Search & Filter Toolbar */}
      <div className="w-full bg-[#121215] border border-zinc-800/90 p-4 rounded-xl mb-6 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5 flex-1 min-w-[260px]">
          <span className="text-xs text-zinc-400 font-medium">Tìm kiếm</span>
          <Search
            allowClear
            placeholder="Tìm video theo tên, đường dẫn..."
            onSearch={onSearch}
            enterButton="Tìm"
            size="large"
            className="w-full"
          />
        </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-[170px]">
            <span className="text-xs text-zinc-400 font-medium">Sắp xếp</span>
            <Select
              value={sort}
              onChange={onSortChange}
              showSearch
              className="w-full"
              placeholder="Sắp xếp theo"
              optionFilterProp="label"
              options={options}
              size="large"
            />
          </div>

          {sort === "Random" && (
            <button
              type="button"
              onClick={onReshuffle}
              title="Xáo trộn lại thứ tự ngẫu nhiên"
              className="h-[40px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/90 bg-zinc-900 text-zinc-200 hover:border-emerald-500/60 hover:text-emerald-400 transition-colors text-sm font-medium cursor-pointer"
            >
              <SwapOutlined />
              <span>Xáo lại</span>
            </button>
          )}

          <div className="flex flex-col gap-1.5 w-full sm:w-[150px]">
            <span className="text-xs text-zinc-400 font-medium">Thứ tự</span>
            <Select
              value={order}
              onChange={onOrderChange}
              showSearch
              className="w-full"
              placeholder="Thứ tự"
              optionFilterProp="label"
              options={orders}
              size="large"
            />
          </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-[130px]">
            <span className="text-xs text-zinc-400 font-medium">Ổ đĩa</span>
            <Select
              value={disk}
              onChange={onDiskChange}
              showSearch
              className="w-full"
              placeholder="Ổ đĩa"
              optionFilterProp="label"
              options={disks}
              size="large"
            />
          </div>

          {!oploading && (
            <div className="flex flex-col gap-1.5 w-full sm:w-[240px]">
              <span className="text-xs text-zinc-400 font-medium">Thư mục</span>
              <Select
                value={folder}
                onChange={onFolderChange}
                showSearch
                className="w-full"
                placeholder="Thư mục"
                optionFilterProp="label"
                options={folders}
                size="large"
              />
            </div>
          )}
      </div>

      {/* Top Pagination */}
      <div className="w-full flex flex-wrap justify-between items-center gap-3 mb-5 bg-[#121215] px-4 py-2.5 rounded-xl border border-zinc-800/90">
        <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-400">
          <span>
            Tổng số <span className="text-zinc-100 font-semibold">{total}</span> video
          </span>
          {diskLetters.length > 0 && (
            <div className="flex items-center gap-2 pl-3 border-l border-zinc-800">
              {diskLetters.map((d) => {
                const online = diskStatus[d];
                return (
                  <span
                    key={d}
                    title={online ? `Ổ ${d} đang kết nối` : `Ổ ${d} đang offline`}
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-1.5 py-0.5 rounded border ${
                      online
                        ? "text-zinc-200 border-zinc-700/80 bg-zinc-900"
                        : "text-zinc-500 border-zinc-800 bg-zinc-950/60"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        online ? "bg-emerald-500" : "bg-red-500/80"
                      }`}
                    />
                    {d}
                  </span>
                );
              })}
              <button
                type="button"
                onClick={fetchDiskStatus}
                disabled={checkingDisks}
                title="Kiểm tra lại trạng thái ổ đĩa"
                aria-label="Kiểm tra lại trạng thái ổ đĩa"
                className="text-zinc-500 hover:text-zinc-200 transition-colors p-1 rounded cursor-pointer bg-transparent border-0"
              >
                <ReloadOutlined className={checkingDisks ? "animate-spin" : ""} />
              </button>
            </div>
          )}
          <div className="flex items-center gap-1 pl-3 border-l border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setViewMode((prev) =>
                  prev === "favorite" ? "all" : "favorite",
                );
                setSkip(0);
                setPage(1);
                if (sort === "Random") setRandomSeed(createRandomSeed());
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                viewMode === "favorite"
                  ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                  : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200"
              }`}
            >
              <HeartFilled className="text-[11px]" /> Yêu thích
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode((prev) => {
                  const next = prev === "watched" ? "all" : "watched";
                  if (next === "watched") {
                    setSort("LastWatchedAt");
                    setOrder(-1);
                  } else if (sort === "Random") {
                    setRandomSeed(createRandomSeed());
                  }
                  return next;
                });
                setSkip(0);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                viewMode === "watched"
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                  : "bg-transparent text-zinc-400 border-transparent hover:text-zinc-200"
              }`}
            >
              <ClockCircleOutlined className="text-[11px]" /> Đã xem
            </button>
          </div>
        </div>
        <Pagination
          current={page}
          pageSizeOptions={[2, 4, 8, 12, 20, 40, 100, 200]}
          pageSize={limit}
          showSizeChanger
          onShowSizeChange={onShowSizeChange}
          onChange={onPageChange}
          defaultCurrent={1}
          showTotal={(total, range) => `${range[0]}-${range[1]} / ${total}`}
          showQuickJumper
          total={total}
        />
      </div>

      {/* Content Grid / Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mb-8 w-full">
          {Array.from({ length: limit }).map((_, i) => (
            <div
              className="flex flex-col w-full h-[272px] bg-[#121215] border border-zinc-800/90 rounded-xl overflow-hidden p-3 animate-pulse justify-between"
              key={i}
            >
              <div className="w-full h-40 bg-zinc-800/70 rounded-lg" />
              <div className="space-y-2 pt-2">
                <div className="h-3.5 bg-zinc-800/70 rounded w-3/4" />
                <div className="h-3.5 bg-zinc-800/70 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="w-full py-20 flex flex-col items-center justify-center bg-[#121215] border border-zinc-800/90 rounded-xl">
          <InboxOutlined className="text-4xl text-zinc-600 mb-3" />
          <div className="text-base font-semibold text-zinc-200">Không tìm thấy video nào</div>
          <p className="text-sm text-zinc-500 mt-1">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mb-8 w-full">
          {list.map((t, i) => (
            <VideoCard
              setThumbnailVersion={setThumbnailVersion}
              thumbnailVersion={thumbnailVersion}
              active={active}
              setActive={setActive}
              item={t}
              isOnline={
                t.Disk ? diskStatus[t.Disk.toUpperCase()] !== false : true
              }
              onDeleted={(id) => {
                setList((prev) => prev.filter((v) => v._id !== id));
                setTotal((prev) => Math.max(0, prev - 1));
              }}
              onFavoriteChange={(id, fav) => {
                if (viewMode === "favorite" && !fav) {
                  setList((prev) => prev.filter((v) => v._id !== id));
                  setTotal((prev) => Math.max(0, prev - 1));
                } else {
                  setList((prev) =>
                    prev.map((v) =>
                      v._id === id ? { ...v, Favorite: fav } : v,
                    ),
                  );
                }
              }}
              key={t._id ?? i}
            />
          ))}
        </div>
      )}

      {/* Bottom Pagination */}
      <div className="w-full flex justify-end items-center mb-6 bg-[#121215] px-4 py-3 rounded-xl border border-zinc-800/90">
        <Pagination
          current={page}
          pageSizeOptions={[2, 4, 8, 12, 20, 40, 100, 200]}
          pageSize={limit}
          showSizeChanger
          onShowSizeChange={onShowSizeChange}
          onChange={onPageChange}
          defaultCurrent={1}
          showTotal={(total, range) => `${range[0]}-${range[1]} / ${total}`}
          showQuickJumper
          total={total}
        />
      </div>
    </div>
  );
}
