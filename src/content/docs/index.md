---
title: "Inbox · Kiến trúc theo mô hình C4"
description: "Tính năng Inbox (design 2.6) của VNRacing: thư hệ thống, quà, phần thưởng, đền bù, broadcast."
---

Tính năng **Inbox** của VNRacing: thư hệ thống, quà bạn bè tặng qua Shop, phần thưởng, đền bù và
broadcast từ Admin Console. Tài liệu đi từ ngoài vào trong theo [mô hình C4](https://c4model.com):

| Mức | Trang | Trả lời câu hỏi |
|---|---|---|
| C1 · Bối cảnh | [Kiến trúc Inbox](/architecture/#c1--bối-cảnh) | Ai dùng Inbox, Inbox dựa vào dịch vụ ngoài nào |
| C2 · Container | [Kiến trúc Inbox](/architecture/#c2--container) | Client, Nakama, Admin Console, PostgreSQL nói chuyện thế nào |
| C3 · Component | [Kiến trúc Inbox](/architecture/#c3--component) | Subsystem trong Game Client, file Go trong Nakama Server |
| C4 · Code | [Class](/c4/class/) · [ERD](/c4/erd/) · [Sequence](/c4/sequence/) | Class bên trong, dữ liệu lưu ở đâu, các luồng chạy ra sao |

C1–C3 vẽ bằng [LikeC4](https://likec4.dev) từ một file `likec4/inbox/model.c4`: kéo, thu phóng và
bấm vào khối để đi xuống mức dưới. C4 vẽ bằng Mermaid.

## Nguồn code

- Server: `PrototypeRacing/Server/Nakama/go-runtime/inbox_*.go`, `shop.go`, `shop_gift.go`,
  `iap_google.go`, `shop_grant.go`, `inventory.go`, `wallet.go`, `catalog.go`, `social_friends.go`
- Client: `Source/PrototypeRacing/.../Online/Inbox/`, `Social/SocialCenterSubsystem`,
  `ShopSystem/ShopSubsystem`, `DebugSystem/Modules/DebugModule_Inbox`
- Hạ tầng: `PrototypeRacing/Server/Nakama/docker-compose.yml`
