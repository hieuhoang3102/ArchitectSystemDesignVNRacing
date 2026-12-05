---
title: "Customize & Theme · ERD"
description: "Dữ liệu Active Skin đồng bộ trên Nakama Storage và SaveGame cục bộ."
---

> Nguồn: code hiện tại — `player_skin.go`, `RacingSaveGame.h`, `ThemeSaveGame.h`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
    }
    ACTIVE_SKIN {
        string collection "prototype_racing_loadout"
        string key "active_skin"
        uuid owner FK
        int schemaVersion "2"
        string baseCarId
        json configJson "max 48KB"
        json previewConfigJson
        int carRating
        json performanceLevels "speed, accel, grips, nitrous (0..6)"
        int64 updatedAt
    }

    USERS ||--o| ACTIVE_SKIN : "so huu active skin"
```

- Ở client, cấu hình từng xe trong gara được lưu cục bộ trong `URacingSaveGame` (slot `CarConfig`) và trạng thái mở khoá Theme lưu trong `UThemeSaveGame` (slot `ThemeSave`). Mua theme trả phí qua server gọi RPC `shop_purchase_cash`.
