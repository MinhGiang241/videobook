import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import AntdWrapper from "./wrapper/antd";
import AntdRegistry from "@ant-design/nextjs-registry/lib/AntdRegistry";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VideoBook",
  description: "Thư viện quản lý video cục bộ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased text-zinc-100 min-h-screen selection:bg-emerald-500/30 selection:text-zinc-50`}
      >
        <AntdRegistry>
          <AntdWrapper>
            <div className="min-h-screen flex flex-col">
              <Header />
              <div className="h-16" />
              <main className="flex-1 flex justify-center items-start w-full px-4 sm:px-6 lg:px-8">
                {children}
              </main>
              <div className="h-16" />
            </div>
          </AntdWrapper>
        </AntdRegistry>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#18181c",
              color: "#f4f4f5",
              border: "1px solid #27272a",
            },
          }}
        />
      </body>
    </html>
  );
}
