---
title: "Daily Reward · ERD"
description: "Cấu hình chu kỳ active_cycles và tiến độ điểm danh theo từng người chơi."
---

> Nguồn: code hiện tại — `daily_reward.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: BRANDES_KOEPF
    mergeEdges: true
---
erDiagram
    DAILY_REWARD_CONFIG {
        string collection "daily_reward_config"
        string key PK "active_cycles"
        uuid owner "system 0000..."
        json cycles "DR00001..DR00004"
    }
    DAILY_REWARD_PROGRESS {
        string collection "daily_reward_progress"
        string key PK "progress_cycleId"
        uuid owner FK
        string cycle_id
        json claimed_days
        json reclaimed_days
        int reclaim_count
        string last_claim_date "YYYY-MM-DD ICT"
        int virtual_day_offset
    }
    PLAYER_DEBUG_STATE {
        string collection "daily_reward_progress"
        string key PK "player_debug_state"
        uuid owner FK
        bool is_debug_active
        int override_day
        string pinned_cycle_id
    }
    USERS {
        uuid id PK
        json wallet "cash, coin"
    }
    INVENTORY {
        string collection "inventory"
        string key "items"
        uuid owner FK
    }

    USERS ||--o{ DAILY_REWARD_PROGRESS : "tien do theo chu ky"
    USERS ||--o| PLAYER_DEBUG_STATE : "debug state"
    DAILY_REWARD_CONFIG ||--o{ DAILY_REWARD_PROGRESS : "quy dinh ngay & chi phi reclaim"
    DAILY_REWARD_PROGRESS }o--|| USERS : "cap nhat wallet"
    DAILY_REWARD_PROGRESS }o--|| INVENTORY : "grant item"
```
