---
title: "Social & Rivals · ERD"
description: "Đồ thị user_edge của Nakama, mã người chơi 9 chữ số, favourites/seen/block_restore và lịch sử đối đầu."
---

> Nguồn: code hiện tại — `social_friends.go`, `social_block.go`, `social_favourites.go`, `social_player_code.go`, `social_seen.go`, `main.go`. Sơ đồ bấm vào để phóng to. Xem thêm [ERD — Dữ liệu tổng thể](/erd/).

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
        string display_name
        json metadata "playerCode (9 digits)"
    }
    USER_EDGE {
        uuid source_id FK
        uuid destination_id FK
        int state "0=friend, 1=sent, 2=received, 3=blocked"
    }
    SOCIAL_CODE_SEQ {
        string collection "prototype_racing_social"
        string key "player_code_seq"
        int64 next
    }
    SOCIAL_CODE_INDEX {
        string collection "prototype_racing_social"
        string key PK "code_index:code"
        string userId FK
        string code
    }
    SOCIAL_USER_DATA {
        string collection "prototype_racing_social"
        string key PK "favourites | seen_requests | block_restore"
        uuid owner FK
        json data "userIds[] / entries{}"
    }
    RACE_HISTORY {
        string collection "prototype_racing_race_history"
        string key PK "userId"
        uuid owner FK
        json entries "opponentId, won, rank, matchId"
    }

    USERS ||--o{ USER_EDGE : "do thi ban be / chan"
    USERS ||--o| SOCIAL_CODE_INDEX : "tra cuu ma 9 so"
    USERS ||--o{ SOCIAL_USER_DATA : "yeu thich / da xem / khoi phuc"
    USERS ||--o| RACE_HISTORY : "lich su doi dau (toi da 100)"
    SOCIAL_CODE_SEQ ||--o{ SOCIAL_CODE_INDEX : "cap phat ma"
```
