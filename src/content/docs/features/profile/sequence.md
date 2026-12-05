---
title: "Profile & Rank · Sequence Diagram"
description: "Luồng đổi tên duy nhất, trang bị Avatar/Frame/Title và đồng bộ Rank / RacePoint Leaderboard."
---

> Nguồn: code hiện tại — `ProfileManagerSubsystem.cpp`, `NakamaServiceSubsystem.cpp`, `player_profile.go`, `player_rank.go`, `main.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant PM as UProfileManagerSubsystem
    participant NK as UNakamaServiceSubsystem
    participant HOOK as main.go (beforeUpdateAccount)
    participant PROF as player_profile.go
    participant RANK as player_rank.go
    participant DB as PostgreSQL + Leaderboard

    Note over Player,DB: 1. Đổi tên hiển thị (kiểm tra trùng không phân biệt hoa/thường)
    Player->>PM: UpdatePlayerName(NewName)
    PM->>PM: ValidatePlayerNameDetailed (lọc từ cấm)
    PM->>NK: UpdateDisplayName(NewName)
    NK->>HOOK: UpdateAccount(display_name)
    HOOK->>DB: SELECT EXISTS(users WHERE LOWER(display_name)=LOWER($1) AND id!=$2)
    alt Trùng tên
        HOOK-->>NK: Error Code 6 (AlreadyExists)
        NK-->>PM: OnDisplayNameUpdateFailed
    else Hợp lệ
        HOOK->>DB: Cập nhật users.display_name
        NK-->>PM: OnDisplayNameUpdateSuccess
    end

    Note over Player,DB: 2. Trang bị Avatar / Frame / Title & xem BXH RP
    Player->>PM: EquipCosmeticItem(Type, ItemId)
    PM->>PM: Lưu cục bộ PlayerProfile_Slot0 (bPendingSync=true)
    PM->>NK: UpdateProfileCosmeticsOnline(AvatarId, FrameId, TitleId)
    NK->>PROF: RPC prototype_update_profile_cosmetics
    PROF->>DB: Ghi prototype_racing_multiplayer/profile
    Player->>NK: RequestPlayerRank() / RequestTopRpPlayers(Limit)
    NK->>RANK: RPC prototype_get_player_rank / prototype_get_top_rp_players
    RANK->>DB: Đọc profile + truy vấn leaderboard prototype_racing_rp
    RANK-->>NK: rank, rp, total, players[]
```
