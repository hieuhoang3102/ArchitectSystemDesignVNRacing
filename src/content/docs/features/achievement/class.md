---
title: "Achievement · Class Diagram"
description: "Class / widget bên trong AchievementOnlineSubsystem, AchievementSubsystem và Go runtime achievement.go."
---

> Nguồn: code hiện tại — `AchievementOnlineSubsystem.h`, `AchievementSubsystem.h`, `UIElement/Achievement/`, `Server/Nakama/go-runtime/{achievement.go,achievement_defs.json}`. Sơ đồ bấm vào để phóng to.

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
    class UAchievementPanelWidget {
        +SetCategoryFilter(Category)
        +SetCompletedOnly(bCompletedOnly)
        +Refresh()
        +RefreshFromServer()
    }
    class UAchievementItemWidget {
        +SetAchievement(Info)
        +GetItemState() EAchievementItemState
        +HandleClaimClicked()
    }
    class UAchievementOnlineSubsystem {
        +RefreshFromServer()
        +ReportAction(Action, Amount, Mode)
        +ClaimReward(AchievementId)
        +GetAchievements(Category, bCompletedOnly)
        +HasClaimableAchievement() bool
        +PopPendingPopupAchievement(OutAchievement) bool
        +OnAchievementsUpdated
        +OnAchievementUnlocked
        +OnAchievementClaimResult
    }
    class UAchievementSubsystem {
        +FAchievementData AchievementData
        +GetAchievementsInfo()
        +GetAchievementInfoById(Id)
    }
    class UProfileManagerSubsystem {
        +EarnCurrency(Amount, Type)
    }
    class achievement_go {
        <<achievement.go>>
        +registerAchievementRPCs()
        +rpcAchievementGet()
        +rpcAchievementReport()
        +rpcAchievementClaim()
        +rpcAchievementDebug()
        +AddAchievementProgress(userID, action, amount, mode)
    }
    class achievementDefs {
        <<achievement_defs.json>>
        +ACH_FirstWin
        +ACH_Play10Games
        +ACH_Collector
        +ACH_Upgrade3
        +ACH_SafePlayer
    }

    UAchievementPanelWidget "1" *-- "0..*" UAchievementItemWidget
    UAchievementPanelWidget --> UAchievementOnlineSubsystem
    UAchievementItemWidget --> UAchievementOnlineSubsystem : ClaimReward
    UAchievementOnlineSubsystem ..> UAchievementSubsystem
    UAchievementOnlineSubsystem ..> UProfileManagerSubsystem : EarnCurrency(Cash)
    UAchievementOnlineSubsystem --> achievement_go : RPC prototype_achievement_* + Notify 401
    achievement_go --> achievementDefs : go:embed
```

## Blueprint & UI Blueprint chính

| Asset | Lớp cha C++ | Vai trò |
|---|---|---|
| `WBP_AchievementPanel` | `UAchievementPanelWidget` | Bảng danh sách thành tựu hỗ trợ lọc & sắp xếp trạng thái |
| `WBP_ItemAchievement` | `UAchievementItemWidget` | Dòng thành tựu hiển thị tiến độ và nút `ClaimReward` |
| `WBP_Achievement` · `WBP_DropdownAchievement` | `UUserWidget` | Khung màn hình chính và bộ lọc category thành tựu |
| `WBP_NotificationAchievement` · `WBP_Popup-Achievement` | `UUserWidget` | Toast notify 401 khi mở khóa và popup chi tiết phần thưởng |
