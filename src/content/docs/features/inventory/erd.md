---
title: "Inventory & Wallet · ERD"
description: "Dữ liệu kho đồ cá nhân trong Nakama Storage và ví cash/coin trong bảng users.wallet."
---

> Nguồn: code hiện tại — `inventory.go`, `wallet.go`, `catalog.go`, `snapshot.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
        json wallet "cash, coin"
    }
    INVENTORY {
        string collection "inventory"
        string key "items"
        uuid owner FK
        int schemaVersion
        json items "map itemId -> PlayerItem"
    }
    PLAYER_ITEM {
        string itemId PK
        int qty
        bool equipped
        bool favorite
        int64 acquiredAt
        string source
        int usage
    }
    ITEM_CATALOG {
        string itemId PK "data/item_catalog.json"
        bool stackable
        int maxStack
        json tags "rarity, currency"
    }

    USERS ||--o| INVENTORY : "so huu kho do"
    INVENTORY ||--o{ PLAYER_ITEM : "chua danh sach"
    PLAYER_ITEM }o--|| ITEM_CATALOG : "dinh nghia stack & tags"
```
