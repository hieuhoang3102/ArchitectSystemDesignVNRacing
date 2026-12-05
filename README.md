# VNRacing · System Architecture

Tài liệu kiến trúc hệ thống **VNRacing** theo mô hình C4:

- **C1 → C3 tổng thể & drill-down tính năng:** [LikeC4](https://likec4.dev), model đặt trong `likec4/vnracing/` (`spec.c4`, `system.c4`, `features/*.c4`).
- **ERD tổng thể:** `src/content/docs/erd.md` (dữ liệu dùng chung và liên kết tới ERD từng tính năng).
- **C4 · Code theo từng tính năng:** Mermaid (`class.md`, `sequence.md`, `erd.md`) đặt trong `src/content/docs/features/<feature>/`.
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

1. Tạo `likec4/vnracing/features/<feature>.c4`, dùng `extend vnr.<domain>.<module>.<feature> { ... }` để khai báo chi tiết và tạo `view ... of vnr.<domain>.<module>.<feature>` để bấm xem trực tiếp từ C3 tổng thể.
2. Tạo `src/content/docs/features/<feature>/` với `class.md`, `sequence.md`, và `erd.md` (nếu tính năng có dữ liệu riêng).
3. Cập nhật `sidebar` trong `astro.config.mjs` và `requiredRoutes` trong `scripts/validate-site.mjs`.

Push lên `main` thì GitHub Actions tự build và deploy lên GitHub Pages
(Settings → Pages → Source: GitHub Actions).
