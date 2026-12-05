---
title: "Profile & Rank · Class Diagram"
description: "Class / struct bên trong ProfileManagerSubsystem, ProfileInventorySaveGame, player_profile.go và player_rank.go."
---

> Nguồn: code hiện tại — `ProfileManagerSubsystem.h`, `ProfileCosmeticTypes.h`, `ProfileInventorySaveGame.h`, `NakamaServiceSubsystem.h`, `Server/Nakama/go-runtime/{player_profile,player_info,player_rank,main}.go`. Sơ đồ bấm vào để phóng to.

```mermaid
---
config:
  layout: elk
  elk:
    nodePlacementStrategy: BRANDES_KOEPF
    mergeEdges: true
---
classDiagram
    direction LR
    class UProfileManagerSubsystem {
        +FPlayerProfileData ProfileData
        +SetupProfileData()
        +ApplyFromSnapshot(Response)
        +EquipCosmeticItem(Type, ItemId)
        +UnlockCosmeticItem(Type, ItemId)
        +UpdatePlayerName(NewName)
        +ValidatePlayerNameDetailed(Name)
        +EarnCurrency(Amount, Type)
        +SpendCurrency(Amount, Type)
        +RecordMatchResult(Result)
        +OnProfileUpdated
        +OnCosmeticEquipped
        +OnPlayerNameUpdateSuccess
        +OnCurrencyChanged
    }
    class UProfileInventorySaveGame {
        +FPlayerProfileData ProfileData
        +TArray~FString~ UnlockedAvatarIDs
        +TArray~FString~ UnlockedFrameIDs
        +TArray~FString~ UnlockedTitleIDs
        +bool bPendingSync
        +FString SyncChecksum
    }
    class FPlayerProfileData {
        +FString PlayerName
        +FString PlayerID
        +FString AvatarID
        +FString FrameID
        +FString TitleID
        +int32 PlayerLevel
        +FPlayerCurrency PlayerCurrency
        +EVIPStatus VIPStatus
    }
    class FPlayerInfo {
        +FString UserId
        +FString Username
        +int32 RacePoint
        +FString BaseCarID
        +int32 CarRating
        +int32 PlayerRank
        +int32 RpTotal
        +ESocialRelation Relation
    }
    class UNakamaServiceSubsystem {
        +FetchAccountInfo()
        +UpdateDisplayName(NewName)
        +UpdateProfileCosmeticsOnline(Avatar, Frame, Title)
        +FetchProfileCosmeticsOnline()
        +RequestMultiplayerProfile()
        +SubmitMultiplayerResult(Result)
        +RequestPlayerRank()
        +RequestTopRpPlayers(Limit)
    }
    class player_profile {
        <<go-runtime>>
        +rpcUpdateProfileCosmetics()
        +rpcGetProfileCosmetics()
    }
    class player_rank {
        <<go-runtime>>
        +rpcGetPlayerRank()
        +rpcGetTopRpPlayers()
        +lookupRpRank(userID)
    }
    class main_profile {
        <<main.go>>
        +beforeUpdateAccount(in)
        +rpcGetMultiplayerProfile()
        +rpcUpdateMMRResult()
        +mirrorLeaderboard(p)
    }

    UProfileManagerSubsystem *-- FPlayerProfileData
    UProfileManagerSubsystem --> UProfileInventorySaveGame : PlayerProfile_Slot0
    UProfileManagerSubsystem ..> UNakamaServiceSubsystem : UpdateProfileCosmeticsOnline
    UNakamaServiceSubsystem ..> FPlayerInfo
    UNakamaServiceSubsystem --> player_profile : RPC prototype_*_profile_cosmetics
    UNakamaServiceSubsystem --> player_rank : RPC prototype_get_player_rank / top_rp
    UNakamaServiceSubsystem --> main_profile : UpdateAccount / update_rp_result
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_UI_Profile` | `UUserWidget` | Màn hình hồ sơ người chơi, chỉ số RP và cosmetic |
| `WBP_UI542_Profile_Generals` | `UUserWidget` | Cụm thông tin tổng quan (`_Avatar`, `_Name`, `_UpVip`) |
| `WBP_Avatar_Profile` · `WBP_TitleDisplay` | `UUserWidget` | Chọn Avatar / Frame và hiển thị danh hiệu (Title) |
| `BP_CarViewportStudio` | `AActor` | Studio render preview xe trưng bày trong hồ sơ |
