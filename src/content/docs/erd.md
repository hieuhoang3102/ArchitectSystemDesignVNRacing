---
title: "ERD — Dữ liệu tổng thể"
description: "Các bảng lõi và Nakama Storage dùng chung toàn hệ thống VNRacing, kèm danh sách ERD chi tiết theo từng tính năng."
---

Trang này tổng hợp **mô hình dữ liệu dùng chung** trên backend Nakama (`PostgreSQL 16`). Dữ liệu riêng của từng tính năng (như các collection thư, broadcast, template, audit của Inbox) được tách sang phần **ERD** bên trong từng tính năng để sơ đồ tổng luôn gọn.

> Nguồn đã đối chiếu từ code (2026-12-01): `Server/Nakama/go-runtime/inventory.go`, `shop_grant.go`, `wallet.go`, `catalog.go`, `social_friends.go`, `iap_google.go`, `inbox_*.go`. Sơ đồ bấm vào để phóng to.

## Bảng & Storage lõi dùng chung

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: BRANDES_KOEPF
    mergeEdges: true
---
erDiagram
    USERS {
        uuid id PK
        string username
        string display_name
        timestamp create_time
        json wallet "cash, coin"
    }
    USER_EDGE {
        uuid source_id FK
        uuid destination_id FK
        int state "0 = friend, 3 = blocked"
    }
    INVENTORY {
        string collection "inventory"
        uuid owner FK
        json items "itemId -> qty, acquiredAt, source"
    }
    PURCHASES {
        string collection "purchases"
        string key PK "transactionId"
        uuid owner FK
    }
    ITEM_CATALOG {
        string itemId PK "item_catalog (static)"
        bool stackable
        json tags "rarity -> duplicate cash"
    }
    SHOP_ITEM_DEF {
        string shopItemId PK "shop catalog (static)"
        json contents "bundle -> items"
        int64 price
    }

    USERS ||--o{ USER_EDGE : "quan hệ bạn bè / chặn"
    USERS ||--o| INVENTORY : "sở hữu kho đồ"
    USERS ||--o{ PURCHASES : "giao dịch IAP"
    INVENTORY }o--o{ ITEM_CATALOG : "định nghĩa vật phẩm"
    SHOP_ITEM_DEF }o--o{ ITEM_CATALOG : "bundle -> items"
```

- **`USERS` & `USER_EDGE`:** Bảng gốc của Nakama (`users.wallet` lưu tiền tệ `cash`/`coin`; `user_edge` lưu quan hệ bạn bè / chặn cho nhóm `Social`).
- **Nakama Storage (`collection / key / owner`):** Thay vì tạo bảng SQL riêng cho từng tính năng, dữ liệu gameplay (`inventory`, `purchases`, `inbox`...) lưu dạng JSON object có version check để `MultiUpdate` nguyên tử.
- **Static Catalog (`ITEM_CATALOG`, `SHOP_ITEM_DEF`):** Định nghĩa vật phẩm và gói Shop trong runtime (`catalog.go`).

## ERD chi tiết theo từng tính năng

| Tính năng | Collection / Dữ liệu chính | Tài liệu ERD |
|---|---|---|
| **Inbox** | `inbox`, `inbox_meta`, `inbox_global`, `inbox_config`, `inbox_admin_templates`, `inbox_admin_audit` | [Inbox · ERD](/features/inbox/erd/) |
