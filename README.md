# VNRacing · Inbox Architecture

Kiến trúc tính năng Inbox (design 2.6) của VNRacing theo mô hình C4.

- C1–C3: [LikeC4](https://likec4.dev), model ở `likec4/inbox/model.c4`
- C4: Mermaid (Class, ERD, Sequence) trong `src/content/docs/c4/`
- Trang: https://hieuhoang3102.github.io/ArchitectSystemDesignVNRacing/

Khung site (Astro + Starlight + LikeC4 + astro-mermaid) lấy theo `bugkodc/systemgamedoc`.

## Chạy local

```powershell
npm ci
npm run dev
```

Push lên `main` thì GitHub Actions tự build và deploy lên GitHub Pages
(Settings → Pages → Source: GitHub Actions).
