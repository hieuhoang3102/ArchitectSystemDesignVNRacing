---
title: "Customize & Theme · Sequence Diagram"
description: "Luồng lưu cấu hình xe / nâng cấp chỉ số, đồng bộ Active Skin sau đăng nhập và cấp skin cho trận Multiplayer."
---

> Nguồn: code hiện tại — `CarCustomizationManager.cpp`, `NakamaServiceSubsystem.cpp`, `ThemeManagerSubsystem.cpp`, `player_skin.go`. Sơ đồ bấm vào để phóng to.

```mermaid
sequenceDiagram
    autonumber
    actor Player as Người chơi
    participant CM as UCarCustomizationManager
    participant CR as UCarRatingSubsystem
    participant NK as UNakamaServiceSubsystem
    participant PS as player_skin.go
    participant DB as Storage (prototype_racing_loadout)

    Note over Player,DB: 1. Tuỳ biến xe / nâng cấp chỉ số & đẩy Active Skin lên Nakama
    Player->>CM: ApplyCarConfig / UpgradePerformanceStat / SaveCarConfiguration
    CM->>CR: RecalculateCarRatingLevel()
    CM->>CM: MarkCommittedSkinDirty() -> TryUploadCommittedSkinAfterSave()
    CM->>NK: UploadCommittedSkinToNakama() (chỉ bản committed, không gửi preview)
    NK->>PS: RPC prototype_set_active_skin (baseCarId, configJson, carRating, performanceLevels)
    PS->>PS: sanitizeCommittedConfigJSON (strip các trường chỉ số / sở hữu)
    PS->>DB: Ghi prototype_racing_loadout/active_skin (schemaVersion=2, max 48KB)
    PS-->>NK: {ok, updatedAt}
    NK->>CM: ClearCommittedSkinDirty(updatedAt)

    Note over NK,DB: 2. Đối soát Active Skin sau khi đăng nhập
    NK->>PS: RPC prototype_get_active_skin
    PS->>DB: Đọc prototype_racing_loadout/active_skin
    PS-->>NK: activeSkinRecord
    alt Khác LastNakamaUserId trước đó
        NK->>CM: ApplyActiveSkinToLocalGarage() (kéo skin từ server xuống)
    else Cùng tài khoản hoặc lần đầu
        NK->>NK: UploadCommittedSkinToNakama() nếu cần
    end

    Note over PS,DB: 3. Dedicated Server lấy skin của cả phòng đua
    PS->>DB: RPC S2S prototype_server_get_match_skins (http_key, userIds[])
    PS-->>NK: map[userId]activeSkinRecord
```
