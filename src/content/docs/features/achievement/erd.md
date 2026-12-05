---
title: "Achievement · ERD"
description: "Dữ liệu định nghĩa achievement_defs.json và tiến độ thành tựu prototype_racing_achievements."
---

> Nguồn: code hiện tại — `achievement.go`, `achievement_defs.json`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
    ACHIEVEMENT_DEFS {
        string id PK "ACH_FirstWin..ACH_SafePlayer"
        string category
        string action
        int64 targetValue
        json reward "xp, currency"
    }
    ACHIEVEMENT_PROGRESS {
        string collection "prototype_racing_achievements"
        string key "progress"
        uuid owner FK
        int schemaVersion
        json entries "map id -> current, unlocked, claimed"
        int64 updatedAt
    }

    USERS ||--o| ACHIEVEMENT_PROGRESS : "so huu tien do"
    ACHIEVEMENT_PROGRESS }o--o{ ACHIEVEMENT_DEFS : "doi chieu targetValue"
```
