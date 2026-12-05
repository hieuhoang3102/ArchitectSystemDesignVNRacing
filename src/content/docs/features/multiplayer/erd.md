---
title: "Multiplayer · ERD"
description: "8 bảng SQL Quick Match Coordinator (qm_*), bảng Leaderboard RP và các Nakama Storage collection của Multiplayer."
---

> Nguồn: code hiện tại — `Server/Nakama/migrations/001_quick_match_coordinator.sql`, `matchmaking_coordinator.go`, `lobby.go`, `main.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: BRANDES_KOEPF
    mergeEdges: true
---
erDiagram
    QM_SCHEMA_VERSION {
        int version PK
        timestamp applied_at
    }
    QM_QUEUE_LEASE {
        string queue_key PK
        string owner_id
        bigint fence
        timestamp lease_until
    }
    QM_ROOM {
        string room_id PK
        string queue_key
        bigint revision
        string state
        int free_slots
        int rp_min
        int rp_max
        int mean_rp
        int current_rp_window
        bigint owner_fence
        jsonb room_snapshot
    }
    QM_MEMBERSHIP {
        string user_id PK
        string room_id FK
        string cohort_id
        timestamp joined_at
    }
    QM_COHORT {
        string cohort_id PK
        string room_id FK
        int initial_size
        timestamp created_at
    }
    QM_COMMAND_OUTCOME {
        string user_id PK
        string attempt_id PK
        jsonb outcome
        timestamp expires_at
    }
    QM_HANDOFF_INTENT {
        string intent_id PK
        string room_id
        string state
        string idempotency_key UK
        jsonb payload
        bigint owner_fence
        string provider_alloc_id
    }
    QM_OUTBOX {
        bigint id PK
        string queue_key
        string kind
        jsonb payload
        timestamp available_at
        timestamp delivered_at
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
        string deploymentId
        json playerRoster
        json results
    }
    MAP_POOL {
        string collection "system"
        string key PK "race_map_pool"
        json pool
    }
    LEADERBOARD_RP {
        string id PK "prototype_racing_rp"
        uuid owner_id FK
        int64 score "RP"
    }

    QM_QUEUE_LEASE ||--o{ QM_ROOM : "quan ly phong theo fence"
    QM_QUEUE_LEASE ||--o{ QM_OUTBOX : "relay moi 100ms"
    QM_ROOM ||--o{ QM_MEMBERSHIP : "thanh vien (CASCADE)"
    QM_ROOM ||--o{ QM_COHORT : "nhom ghep (CASCADE)"
    QM_ROOM ||--o{ QM_HANDOFF_INTENT : "y dinh cap phat Edgegap"
    LOBBIES }o--o{ MATCHES : "chuyen sang handoff"
    QM_HANDOFF_INTENT }o--o| MATCHES : "tao matchId"
    MATCHES }o--o{ LEADERBOARD_RP : "cap nhat ±30 RP sau tran"
```
