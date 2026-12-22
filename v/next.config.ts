import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep native/optional ffmpeg binaries loaded at runtime instead of
  // being bundled into the server route (fixes build-time MODULE_NOT_FOUND).
  serverExternalPackages: [
    "@ffmpeg-installer/ffmpeg",
    "@ffmpeg-installer/win32-x64",
    "@ffmpeg-installer/win32-ia32",
    "fluent-ffmpeg",
  ],
};

export default nextConfig;
