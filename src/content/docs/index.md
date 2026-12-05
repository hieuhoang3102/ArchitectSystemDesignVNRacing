---
title: "VNRacing · Kiến trúc hệ thống theo mô hình C4"
description: "Tài liệu kiến trúc tổng thể VNRacing: C1–C3 bằng LikeC4 với drill-down tại chỗ, ERD tổng thể và C4 theo từng tính năng."
---

Tài liệu kiến trúc tổng thể của **VNRacing** đi từ ngoài vào trong theo [mô hình C4](https://c4model.com):

| Mức | Trang | Nội dung chính |
|---|---|---|
| C1 · Bối cảnh | [Kiến trúc hệ thống](/architecture/#c1--bối-cảnh) | Người dùng, LiveOps và các dịch vụ ngoài (`IAP Providers`, `CDN`) |
| C2 · Tổng hệ thống | [Kiến trúc hệ thống](/architecture/#c2--tổng-hệ-thống) | 8 nhóm miền tổng của VNRacing (`Hạ tầng`, `Tài sản`, `Kinh tế`, `Trang bị`, `Tương tác`, `Offline`, `Online`, `Visual`) |
| C3 · Tổng quan & Chi tiết | [Kiến trúc hệ thống](/architecture/#c3--tổng-quan-tính-năng) | Chỉ hiện đến module & vùng tính năng nhỏ; **bấm trực tiếp vào tính năng trên sơ đồ LikeC4** (như `Inbox`) để xem chi tiết `SubSystem → Component` |
| ERD · Dữ liệu tổng thể | [ERD — Dữ liệu tổng thể](/erd/) | Các bảng và storage dùng chung trong Nakama (`users`, `user_edge`, `inventory`, `purchases`, catalog) |
| C4 · Theo tính năng | [Inbox: Class](/features/inbox/class/) · [Sequence](/features/inbox/sequence/) · [ERD](/features/inbox/erd/) | Phóng to chi tiết code của từng tính năng bằng Mermaid |

## Quy ước đọc & mở rộng

- **C1–C3 (LikeC4):** Lưu ở `likec4/vnracing/`. C3 tổng giữ gọn ở mức module và vùng tính năng nhỏ để tránh phình sơ đồ; phần chi tiết `Client / Nakama → SubSystem → Component` nằm trong `likec4/vnracing/features/*.c4` và mở trực tiếp bằng nút drill-down trên sơ đồ.
- **C4 (Mermaid):** Phân tách theo từng tính năng trong `src/content/docs/features/<feature>/`, gồm `Class Diagram`, `Sequence Diagram` và `ERD` (nếu tính năng có dữ liệu riêng).

## Nguồn code đã đối chiếu

- **Inbox · Server:** `PrototypeRacing/Server/Nakama/go-runtime/inbox_*.go`, `shop.go`, `shop_gift.go`, `iap_google.go`, `shop_grant.go`, `inventory.go`, `wallet.go`, `catalog.go`, `social_friends.go`
- **Inbox · Client:** `Source/PrototypeRacing/.../Online/Inbox/`, `Social/SocialCenterSubsystem`, `ShopSystem/ShopSubsystem`, `DebugSystem/Modules/DebugModule_Inbox`
- **Hạ tầng:** `PrototypeRacing/Server/Nakama/docker-compose.yml`
