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
  title: "Video Manager Pro",
  description: "Professional Video Management Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0b0f19] text-slate-100 min-h-screen selection:bg-emerald-500 selection:text-white`}
      >
        <AntdRegistry>
          <AntdWrapper>
            <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#0b0f19] via-[#0f172a] to-[#090d16]">
              <Header />
              <div className="h-24" />
              <main className="flex-1 flex justify-center items-start w-full px-4 sm:px-6 lg:px-8">
                {children}
              </main>
              <div className="h-20" />
            </div>
          </AntdWrapper>
        </AntdRegistry>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1e293b",
              color: "#f8fafc",
              border: "1px solid #334155",
            },
          }}
        />
      </body>
    </html>
  );
}
