/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import Button from "antd/es/button";
import React, { useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import axios from "axios";
import {
  ExportOutlined,
  FileTextOutlined,
  PlaySquareFilled,
  PlusOutlined,
} from "@ant-design/icons";
import AddVideoModal from "./AddVideoModal";
import { exportVideos } from "@/services/videos";

function Header() {
  const [addOpen, setAddOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (exporting) return;
    try {
      setExporting(true);
      const res = await exportVideos();
      if (res.data?.success) {
        toast.success(
          `Đã export ${res.data.count ?? 0} video vào video.json`,
        );
      } else {
        toast.error(res.data?.error ?? "Export thất bại");
      }
    } catch {
      toast.error("Không thể export video.json");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-16 z-50 bg-[#14171f]/85 backdrop-blur-md border-b border-white/10 flex items-center">
        <div className="px-4 sm:px-6 w-full max-w-[1440px] flex justify-between items-center mx-auto">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors flex items-center gap-2.5"
          >
            <PlaySquareFilled className="text-emerald-500 text-2xl" />
            VideoBook
          </Link>
          <div className="flex items-center gap-2">
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddOpen(true)}
              className="font-medium rounded-lg h-9 px-3.5 text-sm"
            >
              Add video
            </Button>
            <Button
              icon={<ExportOutlined />}
              loading={exporting}
              disabled={exporting}
              onClick={handleExport}
              type="default"
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium rounded-lg h-9 px-3.5 text-sm"
            >
              Export
            </Button>
            <Link href="/logs">
              <Button
                icon={<FileTextOutlined />}
                type="default"
                className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium rounded-lg h-9 px-3.5 text-sm"
              >
                Logs
              </Button>
            </Link>
            <Button
              onClick={async () => {
                const data = await axios.get("/api/videos/play");
                console.log("Data", data);
                toast.success("Setup triggered successfully");
              }}
              type="default"
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium rounded-lg h-9 px-3.5 text-sm"
            >
              SetUp
            </Button>
          </div>
        </div>
      </header>
      <AddVideoModal open={addOpen} onCancel={() => setAddOpen(false)} />
    </>
  );
}

export default Header;
