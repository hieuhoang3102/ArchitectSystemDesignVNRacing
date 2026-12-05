---
title: "Shop & IAP · ERD"
description: "Dữ liệu giao dịch purchases, cấu hình shop_overrides và liên kết tới kho đồ / ví."
---

> Nguồn: code hiện tại — `shop.go`, `shop_overrides.go`, `catalog.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
    PURCHASES {
        string collection "purchases"
        string key PK "transactionId"
        uuid owner FK
        string shopItemId
        string paymentMethod
        int64 price
        int64 ts
        string status
        string recipientId
        string mailId
    }
    SHOP_OVERRIDES {
        string collection "configuration"
        string key PK "shop_overrides"
        int version
        json overrides "ShopItemOverride[]"
    }
    SHOP_ITEM_DEF {
        string shopItemId PK "data/shop_catalog.json"
        string paymentMethod
        string storeProductId
        int64 price
        float bundleDiscount
        json contents
    }
    INVENTORY {
        string collection "inventory"
        string key "items"
        uuid owner FK
    }

    USERS ||--o{ PURCHASES : "ghi nhan giao dich"
    PURCHASES }o--|| SHOP_ITEM_DEF : "mua goi / vat pham"
    SHOP_OVERRIDES ||--o{ SHOP_ITEM_DEF : "de gia / an hien live"
    PURCHASES }o--|| INVENTORY : "trao vat pham"
```
