---
title: "ERD — Dữ liệu tổng thể"
description: "Toàn bộ bảng PostgreSQL, Leaderboard và Nakama Storage collections của hệ thống VNRacing."
---

Trang này tổng hợp **mô hình dữ liệu toàn hệ thống** trên **PostgreSQL 16 + Nakama 3.39** của dự án `PrototypeRacing`. Chi tiết trường JSON và luồng đọc/ghi riêng của từng tính năng nằm trong mục **ERD** của tính năng đó ở sidebar.

> Nguồn đã đối chiếu từ code thực tế (`Server/Nakama/go-runtime/*.go` và `Server/Nakama/migrations/001_quick_match_coordinator.sql`). Sơ đồ bấm vào để phóng to.

## Bảng lõi Nakama, bảng SQL Quick Match & các Storage Collection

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
        json metadata "playerCode"
        json wallet "cash, coin"
        timestamp create_time
    }
    USER_EDGE {
        uuid source_id FK
        uuid destination_id FK
        int state "0=friend, 1=sent, 2=recv, 3=blocked"
    }
    LEADERBOARD_RP {
        string id PK "prototype_racing_rp"
        uuid owner_id FK
        int64 score "RP"
        json metadata "wins, losses, quits, disconnects"
    }
    PR_SESSION_LOCK {
        string collection "pr_session_lock"
        string key "active"
        uuid owner FK
        string deviceId
        string sessionId
    }
    INVENTORY {
        string collection "inventory"
        string key "items"
        uuid owner FK
        json items "qty, equipped, favorite, source, usage"
    }
    PURCHASES {
        string collection "purchases"
        string key PK "transactionId"
        uuid owner FK
        string shopItemId
        string status
    }
    CONFIGURATION {
        string collection "configuration"
        string key PK "shop_overrides"
        json overrides
    }
    SYSTEM_STORAGE {
        string collection "system"
        string key PK "race_map_pool"
        json pool
    }
    PROFILE_MP {
        string collection "prototype_racing_multiplayer"
        string key "profile"
        uuid owner FK
        int64 rp
        string avatarId
        string frameId
        string titleId
    }
    LOADOUT {
        string collection "prototype_racing_loadout"
        string key "active_skin"
        uuid owner FK
        string baseCarId
        json configJson
        int carRating
    }
    SOCIAL_STORAGE {
        string collection "prototype_racing_social"
        string key PK "favourites | seen_requests | block_restore | code_index:*"
        uuid owner FK
    }
    RACE_HISTORY {
        string collection "prototype_racing_race_history"
        string key PK "userId"
        uuid owner FK
        json entries "max 100 entries"
    }
    LOBBIES {
        string collection "prototype_racing_lobbies"
        string key PK "lobbyId"
        string code
        json members
    }
    MATCHES {
        string collection "prototype_racing_matches"
        string key PK "matchId"
        string status
        json results
    }
    QM_ROOM {
        string room_id PK
        string queue_key
        string state
        int free_slots
        int mean_rp
        int current_rp_window
        bigint owner_fence
    }
    QM_MEMBERSHIP {
        string user_id PK
        string room_id FK
        string cohort_id
    }
    QM_COHORT {
        string cohort_id PK
        string room_id FK
        int initial_size
    }
    QM_QUEUE_LEASE {
        string queue_key PK
        string owner_id
        bigint fence
        timestamp lease_until
    }
    QM_OUTBOX {
        bigint id PK
        string queue_key
        string kind
        json payload
    }
    QM_HANDOFF_INTENT {
        string intent_id PK
        string room_id
        string idempotency_key UK
        string state
    }
    DAILY_REWARD_CONFIG {
        string collection "daily_reward_config"
        string key PK "active_cycles"
        json cycles
    }
    DAILY_REWARD_PROGRESS {
        string collection "daily_reward_progress"
        string key PK "progress_cycleId | player_debug_state"
        uuid owner FK
    }
    ACHIEVEMENTS {
        string collection "prototype_racing_achievements"
        string key "progress"
        uuid owner FK
        json entries
    }
    BATTLEPASS_CONFIG {
        string collection "vnracing_battlepass_config"
        string key PK "nakama_battlepass | bp_levelup_methods"
    }
    BATTLEPASS_PROGRESS {
        string collection "vnracing_battlepass_progress"
        string key PK "seasonId"
        uuid owner FK
        int currentXp
        bool hasPremium
    }
    BATTLEPASS_RACE_REWARDS {
        string collection "vnracing_battlepass_race_rewards"
        string key PK "raceId.7"
        uuid owner FK
    }
    INBOX_MAIL {
        string collection "inbox"
        string key PK "mailId"
        uuid owner FK
    }

    USERS ||--o{ USER_EDGE : "ban be / chan"
    USERS ||--o| LEADERBOARD_RP : "xep hang RP"
    USERS ||--o| PR_SESSION_LOCK : "khoa phien thiet bi"
    USERS ||--o| INVENTORY : "so huu kho do"
    USERS ||--o{ PURCHASES : "giao dich"
    USERS ||--o| PROFILE_MP : "ho so & RP"
    USERS ||--o| LOADOUT : "active_skin"
    USERS ||--o{ SOCIAL_STORAGE : "social state"
    USERS ||--o| RACE_HISTORY : "lich su doi dau"
    USERS ||--o{ DAILY_REWARD_PROGRESS : "tien do diem danh"
    USERS ||--o| ACHIEVEMENTS : "tien do thanh tuu"
    USERS ||--o{ BATTLEPASS_PROGRESS : "tien do mua giai"
    USERS ||--o{ BATTLEPASS_RACE_REWARDS : "bien lai XP chặng dua"
    USERS ||--o{ INBOX_MAIL : "nhan thu"
    USERS ||--o| QM_MEMBERSHIP : "ghep tran Quick Match"
    QM_ROOM ||--o{ QM_MEMBERSHIP : "chua nguoi choi"
    QM_ROOM ||--o{ QM_COHORT : "nhom ghep"
    QM_QUEUE_LEASE ||--o{ QM_ROOM : "fencing token"
    QM_QUEUE_LEASE ||--o{ QM_OUTBOX : "relay 100ms"
    QM_ROOM ||--o{ QM_HANDOFF_INTENT : "cap phat Edgegap"
    DAILY_REWARD_CONFIG ||--o{ DAILY_REWARD_PROGRESS : "dinh nghia chu ky"
    BATTLEPASS_CONFIG ||--o{ BATTLEPASS_PROGRESS : "dinh nghia mua giai"
    LOBBIES }o--o{ MATCHES : "chuyen sang handoff match"
```

## Quy ước lưu trữ thực tế trong Nakama

1. **Bảng SQL gốc Nakama:** `users` (lưu `wallet` gồm `cash`/`coin`, `display_name`, `metadata.playerCode`) và `user_edge` (đồ thị bạn bè / lời mời / chặn).
2. **Bảng SQL tự tạo (`migrations/001_quick_match_coordinator.sql`):** 8 bảng `qm_schema_version`, `qm_queue_lease`, `qm_room`, `qm_membership`, `qm_cohort`, `qm_command_outcome`, `qm_handoff_intent`, `qm_outbox` phục vụ Quick Match Coordinator chạy leader-lease & transactional outbox.
3. **Nakama Storage (`collection / key / owner`):** Dữ liệu gameplay dùng JSON object kèm kiểm soát xung đột version (`MultiUpdate` / optimistic retry).

## Danh sách ERD chi tiết theo từng tính năng

| Miền (C3) | Tính năng | Dữ liệu chính | Trang ERD |
|---|---|---|---|
| 1. Hạ tầng | Login & Session | `users`, `pr_session_lock` | [Auth & Session · ERD](/features/auth/erd/) |
| 1. Hạ tầng | Profile | `prototype_racing_multiplayer`, `prototype_racing_rp`, `users` | [Profile · ERD](/features/profile/erd/) |
| 2. Dữ liệu & Tài sản | Inventory & Wallet | `inventory`, `users.wallet`, `item_catalog.json` | [Inventory & Wallet · ERD](/features/inventory/erd/) |
| 3. Kinh tế | Shop & IAP | `purchases`, `configuration` (`shop_overrides`), `shop_catalog.json` | [Shop & IAP · ERD](/features/shop/erd/) |
| 3. Kinh tế | Daily Reward | `daily_reward_config`, `daily_reward_progress` | [Daily Reward · ERD](/features/daily-reward/erd/) |
| 3. Kinh tế | Achievement | `prototype_racing_achievements`, `achievement_defs.json` | [Achievement · ERD](/features/achievement/erd/) |
| 3. Kinh tế | Battle Pass | `vnracing_battlepass_config`, `vnracing_battlepass_progress`, `vnracing_battlepass_race_rewards` | [Battle Pass · ERD](/features/battlepass/erd/) |
| 4. Trang bị | Customize | `prototype_racing_loadout` (`active_skin`) | [Customize · ERD](/features/customize/erd/) |
| 5. Tương tác | Social & Match History | `user_edge`, `prototype_racing_social`, `prototype_racing_race_history` | [Social · ERD](/features/social/erd/) |
| 5. Tương tác | Inbox | `inbox`, `inbox_meta`, `inbox_global`, `inbox_config`, `inbox_admin_*` | [Inbox · ERD](/features/inbox/erd/) |
| 7. Online Game Mode | Multiplayer | `qm_*` (8 bảng SQL), `prototype_racing_lobbies`, `prototype_racing_matches`, `system/race_map_pool` | [Multiplayer · ERD](/features/multiplayer/erd/) |

*(Lưu ý: `CDN & Loading` và `In-Match & Progression` chủ yếu xử lý ở client/SaveGame cục bộ nên chỉ có Class & Sequence Diagram, không có backend ERD riêng.)*
