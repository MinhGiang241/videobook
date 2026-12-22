/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";
import Button from "antd/es/button";
import React from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import axios from "axios";

function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 h-20 z-50 bg-[#0f172a]/80 backdrop-blur-xl border-b border-slate-800 shadow-lg shadow-black/20 flex items-center transition-all duration-300">
      <div className="px-6 w-full max-w-[1920px] flex justify-between items-center mx-auto">
        <Link 
          href="/" 
          className="text-2xl font-black tracking-wider bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 text-lg">▶</span>
          VIDEO BOOK
        </Link>
        <div className="flex items-center gap-3">
          <Button
            onClick={() => {
              toast.success("okokoko");
            }}
            type="primary"
            className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 border-none font-semibold shadow-md shadow-emerald-500/20 rounded-lg h-10 px-5 transition-all duration-200"
          >
            Sign In
          </Button>
          <Button
            onClick={() => {
              toast.success("ooooooo");
            }}
            type="default"
            className="bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-lg h-10 px-5 transition-all duration-200 shadow-sm"
          >
            Sign Up
          </Button>

          <Button
            onClick={async () => {
              const data = await axios.get("/api/videos/play");
              console.log("Data", data);
              toast.success("Setup triggered successfully");
            }}
            type="default"
            className="bg-slate-800/80 hover:bg-slate-700 text-teal-400 border border-teal-500/30 font-semibold rounded-lg h-10 px-5 transition-all duration-200 shadow-sm"
          >
            SetUp
          </Button>
        </div>
      </div>
    </header>
  );
}

export default Header;
