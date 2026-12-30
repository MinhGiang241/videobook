# VideoBook — Hướng dẫn cho Agent

## Kiến trúc dự án
- **Web app (`v/`)**: Next.js 15 (App Router) + React 19 + TypeScript 5 + Tailwind CSS 3.4 + Ant Design v5 (`theme.darkAlgorithm`), kết nối MongoDB / Mongoose 8.
- **Root (`E:\Video`)**: Các script PowerShell quản lý ổ đĩa & MongoDB (`v.ps1`, `add.ps1`, `import.ps1`, `drop.ps1`, `mongo.ps1`, `start.ps1`), file dữ liệu `video.json` (đã gitignore) và thư mục log cục bộ `logs/` (đã gitignore).

## Quy ước kỹ thuật quan trọng
- **Mongoose hot-reload (dev)**: Khi sửa schema trong `v/src/models/video.ts`, luôn giữ đoạn xóa cache `mongoose.models.Video` ở môi trường dev; ưu tiên `findByIdAndUpdate` thay cho `doc.save()` khi cập nhật field mới.
- **Windows / PowerShell**:
  - Dùng `.\node_modules\.bin\tsc.cmd --noEmit` để kiểm tra TypeScript (tránh `npx.ps1` bị chặn bởi Execution Policy).
  - Không dùng `fs.rename` để ghi đè file đã tồn tại trên Windows (dễ dính `EPERM`); dùng `fs.writeFile` trực tiếp.
  - `start.ps1` luôn kết thúc bằng `exit 1` dù chạy thành công — chỉ log lỗi nếu `stderr` có nội dung hoặc `error.code !== 1`.
- **Media / `ffmpeg` / `ffprobe`**:
  - Gọi qua `execFile` (không nối chuỗi shell) và dùng `-ss` trước `-i` để seek nhanh.
  - Preview hover trên `VideoCard` scale `480px`, `quality: 6`, hỗ trợ `AbortSignal`, **không** lưu file tạm và **không** ghi log khi abort (`499`).
- **Logs cục bộ**: Ghi dạng JSONL theo ngày vào `E:\Video\logs\YYYY-MM-DD.jsonl` qua `v/src/services/logger.ts` (`writeLog` bọc `try/catch`, không được làm fail API chính). Không bao giờ commit `logs/`.
- **UI**: Palette tối trung tính (`#161922 → #111318 → #0e1015`, surface `#121215`, border `zinc-800`), accent emerald tiết chế cho nút chính/active, dùng `@ant-design/icons` thay emoji.

## Lệnh kiểm tra nhanh
- Typecheck: `cd v; .\node_modules\.bin\tsc.cmd --noEmit`
- Build: `cd v; npm run build`
- Dev server: `cd v; npm run dev`

## Lưu ý Git
- Không commit các file dữ liệu/bộ cài đặt untracked ở root: `video.json`, `video - Copy.json`, `l.json`, `nacert.users.json`, `*.tgz`, `*.deb`, `logs/`.
