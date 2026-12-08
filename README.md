# VNRacing · System Architecture

Tài liệu kiến trúc tổng thể hệ thống **VNRacing (`PrototypeRacing`)** theo mô hình C4, phủ 100% source code UE 5.6 (Client, Dedicated Server, Editor), Blueprints & UI Blueprints chính (`WBP_*`/`BP_*` và hệ thống Audio Pure-BP đối chiếu qua `UnrealMCPython`), Plugins, Tools LiveOps và Nakama 3.39 + PostgreSQL 16:

- **C1 → C3 tổng thể & drill-down tính năng:** [LikeC4](https://likec4.dev) (`routing: "ortho"`), model đặt trong `likec4/vnracing/` (`spec.c4`, `system.c4`, `features/*.c4`) gồm **C2 = 5 runtime** (Game Client, Dedicated Server, Nakama Core + Console + Go plugin, PostgreSQL, DailyRewardDashboard), **C3 = view riêng cho từng runtime** (Game Client chia 9 nhóm miền), cùng deployment view, dynamic view và hệ thống Dev Tools (Editor).
- **ERD tổng thể:** `src/content/docs/erd.md` (các bảng gốc Nakama, 8 bảng SQL `qm_*` và toàn bộ Storage collections).
- **C4 · Code theo từng tính năng:** Mermaid (`class.md`, `sequence.md`, `erd.md`) đặt trong `src/content/docs/features/<feature>/` cho **19 cụm tính năng**: `auth`, `core-services`, `cdn-loading`, `profile`, `inventory`, `shop`, `daily-reward`, `achievement`, `battlepass`, `customize`, `social`, `inbox`, `in-match`, `setting`, `tutorial`, `multiplayer`, `visual`, `debug-tracktest`, `editor-liveops`.
- **Trang:** https://hieuhoang3102.github.io/ArchitectSystemDesignVNRacing/

Khung site (Astro + Starlight + LikeC4 + astro-mermaid) lấy theo `bugkodc/systemgamedoc`.

## Chạy local

```powershell
npm ci
npm run dev
```

## Kiểm tra build & liên kết

```powershell
npm run check
npm run build
npm run validate
```

## Thêm một tính năng mới (Feature)

1. Tạo `likec4/vnracing/features/<feature>.c4`, dùng `extend vnr.rtClient.<domain>.<module>` (client), `extend vnr.rtNakama.goPlugin.<domain>.<module>` (server), `extend vnr.rtPostgres` (storage) để khai báo chi tiết và tạo `view ... of ...` để bấm xem trực tiếp từ C3 tổng thể.
2. Tạo `src/content/docs/features/<feature>/` với `class.md`, `sequence.md`, và `erd.md` (nếu tính năng có dữ liệu riêng).
3. Cập nhật `sidebar` trong `astro.config.mjs` và `requiredRoutes` trong `scripts/validate-site.mjs`.

Push lên `main` thì GitHub Actions tự build và deploy lên GitHub Pages
(Settings → Pages → Source: GitHub Actions).

## Reference (tra cứu class / RPC)

Trang `/reference/` đọc dữ liệu từ `src/data/reference/*.json`, sinh từ code bằng:

```bash
node scripts/gen-reference.mjs [CODE_ROOT]   # mặc định D:/WS_VNRACING_EID61_DEV/PrototypeRacing
```

Script chỉ đọc code, tự kiểm tên/file/dòng và dừng với lỗi nếu số kiểu lệch với số macro. Chạy lại khi code đổi rồi commit JSON.
