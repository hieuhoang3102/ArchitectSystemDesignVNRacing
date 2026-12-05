---
title: "Battle Pass · ERD"
description: "Cấu hình mùa giải Battle Pass, tiến độ người chơi và biên lai chống trùng XP theo raceId."
---

> Nguồn: code hiện tại — `battlepass.go`, `battlepass_race.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
    BATTLEPASS_CONFIG {
        string collection "vnracing_battlepass_config"
        string key PK "nakama_battlepass | bp_levelup_methods"
        json seasons_meta
        json tiers_by_season
        json weekly_xp_cap_definition
    }
    BATTLEPASS_PROGRESS {
        string collection "vnracing_battlepass_progress"
        string key PK "seasonId"
        uuid owner FK
        string seasonId
        int currentXp
        int currentLevel
        int weeklyIndex
        int weeklyEarnedXp
        bool hasPremium
        json claimedTiers "level_track[]"
    }
    BATTLEPASS_RACE_REWARDS {
        string collection "vnracing_battlepass_race_rewards"
        string key PK "raceId.7"
        uuid owner FK
        json race
        string seasonId
        int expRequested
        int expGranted
    }

    USERS ||--o{ BATTLEPASS_PROGRESS : "tien do mua giai"
    USERS ||--o{ BATTLEPASS_RACE_REWARDS : "bien lai XP moi chan dua"
    BATTLEPASS_CONFIG ||--o{ BATTLEPASS_PROGRESS : "cau hinh cap & cap tuan"
    BATTLEPASS_PROGRESS ||--o{ BATTLEPASS_RACE_REWARDS : "dong bo XP theo seasonId"
```
