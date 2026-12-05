---
title: "Profile & Rank · ERD"
description: "Dữ liệu hồ sơ người chơi, cosmetics và bảng xếp hạng RacePoint."
---

> Nguồn: code hiện tại — `main.go`, `player_profile.go`, `player_rank.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
        string display_name "unique case-insensitive"
        json metadata "playerCode"
    }
    PROFILE_MP {
        string collection "prototype_racing_multiplayer"
        string key "profile"
        uuid owner FK
        int schemaVersion
        int64 rp "default 300"
        int64 wins
        int64 losses
        int64 quits
        int64 disconnects
        int64 matchesPlayed
        string avatarId "default 1"
        string frameId "default Frame_01"
        string titleId
    }
    LEADERBOARD_RP {
        string id PK "prototype_racing_rp"
        uuid owner_id FK
        string username
        int64 score "dong bo voi rp"
        json metadata "wins, losses, matchesPlayed"
    }

    USERS ||--o| PROFILE_MP : "luu ho so & cosmetics"
    USERS ||--o| LEADERBOARD_RP : "xep hang desc"
```
